"use client";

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

import { Copy, Crop, Download } from "lucide-react";
import type { CropEditor } from "@/hooks/crop/useCropEditor";
import { formatBytes } from "@/lib/imageCompress";

// Sidebar er niche: result preview + Crop / Download / Copy / Start over
export default function ResultFooter({ editor }: { editor: CropEditor }) {
  const { exp, reset } = editor;

  return (
    <div className="space-y-3 border-t border-black/10 pt-4 dark:border-white/10">
      {exp.resultUrl && (
        <div className="flex items-center gap-3">
          <div className="sz-media checkerboard h-20 w-20 shrink-0 overflow-hidden rounded-xl">
            <img
              src={exp.resultUrl}
              alt="Cropped result"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="sz-label">Result</p>
            <p className="sz-hint">
              {exp.resultBlob && formatBytes(exp.resultBlob.size)}
              {exp.resultDims &&
                ` · ${exp.resultDims.w} × ${exp.resultDims.h} px`}
            </p>
          </div>
        </div>
      )}
      <p className="sz-hint text-center min-h-5" role="status">
        {exp.notice}
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={exp.runCrop}
          disabled={exp.processing || !exp.canCrop}
          className={`sz-btn ${exp.resultBlob ? "sz-btn-secondary" : "sz-btn-primary"}`}
        >
          <Crop size={17} />
          {exp.processing ? "Cropping…" : "Crop"}
        </button>
        {exp.resultBlob && (
          <button onClick={exp.download} className="sz-btn sz-btn-primary">
            <Download size={17} />
            Download
          </button>
        )}
        {exp.resultBlob && exp.canCopy && (
          <button onClick={exp.copy} className="sz-btn sz-btn-secondary">
            <Copy size={17} />
            Copy
          </button>
        )}
        <button onClick={reset} className="sz-btn sz-btn-ghost">
          Start over
        </button>
      </div>
    </div>
  );
}
