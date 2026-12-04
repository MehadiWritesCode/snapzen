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

export interface Preset {
  label: string;
  width: number;
  height: number;
}

export type ResizeMode = "stretch" | "crop";
export type Format = "png" | "jpeg" | "webp";
export type ResizePanelKey = "size" | "export";

export interface FormatOption {
  key: Format;
  label: string;
  mime: string;
  ext: string;
}

export interface NaturalSize {
  w: number;
  h: number;
}
