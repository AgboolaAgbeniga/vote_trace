import fs from "node:fs";
import path from "node:path";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

export const STAGING_BUCKET = "votetrace-staging";
export const EVIDENCE_BUCKET = "votetrace-evidence";

let bucketsEnsured = false;

function getLocalVaultRoot(): string {
  const repoCheck = path.resolve(process.cwd(), "../../pnpm-workspace.yaml");
  return fs.existsSync(repoCheck)
    ? path.resolve(process.cwd(), "../../.local-evidence-vault")
    : path.resolve(process.cwd(), ".local-evidence-vault");
}

async function ensureSupabaseBuckets() {
  if (bucketsEnsured) return;
  const admin = createSupabaseAdminClient();
  const { data: existing } = await admin.storage.listBuckets();
  const names = new Set((existing ?? []).map((b) => b.name));

  for (const bucketName of [STAGING_BUCKET, EVIDENCE_BUCKET]) {
    if (!names.has(bucketName)) {
      await admin.storage.createBucket(bucketName, {
        public: false,
        fileSizeLimit: 15 * 1024 * 1024,
      });
    }
  }
  bucketsEnsured = true;
}

/**
 * Dual-mode Evidence Storage Adapter.
 * Uses Self-Hosted Supabase Storage private buckets when configured on OVH VPS
 * (and falls back to local disk for offline dev). Structured for clean swap-in
 * of AWS S3 Object Lock Compliance Mode in production.
 */
export const evidenceStorage = {
  getBackend(): "SUPABASE_STORAGE" | "LOCAL_DISK_VAULT" {
    return isSupabaseServiceRoleConfigured()
      ? "SUPABASE_STORAGE"
      : "LOCAL_DISK_VAULT";
  },

  async putStagingObject(
    stagingKey: string,
    buffer: Buffer,
    mimeType: string
  ): Promise<{ storageKey: string }> {
    if (isSupabaseServiceRoleConfigured()) {
      await ensureSupabaseBuckets();
      const admin = createSupabaseAdminClient();
      const { error } = await admin.storage
        .from(STAGING_BUCKET)
        .upload(stagingKey, buffer, {
          contentType: mimeType,
          upsert: false,
        });
      if (error) {
        throw new Error(`Failed to upload staging document: ${error.message}`);
      }
      return { storageKey: `${STAGING_BUCKET}/${stagingKey}` };
    }

    const fullPath = path.join(getLocalVaultRoot(), "staging", stagingKey);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, buffer);
    return { storageKey: `local-staging/${stagingKey}` };
  },

  async promoteToEvidenceVault(
    stagingKey: string,
    evidenceKey: string,
    mimeType: string
  ): Promise<{ wormKey: string }> {
    const cleanStaging = stagingKey.replace(
      new RegExp(`^(${STAGING_BUCKET}|local-staging)/`),
      ""
    );

    if (isSupabaseServiceRoleConfigured()) {
      await ensureSupabaseBuckets();
      const admin = createSupabaseAdminClient();
      const { data: blob, error: dlErr } = await admin.storage
        .from(STAGING_BUCKET)
        .download(cleanStaging);
      if (dlErr || !blob) {
        throw new Error(
          `Unable to read staged evidence for promotion: ${dlErr?.message ?? "missing"}`
        );
      }
      const bytes = Buffer.from(await blob.arrayBuffer());
      const { error: upErr } = await admin.storage
        .from(EVIDENCE_BUCKET)
        .upload(evidenceKey, bytes, {
          contentType: mimeType,
          upsert: false,
        });
      if (upErr) {
        throw new Error(`Failed to seal evidence document: ${upErr.message}`);
      }
      // Clean staging copy after successful vault write
      await admin.storage.from(STAGING_BUCKET).remove([cleanStaging]);
      return { wormKey: `${EVIDENCE_BUCKET}/${evidenceKey}` };
    }

    const srcPath = path.join(getLocalVaultRoot(), "staging", cleanStaging);
    const dstPath = path.join(getLocalVaultRoot(), "evidence", evidenceKey);
    fs.mkdirSync(path.dirname(dstPath), { recursive: true });
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, dstPath);
      fs.unlinkSync(srcPath);
    }
    return { wormKey: `local-evidence/${evidenceKey}` };
  },
};
