"use client";

export interface AnalyzedUploadFile {
  localId: string;
  file: File;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hex: string;
  previewUrl: string | null;
  width: number | null;
  height: number | null;
  qualityWarnings: string[];
}

export async function computeFileSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await window.crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function analyzeRasterImage(
  file: File
): Promise<{ width: number; height: number; warnings: string[] }> {
  const warnings: string[] = [];
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = objectUrl;
    });

    const width = img.naturalWidth;
    const height = img.naturalHeight;

    if (width < 800 || height < 600) {
      warnings.push(
        `Low resolution (${width}x${height}px). Move closer or retake so handwritten figures are legible.`
      );
    }

    const aspect = width / Math.max(height, 1);
    if (aspect < 0.45 || aspect > 2.2) {
      warnings.push(
        "Unusual crop ratio detected. Verify all corners and party rows of Form EC8A are visible."
      );
    }

    // Downsample to 160px wide for fast luminance & Laplacian sharpness check on low-end Android phones
    const sampleW = 160;
    const sampleH = Math.max(60, Math.round((height / Math.max(width, 1)) * sampleW));
    const canvas = document.createElement("canvas");
    canvas.width = sampleW;
    canvas.height = sampleH;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.drawImage(img, 0, 0, sampleW, sampleH);
      const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
      const gray = new Float32Array(sampleW * sampleH);
      let sumLum = 0;
      let overexposed = 0;

      for (let i = 0, p = 0; i < data.length; i += 4, p++) {
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        gray[p] = lum;
        sumLum += lum;
        if (lum >= 250) overexposed++;
      }

      const meanLum = sumLum / gray.length;
      if (meanLum < 45) {
        warnings.push(
          "Image appears too dark. Use even lighting or steady torchlight if counting after dusk."
        );
      }
      if (overexposed / gray.length > 0.28) {
        warnings.push(
          "Strong flash glare detected. Angle the camera slightly so figures are not washed out."
        );
      }

      // 4-neighbor discrete Laplacian variance for blur screening
      let lapSum = 0;
      let lapSqSum = 0;
      let count = 0;
      for (let y = 1; y < sampleH - 1; y++) {
        for (let x = 1; x < sampleW - 1; x++) {
          const idx = y * sampleW + x;
          const lap =
            gray[idx - 1] +
            gray[idx + 1] +
            gray[idx - sampleW] +
            gray[idx + sampleW] -
            4 * gray[idx];
          lapSum += lap;
          lapSqSum += lap * lap;
          count++;
        }
      }
      if (count > 0) {
        const meanLap = lapSum / count;
        const variance = lapSqSum / count - meanLap * meanLap;
        if (variance < 65) {
          warnings.push(
            "Image may be blurred or out of focus. Check the preview and retake if digits are unclear."
          );
        }
      }
    }

    return { width, height, warnings };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function inspectEvidenceFile(
  file: File
): Promise<AnalyzedUploadFile> {
  const sha256Hex = await computeFileSha256(file);
  const mime = file.type || "application/octet-stream";
  const isPreviewableImage = mime === "image/jpeg" || mime === "image/png";

  let previewUrl: string | null = null;
  let width: number | null = null;
  let height: number | null = null;
  let qualityWarnings: string[] = [];

  if (isPreviewableImage) {
    previewUrl = URL.createObjectURL(file);
    try {
      const res = await analyzeRasterImage(file);
      width = res.width;
      height = res.height;
      qualityWarnings = res.warnings;
    } catch {
      qualityWarnings = [
        "Preview quality analysis unavailable; original bytes preserved.",
      ];
    }
  } else if (mime === "image/heic" || mime === "image/heif") {
    qualityWarnings = [
      "HEIC photo captured. Browser preview is skipped, and the original file will be normalized server-side.",
    ];
  }

  return {
    localId: `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    file,
    fileName: file.name,
    mimeType: mime,
    fileSizeBytes: file.size,
    sha256Hex,
    previewUrl,
    width,
    height,
    qualityWarnings,
  };
}
