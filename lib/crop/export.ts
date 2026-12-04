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

import type { FormatOption, Pt, Rect } from "@/types/crop";
import { MAX_OUTPUT_PIXELS } from "./constants";
import { polyBounds } from "./geometry";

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

// Custom shape hole dot gulo'r bounding box-i crop area
export function getSelectionBox(
  rect: Rect,
  points: Pt[],
  isCustom: boolean,
): Rect {
  return isCustom ? polyBounds(points) : rect;
}

// Output size: maxSide dile boro side ta oi porjonto chhoto hobe (upscale hobe na)
export function getOutputSize(selW: number, selH: number, maxSide: number) {
  const k = maxSide > 0 ? Math.min(1, maxSide / Math.max(selW, selH)) : 1;
  return {
    w: Math.max(1, Math.round(selW * k)),
    h: Math.max(1, Math.round(selH * k)),
  };
}

export interface RenderCropOptions {
  rect: Rect;
  points: Pt[];
  isCustom: boolean;
  /** corner radius, shorter side er % */
  radius: number;
  fmt: FormatOption;
  /** 0-100 */
  quality: number;
  maxSide: number;
}

export async function renderCrop(
  img: HTMLImageElement,
  o: RenderCropOptions,
): Promise<{ blob: Blob; w: number; h: number }> {
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const { points, isCustom, radius, fmt } = o;

  const box = getSelectionBox(o.rect, points, isCustom);
  const sx = Math.round(box.x);
  const sy = Math.round(box.y);
  const sw = Math.max(1, Math.min(Math.round(box.w), W - sx));
  const sh = Math.max(1, Math.min(Math.round(box.h), H - sy));

  const { w: ow, h: oh } = getOutputSize(sw, sh, o.maxSide);
  if (ow * oh > MAX_OUTPUT_PIXELS) {
    throw new Error(
      "This crop is too large to export. Pick a smaller output size.",
    );
  }

  const canvas = document.createElement("canvas");
  canvas.width = ow;
  canvas.height = oh;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser can't process images here.");
  ctx.imageSmoothingQuality = "high";

  // JPG transparent support kore na — shape er baire ta shada hobe
  if (fmt.key === "jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, ow, oh);
  }
  ctx.scale(ow / sw, oh / sh);

  if (isCustom) {
    // Polygon clip
    ctx.beginPath();
    points.forEach((p, i) => {
      const px = p.x - sx;
      const py = p.y - sy;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.clip();
  } else if (radius > 0) {
    // Rounded-rect clip
    const r = (Math.min(sw, sh) * radius) / 100;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.arcTo(sw, 0, sw, sh, r);
    ctx.arcTo(sw, sh, 0, sh, r);
    ctx.arcTo(0, sh, 0, 0, r);
    ctx.arcTo(0, 0, sw, 0, r);
    ctx.closePath();
    ctx.clip();
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  const blob = await toBlob(
    canvas,
    fmt.mime,
    fmt.key === "png" ? undefined : o.quality / 100,
  );
  return { blob, w: ow, h: oh };
}

export const stripExtension = (name: string) => name.replace(/\.[^/.]+$/, "");
