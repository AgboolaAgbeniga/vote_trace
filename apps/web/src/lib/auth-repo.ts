import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import type {
  AuthenticatedCitizen,
  AuthProvider,
  HydratedSavedPollingUnit,
  SavedPollingUnit,
  SubmissionHistoryItem,
  UserAccount,
  UserProfile,
} from "@votetrace/shared";
import { electoralRepo } from "@/lib/electoral-repo";
import { submissionRepo } from "@/lib/submission-repo";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseConfigured,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

export const DEV_SESSION_COOKIE = "vt_dev_session";
export const DEV_TEST_OTP = "123456";

interface StoredDevUser {
  account: UserAccount;
  passwordSalt: string | null;
  passwordHash: string | null;
  profile: UserProfile;
  savedPollingUnits: SavedPollingUnit[];
  pendingOtp: string | null;
}

interface LocalDevStore {
  users: StoredDevUser[];
  sessions: Record<string, { userId: string; createdAt: string }>;
}

function getLocalStorePath(): string {
  const candidates = [
    path.resolve(process.cwd(), "../../.local-dev-store.json"),
    path.resolve(process.cwd(), ".local-dev-store.json"),
  ];
  // Prefer repo root if pnpm workspace exists above cwd
  const repoCheck = path.resolve(process.cwd(), "../../pnpm-workspace.yaml");
  return fs.existsSync(repoCheck) ? candidates[0] : candidates[1];
}

function readLocalStore(): LocalDevStore {
  const filePath = getLocalStorePath();
  if (!fs.existsSync(filePath)) {
    return { users: [], sessions: {} };
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8")) as LocalDevStore;
  } catch {
    return { users: [], sessions: {} };
  }
}

function writeLocalStore(store: LocalDevStore): void {
  fs.writeFileSync(getLocalStorePath(), JSON.stringify(store, null, 2), "utf-8");
}

function hashPassword(password: string, salt?: string) {
  const resolvedSalt = salt ?? crypto.randomBytes(16).toString("hex");
  const derived = crypto
    .scryptSync(password, resolvedSalt, 64)
    .toString("hex");
  return { salt: resolvedSalt, hash: derived };
}

function hydrateSavedUnits(units: SavedPollingUnit[]): HydratedSavedPollingUnit[] {
  const allPus = new Map(electoralRepo.getPollingUnits().map((p) => [p.id, p]));
  const hydrated: HydratedSavedPollingUnit[] = [];

  for (const item of units) {
    const pu = allPus.get(item.pollingUnitId);
    if (pu) {
      hydrated.push({ ...item, pollingUnit: pu });
    }
  }

  return hydrated.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
}

export const authRepo = {
  getMode(): "SELF_HOSTED_SUPABASE" | "LOCAL_DEV_ADAPTER" {
    return isSupabaseConfigured() ? "SELF_HOSTED_SUPABASE" : "LOCAL_DEV_ADAPTER";
  },

  async getCurrentCitizen(): Promise<AuthenticatedCitizen | null> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) return null;

      const [{ data: userRow }, { data: profileRow }, { data: savedRows }] =
        await Promise.all([
          supabase.from("users").select("*").eq("id", authUser.id).maybeSingle(),
          supabase
            .from("user_profiles")
            .select("*")
            .eq("user_id", authUser.id)
            .maybeSingle(),
          supabase
            .from("user_polling_units")
            .select("*")
            .eq("user_id", authUser.id)
            .order("is_primary", { ascending: false }),
        ]);

      const user: UserAccount = {
        id: authUser.id,
        email: userRow?.email ?? authUser.email ?? null,
        phone: userRow?.phone ?? authUser.phone ?? null,
        authProvider:
          (userRow?.auth_provider as AuthProvider | undefined) ?? "EMAIL",
        emailVerifiedAt:
          userRow?.email_verified_at ?? authUser.email_confirmed_at ?? null,
        phoneVerifiedAt:
          userRow?.phone_verified_at ?? authUser.phone_confirmed_at ?? null,
        role: userRow?.role ?? "CITIZEN",
        isActive: userRow?.is_active ?? true,
        createdAt: userRow?.created_at ?? authUser.created_at,
      };

      const profile: UserProfile = {
        userId: authUser.id,
        displayName:
          profileRow?.display_name ??
          authUser.user_metadata?.full_name ??
          "Citizen Reporter",
        reporterVerificationStatus:
          profileRow?.reporter_verification_status ??
          (user.phoneVerifiedAt
            ? "PHONE_VERIFIED"
            : user.emailVerifiedAt
            ? "EMAIL_VERIFIED"
            : "STANDARD"),
        preferredLanguage: profileRow?.preferred_language ?? "en",
        submissionCount: profileRow?.submission_count ?? 0,
        updatedAt: profileRow?.updated_at ?? new Date().toISOString(),
      };

      const savedPuIds = (savedRows ?? []).map((r) => r.polling_unit_id);
      const hydrated: HydratedSavedPollingUnit[] = [];
      for (const r of savedRows ?? []) {
        const livePu = await electoralRepo.getPollingUnitByIdOrCodeLive(
          r.polling_unit_id
        );
        if (livePu) {
          hydrated.push({
            id: r.id,
            userId: r.user_id,
            pollingUnitId: r.polling_unit_id,
            label: r.label ?? "My Default Polling Unit",
            isPrimary: Boolean(r.is_primary),
            createdAt: r.created_at,
            updatedAt: r.updated_at,
            pollingUnit: { ...livePu, id: r.polling_unit_id },
          });
        }
      }
      void savedPuIds;
      hydrated.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
      return {
        user,
        profile,
        savedPollingUnits: hydrated,
        primaryPollingUnit: hydrated.find((u) => u.isPrimary) ?? hydrated[0] ?? null,
      };
    }

    // Local Dev Adapter
    const cookieStore = await cookies();
    const token = cookieStore.get(DEV_SESSION_COOKIE)?.value;
    if (!token) return null;

    const store = readLocalStore();
    const session = store.sessions[token];
    if (!session) return null;

    const found = store.users.find((u) => u.account.id === session.userId);
    if (!found) return null;

    const hydrated = hydrateSavedUnits(found.savedPollingUnits);
    return {
      user: found.account,
      profile: found.profile,
      savedPollingUnits: hydrated,
      primaryPollingUnit: hydrated.find((u) => u.isPrimary) ?? hydrated[0] ?? null,
    };
  },

  async registerWithCredentials(input: {
    displayName: string;
    email?: string;
    phone?: string;
    password: string;
  }): Promise<{ citizen: AuthenticatedCitizen; devOtpHint?: string }> {
    const email = input.email?.trim().toLowerCase() || null;
    const phone = input.phone?.trim() || null;
    const displayName = input.displayName.trim();

    if (!displayName) {
      throw new Error("Display name is required.");
    }
    if (!email && !phone) {
      throw new Error("Provide at least an email address or a Nigerian phone number.");
    }
    if (input.password.length < 8) {
      throw new Error("Password must be at least 8 characters long.");
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signUp(
        email
          ? {
              email,
              password: input.password,
              options: { data: { full_name: displayName, phone } },
            }
          : {
              phone: phone!,
              password: input.password,
              options: { data: { full_name: displayName } },
            }
      );

      if (error || !data.user) {
        throw new Error(error?.message ?? "Unable to complete registration.");
      }

      const citizen = await this.getCurrentCitizen();
      if (!citizen) {
        // Email confirmation required before active session
        const now = new Date().toISOString();
        return {
          citizen: {
            user: {
              id: data.user.id,
              email,
              phone,
              authProvider: email ? "EMAIL" : "PHONE",
              emailVerifiedAt: null,
              phoneVerifiedAt: null,
              role: "CITIZEN",
              isActive: true,
              createdAt: now,
            },
            profile: {
              userId: data.user.id,
              displayName,
              reporterVerificationStatus: "STANDARD",
              preferredLanguage: "en",
              submissionCount: 0,
              updatedAt: now,
            },
            savedPollingUnits: [],
            primaryPollingUnit: null,
          },
        };
      }
      return { citizen };
    }

    // Local Dev Adapter
    const store = readLocalStore();
    if (email && store.users.some((u) => u.account.email === email)) {
      throw new Error("An account with this email address already exists.");
    }
    if (phone && store.users.some((u) => u.account.phone === phone)) {
      throw new Error("An account with this phone number already exists.");
    }

    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    const { salt, hash } = hashPassword(input.password);

    const newUser: StoredDevUser = {
      account: {
        id: userId,
        email,
        phone,
        authProvider: email ? "EMAIL" : "PHONE",
        emailVerifiedAt: null,
        phoneVerifiedAt: null,
        role: "CITIZEN",
        isActive: true,
        createdAt: now,
      },
      passwordSalt: salt,
      passwordHash: hash,
      profile: {
        userId,
        displayName,
        reporterVerificationStatus: "STANDARD",
        preferredLanguage: "en",
        submissionCount: 0,
        updatedAt: now,
      },
      savedPollingUnits: [],
      pendingOtp: DEV_TEST_OTP,
    };

    const sessionToken = crypto.randomBytes(24).toString("hex");
    store.users.push(newUser);
    store.sessions[sessionToken] = { userId, createdAt: now };
    writeLocalStore(store);

    const cookieStore = await cookies();
    cookieStore.set(DEV_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return {
      citizen: {
        user: newUser.account,
        profile: newUser.profile,
        savedPollingUnits: [],
        primaryPollingUnit: null,
      },
      devOtpHint: DEV_TEST_OTP,
    };
  },

  async loginWithCredentials(input: {
    identifier: string;
    password: string;
  }): Promise<AuthenticatedCitizen> {
    const idTrimmed = input.identifier.trim();
    const isEmail = idTrimmed.includes("@");

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signInWithPassword(
        isEmail
          ? { email: idTrimmed.toLowerCase(), password: input.password }
          : { phone: idTrimmed, password: input.password }
      );
      if (error) {
        throw new Error(error.message);
      }
      const citizen = await this.getCurrentCitizen();
      if (!citizen) throw new Error("Failed to load user session.");
      return citizen;
    }

    const store = readLocalStore();
    const found = store.users.find((u) =>
      isEmail
        ? u.account.email === idTrimmed.toLowerCase()
        : u.account.phone === idTrimmed
    );

    if (!found || !found.passwordSalt || !found.passwordHash) {
      throw new Error("Invalid login credentials.");
    }

    const check = hashPassword(input.password, found.passwordSalt);
    if (check.hash !== found.passwordHash) {
      throw new Error("Invalid login credentials.");
    }

    const sessionToken = crypto.randomBytes(24).toString("hex");
    store.sessions[sessionToken] = {
      userId: found.account.id,
      createdAt: new Date().toISOString(),
    };
    writeLocalStore(store);

    const cookieStore = await cookies();
    cookieStore.set(DEV_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    const hydrated = hydrateSavedUnits(found.savedPollingUnits);
    return {
      user: found.account,
      profile: found.profile,
      savedPollingUnits: hydrated,
      primaryPollingUnit: hydrated.find((u) => u.isPrimary) ?? hydrated[0] ?? null,
    };
  },

  /**
   * Initiates 1-tap Google OAuth PKCE when Supabase is configured,
   * or creates/signs into a pre-verified Google citizen session in local dev mode.
   */
  async initiateGoogleSignIn(origin: string, devGoogleEmail?: string): Promise<{
    redirectUrl: string;
  }> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/api/v1/auth/callback`,
        },
      });
      if (error || !data.url) {
        throw new Error(error?.message ?? "Could not start Google OAuth flow.");
      }
      return { redirectUrl: data.url };
    }

    // Local Dev Instant Google Sign-In Simulation
    const email = (devGoogleEmail?.trim().toLowerCase() || "citizen.google@votetrace.local");
    const store = readLocalStore();
    const now = new Date().toISOString();

    let found = store.users.find((u) => u.account.email === email);
    if (!found) {
      const userId = crypto.randomUUID();
      const localName = email.split("@")[0].replace(/[._-]+/g, " ");
      const displayName = localName
        .split(" ")
        .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
        .join(" ");

      found = {
        account: {
          id: userId,
          email,
          phone: null,
          authProvider: "GOOGLE",
          emailVerifiedAt: now,
          phoneVerifiedAt: null,
          role: "CITIZEN",
          isActive: true,
          createdAt: now,
        },
        passwordSalt: null,
        passwordHash: null,
        profile: {
          userId,
          displayName: displayName || "Google Verified Citizen",
          reporterVerificationStatus: "EMAIL_VERIFIED",
          preferredLanguage: "en",
          submissionCount: 0,
          updatedAt: now,
        },
        savedPollingUnits: [],
        pendingOtp: null,
      };
      store.users.push(found);
    }

    const sessionToken = crypto.randomBytes(24).toString("hex");
    store.sessions[sessionToken] = { userId: found.account.id, createdAt: now };
    writeLocalStore(store);

    const cookieStore = await cookies();
    cookieStore.set(DEV_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    const nextPath =
      found.savedPollingUnits.length === 0 ? "/onboarding" : "/profile";
    return { redirectUrl: `${origin}${nextPath}` };
  },

  async verifyContactOtp(
    code: string,
    contact?: { email?: string | null; phone?: string | null }
  ): Promise<{
    verified: boolean;
    hasSession: boolean;
    citizen: AuthenticatedCitizen | null;
  }> {
    const trimmed = code.trim();
    if (!trimmed) throw new Error("Enter your 6-digit verification code.");

    if (isSupabaseConfigured()) {
      const citizen = await this.getCurrentCitizen();
      const supabase = await createSupabaseServerClient();

      const targetPhone =
        (citizen?.user.phone && !citizen.user.phoneVerifiedAt
          ? citizen.user.phone
          : null) ||
        contact?.phone?.trim() ||
        null;
      const targetEmail =
        citizen?.user.email || contact?.email?.trim().toLowerCase() || null;

      if (!targetPhone && !targetEmail) {
        throw new Error(
          "Enter the email address or phone number you registered with to verify your code."
        );
      }

      if (targetPhone && !targetEmail) {
        const { error } = await supabase.auth.verifyOtp({
          phone: targetPhone,
          token: trimmed,
          type: "sms",
        });
        if (error) throw new Error(error.message);
      } else if (targetEmail) {
        const { error } = await supabase.auth.verifyOtp({
          email: targetEmail,
          token: trimmed,
          type: "signup",
        });
        if (error) {
          const { error: fallbackErr } = await supabase.auth.verifyOtp({
            email: targetEmail,
            token: trimmed,
            type: "email",
          });
          if (fallbackErr) throw new Error(error.message);
        }
      }

      const refreshed = await this.getCurrentCitizen();
      return {
        verified: true,
        hasSession: Boolean(refreshed),
        citizen: refreshed,
      };
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(DEV_SESSION_COOKIE)?.value;
    if (!token) throw new Error("Not authenticated.");

    const store = readLocalStore();
    const session = store.sessions[token];
    const found = session
      ? store.users.find((u) => u.account.id === session.userId)
      : undefined;
    if (!found) throw new Error("Session expired.");

    if (trimmed !== (found.pendingOtp ?? DEV_TEST_OTP)) {
      throw new Error(
        `Invalid verification code. (Local dev mode accepts ${DEV_TEST_OTP}).`
      );
    }

    const now = new Date().toISOString();
    if (found.account.phone) {
      found.account.phoneVerifiedAt = now;
      found.profile.reporterVerificationStatus = "PHONE_VERIFIED";
    }
    if (found.account.email && !found.account.emailVerifiedAt) {
      found.account.emailVerifiedAt = now;
      if (found.profile.reporterVerificationStatus === "STANDARD") {
        found.profile.reporterVerificationStatus = "EMAIL_VERIFIED";
      }
    }
    found.pendingOtp = null;
    found.profile.updatedAt = now;
    writeLocalStore(store);

    const hydrated = hydrateSavedUnits(found.savedPollingUnits);
    return {
      verified: true,
      hasSession: true,
      citizen: {
        user: found.account,
        profile: found.profile,
        savedPollingUnits: hydrated,
        primaryPollingUnit: hydrated.find((u) => u.isPrimary) ?? hydrated[0] ?? null,
      },
    };
  },

  async logout(): Promise<void> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
      return;
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(DEV_SESSION_COOKIE)?.value;
    if (token) {
      const store = readLocalStore();
      delete store.sessions[token];
      writeLocalStore(store);
    }
    cookieStore.delete(DEV_SESSION_COOKIE);
  },

  async updateProfile(input: {
    displayName?: string;
    preferredLanguage?: "en" | "ha" | "yo" | "ig" | "pcm";
    phone?: string;
  }): Promise<AuthenticatedCitizen> {
    const citizen = await this.getCurrentCitizen();
    if (!citizen) throw new Error("Authentication required.");

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const patch: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (input.displayName?.trim()) patch.display_name = input.displayName.trim();
      if (input.preferredLanguage) patch.preferred_language = input.preferredLanguage;

      const { error } = await supabase
        .from("user_profiles")
        .update(patch)
        .eq("user_id", citizen.user.id);
      if (error) throw new Error(error.message);

      const refreshed = await this.getCurrentCitizen();
      if (!refreshed) throw new Error("Failed to reload profile.");
      return refreshed;
    }

    const store = readLocalStore();
    const found = store.users.find((u) => u.account.id === citizen.user.id);
    if (!found) throw new Error("User record not found.");

    if (input.displayName?.trim()) {
      found.profile.displayName = input.displayName.trim();
    }
    if (input.preferredLanguage) {
      found.profile.preferredLanguage = input.preferredLanguage;
    }
    if (input.phone !== undefined) {
      const trimmedPhone = input.phone.trim() || null;
      found.account.phone = trimmedPhone;
    }
    found.profile.updatedAt = new Date().toISOString();
    writeLocalStore(store);

    return (await this.getCurrentCitizen())!;
  },

  async savePollingUnitPreference(input: {
    pollingUnitId: string;
    label?: string;
    isPrimary?: boolean;
  }): Promise<HydratedSavedPollingUnit[]> {
    const citizen = await this.getCurrentCitizen();
    if (!citizen) throw new Error("Authentication required.");

    const validPu = await electoralRepo.getPollingUnitByIdOrCodeLive(
      input.pollingUnitId
    );
    if (!validPu) {
      throw new Error(`Unknown polling_unit_id '${input.pollingUnitId}'.`);
    }

    const makePrimary = input.isPrimary ?? true;
    const label = input.label?.trim() || "My Default Polling Unit";

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      let dbPuId = input.pollingUnitId;
      if (isSupabaseServiceRoleConfigured() && !/^[0-9a-f-]{36}$/i.test(dbPuId)) {
        const admin = createSupabaseAdminClient();
        const { data: puRow } = await admin
          .from("polling_units")
          .select("id")
          .eq("pu_code", validPu.puCode)
          .maybeSingle();
        if (puRow?.id) dbPuId = puRow.id;
      }

      if (makePrimary) {
        await supabase
          .from("user_polling_units")
          .update({ is_primary: false, updated_at: new Date().toISOString() })
          .eq("user_id", citizen.user.id)
          .eq("is_primary", true);
      }

      const { error } = await supabase.from("user_polling_units").insert({
        user_id: citizen.user.id,
        polling_unit_id: dbPuId,
        label,
        is_primary: makePrimary,
      });
      if (error) throw new Error(error.message);

      const refreshed = await this.getCurrentCitizen();
      return refreshed?.savedPollingUnits ?? [];
    }

    const store = readLocalStore();
    const found = store.users.find((u) => u.account.id === citizen.user.id);
    if (!found) throw new Error("User record not found.");

    const now = new Date().toISOString();
    if (makePrimary) {
      for (const existing of found.savedPollingUnits) {
        existing.isPrimary = false;
        existing.updatedAt = now;
      }
    }

    const existingSamePu = found.savedPollingUnits.find(
      (u) => u.pollingUnitId === input.pollingUnitId
    );
    if (existingSamePu) {
      existingSamePu.label = label;
      existingSamePu.isPrimary = makePrimary;
      existingSamePu.updatedAt = now;
    } else {
      found.savedPollingUnits.push({
        id: crypto.randomUUID(),
        userId: citizen.user.id,
        pollingUnitId: input.pollingUnitId,
        label,
        isPrimary: makePrimary,
        createdAt: now,
        updatedAt: now,
      });
    }

    writeLocalStore(store);
    return hydrateSavedUnits(found.savedPollingUnits);
  },

  async updateSavedPollingUnit(
    savedId: string,
    input: {
      pollingUnitId?: string;
      label?: string;
      isPrimary?: boolean;
    }
  ): Promise<HydratedSavedPollingUnit[]> {
    const citizen = await this.getCurrentCitizen();
    if (!citizen) throw new Error("Authentication required.");

    if (input.pollingUnitId) {
      const validPu = electoralRepo
        .getPollingUnits()
        .find((p) => p.id === input.pollingUnitId);
      if (!validPu) {
        throw new Error(`Unknown polling_unit_id '${input.pollingUnitId}'.`);
      }
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (input.isPrimary) {
        await supabase
          .from("user_polling_units")
          .update({ is_primary: false, updated_at: new Date().toISOString() })
          .eq("user_id", citizen.user.id)
          .eq("is_primary", true);
      }

      const patch: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (input.pollingUnitId) patch.polling_unit_id = input.pollingUnitId;
      if (input.label?.trim()) patch.label = input.label.trim();
      if (input.isPrimary !== undefined) patch.is_primary = input.isPrimary;

      const { error } = await supabase
        .from("user_polling_units")
        .update(patch)
        .eq("id", savedId)
        .eq("user_id", citizen.user.id);
      if (error) throw new Error(error.message);

      const refreshed = await this.getCurrentCitizen();
      return refreshed?.savedPollingUnits ?? [];
    }

    const store = readLocalStore();
    const found = store.users.find((u) => u.account.id === citizen.user.id);
    if (!found) throw new Error("User record not found.");

    const target = found.savedPollingUnits.find((u) => u.id === savedId);
    if (!target) {
      throw new Error("Saved polling-unit record not found.");
    }

    const now = new Date().toISOString();
    if (input.isPrimary) {
      for (const item of found.savedPollingUnits) {
        item.isPrimary = false;
        item.updatedAt = now;
      }
      target.isPrimary = true;
    }
    if (input.pollingUnitId) target.pollingUnitId = input.pollingUnitId;
    if (input.label?.trim()) target.label = input.label.trim();
    target.updatedAt = now;

    writeLocalStore(store);
    return hydrateSavedUnits(found.savedPollingUnits);
  },

  async getMySubmissions(): Promise<SubmissionHistoryItem[]> {
    const citizen = await this.getCurrentCitizen();
    if (!citizen) return [];
    return submissionRepo.listUserSubmissions(citizen.user.id);
  },
};
