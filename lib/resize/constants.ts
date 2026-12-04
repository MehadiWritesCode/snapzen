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

import type { FormatOption, Format, Preset, ResizeMode } from "@/types/resize";

export const PRESETS: Preset[] = [
  { label: "Instagram Post", width: 1080, height: 1080 },
  { label: "Instagram Story", width: 1080, height: 1920 },
  { label: "Facebook Cover", width: 820, height: 312 },
  { label: "Twitter/X Post", width: 1600, height: 900 },
  { label: "LinkedIn Post", width: 1200, height: 627 },
  { label: "YouTube Thumbnail", width: 1280, height: 720 },
];

export const SCALES = [25, 50, 75, 100, 200];

export const FORMATS: FormatOption[] = [
  { key: "png", label: "PNG", mime: "image/png", ext: "png" },
  { key: "jpeg", label: "JPG", mime: "image/jpeg", ext: "jpg" },
  { key: "webp", label: "WebP", mime: "image/webp", ext: "webp" },
];

export const FORMAT_HINTS: Record<Format, string> = {
  png: "PNG keeps full quality and transparency.",
  jpeg: "JPG makes smaller files. Transparent areas become white.",
  webp: "WebP makes small files and keeps transparency.",
};

export const MODE_OPTIONS: { key: ResizeMode; label: string }[] = [
  { key: "stretch", label: "Stretch" },
  { key: "crop", label: "Fit (crop)" },
];

export const PANEL_TABS = [
  { key: "size", label: "Size" },
  { key: "export", label: "Export" },
] as const;

export const MAX_DIM = 16384; // browser canvas er common limit
export const MAX_PIXELS = 100_000_000;
export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB
