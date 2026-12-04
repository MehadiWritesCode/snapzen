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

import JSZip from "jszip";
import type { IconStyle } from "@/types/favicon";
import { createIco } from "@/lib/icoEncoder";
import { ICO_SIZES, MANIFEST, PNG_SIZES, SNIPPET } from "./constants";
import { buildIconBlobs } from "./render";

type Progress = (msg: string) => void;

export async function makeIco(img: HTMLImageElement, style: IconStyle) {
  return createIco(await buildIconBlobs(img, ICO_SIZES, style));
}

export async function makePngSetZip(
  img: HTMLImageElement,
  style: IconStyle,
  onProgress: Progress,
): Promise<Blob> {
  const zip = new JSZip();
  const sized = await buildIconBlobs(img, PNG_SIZES, style, {
    onStep: (s, i, n) => onProgress(`Generating ${s}×${s}px… (${i + 1}/${n})`),
  });
  for (const { size, blob } of sized) {
    zip.file(`favicon-${size}x${size}.png`, blob);
  }
  onProgress("Packing your PNG files…");
  return zip.generateAsync({ type: "blob" });
}

// Full package: ico + dorkari png + apple icon + manifest + html snippet
export async function makePackageZip(
  img: HTMLImageElement,
  style: IconStyle,
  onProgress: Progress,
): Promise<Blob> {
  const zip = new JSZip();
  const main = await buildIconBlobs(img, [16, 32, 192, 512], style, {
    onStep: (s, i, n) => onProgress(`Generating ${s}×${s}px… (${i + 1}/${n})`),
  });
  const bySize = new Map(main.map((m) => [m.size, m.blob]));
  zip.file("favicon-16x16.png", bySize.get(16)!);
  zip.file("favicon-32x32.png", bySize.get(32)!);
  zip.file("android-chrome-192x192.png", bySize.get(192)!);
  zip.file("android-chrome-512x512.png", bySize.get(512)!);

  // iOS transparent icon ke kalo dekhay, tai shada background dei
  onProgress("Generating Apple touch icon…");
  const [apple] = await buildIconBlobs(img, [180], style, {
    forceBg: style.bg ? undefined : "#ffffff",
  });
  zip.file("apple-touch-icon.png", apple.blob);

  onProgress("Generating favicon.ico…");
  zip.file("favicon.ico", await makeIco(img, style));

  zip.file("site.webmanifest", MANIFEST);
  zip.file(
    "head.html",
    `<!-- Paste inside <head>. Put every file from this ZIP in your site's public folder. -->\n${SNIPPET}`,
  );

  onProgress("Packing your files…");
  return zip.generateAsync({ type: "blob" });
}
