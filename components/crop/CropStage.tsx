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

import { Move } from "lucide-react";
import type { CropEditor } from "@/hooks/crop/useCropEditor";
import CropToolbar from "./CropToolbar";
import FreeStage from "./FreeStage";
import ZoomStage from "./ZoomStage";
import ZoomSlider from "./ZoomSlider";

function getHint(isCustom: boolean, zoomMode: boolean) {
  if (isCustom)
    return "Tap to add dots · drag a dot to move it · tap a line to insert · double-click a dot or press Delete to remove";
  if (zoomMode)
    return "Scroll to zoom · drag the image to place the part you want inside the frame";
  return "Drag the corners or edges to resize · drag inside to move · scroll to resize · arrow keys nudge";
}

// Crop stage card — focusable, tai keyboard shortcut kaj kore
export default function CropStage({ editor }: { editor: CropEditor }) {
  const {
    cardRef,
    wrapRef,
    onKeyDown,
    isCustom,
    viewMode,
    frame,
    zoomSliderValue,
    changeZoomSlider,
    pushHistory,
    points,
    canUndo,
    canRedo,
    undo,
    redo,
    resetSelection,
    exp,
  } = editor;

  return (
    <div
      ref={cardRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      aria-label="Crop area. Arrow keys move, plus and minus zoom, Enter crops, Ctrl+Z undoes."
      className="sz-card p-5 sm:p-6 space-y-4 outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
    >
      <CropToolbar
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onResetSelection={resetSelection}
      />

      <p className="sz-hint flex items-center justify-center gap-2 text-center">
        <Move size={14} className="shrink-0" />
        {getHint(isCustom, viewMode === "zoom")}
      </p>

      <div ref={wrapRef} className="w-full flex justify-center">
        {!isCustom && viewMode === "zoom" ? (
          <ZoomStage editor={editor} />
        ) : (
          <FreeStage editor={editor} />
        )}
      </div>

      {!isCustom && (
        <ZoomSlider
          zoomLevel={frame.zoomLevel}
          value={zoomSliderValue}
          onPointerDown={pushHistory}
          onChange={changeZoomSlider}
        />
      )}

      <p className="flex items-center justify-center gap-2">
        <span className="sz-hint">Selection</span>
        <span className="sz-badge">
          {isCustom && points.length < 3
            ? `${points.length} dots`
            : `${exp.selW} × ${exp.selH} px`}
        </span>
      </p>
    </div>
  );
}
