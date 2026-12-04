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

import type { PreviewMap } from "@/types/favicon";
import { MASTER_SIZE, PREVIEW_MAIN } from "@/lib/favicon/constants";
import BrowserTabMock from "./BrowserTabMock";
import SizeThumbs from "./SizeThumbs";

interface Props {
  fileName: string;
  width: number;
  height: number;
  previews: PreviewMap;
  smallSource: boolean;
}

export default function PreviewCard({
  fileName,
  width,
  height,
  previews,
  smallSource,
}: Props) {
  return (
    <div className="sz-card min-w-0 p-4 sm:p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="sz-label mb-1">Preview</p>
          <p className="text-sm font-bold text-paper truncate max-w-[220px] sm:max-w-sm">
            {fileName}
          </p>
        </div>
        <span className="sz-badge shrink-0">
          {width} × {height}px
        </span>
      </div>

      <div className="sz-media checkerboard flex items-center justify-center p-6">
        <img
          src={previews[PREVIEW_MAIN]}
          alt={`Favicon preview at ${PREVIEW_MAIN} pixels`}
          width={PREVIEW_MAIN}
          height={PREVIEW_MAIN}
          className="max-w-full"
          style={{ width: PREVIEW_MAIN, height: PREVIEW_MAIN }}
        />
      </div>

      {/* Browser tab mock + real sizes */}
      <div className="flex flex-wrap items-end justify-center gap-x-6 gap-y-4">
        <BrowserTabMock src={previews[32]} />
        <SizeThumbs previews={previews} />
      </div>

      {smallSource && (
        <p className="sz-hint text-center">
          Your image is {width} × {height}px. Larger sizes will look soft. Use{" "}
          {MASTER_SIZE} × {MASTER_SIZE}px or more for the best result.
        </p>
      )}
    </div>
  );
}
