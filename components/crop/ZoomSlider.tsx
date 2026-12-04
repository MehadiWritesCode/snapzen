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

interface Props {
  zoomLevel: number;
  /** 0..1 */
  value: number;
  onPointerDown: () => void;
  onChange: (t: number) => void;
}

export default function ZoomSlider({
  zoomLevel,
  value,
  onPointerDown,
  onChange,
}: Props) {
  return (
    <label className="flex flex-col gap-3">
      <span className="sz-label flex items-center justify-between">
        Zoom
        <span className="sz-badge">{zoomLevel.toFixed(1)}×</span>
      </span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.001}
        value={value}
        onPointerDown={onPointerDown}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Zoom"
      />
    </label>
  );
}
