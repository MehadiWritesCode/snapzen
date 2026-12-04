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

import type { BatchEditor } from "@/hooks/batch/useBatchEditor";
import { COMPRESS_FORMATS, CONVERT_FORMATS } from "@/lib/batch/constants";
import FormatPicker from "./FormatPicker";
import QualitySlider from "./QualitySlider";

// Select kora action er option gulo (resize / compress / convert / remove-bg)
export default function ActionOptions({ editor }: { editor: BatchEditor }) {
  const s = editor.settings;

  if (s.action === "resize") {
    return (
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-2">
          <span className="sz-label">Width (px)</span>
          <input
            type="number"
            min={1}
            value={s.width}
            onChange={(e) => s.setWidth(Number(e.target.value))}
            className="sz-input"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="sz-label">Height (px)</span>
          <input
            type="number"
            min={1}
            value={s.height}
            onChange={(e) => s.setHeight(Number(e.target.value))}
            className="sz-input"
          />
        </label>
      </div>
    );
  }

  if (s.action === "compress") {
    return (
      <>
        <FormatPicker
          label="Format"
          options={COMPRESS_FORMATS}
          value={s.compressFormat}
          onChange={s.setCompressFormat}
        />
        {s.compressFormat !== "image/png" && (
          <QualitySlider value={s.quality} onChange={s.setQuality} />
        )}
      </>
    );
  }

  if (s.action === "convert") {
    return (
      <>
        <FormatPicker
          label="Convert to"
          options={CONVERT_FORMATS}
          value={s.convertFormat}
          onChange={s.setConvertFormat}
        />
        {s.convertFormat !== "image/png" && (
          <QualitySlider value={s.quality} onChange={s.setQuality} />
        )}
      </>
    );
  }

  return (
    <p className="sz-notice">
      Output will be a transparent PNG. The first run downloads the AI model
      (~176MB) — it&apos;s cached after that.
    </p>
  );
}
