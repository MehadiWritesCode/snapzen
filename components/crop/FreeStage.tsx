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

import type { CropEditor } from "@/hooks/crop/useCropEditor";
import CropBox from "./CropBox";
import CustomShapeOverlay from "./CustomShapeOverlay";

// "Free resize" + custom (dots) mode er stage
export default function FreeStage({ editor }: { editor: CropEditor }) {
  const {
    img,
    stageRef,
    dispW,
    dispH,
    displayScale,
    isCustom,
    rect,
    radius,
    points,
    selected,
    onStageDown,
    onPointerMove,
    endDrag,
    startDrag,
    startPointDrag,
    removePoint,
  } = editor;

  if (!img) return null;

  return (
    <div
      ref={stageRef}
      className="relative overflow-hidden touch-none select-none checkerboard rounded-2xl"
      style={{
        width: dispW,
        height: dispH,
        cursor: isCustom ? "crosshair" : undefined,
      }}
      onPointerDown={isCustom ? onStageDown : undefined}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <img
        src={img.src}
        alt="Crop preview"
        draggable={false}
        className="absolute inset-0 w-full h-full max-w-none pointer-events-none"
      />

      {!isCustom && (
        <CropBox
          rect={rect}
          displayScale={displayScale}
          radius={radius}
          onStartDrag={startDrag}
        />
      )}

      {isCustom && (
        <CustomShapeOverlay
          points={points}
          selected={selected}
          displayScale={displayScale}
          dispW={dispW}
          dispH={dispH}
          onPointDown={startPointDrag}
          onPointRemove={removePoint}
        />
      )}
    </div>
  );
}
