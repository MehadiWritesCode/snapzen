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

import type { Pt } from "@/types/crop";

interface Props {
  points: Pt[];
  selected: number | null;
  displayScale: number;
  dispW: number;
  dispH: number;
  onPointDown: (e: React.PointerEvent, index: number) => void;
  onPointRemove: (index: number) => void;
}

// Custom shape — dot + line overlay
export default function CustomShapeOverlay({
  points,
  selected,
  displayScale,
  dispW,
  dispH,
  onPointDown,
  onPointRemove,
}: Props) {
  const polyD =
    points
      .map(
        (p, i) =>
          `${i === 0 ? "M" : "L"}${p.x * displayScale} ${p.y * displayScale}`,
      )
      .join(" ") + " Z";

  return (
    <>
      <svg
        className="pointer-events-none absolute inset-0"
        width={dispW}
        height={dispH}
      >
        {points.length >= 3 ? (
          <>
            <path
              fillRule="evenodd"
              fill="rgba(14, 12, 31, 0.6)"
              d={`M0 0H${dispW}V${dispH}H0Z ${polyD}`}
            />
            <path d={polyD} fill="none" stroke="white" strokeWidth={2} />
          </>
        ) : (
          points.length === 2 && (
            <line
              x1={points[0].x * displayScale}
              y1={points[0].y * displayScale}
              x2={points[1].x * displayScale}
              y2={points[1].y * displayScale}
              stroke="white"
              strokeWidth={2}
            />
          )
        )}
      </svg>
      {points.map((p, i) => (
        <div
          key={i}
          onPointerDown={(e) => onPointDown(e, i)}
          onDoubleClick={() => onPointRemove(i)}
          className="absolute flex h-8 w-8 cursor-grab items-center justify-center"
          style={{
            left: p.x * displayScale,
            top: p.y * displayScale,
            transform: "translate(-50%, -50%)",
          }}
          aria-label={`Dot ${i + 1}`}
          aria-current={selected === i}
        >
          <span
            className="block rounded-full border-2 border-white shadow-[var(--shadow-pop)] transition-transform"
            style={{
              width: 16,
              height: 16,
              transform: selected === i ? "scale(1.4)" : undefined,
              background: "var(--brand-gradient)",
            }}
          />
        </div>
      ))}
    </>
  );
}
