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

import { useCallback, useEffect, useRef, useState } from "react";
import type { Pt, Rect, Snap } from "@/types/crop";
import { HISTORY_LIMIT } from "@/lib/crop/constants";

// Undo / redo stack. onRestore e snapshot ta state e boshanor kaj caller er.
export function useCropHistory(
  rect: Rect,
  points: Pt[],
  onRestore: (snap: Snap) => void,
) {
  const past = useRef<Snap[]>([]);
  const future = useRef<Snap[]>([]);
  const lastPush = useRef(0);
  const latest = useRef<Snap>({ rect, points });
  const [counts, setCounts] = useState({ undo: 0, redo: 0 });

  // Render er somoy ref e lekha jay na, tai effect e latest state rakhi.
  // Event handler gulo commit er pore cholle, ekhane shobshomoy notun value thake.
  useEffect(() => {
    latest.current = { rect, points };
  }, [rect, points]);

  const sync = () =>
    setCounts({ undo: past.current.length, redo: future.current.length });

  // Notun change er age current state save kore
  const pushHistory = useCallback(() => {
    past.current.push({
      rect: latest.current.rect,
      points: latest.current.points,
    });
    if (past.current.length > HISTORY_LIMIT) past.current.shift();
    future.current = [];
    setCounts({ undo: past.current.length, redo: 0 });
  }, []);

  // Wheel / keyboard er moto continuous change e prottek event e na, gap hole push
  const pushHistoryThrottled = useCallback(() => {
    const now = Date.now();
    if (now - lastPush.current > 500) pushHistory();
    lastPush.current = now;
  }, [pushHistory]);

  const undo = () => {
    const snap = past.current.pop();
    if (!snap) return;
    future.current.push(latest.current);
    onRestore(snap);
    sync();
  };

  const redo = () => {
    const snap = future.current.pop();
    if (!snap) return;
    past.current.push(latest.current);
    onRestore(snap);
    sync();
  };

  const resetHistory = () => {
    past.current = [];
    future.current = [];
    sync();
  };

  return {
    canUndo: counts.undo > 0,
    canRedo: counts.redo > 0,
    pushHistory,
    pushHistoryThrottled,
    undo,
    redo,
    resetHistory,
  };
}
