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

import type { NaturalSize, ResizeMode } from "@/types/resize";

interface Props {
  previewUrl: string;
  naturalSize: NaturalSize;
  width: number;
  height: number;
  safeWidth: number;
  safeHeight: number;
  maxPreviewH: number;
  mode: ResizeMode;
}

export default function ResizePreview({
  previewUrl,
  naturalSize,
  width,
  height,
  safeWidth,
  safeHeight,
  maxPreviewH,
  mode,
}: Props) {
  return (
    <div className="sz-card min-w-0 p-4 sm:p-5 space-y-4">
      <div className="flex justify-center">
        <div
          className="sz-media checkerboard transition-all duration-200"
          style={{
            aspectRatio: `${safeWidth} / ${safeHeight}`,
            // Height ar width duitar moddhe jeta age lage oi limit
            width: `min(100%, ${(maxPreviewH * safeWidth) / safeHeight}px)`,
          }}
        >
          <img
            src={previewUrl}
            alt="Preview"
            className={`w-full h-full ${
              mode === "crop" ? "object-cover" : "object-fill"
            }`}
          />
        </div>
      </div>

      <p className="flex items-center justify-center flex-wrap gap-x-2 gap-y-1 text-center">
        <span className="sz-hint">
          Original: {naturalSize.w} × {naturalSize.h}px
        </span>
        <span className="sz-badge">
          → {width} × {height}px
        </span>
      </p>
    </div>
  );
}
