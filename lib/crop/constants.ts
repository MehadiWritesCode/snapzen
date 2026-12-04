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

import type { AspectOption, FormatOption, HandleDef } from "@/types/crop";

export const MIN_SIZE = 24; // natural px — er cheye chhoto crop kora jabe na
export const MAX_ZOOM = 16;
export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB
export const MAX_OUTPUT_PIXELS = 100_000_000; // canvas crash theke bachar jonno
export const HISTORY_LIMIT = 60;

export const FORMATS: FormatOption[] = [
  { key: "png", label: "PNG", mime: "image/png", ext: "png" },
  { key: "jpeg", label: "JPG", mime: "image/jpeg", ext: "jpg" },
  { key: "webp", label: "WebP", mime: "image/webp", ext: "webp" },
];

export const MAX_SIDES: { value: number; label: string }[] = [
  { value: 0, label: "Original" },
  { value: 2048, label: "2048 px" },
  { value: 1024, label: "1024 px" },
  { value: 512, label: "512 px" },
];

export const HANDLES: HandleDef[] = [
  { id: "nw", left: "0%", top: "0%", cursor: "nwse-resize" },
  { id: "n", left: "50%", top: "0%", cursor: "ns-resize" },
  { id: "ne", left: "100%", top: "0%", cursor: "nesw-resize" },
  { id: "e", left: "100%", top: "50%", cursor: "ew-resize" },
  { id: "se", left: "100%", top: "100%", cursor: "nwse-resize" },
  { id: "s", left: "50%", top: "100%", cursor: "ns-resize" },
  { id: "sw", left: "0%", top: "100%", cursor: "nesw-resize" },
  { id: "w", left: "0%", top: "50%", cursor: "ew-resize" },
];

export const SHAPES: { key: string; label: string }[] = [
  { key: "rect", label: "Rectangle" },
  { key: "custom", label: "Custom (dots)" },
  { key: "star", label: "Star" },
  { key: "triangle", label: "Triangle" },
  { key: "hexagon", label: "Hexagon" },
  { key: "diamond", label: "Diamond" },
];

export const CORNER_PRESETS: { label: string; value: number }[] = [
  { label: "Square", value: 0 },
  { label: "Soft", value: 10 },
  { label: "Rounded", value: 25 },
];

export const PANEL_TABS = [
  { key: "crop", label: "Crop" },
  { key: "export", label: "Export" },
] as const;

export const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

// "Original" ratio image er size er upor nirbhor kore, tai function
export function getAspects(W: number, H: number): AspectOption[] {
  return [
    { key: "free", label: "Free", ratio: null },
    { key: "orig", label: "Original", ratio: W / H },
    { key: "1:1", label: "1:1", ratio: 1 },
    { key: "4:3", label: "4:3", ratio: 4 / 3 },
    { key: "3:4", label: "3:4", ratio: 3 / 4 },
    { key: "16:9", label: "16:9", ratio: 16 / 9 },
    { key: "9:16", label: "9:16", ratio: 9 / 16 },
  ];
}
