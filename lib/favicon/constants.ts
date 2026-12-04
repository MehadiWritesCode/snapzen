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

import type { BgMode, Fit } from "@/types/favicon";

export const ICO_SIZES = [16, 32, 48, 64];

export const PNG_SIZES = [
  16, 24, 32, 48, 57, 60, 72, 76, 96, 114, 120, 144, 152, 167, 180, 192, 256,
  384, 512,
];

export const MASTER_SIZE = 512; // shob size ei master theke chhoto kora hoy
export const PREVIEW_SIZES = [16, 32, 64, 180];
export const PREVIEW_MAIN = 256;
export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB

export const PANEL_TABS = [
  { key: "style", label: "Style" },
  { key: "export", label: "Export" },
] as const;

export const FIT_OPTIONS: { key: Fit; label: string }[] = [
  { key: "contain", label: "Fit whole image" },
  { key: "cover", label: "Fill (crop edges)" },
];

export const BG_OPTIONS: { key: BgMode; label: string }[] = [
  { key: "transparent", label: "Transparent" },
  { key: "white", label: "White" },
  { key: "black", label: "Black" },
  { key: "custom", label: "Custom" },
];

export const SNIPPET = `<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
`;

export const MANIFEST = JSON.stringify(
  {
    name: "",
    short_name: "",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    theme_color: "#ffffff",
    background_color: "#ffffff",
    display: "standalone",
  },
  null,
  2,
);
