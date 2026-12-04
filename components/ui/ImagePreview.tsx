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

import Image from "next/image";

interface ImagePreviewProps {
  originalUrl?: string | null;
  resultUrl?: string | null;
  // Selected background color. null/undefined = transparent (checkerboard)
  background?: string | null;
}

export default function ImagePreview({
  originalUrl,
  resultUrl,
  background = null,
}: ImagePreviewProps) {
  return (
    <div className="grid sm:grid-cols-2 gap-4 w-full">
      <div className="sz-card p-3">
        <div className="flex items-center gap-2 px-2 pt-1 pb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-paper-soft/40" />
          <p className="text-sm font-bold text-paper-soft">Before</p>
        </div>
        <div className="relative aspect-square bg-ink rounded-2xl overflow-hidden">
          {originalUrl ? (
            <Image
              src={originalUrl}
              alt="Original image"
              fill
              unoptimized
              className="object-contain"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-paper-soft/60">
              No image yet
            </div>
          )}
        </div>
      </div>

      <div className="sz-card p-3 ring-2 ring-accent/30">
        <div className="flex items-center gap-2 px-2 pt-1 pb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-[image:var(--brand-gradient)]" />
          <p className="text-sm font-bold text-accent">After — cutout</p>
        </div>
        <div
          className={`relative aspect-square rounded-2xl overflow-hidden transition-colors ${
            background ? "" : "checkerboard"
          }`}
          style={background ? { backgroundColor: background } : undefined}
        >
          {resultUrl ? (
            <Image
              src={resultUrl}
              alt="Image with the background removed"
              fill
              unoptimized
              className="object-contain"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-paper-soft/60">
              Result will appear here
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
