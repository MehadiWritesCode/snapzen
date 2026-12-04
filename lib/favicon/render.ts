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

import type {
  BgMode,
  Fit,
  IconStyle,
  PreviewMap,
  SizedBlob,
} from "@/types/favicon";
import { canvasToBlob } from "@/lib/imageResize";
import { MASTER_SIZE, PREVIEW_MAIN, PREVIEW_SIZES } from "./constants";

// UI ke ekta frame dewar jonno
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

export function resolveBg(mode: BgMode, custom: string): string | null {
  if (mode === "transparent") return null;
  if (mode === "white") return "#ffffff";
  if (mode === "black") return "#000000";
  return custom;
}

// Square canvas e image ke fit (pura image) ba cover (crop) kore ankhe
export function renderIcon(
  img: HTMLImageElement,
  size: number,
  fit: Fit,
  bg: string | null,
  padPct: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser can't process images here.");
  ctx.imageSmoothingQuality = "high";
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
  }
  const pad = Math.round((size * padPct) / 100);
  const box = Math.max(1, size - pad * 2);
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;

  if (fit === "cover") {
    const scale = Math.max(box / iw, box / ih);
    const sw = box / scale;
    const sh = box / scale;
    ctx.drawImage(
      img,
      (iw - sw) / 2,
      (ih - sh) / 2,
      sw,
      sh,
      pad,
      pad,
      box,
      box,
    );
  } else {
    const scale = Math.min(box / iw, box / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(img, pad + (box - dw) / 2, pad + (box - dh) / 2, dw, dh);
  }
  return canvas;
}

// Boro canvas theke chhoto size e dhape dhape (half kore) namano, jate 16px e blur/jagged na hoy
export function downscale(
  master: HTMLCanvasElement,
  size: number,
): HTMLCanvasElement {
  let cur = master;
  while (cur.width / 2 >= size) {
    const c = document.createElement("canvas");
    c.width = c.height = Math.round(cur.width / 2);
    const ctx = c.getContext("2d");
    if (!ctx) break;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(cur, 0, 0, c.width, c.height);
    cur = c;
  }
  if (cur.width === size) return cur;
  const out = document.createElement("canvas");
  out.width = out.height = size;
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("Your browser can't process images here.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(cur, 0, 0, size, size);
  return out;
}

// Live preview er data URL gulo
export function renderPreviews(
  img: HTMLImageElement,
  style: IconStyle,
): PreviewMap {
  const master = renderIcon(
    img,
    MASTER_SIZE,
    style.fit,
    style.bg,
    style.padding,
  );
  const out: PreviewMap = {};
  for (const s of [...PREVIEW_SIZES, PREVIEW_MAIN]) {
    out[s] = downscale(master, s).toDataURL("image/png");
  }
  return out;
}

interface BuildOptions {
  /** style.bg er poriborte ei background (jemon Apple icon e shada) */
  forceBg?: string;
  onStep?: (size: number, i: number, total: number) => void;
}

// Shob size ekbar master theke baniye PNG blob list dey
export async function buildIconBlobs(
  img: HTMLImageElement,
  sizes: number[],
  style: IconStyle,
  { forceBg, onStep }: BuildOptions = {},
): Promise<SizedBlob[]> {
  const master = renderIcon(
    img,
    MASTER_SIZE,
    style.fit,
    forceBg ?? style.bg,
    style.padding,
  );
  const results: SizedBlob[] = [];
  for (let i = 0; i < sizes.length; i++) {
    const size = sizes[i];
    onStep?.(size, i, sizes.length);
    await tick();
    const blob = await canvasToBlob(downscale(master, size), "image/png");
    results.push({ size, blob });
  }
  return results;
}
