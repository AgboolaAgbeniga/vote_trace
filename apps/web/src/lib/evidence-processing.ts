import sharp from "sharp";
import { evidenceStorage } from "@/lib/evidence-storage";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

/**
 * Computes a 64-bit (16-char hex) DCT perceptual hash (pHash) from raw image bytes.
 * Server-side only; never trusted from client uploads.
 */
export async function computeDctPerceptualHash(imageBytes: Buffer): Promise<string> {
  const { data } = await sharp(imageBytes)
    .rotate()
    .grayscale()
    .resize(32, 32, { fit: "fill" })
    .raw()
    .toBuffer({ resolveWithObject: true });

  // 2D Type-II DCT on the 32x32 luminance matrix, keeping top-left 8x8 low-frequency block
  const N = 32;
  const K = 8;
  const cosTable: number[][] = [];
  for (let u = 0; u < K; u++) {
    const row: number[] = [];
    for (let x = 0; x < N; x++) {
      row.push(Math.cos(((2 * x + 1) * u * Math.PI) / (2 * N)));
    }
    cosTable.push(row);
  }

  const dctVals: number[] = [];
  for (let u = 0; u < K; u++) {
    for (let v = 0; v < K; v++) {
      let sum = 0;
      for (let x = 0; x < N; x++) {
        const cx = cosTable[u][x];
        const rowOffset = x * N;
        for (let y = 0; y < N; y++) {
          sum += data[rowOffset + y] * cx * cosTable[v][y];
        }
      }
      const alphaU = u === 0 ? Math.SQRT1_2 : 1;
      const alphaV = v === 0 ? Math.SQRT1_2 : 1;
      dctVals.push((2 / N) * alphaU * alphaV * sum);
    }
  }

  // Exclude DC term (index 0) when computing median threshold
  const ac = dctVals.slice(1);
  const sorted = [...ac].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];

  let hex = "";
  let nibble = 0;
  for (let i = 0; i < 64; i++) {
    const bit = i === 0 ? 0 : dctVals[i] > median ? 1 : 0;
    nibble = (nibble << 1) | bit;
    if ((i & 3) === 3) {
      hex += nibble.toString(16);
      nibble = 0;
    }
  }
  return hex.padStart(16, "0");
}

/**
 * Re-encodes an image into a clean, EXIF-stripped WebP derivative (max 2400px).
 * Decoding and re-encoding removes embedded metadata and trailing payloads.
 */
export async function generateCleanWebpDerivative(
  imageBytes: Buffer
): Promise<{ webpBytes: Buffer; width: number; height: number; phash: string }> {
  const phash = await computeDctPerceptualHash(imageBytes);
  const { data: webpBytes, info } = await sharp(imageBytes)
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88 })
    .toBuffer({ resolveWithObject: true });

  return {
    webpBytes,
    width: info.width,
    height: info.height,
    phash,
  };
}

export type MalwareScanVerdict = "PENDING" | "CLEAN" | "QUARANTINED";

/**
 * Optional ClamAV HTTP scanner integration (e.g., clamav-rest / clamd proxy).
 * Returns PENDING if CLAMAV_SCAN_URL is not configured or unreachable so we never
 * falsely report CLEAN without a real scan.
 */
export async function scanBufferWithClamAv(
  bytes: Buffer,
  fileName: string,
  scanUrl = process.env.CLAMAV_SCAN_URL
): Promise<{ status: MalwareScanVerdict; signature: string | null }> {
  if (!scanUrl || !scanUrl.trim()) {
    return { status: "PENDING", signature: null };
  }

  try {
    const form = new FormData();
    form.append(
      "FILES",
      new Blob([new Uint8Array(bytes)], { type: "application/octet-stream" }),
      fileName
    );
    const res = await fetch(scanUrl.trim(), {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      return { status: "PENDING", signature: null };
    }

    const bodyText = await res.text();
    try {
      const parsed = JSON.parse(bodyText) as {
        data?: { result?: Array<{ is_infected?: boolean; viruses?: string[] }> };
        is_infected?: boolean;
        infected?: boolean;
        viruses?: string[];
      };
      const firstResult = parsed.data?.result?.[0];
      const infected = Boolean(
        firstResult?.is_infected ?? parsed.is_infected ?? parsed.infected ?? false
      );
      const sig = firstResult?.viruses?.[0] ?? parsed.viruses?.[0] ?? null;
      return infected
        ? { status: "QUARANTINED", signature: sig ?? "MALWARE_DETECTED" }
        : { status: "CLEAN", signature: null };
    } catch {
      const upper = bodyText.toUpperCase();
      if (upper.includes("FOUND") || upper.includes("INFECTED")) {
        return { status: "QUARANTINED", signature: bodyText.trim().slice(0, 120) };
      }
      if (upper.includes("OK") || upper.includes("CLEAN")) {
        return { status: "CLEAN", signature: null };
      }
      return { status: "PENDING", signature: null };
    }
  } catch (err) {
    console.warn("[evidence-processing] ClamAV scan unavailable; keeping PENDING:", err);
    return { status: "PENDING", signature: null };
  }
}

/**
 * Processes a confirmed result_documents row:
 * - Optionally scans original bytes via CLAMAV_SCAN_URL (quarantining infected uploads)
 * - Generates re-encoded WebP derivative in `votetrace-derivatives`
 * - Computes server-side 64-bit pHash
 * - Keeps `malware_scan_status` as `PENDING` if ClamAV is not configured
 * - Leaves original WORM file untouched
 */
export async function processEvidenceDocument(doc: {
  id: string;
  submissionId: string;
  storageWormKey: string;
  mimeType: string;
}): Promise<{
  derivativeStatus: "READY" | "UNSUPPORTED" | "FAILED";
  derivativeStorageKey: string | null;
  perceptualHash: string | null;
  malwareScanStatus: MalwareScanVerdict;
}> {
  try {
    const originalBytes = await evidenceStorage.downloadFromEvidenceVault(
      doc.storageWormKey
    );

    const scan = await scanBufferWithClamAv(originalBytes, `${doc.id}`);
    if (scan.status === "QUARANTINED") {
      if (isSupabaseServiceRoleConfigured()) {
        const admin = createSupabaseAdminClient();
        await admin
          .from("result_documents")
          .update({
            malware_scan_status: "QUARANTINED",
            derivative_status: "FAILED",
            public_access_state: "TAKEN_DOWN",
          })
          .eq("id", doc.id);
      }
      return {
        derivativeStatus: "FAILED",
        derivativeStorageKey: null,
        perceptualHash: null,
        malwareScanStatus: "QUARANTINED",
      };
    }

    if (doc.mimeType === "application/pdf") {
      if (isSupabaseServiceRoleConfigured()) {
        const admin = createSupabaseAdminClient();
        await admin
          .from("result_documents")
          .update({
            derivative_status: "UNSUPPORTED",
            malware_scan_status: scan.status,
          })
          .eq("id", doc.id);
      }
      return {
        derivativeStatus: "UNSUPPORTED",
        derivativeStorageKey: null,
        perceptualHash: null,
        malwareScanStatus: scan.status,
      };
    }

    const { webpBytes, width, height, phash } =
      await generateCleanWebpDerivative(originalBytes);

    const derivativeKey = `2027/${doc.submissionId}/${doc.id}.webp`;
    const { storageKey } = await evidenceStorage.uploadDerivative(
      derivativeKey,
      webpBytes,
      "image/webp"
    );

    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      await admin
        .from("result_documents")
        .update({
          derivative_storage_key: storageKey,
          derivative_status: "READY",
          derivative_width: width,
          derivative_height: height,
          perceptual_hash: phash,
          malware_scan_status: scan.status,
        })
        .eq("id", doc.id);
    }

    return {
      derivativeStatus: "READY",
      derivativeStorageKey: storageKey,
      perceptualHash: phash,
      malwareScanStatus: scan.status,
    };
  } catch (err) {
    console.error(`[evidence-processing] Failed for doc ${doc.id}:`, err);
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      await admin
        .from("result_documents")
        .update({ derivative_status: "FAILED" })
        .eq("id", doc.id);
    }
    return {
      derivativeStatus: "FAILED",
      derivativeStorageKey: null,
      perceptualHash: null,
      malwareScanStatus: "PENDING",
    };
  }
}
