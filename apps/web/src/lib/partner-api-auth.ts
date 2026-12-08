import crypto from "node:crypto";
import { NextRequest } from "next/server";
import {
  isValidPartnerApiKeyFormat,
  type PartnerApiScope,
} from "@votetrace/shared";
import { authRepo } from "@/lib/auth-repo";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

interface RateWindow {
  windowStartMs: number;
  count: number;
}

const rateBuckets = new Map<string, RateWindow>();

function checkRateLimit(bucketKey: string, limitRpm: number) {
  const now = Date.now();
  const windowMs = 60_000;
  const current = rateBuckets.get(bucketKey);
  if (!current || now - current.windowStartMs >= windowMs) {
    rateBuckets.set(bucketKey, { windowStartMs: now, count: 1 });
    return {
      allowed: true,
      limit: limitRpm,
      remaining: Math.max(0, limitRpm - 1),
      resetEpochSec: Math.ceil((now + windowMs) / 1000),
    };
  }
  current.count += 1;
  const allowed = current.count <= limitRpm;
  return {
    allowed,
    limit: limitRpm,
    remaining: Math.max(0, limitRpm - current.count),
    resetEpochSec: Math.ceil((current.windowStartMs + windowMs) / 1000),
  };
}

export interface PartnerAuthContext {
  authMode: "API_KEY" | "SESSION";
  organizationId: string;
  organizationCode: string;
  organizationName: string;
  scopes: PartnerApiScope[];
  rateLimitHeaders: Record<string, string>;
}

/**
 * Authenticates either:
 *   1. Machine-to-machine `Authorization: Bearer vtn_live_...` key (SHA-256 lookup)
 *   2. Active browser session belonging to an ACCREDITED partner organization or ADMIN/AUDITOR
 */
export async function authenticatePartnerFeedRequest(
  req: NextRequest,
  requiredScope: PartnerApiScope
): Promise<
  | { ok: true; context: PartnerAuthContext }
  | { ok: false; status: number; error: string; headers?: Record<string, string> }
> {
  const authHeader = req.headers.get("authorization") ?? "";
  const bearer = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : null;

  if (bearer) {
    if (!isValidPartnerApiKeyFormat(bearer)) {
      return { ok: false, status: 401, error: "Malformed VoteTrace partner API key." };
    }
    if (!isSupabaseServiceRoleConfigured()) {
      return { ok: false, status: 503, error: "Partner API key store unavailable." };
    }

    const keyHash = crypto.createHash("sha256").update(bearer, "utf8").digest("hex");
    const admin = createSupabaseAdminClient();
    const { data: keyRow, error } = await admin
      .from("partner_api_keys")
      .select(
        "id, organization_id, scopes, rate_limit_rpm, expires_at, revoked_at, request_count, partner_organizations(id, org_code, name, status)"
      )
      .eq("key_hash", keyHash)
      .maybeSingle();

    if (error || !keyRow) {
      return { ok: false, status: 401, error: "Invalid partner API key." };
    }
    if (keyRow.revoked_at) {
      return { ok: false, status: 401, error: "Partner API key has been revoked." };
    }
    if (keyRow.expires_at && new Date(String(keyRow.expires_at)).getTime() < Date.now()) {
      return { ok: false, status: 401, error: "Partner API key has expired." };
    }

    const org = keyRow.partner_organizations as unknown as Record<string, unknown> | null;
    if (!org || org.status !== "ACCREDITED") {
      return {
        ok: false,
        status: 403,
        error: "Partner organization is suspended or not accredited.",
      };
    }

    const scopes = (Array.isArray(keyRow.scopes) ? keyRow.scopes : []) as PartnerApiScope[];
    if (!scopes.includes(requiredScope)) {
      return {
        ok: false,
        status: 403,
        error: `API key lacks required read-only scope '${requiredScope}'.`,
      };
    }

    const limitRpm = Number(keyRow.rate_limit_rpm ?? 120);
    const rl = checkRateLimit(`key:${keyRow.id}`, limitRpm);
    const rateLimitHeaders = {
      "X-RateLimit-Limit": String(rl.limit),
      "X-RateLimit-Remaining": String(rl.remaining),
      "X-RateLimit-Reset": String(rl.resetEpochSec),
    };

    if (!rl.allowed) {
      return {
        ok: false,
        status: 429,
        error: "Partner API rate limit exceeded. Retry after the current 60-second window.",
        headers: rateLimitHeaders,
      };
    }

    // Best-effort usage telemetry update (non-blocking)
    void admin
      .from("partner_api_keys")
      .update({
        last_used_at: new Date().toISOString(),
        request_count: Number(keyRow.request_count ?? 0) + 1,
      })
      .eq("id", keyRow.id);

    return {
      ok: true,
      context: {
        authMode: "API_KEY",
        organizationId: String(org.id),
        organizationCode: String(org.org_code),
        organizationName: String(org.name),
        scopes,
        rateLimitHeaders,
      },
    };
  }

  // Fallback: authenticated browser session
  const citizen = await authRepo.getCurrentCitizen();
  if (!citizen) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required. Provide Authorization: Bearer vtn_live_... or sign in.",
    };
  }

  if (citizen.user.role === "ADMIN" || citizen.user.role === "AUDITOR") {
    const rl = checkRateLimit(`admin:${citizen.user.id}`, 300);
    return {
      ok: true,
      context: {
        authMode: "SESSION",
        organizationId: "PLATFORM_GOVERNANCE",
        organizationCode: "VTN-GOVERNANCE",
        organizationName: "VoteTrace Nigeria Governance",
        scopes: [requiredScope],
        rateLimitHeaders: {
          "X-RateLimit-Limit": String(rl.limit),
          "X-RateLimit-Remaining": String(rl.remaining),
          "X-RateLimit-Reset": String(rl.resetEpochSec),
        },
      },
    };
  }

  if (!isSupabaseServiceRoleConfigured()) {
    return { ok: false, status: 403, error: "Accredited partner membership required." };
  }

  const admin = createSupabaseAdminClient();
  const { data: mem } = await admin
    .from("partner_memberships")
    .select("partner_organizations(id, org_code, name, status, allowed_scopes, rate_limit_rpm)")
    .eq("user_id", citizen.user.id)
    .eq("status", "ACTIVE")
    .limit(5);

  const activeOrg = (mem ?? [])
    .map((m) => m.partner_organizations as unknown as Record<string, unknown> | null)
    .find((o) => o && o.status === "ACCREDITED");

  if (!activeOrg) {
    return {
      ok: false,
      status: 403,
      error: "Active accredited partner organization membership required.",
    };
  }

  const scopes = (
    Array.isArray(activeOrg.allowed_scopes) ? activeOrg.allowed_scopes : []
  ) as PartnerApiScope[];
  if (!scopes.includes(requiredScope)) {
    return {
      ok: false,
      status: 403,
      error: `Organization lacks scope '${requiredScope}'.`,
    };
  }

  const rl = checkRateLimit(`org:${activeOrg.id}`, Number(activeOrg.rate_limit_rpm ?? 120));
  const rateLimitHeaders = {
    "X-RateLimit-Limit": String(rl.limit),
    "X-RateLimit-Remaining": String(rl.remaining),
    "X-RateLimit-Reset": String(rl.resetEpochSec),
  };
  if (!rl.allowed) {
    return {
      ok: false,
      status: 429,
      error: "Organization rate limit exceeded.",
      headers: rateLimitHeaders,
    };
  }

  return {
    ok: true,
    context: {
      authMode: "SESSION",
      organizationId: String(activeOrg.id),
      organizationCode: String(activeOrg.org_code),
      organizationName: String(activeOrg.name),
      scopes,
      rateLimitHeaders,
    },
  };
}
