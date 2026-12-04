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

import { Trash2 } from "lucide-react";
import type { CropEditor } from "@/hooks/crop/useCropEditor";
import { CORNER_PRESETS, SHAPES } from "@/lib/crop/constants";
import Chip from "@/components/ui/Chip";

// Sidebar "Crop" tab: shape, control mode, aspect ratio, corners
export default function CropPanel({ editor }: { editor: CropEditor }) {
  const {
    shapeKey,
    selectShape,
    isCustom,
    viewMode,
    setViewMode,
    selected,
    removePoint,
    clearPoints,
    points,
    aspects,
    aspectKey,
    applyAspect,
    radius,
    changeRadius,
    makeCircle,
  } = editor;

  return (
    <>
      {/* Shape */}
      <div className="space-y-3">
        <p className="sz-label">Shape</p>
        <div className="flex flex-wrap gap-2">
          {SHAPES.map((s) => (
            <Chip
              key={s.key}
              active={shapeKey === s.key}
              onClick={() => selectShape(s.key)}
            >
              {s.label}
            </Chip>
          ))}
        </div>

        {!isCustom && (
          <div>
            <p className="sz-label mb-3">Control</p>
            <div className="flex flex-wrap gap-2">
              <Chip
                active={viewMode === "free"}
                onClick={() => setViewMode("free")}
              >
                Free resize
              </Chip>
              <Chip
                active={viewMode === "zoom"}
                onClick={() => setViewMode("zoom")}
              >
                Zoom &amp; move
              </Chip>
            </div>
          </div>
        )}

        {isCustom && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => selected !== null && removePoint(selected)}
              disabled={selected === null}
              className="sz-btn sz-btn-secondary sz-btn-sm"
            >
              <Trash2 size={14} />
              Remove dot
            </button>
            <button
              onClick={clearPoints}
              disabled={!points.length}
              className="sz-btn sz-btn-secondary sz-btn-sm"
            >
              Clear all
            </button>
            <span className="sz-hint">
              {points.length} dot
              {points.length === 1 ? "" : "s"}
              {points.length < 3 && " — add at least 3"}
            </span>
          </div>
        )}
      </div>

      {!isCustom && (
        <>
          {/* Aspect ratio */}
          <div>
            <p className="sz-label mb-3">Aspect ratio</p>
            <div className="flex flex-wrap gap-2">
              {aspects.map((a) => (
                <Chip
                  key={a.key}
                  active={aspectKey === a.key}
                  onClick={() => applyAspect(a.key, a.ratio)}
                >
                  {a.label}
                </Chip>
              ))}
            </div>
          </div>

          {/* Corner radius */}
          <div className="space-y-3">
            <p className="sz-label">Corners</p>
            <div className="flex flex-wrap gap-2">
              {CORNER_PRESETS.map((c) => (
                <Chip
                  key={c.label}
                  active={radius === c.value}
                  onClick={() => changeRadius(c.value)}
                >
                  {c.label}
                </Chip>
              ))}
              <Chip active={radius === 50} onClick={makeCircle}>
                Circle
              </Chip>
            </div>
            <label className="flex flex-col gap-3">
              <span className="sz-label flex items-center justify-between">
                Corner radius
                <span className="sz-badge">{radius}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={50}
                step={1}
                value={radius}
                onChange={(e) => changeRadius(Number(e.target.value))}
                aria-label="Corner radius"
              />
            </label>
          </div>
        </>
      )}
    </>
  );
}
