"use client";

/*
 * Snapzen - <one-line project description>
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { RotateCcw } from "lucide-react";
import type { ResizeEditor } from "@/hooks/useResizeEditor";
import { MODE_OPTIONS, PRESETS, SCALES } from "@/lib/resize/constants";
import { isScaleActive } from "@/lib/resize/size";
import Chip from "@/components/ui/Chip";
import DimensionInputs from "./DimensionInputs";
import SizeWarnings from "./SizeWarnings";

// Sidebar "Size" tab: mode, scale, presets, width/height
export default function SizePanel({ editor }: { editor: ResizeEditor }) {
  const {
    naturalSize,
    mode,
    setMode,
    width,
    height,
    applyScale,
    applyPreset,
    handleWidthChange,
    handleHeightChange,
    swap,
    onInputKeyDown,
    lockAspect,
    setLockAspect,
    resetSize,
    valid,
    tooBig,
    upscaling,
  } = editor;

  if (!naturalSize) return null;

  return (
    <>
      <div>
        <p className="sz-label mb-3">Mode</p>
        <div className="flex flex-wrap gap-2">
          {MODE_OPTIONS.map((o) => (
            <Chip
              key={o.key}
              active={mode === o.key}
              onClick={() => setMode(o.key)}
            >
              {o.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="sz-label mb-3">Scale</p>
        <div className="flex flex-wrap gap-2">
          {SCALES.map((pct) => (
            <Chip
              key={pct}
              active={isScaleActive(width, height, naturalSize, pct)}
              onClick={() => applyScale(pct)}
            >
              {pct}%
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="sz-label mb-3">Quick presets</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Chip
              key={p.label}
              active={width === p.width && height === p.height}
              onClick={() => applyPreset(p)}
            >
              {p.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <DimensionInputs
          width={width}
          height={height}
          onWidthChange={handleWidthChange}
          onHeightChange={handleHeightChange}
          onSwap={swap}
          onKeyDown={onInputKeyDown}
        />

        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label className="flex items-center gap-3 cursor-pointer w-fit">
            <input
              type="checkbox"
              checked={lockAspect}
              onChange={(e) => setLockAspect(e.target.checked)}
            />
            <span className="sz-label">Lock aspect ratio</span>
          </label>
          <button
            onClick={resetSize}
            className="sz-btn sz-btn-ghost sz-btn-sm"
          >
            <RotateCcw size={14} />
            Original size
          </button>
        </div>

        <SizeWarnings valid={valid} tooBig={tooBig} upscaling={upscaling} />
      </div>
    </>
  );
}
