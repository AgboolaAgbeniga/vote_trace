import crypto from "node:crypto";

export interface S3WormConfig {
  region: string;
  endpointUrl: string | null;
  accessKeyId: string;
  secretAccessKey: string;
  sessionToken: string | null;
  stagingBucket: string;
  evidenceBucket: string;
  derivativesBucket: string;
  derivativesCdnUrl: string | null;
  kmsKeyArn: string | null;
  objectLockMode: "COMPLIANCE" | "GOVERNANCE";
  wormRetentionDays: number;
}

export function isS3WormConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(
    (env.EVIDENCE_STORAGE_BACKEND ?? "").toLowerCase() === "s3" &&
      env.S3_EVIDENCE_BUCKET &&
      env.AWS_ACCESS_KEY_ID &&
      env.AWS_SECRET_ACCESS_KEY
  );
}

export function getS3WormConfig(env: NodeJS.ProcessEnv = process.env): S3WormConfig {
  const evidenceBucket = env.S3_EVIDENCE_BUCKET ?? "";
  const retentionDays = Number.parseInt(env.S3_WORM_RETENTION_DAYS ?? "2557", 10);
  const lockMode =
    (env.S3_OBJECT_LOCK_MODE ?? "COMPLIANCE").toUpperCase() === "GOVERNANCE"
      ? "GOVERNANCE"
      : "COMPLIANCE";

  return {
    region: env.AWS_REGION ?? "af-south-1",
    endpointUrl: env.S3_ENDPOINT_URL ? env.S3_ENDPOINT_URL.replace(/\/+$/, "") : null,
    accessKeyId: env.AWS_ACCESS_KEY_ID ?? "",
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY ?? "",
    sessionToken: env.AWS_SESSION_TOKEN ?? null,
    stagingBucket: env.S3_STAGING_BUCKET || `${evidenceBucket}-staging`,
    evidenceBucket,
    derivativesBucket: env.S3_PUBLIC_DERIVATIVES_BUCKET || `${evidenceBucket}-derivatives`,
    derivativesCdnUrl: env.S3_PUBLIC_DERIVATIVES_CDN_URL
      ? env.S3_PUBLIC_DERIVATIVES_CDN_URL.replace(/\/+$/, "")
      : null,
    kmsKeyArn: env.S3_KMS_KEY_ARN || null,
    objectLockMode: lockMode,
    wormRetentionDays:
      Number.isFinite(retentionDays) && retentionDays >= 1 ? retentionDays : 2557,
  };
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac("sha256", key).update(data, "utf8").digest();
}

function encodeS3Key(key: string): string {
  return key
    .replace(/^\/+/, "")
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

function formatAmzDates(now: Date): { amzDate: string; dateStamp: string } {
  const iso = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  return {
    amzDate: iso, // YYYYMMDDTHHMMSSZ
    dateStamp: iso.slice(0, 8),
  };
}

function buildObjectUrl(
  bucket: string,
  key: string,
  config: S3WormConfig
): { url: URL; canonicalUri: string } {
  const encodedKey = encodeS3Key(key);
  if (config.endpointUrl) {
    // Path-style addressing for S3-compatible endpoints (OVH S3, R2, MinIO)
    const base = new URL(config.endpointUrl);
    const canonicalUri = `/${encodeURIComponent(bucket)}/${encodedKey}`;
    const url = new URL(`${base.origin}${canonicalUri}`);
    return { url, canonicalUri };
  }

  // Virtual-hosted-style addressing for AWS S3
  const canonicalUri = `/${encodedKey}`;
  const url = new URL(
    `https://${bucket}.s3.${config.region}.amazonaws.com${canonicalUri}`
  );
  return { url, canonicalUri };
}

/**
 * Builds mandatory AWS S3 WORM Object Lock + SSE-KMS headers for immutable evidence sealing.
 * Includes Content-MD5, which AWS S3 requires for PutObject with Object Lock retention headers.
 */
export function buildWormPutHeaders(
  buffer: Buffer,
  mimeType: string,
  config: S3WormConfig,
  now = new Date()
): Record<string, string> {
  const retainUntil = new Date(
    now.getTime() + config.wormRetentionDays * 24 * 60 * 60 * 1000
  ).toISOString();

  const headers: Record<string, string> = {
    "content-type": mimeType,
    "content-md5": crypto.createHash("md5").update(buffer).digest("base64"),
    "x-amz-object-lock-mode": config.objectLockMode,
    "x-amz-object-lock-retain-until-date": retainUntil,
  };

  if (config.kmsKeyArn) {
    headers["x-amz-server-side-encryption"] = "aws:kms";
    headers["x-amz-server-side-encryption-aws-kms-key-id"] = config.kmsKeyArn;
  } else {
    headers["x-amz-server-side-encryption"] = "AES256";
  }

  return headers;
}

export function signS3Request(params: {
  method: "GET" | "PUT" | "DELETE";
  bucket: string;
  key: string;
  config: S3WormConfig;
  body?: Buffer;
  extraHeaders?: Record<string, string>;
  now?: Date;
}): { url: string; headers: Record<string, string> } {
  const now = params.now ?? new Date();
  const { amzDate, dateStamp } = formatAmzDates(now);
  const { url, canonicalUri } = buildObjectUrl(
    params.bucket,
    params.key,
    params.config
  );
  const payloadHash = sha256Hex(params.body ?? Buffer.alloc(0));

  const headersLower: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };

  if (params.config.sessionToken) {
    headersLower["x-amz-security-token"] = params.config.sessionToken;
  }

  for (const [k, v] of Object.entries(params.extraHeaders ?? {})) {
    headersLower[k.toLowerCase()] = v.trim();
  }

  const sortedKeys = Object.keys(headersLower).sort();
  const canonicalHeaders = sortedKeys
    .map((k) => `${k}:${headersLower[k]}\n`)
    .join("");
  const signedHeaders = sortedKeys.join(";");

  const canonicalRequest = [
    params.method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${params.config.region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${params.config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, params.config.region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  headersLower["authorization"] =
    `AWS4-HMAC-SHA256 Credential=${params.config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  // Fetch computes Host automatically; strip it from outbound headers map after signing
  const outboundHeaders: Record<string, string> = {};
  for (const [k, v] of Object.entries(headersLower)) {
    if (k !== "host") outboundHeaders[k] = v;
  }

  return { url: url.toString(), headers: outboundHeaders };
}

export function createS3PresignedGetUrl(
  bucket: string,
  key: string,
  config: S3WormConfig,
  expiresInSeconds = 300,
  now = new Date()
): string {
  if (bucket === config.derivativesBucket && config.derivativesCdnUrl) {
    return `${config.derivativesCdnUrl}/${encodeS3Key(key)}`;
  }

  const { amzDate, dateStamp } = formatAmzDates(now);
  const { url, canonicalUri } = buildObjectUrl(bucket, key, config);
  const credentialScope = `${dateStamp}/${config.region}/s3/aws4_request`;

  const queryParams: Array<[string, string]> = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${config.accessKeyId}/${credentialScope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(Math.max(1, Math.min(604800, expiresInSeconds)))],
    ["X-Amz-SignedHeaders", "host"],
  ];

  if (config.sessionToken) {
    queryParams.push(["X-Amz-Security-Token", config.sessionToken]);
  }

  queryParams.sort(([a], [b]) => a.localeCompare(b));
  const canonicalQuery = queryParams
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");

  const canonicalRequest = [
    "GET",
    canonicalUri,
    canonicalQuery,
    `host:${url.host}\n`,
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, config.region);
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = hmacSha256(kSigning, stringToSign).toString("hex");

  return `${url.origin}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

export async function s3PutObject(
  bucket: string,
  key: string,
  body: Buffer,
  extraHeaders: Record<string, string>,
  config: S3WormConfig
): Promise<void> {
  const signed = signS3Request({
    method: "PUT",
    bucket,
    key,
    body,
    extraHeaders,
    config,
  });
  const res = await fetch(signed.url, {
    method: "PUT",
    headers: signed.headers,
    body: new Uint8Array(body),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `S3 PUT ${bucket}/${key} failed (${res.status}): ${errText.slice(0, 240)}`
    );
  }
}

export async function s3GetObject(
  bucket: string,
  key: string,
  config: S3WormConfig
): Promise<Buffer> {
  const signed = signS3Request({
    method: "GET",
    bucket,
    key,
    config,
  });
  const res = await fetch(signed.url, {
    method: "GET",
    headers: signed.headers,
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `S3 GET ${bucket}/${key} failed (${res.status}): ${errText.slice(0, 240)}`
    );
  }
  return Buffer.from(await res.arrayBuffer());
}

export async function s3DeleteObject(
  bucket: string,
  key: string,
  config: S3WormConfig
): Promise<void> {
  const signed = signS3Request({
    method: "DELETE",
    bucket,
    key,
    config,
  });
  const res = await fetch(signed.url, {
    method: "DELETE",
    headers: signed.headers,
  });
  if (!res.ok && res.status !== 404) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `S3 DELETE ${bucket}/${key} failed (${res.status}): ${errText.slice(0, 240)}`
    );
  }
}
