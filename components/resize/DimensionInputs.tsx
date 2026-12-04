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

import { ArrowLeftRight } from "lucide-react";
import { MAX_DIM } from "@/lib/resize/constants";

interface Props {
  width: number;
  height: number;
  onWidthChange: (raw: string) => void;
  onHeightChange: (raw: string) => void;
  onSwap: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export default function DimensionInputs({
  width,
  height,
  onWidthChange,
  onHeightChange,
  onSwap,
  onKeyDown,
}: Props) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
      <label className="flex flex-col gap-2">
        <span className="sz-label">Width (px)</span>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_DIM}
          value={width || ""}
          onChange={(e) => onWidthChange(e.target.value)}
          onKeyDown={onKeyDown}
          aria-invalid={width < 1}
          className="sz-input"
        />
      </label>
      <button
        onClick={onSwap}
        className="sz-btn sz-btn-secondary sz-btn-sm mb-1"
        aria-label="Swap width and height"
        title="Swap width and height"
      >
        <ArrowLeftRight size={14} />
      </button>
      <label className="flex flex-col gap-2">
        <span className="sz-label">Height (px)</span>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_DIM}
          value={height || ""}
          onChange={(e) => onHeightChange(e.target.value)}
          onKeyDown={onKeyDown}
          aria-invalid={height < 1}
          className="sz-input"
        />
      </label>
    </div>
  );
}
