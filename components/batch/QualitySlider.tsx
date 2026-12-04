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
  /** 0.1 .. 1 */
  value: number;
  onChange: (v: number) => void;
}

export default function QualitySlider({ value, onChange }: Props) {
  return (
    <label className="flex flex-col gap-3">
      <span className="sz-label flex items-center justify-between">
        Quality
        <span className="sz-badge">{Math.round(value * 100)}%</span>
      </span>
      <input
        type="range"
        min={0.1}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Quality"
      />
    </label>
  );
}
