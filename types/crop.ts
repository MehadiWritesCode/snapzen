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

// Crop rectangle — shob value image er *natural* pixel e (display pixel na)
export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Pt {
  x: number;
  y: number;
}

// Undo/redo er jonno ekta snapshot
export interface Snap {
  rect: Rect;
  points: Pt[];
}

export type Handle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";
export type DragMode = "move" | "pan" | Handle;
export type Format = "png" | "jpeg" | "webp";
export type ViewMode = "free" | "zoom";
export type PanelKey = "crop" | "export";

export interface FormatOption {
  key: Format;
  label: string;
  mime: string;
  ext: string;
}

export interface AspectOption {
  key: string;
  label: string;
  ratio: number | null;
}

export interface HandleDef {
  id: Handle;
  left: string;
  top: string;
  cursor: string;
}

export interface DragState {
  mode: DragMode;
  startX: number;
  startY: number;
  rect: Rect;
  scale?: number;
}

// Zoom & move mode e fixed frame er geometry
export interface ZoomFrame {
  vw: number;
  vh: number;
  Fx: number;
  Fy: number;
  Fw: number;
  Fh: number;
  /** screen px per image px */
  zoomCs: number;
  zoomLevel: number;
}
