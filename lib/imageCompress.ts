/*
 * Snapzen - A client-side AI background remover and image toolkit
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// lib/imageCompress.ts

export interface CompressResult {
  blob: Blob;
  sizeBytes: number;
  width: number;
  height: number;
}

/**
 * Compresses an image via canvas re-encoding with adjustable quality.
 * JPG/WEBP support lossy quality (0-1); PNG is always lossless so quality
 * param is ignored there — palette reduction is the only real lever for PNG.
 */
export async function compressImage(
  img: HTMLImageElement,
  format: "image/jpeg" | "image/webp" | "image/png",
  quality: number, // 0.1 - 1.0
): Promise<CompressResult> {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;

  // JPG has no alpha channel — flatten to white first, or transparent
  // pixels turn black in some browsers.
  if (format === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
      format,
      format === "image/png" ? undefined : quality,
    );
  });

  return {
    blob,
    sizeBytes: blob.size,
    width: canvas.width,
    height: canvas.height,
  };
}

/**
 * PNG-specific size reduction via color palette quantization (posterize).
 * Reduces distinct colors per channel, which increases run-length/deflate
 * compressibility in PNG's lossless codec — a real (if modest) size win
 * without touching resolution or alpha.
 */
export async function posterizeCanvas(
  img: HTMLImageElement,
  levels: number, // e.g. 32 = subtle, 8 = aggressive
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const step = 255 / (levels - 1);

  for (let i = 0; i < data.length; i += 4) {
    data[i] = Math.round(Math.round(data[i] / step) * step); // R
    data[i + 1] = Math.round(Math.round(data[i + 1] / step) * step); // G
    data[i + 2] = Math.round(Math.round(data[i + 2] / step) * step); // B
    // alpha (data[i+3]) untouched — preserves transparency
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

export interface TargetSizeResult extends CompressResult {
  quality: number;
  attempts: number;
  achievedTarget: boolean;
}

/**
 * Target file-size e pouchanor jonno quality-r upor binary search chalay.
 * PNG lossless bole eta te quality lever kaj kore na — sheikhetre posterize
 * levels e binary search kora hoy (kom colors = kom size).
 *
 * "Job form er jonno 100KB-er niche chai" — eirokom use-case er jonno,
 * user ke quality % guess korte hoy na, শুধু target KB dile hoy.
 */
export async function compressToTargetSize(
  img: HTMLImageElement,
  format: "image/jpeg" | "image/webp" | "image/png",
  targetBytes: number,
  maxAttempts = 8,
): Promise<TargetSizeResult> {
  if (format === "image/png") {
    return compressPngToTargetSize(img, targetBytes, maxAttempts);
  }

  let lo = 0.05;
  let hi = 1.0;
  let best: CompressResult | null = null;
  let attempts = 0;

  // Prothome hi (max quality) try kore dekha hoy target already miley kina —
  // na hoile kono quality-teই miss হবে, binary search chalano beykar.
  for (let i = 0; i < maxAttempts; i++) {
    attempts++;
    const mid = (lo + hi) / 2;
    const result = await compressImage(img, format, mid);

    // Best-so-far update: target-er niche ja, ar target-er sob theke kachakachi
    if (
      result.sizeBytes <= targetBytes &&
      (!best || result.sizeBytes > best.sizeBytes)
    ) {
      best = result;
    }

    if (result.sizeBytes > targetBytes) {
      hi = mid; // ekhono onek boro — quality komao
    } else {
      lo = mid; // target-er niche — aro quality barano jay kina dekho
    }

    if (hi - lo < 0.02) break; // convergence
  }

  // Kono quality-tei target miss korle, sob theke choto (lowest quality) result-i
  // final hisebe deya hoy — user ke jana hoy je target miss hoyeche.
  if (!best) {
    best = await compressImage(img, format, 0.05);
  }

  return {
    ...best,
    quality: lo,
    attempts,
    achievedTarget: best.sizeBytes <= targetBytes,
  };
}

async function compressPngToTargetSize(
  img: HTMLImageElement,
  targetBytes: number,
  maxAttempts: number,
): Promise<TargetSizeResult> {
  const levelSteps = [256, 128, 96, 64, 48, 32, 24, 16, 12, 8];
  let best: CompressResult | null = null;
  let attempts = 0;
  let achievedTarget = false;
  let usedLevel = 256;

  for (const levels of levelSteps.slice(0, maxAttempts)) {
    attempts++;
    const canvas = await posterizeCanvas(img, levels);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
        "image/png",
      );
    });
    const result: CompressResult = {
      blob,
      sizeBytes: blob.size,
      width: canvas.width,
      height: canvas.height,
    };
    best = result; // posterize level jotoi komano hoy, size totoi choto hoy (roughly)
    usedLevel = levels;
    if (result.sizeBytes <= targetBytes) {
      achievedTarget = true;
      break;
    }
  }

  return {
    ...best!,
    quality: usedLevel / 256,
    attempts,
    achievedTarget,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
