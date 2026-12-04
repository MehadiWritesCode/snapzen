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

import { Redo2, RotateCcw, Undo2 } from "lucide-react";

interface Props {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onResetSelection: () => void;
}

export default function CropToolbar({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onResetSelection,
}: Props) {
  return (
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <div className="flex items-center gap-2">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="sz-btn sz-btn-secondary sz-btn-sm"
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 size={14} />
          Undo
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="sz-btn sz-btn-secondary sz-btn-sm"
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
        >
          <Redo2 size={14} />
          Redo
        </button>
      </div>
      <button
        onClick={onResetSelection}
        className="sz-btn sz-btn-ghost sz-btn-sm"
      >
        <RotateCcw size={14} />
        Reset selection
      </button>
    </div>
  );
}
