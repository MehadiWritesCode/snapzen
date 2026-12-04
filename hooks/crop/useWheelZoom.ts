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

import {
  useEffect,
  useRef,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import type { Rect, ViewMode, ZoomFrame } from "@/types/crop";
import { scaleRect } from "@/lib/crop/geometry";

interface Options {
  stageRef: RefObject<HTMLDivElement | null>;
  img: HTMLImageElement | null;
  /** custom (dots) mode e wheel zoom nei */
  enabled: boolean;
  viewMode: ViewMode;
  frame: ZoomFrame;
  setRect: Dispatch<SetStateAction<Rect>>;
  beforeChange: () => void;
  clearResult: () => void;
}

// Mouse wheel / trackpad scroll = zoom. Native listener lagbe karon
// passive:false chhara page scroll ta ofe kora jay na.
export function useWheelZoom({
  stageRef,
  img,
  enabled,
  viewMode,
  frame,
  setRect,
  beforeChange,
  clearResult,
}: Options) {
  // Wheel handler (native listener) ei latest frame geometry pore
  const geomRef = useRef({ zoom: false, Fx: 0, Fy: 0, Fw: 1, Fh: 1 });

  useEffect(() => {
    geomRef.current = {
      zoom: viewMode === "zoom" && enabled,
      Fx: frame.Fx,
      Fy: frame.Fy,
      Fw: frame.Fw,
      Fh: frame.Fh,
    };
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !img || !enabled) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      beforeChange();
      const delta = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      const f = Math.exp(delta * 0.0012); // scroll down = zoom out
      const g = geomRef.current;
      const b = el.getBoundingClientRect();
      const mx = e.clientX - b.left;
      const my = e.clientY - b.top;
      setRect((prev) => {
        // Zoom & move mode e cursor er niche-r point ta jaygay thake
        const anchor = g.zoom
          ? {
              x: prev.x + ((mx - g.Fx) * prev.w) / g.Fw,
              y: prev.y + ((my - g.Fy) * prev.h) / g.Fh,
            }
          : undefined;
        return scaleRect(prev, f, img.naturalWidth, img.naturalHeight, anchor);
      });
      clearResult();
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [img, enabled, viewMode, stageRef, setRect, beforeChange, clearResult]);
}
