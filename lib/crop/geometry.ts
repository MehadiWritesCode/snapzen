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

import type { Handle, Pt, Rect, ZoomFrame } from "@/types/crop";
import { MAX_ZOOM, MIN_SIZE } from "./constants";

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(Math.max(v, lo), hi);

// Handle drag korle notun rect ber kore. ratio thakle (w/h) oi ratio lock thake.
export function resizeRect(
  start: Rect,
  id: Handle,
  dx: number,
  dy: number,
  ratio: number | null,
  W: number,
  H: number,
): Rect {
  const min = Math.min(MIN_SIZE, W, H);
  let left = start.x;
  let right = start.x + start.w;
  let top = start.y;
  let bottom = start.y + start.h;

  if (id.includes("w")) left = clamp(start.x + dx, 0, right - min);
  if (id.includes("e")) right = clamp(right + dx, left + min, W);
  if (id.includes("n")) top = clamp(start.y + dy, 0, bottom - min);
  if (id.includes("s")) bottom = clamp(bottom + dy, top + min, H);

  if (!ratio) return { x: left, y: top, w: right - left, h: bottom - top };

  const isCorner = id.length === 2;

  if (isCorner) {
    // Opposite corner anchor thake, baki ta ratio onujayi
    const ax = id.includes("w") ? start.x + start.w : start.x;
    const ay = id.includes("n") ? start.y + start.h : start.y;
    let w = right - left;
    let h = bottom - top;
    if (w / ratio > h) h = w / ratio;
    else w = h * ratio;

    const maxW = id.includes("w") ? ax : W - ax;
    const maxH = id.includes("n") ? ay : H - ay;
    if (w > maxW) {
      w = maxW;
      h = w / ratio;
    }
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return {
      x: id.includes("w") ? ax - w : ax,
      y: id.includes("n") ? ay - h : ay,
      w,
      h,
    };
  }

  if (id === "e" || id === "w") {
    // Width bodlay, height ratio onujayi, vertically center e thake
    const ax = id === "e" ? start.x : start.x + start.w;
    const cy = start.y + start.h / 2;
    let w = right - left;
    const maxW = id === "e" ? W - ax : ax;
    const maxH = 2 * Math.min(cy, H - cy);
    w = Math.min(w, maxW);
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return { x: id === "e" ? ax : ax - w, y: cy - h / 2, w, h };
  }

  // "n" ba "s" — height bodlay, width ratio onujayi, horizontally center e thake
  const ay = id === "s" ? start.y : start.y + start.h;
  const cx = start.x + start.w / 2;
  let h = bottom - top;
  const maxH = id === "s" ? H - ay : ay;
  const maxW = 2 * Math.min(cx, W - cx);
  h = Math.min(h, maxH);
  let w = h * ratio;
  if (w > maxW) {
    w = maxW;
    h = w / ratio;
  }
  return { x: cx - w / 2, y: id === "s" ? ay : ay - h, w, h };
}

// Preset shape er dot gulo image er majhkhane banay (natural px e)
export function presetPoints(key: string, W: number, H: number): Pt[] {
  const cx = W / 2;
  const cy = H / 2;
  const R = Math.min(W, H) * 0.42;
  const at = (deg: number, r: number): Pt => {
    const a = (deg * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };
  const poly = (n: number) =>
    Array.from({ length: n }, (_, i) => at(-90 + (360 / n) * i, R));

  if (key === "star")
    return Array.from({ length: 10 }, (_, i) =>
      at(-90 + 36 * i, i % 2 === 0 ? R : R * 0.4),
    );
  if (key === "triangle") return poly(3);
  if (key === "hexagon") return poly(6);
  if (key === "diamond") return poly(4);
  return [];
}

export function polyBounds(pts: Pt[]): Rect {
  if (!pts.length) return { x: 0, y: 0, w: 1, h: 1 };
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return {
    x,
    y,
    w: Math.max(1, Math.max(...xs) - x),
    h: Math.max(1, Math.max(...ys) - y),
  };
}

export function distToSegment(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t =
    len2 === 0 ? 0 : clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / len2, 0, 1);
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

// Custom mode e click korle notun dot ta kothay dhukbe (line er kache hole majhkhane)
// px/py = stage er bhitorer display pixel
export function findInsertIndex(
  points: Pt[],
  px: number,
  py: number,
  displayScale: number,
): number {
  let insertAt = points.length;
  if (points.length >= 2) {
    const n = points.length;
    const segs = n >= 3 ? n : 1;
    let best = 12; // line er koto px kache click korle insert hobe
    for (let i = 0; i < segs; i++) {
      const a = points[i];
      const b = points[(i + 1) % n];
      const d = distToSegment(
        { x: px, y: py },
        { x: a.x * displayScale, y: a.y * displayScale },
        { x: b.x * displayScale, y: b.y * displayScale },
      );
      if (d < best) {
        best = d;
        insertAt = i + 1;
      }
    }
  }
  return insertAt;
}

// Crop rect ke zoom kore (f > 1 = bortho/zoom out, f < 1 = chhoto/zoom in).
// Aspect ratio same thake, image er bairey jay na. anchor dile oi point ta
// frame er bhitore ekoi jaygay thake (cursor-e zoom), nahole center e.
export function scaleRect(
  prev: Rect,
  f: number,
  W: number,
  H: number,
  anchor?: Pt,
): Rect {
  const ratio = prev.w / prev.h;
  const maxW = Math.min(W, H * ratio);
  const minW = Math.min(
    maxW,
    Math.max(MIN_SIZE, MIN_SIZE * ratio, maxW / MAX_ZOOM),
  );
  const w = clamp(prev.w * f, minW, maxW);
  const h = w / ratio;
  let x: number;
  let y: number;
  if (anchor) {
    const k = w / prev.w;
    x = anchor.x - (anchor.x - prev.x) * k;
    y = anchor.y - (anchor.y - prev.y) * k;
  } else {
    x = prev.x + prev.w / 2 - w / 2;
    y = prev.y + prev.h / 2 - h / 2;
  }
  return { x: clamp(x, 0, W - w), y: clamp(y, 0, H - h), w, h };
}

// Shuru te image er majhkhane 80% box
export function initialRect(image: HTMLImageElement): Rect {
  const w = image.naturalWidth * 0.8;
  const h = image.naturalHeight * 0.8;
  return {
    x: (image.naturalWidth - w) / 2,
    y: (image.naturalHeight - h) / 2,
    w,
    h,
  };
}

// Zoom & move mode: frame viewport er majhe fixed, image rect onujayi sorbe
export function getZoomFrame(
  rect: Rect,
  W: number,
  H: number,
  wrapW: number,
  maxStageH: number,
): ZoomFrame {
  const vw = Math.max(0, wrapW);
  const vh = Math.min(maxStageH, vw);
  const frameRatio = rect.w / rect.h;
  const maxFw = Math.max(1, vw - 48);
  const maxFh = Math.max(1, vh - 48);
  let Fw = maxFw;
  let Fh = Fw / frameRatio;
  if (Fh > maxFh) {
    Fh = maxFh;
    Fw = Fh * frameRatio;
  }
  return {
    vw,
    vh,
    Fx: (vw - Fw) / 2,
    Fy: (vh - Fh) / 2,
    Fw,
    Fh,
    zoomCs: Fw / rect.w,
    zoomLevel: clamp(Math.min(W, H * frameRatio) / rect.w, 1, MAX_ZOOM),
  };
}
