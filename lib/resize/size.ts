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

import type { NaturalSize } from "@/types/resize";
import { MAX_DIM, MAX_PIXELS } from "./constants";

export const clamp = (v: number, lo: number, hi: number) =>
  Math.min(Math.max(v, lo), hi);

// Typing er somoy 0 / khali allow kori, download e validate hoy
export const parseDimension = (raw: string) =>
  clamp(Math.round(Number(raw) || 0), 0, MAX_DIM);

export function scaledSize(natural: NaturalSize, pct: number) {
  return {
    w: clamp(Math.round((natural.w * pct) / 100), 1, MAX_DIM),
    h: clamp(Math.round((natural.h * pct) / 100), 1, MAX_DIM),
  };
}

// Scale chip active kina (width/height ekdom oi scale er shoman hole)
export function isScaleActive(
  width: number,
  height: number,
  natural: NaturalSize,
  pct: number,
) {
  return (
    width === Math.round((natural.w * pct) / 100) &&
    height === Math.round((natural.h * pct) / 100)
  );
}

export function getSizeStatus(
  width: number,
  height: number,
  natural: NaturalSize | null,
) {
  const valid = width >= 1 && height >= 1;
  const tooBig = width * height > MAX_PIXELS;
  const upscaling =
    !!natural && valid && (width > natural.w || height > natural.h);
  return { valid, tooBig, upscaling };
}
