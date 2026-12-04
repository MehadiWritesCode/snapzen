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

// lib/batchProcess.ts

import { loadImage, resizeImage, canvasToBlob } from "@/lib/imageResize";
import { compressImage } from "@/lib/imageCompress";
import { convertImage, ConvertFormat } from "@/lib/imageConvert";
import { removeBackgroundToBlob } from "@/lib/api";

export type BatchAction = "resize" | "compress" | "convert" | "remove-bg";

export interface ResizeOptions {
  width: number;
  height: number;
}

export interface CompressOptions {
  format: "image/jpeg" | "image/webp" | "image/png";
  quality: number;
}

export interface ConvertOptions {
  format: ConvertFormat;
  quality: number;
}

export type BatchOptions =
  | { action: "resize"; options: ResizeOptions }
  | { action: "compress"; options: CompressOptions }
  | { action: "convert"; options: ConvertOptions }
  | { action: "remove-bg" };

/**
 * Ekta file-ke selected action onujayi process kore — existing resize/compress/
 * convert lib-i reuse kora hocche. remove-bg-er jonno lib/api.ts-er
 * removeBackgroundToBlob() function call kora hoy, jeta client-side model
 * diye background sriye Blob return kore. Batch page just ei function-take
 * loop-e onek file-er upor call kore.
 */
export async function processBatchFile(
  file: File,
  config: BatchOptions,
): Promise<{ blob: Blob; ext: string }> {
  // remove-bg takes the raw File directly, so it's handled separately
  if (config.action === "remove-bg") {
    const blob = await removeBackgroundToBlob(file);
    return { blob, ext: "png" };
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);

    if (config.action === "resize") {
      const canvas = resizeImage(
        img,
        config.options.width,
        config.options.height,
      );
      const mime = file.type || "image/png";
      const blob = await canvasToBlob(canvas, mime);
      return { blob, ext: extFromMime(mime) };
    }

    if (config.action === "compress") {
      const result = await compressImage(
        img,
        config.options.format,
        config.options.quality,
      );
      return { blob: result.blob, ext: extFromMime(config.options.format) };
    }

    // convert
    const blob = await convertImage(
      img,
      config.options.format,
      config.options.quality,
    );
    return { blob, ext: extFromMime(config.options.format) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function extFromMime(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/webp") return "webp";
  if (mime === "image/avif") return "avif";
  return "png";
}
