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

/**
 * Processes a confirmed result_documents row:
 * - Generates re-encoded WebP derivative in `votetrace-derivatives`
 * - Computes server-side 64-bit pHash
 * - Keeps `malware_scan_status` as `PENDING` (never falsely `CLEAN` without ClamAV)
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
}> {
  if (doc.mimeType === "application/pdf") {
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      await admin
        .from("result_documents")
        .update({ derivative_status: "UNSUPPORTED" })
        .eq("id", doc.id);
    }
    return {
      derivativeStatus: "UNSUPPORTED",
      derivativeStorageKey: null,
      perceptualHash: null,
    };
  }

  try {
    const originalBytes = await evidenceStorage.downloadFromEvidenceVault(
      doc.storageWormKey
    );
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
        })
        .eq("id", doc.id);
    }

    return {
      derivativeStatus: "READY",
      derivativeStorageKey: storageKey,
      perceptualHash: phash,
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
    };
  }
}
