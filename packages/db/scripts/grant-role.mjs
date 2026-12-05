#!/usr/bin/env node
/**
 * VoteTrace Nigeria - Dual-Sync Role Grant Utility
 *
 * Updates BOTH:
 *   1. public.users.role in PostgreSQL
 *   2. auth.users.raw_app_meta_data.role via Supabase Auth Admin API (so JWT RLS policies match)
 *   3. Appends a hash-chained ROLE_GRANTED row in public.audit_events
 *
 * Usage:
 *   pnpm.cmd db:grant-role <email> <CITIZEN|VERIFIED_REPORTER|INDEPENDENT_REVIEWER|AUDITOR|ADMIN>
 */
import fs from "node:fs";
import path from "node:path";

const VALID_ROLES = [
  "CITIZEN",
  "VERIFIED_REPORTER",
  "INDEPENDENT_REVIEWER",
  "AUDITOR",
  "ADMIN",
];

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf-8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

const ROOT = process.cwd();
loadEnvFile(path.join(ROOT, ".env"));
loadEnvFile(path.join(ROOT, "apps", "web", ".env.local"));

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const role = process.argv[3]?.trim().toUpperCase();

  if (!email || !role || !VALID_ROLES.includes(role)) {
    console.error(
      `Usage: pnpm.cmd db:grant-role <email> <${VALID_ROLES.join("|")}>`
    );
    process.exit(1);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    console.error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in apps/web/.env.local."
    );
    process.exit(1);
  }

  // 1. Find user in public.users via PostgREST (works over HTTP without needing SSH tunnel)
  const headers = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    "Content-Type": "application/json",
  };

  const findRes = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/rest/v1/users?email=eq.${encodeURIComponent(email)}&select=id,email,role`,
    { headers }
  );
  if (!findRes.ok) {
    throw new Error(`Failed querying public.users: ${await findRes.text()}`);
  }
  const users = await findRes.json();
  if (!Array.isArray(users) || users.length === 0) {
    throw new Error(`No user found in public.users with email '${email}'.`);
  }

  const user = users[0];
  const prevRole = user.role;

  // 2. Update public.users.role
  const patchRes = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/rest/v1/users?id=eq.${user.id}`,
    {
      method: "PATCH",
      headers: { ...headers, Prefer: "return=representation" },
      body: JSON.stringify({ role }),
    }
  );
  if (!patchRes.ok) {
    throw new Error(`Failed updating public.users.role: ${await patchRes.text()}`);
  }

  // 3. Sync Supabase Auth app_metadata.role so JWT RLS policies see the updated role
  const authRes = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/auth/v1/admin/users/${user.id}`,
    {
      method: "PUT",
      headers,
      body: JSON.stringify({
        app_metadata: { role },
      }),
    }
  );
  if (!authRes.ok) {
    throw new Error(
      `Failed updating auth.users app_metadata.role: ${await authRes.text()}`
    );
  }

  // 4. Append hash-chained audit_events row
  const auditRes = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/rest/v1/audit_events`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        actor_type: "SYSTEM",
        entity_table: "users",
        entity_id: user.id,
        action: "ROLE_GRANTED",
        previous_state: { role: prevRole },
        new_state: { role },
        event_hash: "0".repeat(64),
      }),
    }
  );
  if (!auditRes.ok) {
    console.warn("Warning: audit_events insert failed:", await auditRes.text());
  }

  console.log(
    `[OK] Granted role '${role}' (was '${prevRole}') to ${email} (${user.id}) in both public.users and Supabase Auth app_metadata.`
  );
  console.log(
    "Note: If the user is currently signed in, they should sign out and sign back in to refresh their JWT."
  );
}

main().catch((err) => {
  console.error("db:grant-role failed:", err.message);
  process.exit(1);
});
