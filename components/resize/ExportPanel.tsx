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

import type { ResizeEditor } from "@/hooks/resize/useResizeEditor";
import { FORMATS, FORMAT_HINTS } from "@/lib/resize/constants";
import Chip from "@/components/ui/Chip";

// Sidebar "Export" tab: format + quality
export default function ExportPanel({ editor }: { editor: ResizeEditor }) {
  const { exp } = editor;

  return (
    <>
      <div>
        <p className="sz-label mb-3">Format</p>
        <div className="flex flex-wrap gap-2">
          {FORMATS.map((f) => (
            <Chip
              key={f.key}
              active={exp.format === f.key}
              onClick={() => exp.changeFormat(f.key)}
            >
              {f.label}
            </Chip>
          ))}
        </div>
      </div>

      {exp.format !== "png" && (
        <label className="flex flex-col gap-3">
          <span className="sz-label flex items-center justify-between">
            Quality
            <span className="sz-badge">{exp.quality}%</span>
          </span>
          <input
            type="range"
            min={40}
            max={100}
            step={1}
            value={exp.quality}
            onChange={(e) => exp.changeQuality(Number(e.target.value))}
            aria-label="Export quality"
          />
        </label>
      )}

      <p className="sz-hint">{FORMAT_HINTS[exp.format]}</p>
    </>
  );
}
