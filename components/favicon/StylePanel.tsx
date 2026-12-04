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

import type { FaviconEditor } from "@/hooks/favicon/useFaviconEditor";
import { BG_OPTIONS, FIT_OPTIONS } from "@/lib/favicon/constants";
import Chip from "@/components/ui/Chip";

// Sidebar "Style" tab: fit, background, padding
export default function StylePanel({ editor }: { editor: FaviconEditor }) {
  const {
    fit,
    setFit,
    bgMode,
    setBgMode,
    customColor,
    setCustomColor,
    padding,
    setPadding,
  } = editor;

  return (
    <>
      <div>
        <p className="sz-label mb-3">Fit to square</p>
        <div className="flex flex-wrap gap-2">
          {FIT_OPTIONS.map((o) => (
            <Chip
              key={o.key}
              active={fit === o.key}
              onClick={() => setFit(o.key)}
            >
              {o.label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <p className="sz-label mb-3">Background</p>
        <div className="flex flex-wrap items-center gap-2">
          {BG_OPTIONS.map((b) => (
            <Chip
              key={b.key}
              active={bgMode === b.key}
              onClick={() => setBgMode(b.key)}
            >
              {b.label}
            </Chip>
          ))}
          {bgMode === "custom" && (
            <input
              type="color"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              aria-label="Custom background color"
              className="h-9 w-12 cursor-pointer rounded-lg border border-black/10 bg-transparent p-0.5 dark:border-white/10"
            />
          )}
        </div>
      </div>

      <label className="flex flex-col gap-3">
        <span className="sz-label flex items-center justify-between">
          Padding
          <span className="sz-badge">{padding}%</span>
        </span>
        <input
          type="range"
          min={0}
          max={30}
          step={1}
          value={padding}
          onChange={(e) => setPadding(Number(e.target.value))}
          aria-label="Padding"
        />
      </label>

      <p className="sz-hint">
        Non-square images are no longer stretched. Pick how they fit the square.
      </p>
    </>
  );
}
