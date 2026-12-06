import crypto from "node:crypto";

const ENVELOPE_VERSION = 0x01;
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

export interface PrivateLocationPayload {
  lat: number;
  lng: number;
  accuracyMeters: number | null;
  capturedAt: string;
}

/**
 * Derives a 32-byte AES-256 key from either a 64-char hex string, 44-char base64
 * key, or arbitrary passphrase using SHA-256.
 */
function normalizeAes256Key(rawKey: string): Buffer {
  const trimmed = rawKey.trim();
  if (/^[0-9a-fA-F]{64}$/.test(trimmed)) {
    return Buffer.from(trimmed, "hex");
  }
  const b64 = Buffer.from(trimmed, "base64");
  if (b64.length === 32 && b64.toString("base64") === trimmed) {
    return b64;
  }
  return crypto.createHash("sha256").update(trimmed, "utf8").digest();
}

/**
 * Encrypts optional citizen GPS metadata using AES-256-GCM envelope encryption.
 * Binary envelope layout: [version: 1B = 0x01][iv: 12B][authTag: 16B][ciphertext: NB]
 */
export function encryptPrivateLocationPayload(
  payload: PrivateLocationPayload,
  secretKey: string,
  keyId = "v1-aes256gcm"
): { envelope: Buffer; byteaHex: string; keyId: string } {
  if (!secretKey || !secretKey.trim()) {
    throw new Error("LOCATION_ENCRYPTION_KEY is required for AES-256-GCM encryption.");
  }

  const key = normalizeAes256Key(secretKey);
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(keyId, "utf8"));

  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const envelope = Buffer.concat([
    Buffer.from([ENVELOPE_VERSION]),
    iv,
    authTag,
    ciphertext,
  ]);

  return {
    envelope,
    byteaHex: `\\x${envelope.toString("hex")}`,
    keyId,
  };
}

/**
 * Decrypts and authenticates an AES-256-GCM binary envelope produced by
 * encryptPrivateLocationPayload(). Throws on any ciphertext, IV, tag, or AAD tampering.
 */
export function decryptPrivateLocationPayload(
  envelopeInput: Buffer | string,
  secretKey: string,
  keyId = "v1-aes256gcm"
): PrivateLocationPayload {
  const envelope =
    typeof envelopeInput === "string"
      ? Buffer.from(envelopeInput.replace(/^\\x/, ""), "hex")
      : envelopeInput;

  if (envelope.length < 1 + IV_LENGTH + AUTH_TAG_LENGTH + 2) {
    throw new Error("Invalid encrypted location envelope length.");
  }
  if (envelope[0] !== ENVELOPE_VERSION) {
    throw new Error(`Unsupported location envelope version: ${envelope[0]}`);
  }

  const key = normalizeAes256Key(secretKey);
  const iv = envelope.subarray(1, 1 + IV_LENGTH);
  const authTag = envelope.subarray(1 + IV_LENGTH, 1 + IV_LENGTH + AUTH_TAG_LENGTH);
  const ciphertext = envelope.subarray(1 + IV_LENGTH + AUTH_TAG_LENGTH);

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(Buffer.from(keyId, "utf8"));
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return JSON.parse(decrypted.toString("utf8")) as PrivateLocationPayload;
}

/**
 * Computes a keyed per-election HMAC-SHA256 (64-char hex) so raw device fingerprints
 * or IP addresses are never stored and hashes cannot be correlated across election cycles.
 */
export function computePerElectionHmac(
  rawValue: string,
  purpose: "device" | "ip_asn",
  electionSecret: string
): string {
  if (!electionSecret || !electionSecret.trim()) {
    throw new Error("Per-election HMAC secret is required.");
  }
  return crypto
    .createHmac("sha256", electionSecret.trim())
    .update(`votetrace:${purpose}:${rawValue.trim()}`, "utf8")
    .digest("hex");
}
