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

import type { DragMode, Rect } from "@/types/crop";
import { HANDLES } from "@/lib/crop/constants";
import GridLines from "./GridLines";

interface Props {
  rect: Rect;
  displayScale: number;
  radius: number;
  onStartDrag: (e: React.PointerEvent, mode: DragMode) => void;
}

// Crop box — baire ta box-shadow diye dim kora hoy
export default function CropBox({
  rect,
  displayScale,
  radius,
  onStartDrag,
}: Props) {
  return (
    <div
      onPointerDown={(e) => onStartDrag(e, "move")}
      className="absolute cursor-move border-2 border-white"
      style={{
        left: rect.x * displayScale,
        top: rect.y * displayScale,
        width: rect.w * displayScale,
        height: rect.h * displayScale,
        borderRadius: (Math.min(rect.w, rect.h) * displayScale * radius) / 100,
        boxShadow: "0 0 0 9999px rgba(14, 12, 31, 0.6)",
      }}
    >
      <div className="pointer-events-none absolute inset-0">
        <GridLines />
      </div>

      {HANDLES.map((h) => (
        <div
          key={h.id}
          onPointerDown={(e) => onStartDrag(e, h.id)}
          className="absolute flex h-8 w-8 items-center justify-center"
          style={{
            left: h.left,
            top: h.top,
            transform: "translate(-50%, -50%)",
            cursor: h.cursor,
          }}
          aria-label={`Resize ${h.id}`}
        >
          <span
            className="block h-4 w-4 rounded-full border-2 border-white shadow-[var(--shadow-pop)]"
            style={{ background: "var(--brand-gradient)" }}
          />
        </div>
      ))}
    </div>
  );
}
