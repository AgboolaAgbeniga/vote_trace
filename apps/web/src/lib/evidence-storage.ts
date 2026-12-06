import fs from "node:fs";
import path from "node:path";
import {
  buildWormPutHeaders,
  createS3PresignedGetUrl,
  getS3WormConfig,
  isS3WormConfigured,
  s3DeleteObject,
  s3GetObject,
  s3PutObject,
} from "@/lib/s3-worm-client";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

export const STAGING_BUCKET = "votetrace-staging";
export const EVIDENCE_BUCKET = "votetrace-evidence";
export const DERIVATIVES_BUCKET = "votetrace-derivatives";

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

  for (const bucketName of [STAGING_BUCKET, EVIDENCE_BUCKET, DERIVATIVES_BUCKET]) {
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
 * Tri-mode Evidence Storage Adapter.
 * 1. AWS_S3_WORM: S3 Object Lock Compliance Mode (7-year retain-until, SSE-KMS)
 *    when EVIDENCE_STORAGE_BACKEND=s3 + S3_EVIDENCE_BUCKET + AWS creds are set.
 * 2. SUPABASE_STORAGE: Self-Hosted Supabase private buckets on OVH VPS.
 * 3. LOCAL_DISK_VAULT: Offline local-dev fallback.
 */
export const evidenceStorage = {
  getBackend(): "AWS_S3_WORM" | "SUPABASE_STORAGE" | "LOCAL_DISK_VAULT" {
    if (isS3WormConfigured()) return "AWS_S3_WORM";
    return isSupabaseServiceRoleConfigured()
      ? "SUPABASE_STORAGE"
      : "LOCAL_DISK_VAULT";
  },

  async putStagingObject(
    stagingKey: string,
    buffer: Buffer,
    mimeType: string
  ): Promise<{ storageKey: string }> {
    if (isS3WormConfigured()) {
      const cfg = getS3WormConfig();
      await s3PutObject(
        cfg.stagingBucket,
        stagingKey,
        buffer,
        {
          "content-type": mimeType,
          "x-amz-server-side-encryption": cfg.kmsKeyArn ? "aws:kms" : "AES256",
          ...(cfg.kmsKeyArn
            ? { "x-amz-server-side-encryption-aws-kms-key-id": cfg.kmsKeyArn }
            : {}),
        },
        cfg
      );
      return { storageKey: `s3-staging/${stagingKey}` };
    }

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
      new RegExp(`^(${STAGING_BUCKET}|local-staging|s3-staging)/`),
      ""
    );

    if (isS3WormConfigured()) {
      const cfg = getS3WormConfig();
      const bytes = await s3GetObject(cfg.stagingBucket, cleanStaging, cfg);
      const wormHeaders = buildWormPutHeaders(bytes, mimeType, cfg);
      await s3PutObject(cfg.evidenceBucket, evidenceKey, bytes, wormHeaders, cfg);
      await s3DeleteObject(cfg.stagingBucket, cleanStaging, cfg);
      return { wormKey: `s3-worm/${evidenceKey}` };
    }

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

  async downloadFromEvidenceVault(wormKey: string): Promise<Buffer> {
    const cleanKey = wormKey.replace(
      new RegExp(`^(${EVIDENCE_BUCKET}|local-evidence|s3-worm)/`),
      ""
    );

    if (isS3WormConfigured()) {
      const cfg = getS3WormConfig();
      return s3GetObject(cfg.evidenceBucket, cleanKey, cfg);
    }

    if (isSupabaseServiceRoleConfigured()) {
      await ensureSupabaseBuckets();
      const admin = createSupabaseAdminClient();
      const { data: blob, error } = await admin.storage
        .from(EVIDENCE_BUCKET)
        .download(cleanKey);
      if (error || !blob) {
        throw new Error(
          `Unable to download evidence from vault: ${error?.message ?? "missing"}`
        );
      }
      return Buffer.from(await blob.arrayBuffer());
    }

    const localPath = path.join(getLocalVaultRoot(), "evidence", cleanKey);
    if (!fs.existsSync(localPath)) {
      throw new Error(`Local evidence file not found: ${cleanKey}`);
    }
    return fs.readFileSync(localPath);
  },

  async uploadDerivative(
    derivativeKey: string,
    bytes: Buffer,
    mimeType = "image/webp"
  ): Promise<{ storageKey: string }> {
    if (isS3WormConfigured()) {
      const cfg = getS3WormConfig();
      await s3PutObject(
        cfg.derivativesBucket,
        derivativeKey,
        bytes,
        {
          "content-type": mimeType,
          "cache-control": "public, max-age=31536000, immutable",
        },
        cfg
      );
      return { storageKey: `s3-derivatives/${derivativeKey}` };
    }

    if (isSupabaseServiceRoleConfigured()) {
      await ensureSupabaseBuckets();
      const admin = createSupabaseAdminClient();
      const { error } = await admin.storage
        .from(DERIVATIVES_BUCKET)
        .upload(derivativeKey, bytes, {
          contentType: mimeType,
          upsert: true,
        });
      if (error) {
        throw new Error(`Failed to upload derivative: ${error.message}`);
      }
      return { storageKey: `${DERIVATIVES_BUCKET}/${derivativeKey}` };
    }

    const dstPath = path.join(getLocalVaultRoot(), "derivatives", derivativeKey);
    fs.mkdirSync(path.dirname(dstPath), { recursive: true });
    fs.writeFileSync(dstPath, bytes);
    return { storageKey: `local-derivatives/${derivativeKey}` };
  },

  async createSignedDerivativeUrl(
    storageKey: string,
    expiresInSeconds = 300
  ): Promise<string | null> {
    const cleanKey = storageKey.replace(
      new RegExp(`^(${DERIVATIVES_BUCKET}|local-derivatives|s3-derivatives)/`),
      ""
    );

    if (isS3WormConfigured()) {
      const cfg = getS3WormConfig();
      return createS3PresignedGetUrl(
        cfg.derivativesBucket,
        cleanKey,
        cfg,
        expiresInSeconds
      );
    }

    if (isSupabaseServiceRoleConfigured()) {
      await ensureSupabaseBuckets();
      const admin = createSupabaseAdminClient();
      const { data, error } = await admin.storage
        .from(DERIVATIVES_BUCKET)
        .createSignedUrl(cleanKey, expiresInSeconds);
      if (error || !data?.signedUrl) return null;
      return data.signedUrl;
    }

    // Local dev fallback: return data URL for local preview
    const localPath = path.join(getLocalVaultRoot(), "derivatives", cleanKey);
    if (!fs.existsSync(localPath)) return null;
    const ext = path.extname(localPath).toLowerCase();
    const mime =
      ext === ".webp"
        ? "image/webp"
        : ext === ".png"
        ? "image/png"
        : "image/jpeg";
    const b64 = fs.readFileSync(localPath).toString("base64");
    return `data:${mime};base64,${b64}`;
  },
};
