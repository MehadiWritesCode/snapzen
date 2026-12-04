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
import GridLines from "./GridLines";

// "Zoom & move" mode: frame fixed, image drag/zoom hoy
export default function ZoomStage({ editor }: { editor: CropEditor }) {
  const {
    img,
    stageRef,
    frame,
    rect,
    radius,
    startPan,
    onPointerMove,
    endDrag,
  } = editor;
  const { vw, vh, Fx, Fy, Fw, Fh, zoomCs } = frame;

  if (!img) return null;

  return (
    <div
      ref={stageRef}
      className="relative overflow-hidden touch-none select-none checkerboard rounded-2xl cursor-grab active:cursor-grabbing"
      style={{ width: vw, height: vh }}
      onPointerDown={startPan}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <img
        src={img.src}
        alt="Crop preview"
        draggable={false}
        className="absolute max-w-none pointer-events-none"
        style={{
          left: Fx - rect.x * zoomCs,
          top: Fy - rect.y * zoomCs,
          width: img.naturalWidth * zoomCs,
          height: img.naturalHeight * zoomCs,
        }}
      />
      {/* Fixed frame — shape (circle/rounded) eikhane dekha jay */}
      <div
        className="pointer-events-none absolute border-2 border-white"
        style={{
          left: Fx,
          top: Fy,
          width: Fw,
          height: Fh,
          borderRadius: (Math.min(Fw, Fh) * radius) / 100,
          boxShadow: "0 0 0 9999px rgba(14, 12, 31, 0.6)",
        }}
      >
        <GridLines />
      </div>
    </div>
  );
}
