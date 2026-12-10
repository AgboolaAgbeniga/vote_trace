import { NextRequest, NextResponse } from "next/server";
import { authRepo } from "@/lib/auth-repo";
import { governanceRepo } from "@/lib/governance-repo";
import {
  getEmailDomain,
  isEmailEligibleForPartnerInvite,
  isInstitutionalDomain,
} from "@/lib/partner-invite-utils";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  isSupabaseConfigured,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  let body: {
    token?: string;
    email?: string;
    displayName?: string;
    password?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const token = String(body.token ?? "").trim();
  const normalizedEmail = String(body.email ?? "").trim().toLowerCase();
  const displayName = String(body.displayName ?? "").trim();
  const password = String(body.password ?? "");

  if (!token) {
    return NextResponse.json({ error: "Invitation token is required." }, { status: 400 });
  }
  if (!normalizedEmail.includes("@")) {
    return NextResponse.json(
      { error: "Enter a valid institutional email address." },
      { status: 400 }
    );
  }
  if (displayName.length < 2) {
    return NextResponse.json(
      { error: "Full name must be at least 2 characters." },
      { status: 400 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  const preview = await governanceRepo.previewPartnerInvitation(token);
  if (!preview || !preview.organization) {
    return NextResponse.json(
      { error: "Invitation link is invalid or not found." },
      { status: 404 }
    );
  }
  if (preview.isRevoked) {
    return NextResponse.json(
      { error: "This invitation has been revoked." },
      { status: 400 }
    );
  }
  if (preview.isAccepted) {
    return NextResponse.json(
      { error: "This single-use invitation has already been redeemed." },
      { status: 400 }
    );
  }
  if (preview.isExpired) {
    return NextResponse.json(
      { error: "This invitation link has expired." },
      { status: 400 }
    );
  }
  if (preview.organization.status !== "ACCREDITED") {
    return NextResponse.json(
      { error: "This partner organization is not currently accredited." },
      { status: 400 }
    );
  }

  if (!isEmailEligibleForPartnerInvite(normalizedEmail, preview.invitedEmail)) {
    const domain = getEmailDomain(preview.invitedEmail);
    const msg =
      domain && isInstitutionalDomain(preview.invitedEmail)
        ? `This magic link was issued for ${preview.invitedEmail} or a verified @${domain} work email.`
        : `This magic link was issued strictly for ${preview.invitedEmail}.`;
    return NextResponse.json({ error: msg }, { status: 403 });
  }

  if (!isSupabaseConfigured() || !isSupabaseServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Partner magic-link onboarding requires live authentication configuration." },
      { status: 503 }
    );
  }

  const admin = createSupabaseAdminClient();
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: normalizedEmail,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: displayName,
    },
  });

  if (createErr || !created.user) {
    const rawMsg = createErr?.message ?? "";
    const statusCode = (createErr as { status?: number } | null)?.status;
    if (
      statusCode === 422 ||
      /already|exists|registered/i.test(rawMsg)
    ) {
      return NextResponse.json(
        {
          error:
            "An account with this email already exists. Click Sign In below to accept this invitation.",
          existingAccount: true,
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: rawMsg || "Could not create partner user account." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error: signInErr } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (signInErr) {
    return NextResponse.json(
      { error: signInErr.message || "Account created, but session start failed. Please sign in below." },
      { status: 400 }
    );
  }

  const citizen = await authRepo.getCurrentCitizen();
  const resolvedUserId = citizen?.user.id ?? created.user.id;
  const resolvedRole = citizen?.user.role ?? "CITIZEN";

  try {
    await governanceRepo.acceptPartnerInvitation({
      rawToken: token,
      userId: resolvedUserId,
      userEmail: normalizedEmail,
      userRole: resolvedRole,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not activate organization membership.";
    const status = msg.toLowerCase().includes("conflict") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }

  return NextResponse.json({
    data: {
      accepted: true,
      organizationName: preview.organization.name,
      redirectPath: "/partners",
    },
  });
}
