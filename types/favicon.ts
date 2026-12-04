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

export type Fit = "contain" | "cover";
export type BgMode = "transparent" | "white" | "black" | "custom";
export type FaviconPanelKey = "style" | "export";

// Icon kemon dekhabe — preview ar export duto-ei ekoi style use kore
export interface IconStyle {
  fit: Fit;
  /** null = transparent */
  bg: string | null;
  /** 0..30 (% of size) */
  padding: number;
}

export interface SizedBlob {
  size: number;
  blob: Blob;
}

export type PreviewMap = Record<number, string>;
