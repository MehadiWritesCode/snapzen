/*
 * Snapzen - <one-line project description>
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// lib/imageConvert.ts

export type ConvertFormat =
  | "image/png"
  | "image/jpeg"
  | "image/webp"
  | "image/avif";

export const FORMAT_EXT: Record<ConvertFormat, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
};

export const FORMAT_LABEL: Record<ConvertFormat, string> = {
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WEBP",
  "image/avif": "AVIF",
};

/**
 * AVIF encode support via canvas.toBlob() browser-bhede alada — Chrome/Edge e
 * thake, Safari/Firefox e ekhono nei shob jaygay. Actual capability test na
 * kore just format list e dekhale user download er por bujhbe "failed",
 * tai age-i feature-detect kore UI theke option ta hide/disable kora hoy.
 */
export async function isFormatEncodable(
  format: ConvertFormat,
): Promise<boolean> {
  if (
    format === "image/png" ||
    format === "image/jpeg" ||
    format === "image/webp"
  ) {
    return true; // universally supported by canvas.toBlob
  }
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 2;
  try {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), format);
    });
    // Browsers that can't encode a format silently fall back to PNG —
    // detect that fallback by checking the resulting blob's real type.
    return !!blob && blob.type === format;
  } catch {
    return false;
  }
}

/**
 * Source image ke target format e convert kore, transparency-aware:
 * JPG-er alpha channel nei, tai white background e flatten kora hoy jate
 * transparent pixel kalo hoye na jay.
 */
export async function convertImage(
  img: HTMLImageElement,
  format: ConvertFormat,
  quality: number, // 0.1 - 1.0, PNG te ignore hoy (always lossless)
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;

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

  if (blob.type !== format) {
    // Browser silently fell back (e.g. AVIF not supported) — caller ke janano dorkar.
    throw new Error(
      `Your browser can't encode ${FORMAT_LABEL[format]}. Try a different format.`,
    );
  }

  return blob;
}
