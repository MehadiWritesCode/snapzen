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

import type { FormatOption, ResizeMode } from "@/types/resize";
import { resizeImage, resizeImageCropFit } from "@/lib/imageResize";

// canvas.toBlob ke Promise e mora + null check
export function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not export image"))),
      type,
      quality,
    );
  });
}

interface RenderOptions {
  width: number;
  height: number;
  mode: ResizeMode;
  fmt: FormatOption;
  /** 0-100 */
  quality: number;
}

export async function renderResized(
  img: HTMLImageElement,
  { width, height, mode, fmt, quality }: RenderOptions,
): Promise<{ blob: Blob; wrongType: boolean }> {
  let canvas =
    mode === "crop"
      ? resizeImageCropFit(img, width, height)
      : resizeImage(img, width, height);

  // JPG transparent support kore na — shada background e flatten kori
  if (fmt.key === "jpeg") {
    const flat = document.createElement("canvas");
    flat.width = canvas.width;
    flat.height = canvas.height;
    const ctx = flat.getContext("2d");
    if (!ctx) throw new Error("Your browser can't process images here.");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, flat.width, flat.height);
    ctx.drawImage(canvas, 0, 0);
    canvas = flat;
  }

  const blob = await toBlob(
    canvas,
    fmt.mime,
    fmt.key === "png" ? undefined : quality / 100,
  );
  // Browser WebP support na korle PNG fallback hoye jay
  const wrongType = !!blob.type && blob.type !== fmt.mime;
  return { blob, wrongType };
}

export function buildFilename(
  originalName: string,
  width: number,
  height: number,
  ext: string,
) {
  return `resized-${width}x${height}-${originalName.replace(/\.[^/.]+$/, "")}.${ext}`;
}
