import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildWormPutHeaders,
  createS3PresignedGetUrl,
  getS3WormConfig,
  isS3WormConfigured,
  signS3Request,
} from "../src/lib/s3-worm-client.ts";
import {
  computePerElectionHmac,
  decryptPrivateLocationPayload,
  encryptPrivateLocationPayload,
} from "../src/lib/private-security-crypto.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");

test("Cutover #9: S3 WORM Object Lock headers enforce COMPLIANCE, 7-year retention, Content-MD5, and SSE-KMS", () => {
  const env = {
    EVIDENCE_STORAGE_BACKEND: "s3",
    AWS_REGION: "af-south-1",
    AWS_ACCESS_KEY_ID: "AKIAEXAMPLE123456789",
    AWS_SECRET_ACCESS_KEY: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
    S3_EVIDENCE_BUCKET: "votetrace-evidence-worm",
    S3_STAGING_BUCKET: "votetrace-staging-30d",
    S3_PUBLIC_DERIVATIVES_BUCKET: "votetrace-public-cdn",
    S3_KMS_KEY_ARN: "arn:aws:kms:af-south-1:123456789012:key/abcd-1234",
  };
  assert.equal(isS3WormConfigured(env), true);
  assert.equal(isS3WormConfigured({ EVIDENCE_STORAGE_BACKEND: "supabase" }), false);

  const cfg = getS3WormConfig(env);
  const now = new Date("2027-02-20T14:00:00.000Z");
  const sampleBytes = Buffer.from("FORM-EC8A-EVIDENCE-BYTES");
  const headers = buildWormPutHeaders(sampleBytes, "image/jpeg", cfg, now);

  assert.equal(headers["x-amz-object-lock-mode"], "COMPLIANCE");
  assert.equal(headers["x-amz-server-side-encryption"], "aws:kms");
  assert.equal(
    headers["x-amz-server-side-encryption-aws-kms-key-id"],
    env.S3_KMS_KEY_ARN
  );
  assert.ok(headers["content-md5"].length >= 22);
  // 2557 days (~7 years) after 2027-02-20 is in 2034
  assert.ok(headers["x-amz-object-lock-retain-until-date"].startsWith("2034-"));

  const signed = signS3Request({
    method: "PUT",
    bucket: cfg.evidenceBucket,
    key: "2027/sub-1/doc-1.jpg",
    body: sampleBytes,
    extraHeaders: headers,
    config: cfg,
    now,
  });
  assert.equal(
    signed.url,
    "https://votetrace-evidence-worm.s3.af-south-1.amazonaws.com/2027/sub-1/doc-1.jpg"
  );
  assert.ok(
    signed.headers.authorization.startsWith(
      "AWS4-HMAC-SHA256 Credential=AKIAEXAMPLE123456789/20270220/af-south-1/s3/aws4_request"
    )
  );
  assert.ok(signed.headers.authorization.includes("x-amz-object-lock-mode"));

  // Presigned URL without CDN vs with CDN
  const presigned = createS3PresignedGetUrl(
    cfg.derivativesBucket,
    "2027/sub-1/doc-1.webp",
    cfg,
    300,
    now
  );
  assert.ok(presigned.includes("X-Amz-Algorithm=AWS4-HMAC-SHA256"));
  assert.ok(presigned.includes("X-Amz-Expires=300"));
  assert.ok(presigned.includes("X-Amz-Signature="));

  const cdnCfg = getS3WormConfig({
    ...env,
    S3_PUBLIC_DERIVATIVES_CDN_URL: "https://cdn.votetrace.ng",
  });
  assert.equal(
    createS3PresignedGetUrl(
      cdnCfg.derivativesBucket,
      "2027/sub-1/doc-1.webp",
      cdnCfg,
      300,
      now
    ),
    "https://cdn.votetrace.ng/2027/sub-1/doc-1.webp"
  );
});

test("Cutover #11: AES-256-GCM location envelope encrypts/decrypts and rejects tampering", () => {
  const key = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
  const payload = {
    lat: 6.5244,
    lng: 3.3792,
    accuracyMeters: 18.5,
    capturedAt: "2027-02-20T15:10:00.000Z",
  };

  const first = encryptPrivateLocationPayload(payload, key, "v1-aes256gcm-2027");
  const second = encryptPrivateLocationPayload(payload, key, "v1-aes256gcm-2027");
  // Random IV guarantees distinct ciphertexts for identical coordinates
  assert.notEqual(first.byteaHex, second.byteaHex);
  assert.ok(first.byteaHex.startsWith("\\x01"));

  const decoded = decryptPrivateLocationPayload(
    first.byteaHex,
    key,
    "v1-aes256gcm-2027"
  );
  assert.deepEqual(decoded, payload);

  // Tampering with ciphertext must fail GCM authentication
  const tampered = Buffer.from(first.envelope);
  tampered[tampered.length - 1] ^= 0xff;
  assert.throws(() =>
    decryptPrivateLocationPayload(tampered, key, "v1-aes256gcm-2027")
  );

  // Wrong AAD keyId must fail GCM authentication
  assert.throws(() =>
    decryptPrivateLocationPayload(first.envelope, key, "v2-wrong-key-id")
  );
});

test("Cutover #11: per-election keyed HMAC rotates cleanly and migration 0008 locks RPC to service_role", () => {
  const hDevice2027 = computePerElectionHmac("Mozilla/5.0", "device", "secret-2027");
  const hIp2027 = computePerElectionHmac("Mozilla/5.0", "ip_asn", "secret-2027");
  const hDevice2031 = computePerElectionHmac("Mozilla/5.0", "device", "secret-2031");

  assert.equal(hDevice2027.length, 64);
  assert.notEqual(hDevice2027, hIp2027);
  assert.notEqual(hDevice2027, hDevice2031);

  const sqlPath = path.join(
    REPO_ROOT,
    "packages/db/migrations/0008_private_location_rpc.sql"
  );
  assert.ok(fs.existsSync(sqlPath));
  const sql = fs.readFileSync(sqlPath, "utf-8");
  assert.ok(sql.includes("record_private_submission_location"));
  assert.ok(sql.includes("SECURITY DEFINER"));
  assert.ok(sql.includes("REVOKE ALL ON FUNCTION"));
  assert.ok(sql.includes("GRANT EXECUTE ON FUNCTION"));
  assert.ok(sql.includes("TO service_role"));
});
