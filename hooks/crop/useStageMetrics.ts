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

import { useEffect, useState, type RefObject } from "react";
import { clamp } from "@/lib/crop/geometry";

// Container er width / max height onujayi image ke fit kore display scale ber kora
export function useStageMetrics(
  img: HTMLImageElement | null,
  wrapRef: RefObject<HTMLDivElement | null>,
) {
  const [wrapW, setWrapW] = useState(0);
  // Viewport height onujayi stage er max height, jate scroll na korte hoy
  const [maxStageH, setMaxStageH] = useState(480);
  const [displayScale, setDisplayScale] = useState(1);

  useEffect(() => {
    if (!img || !wrapRef.current) return;
    const el = wrapRef.current;
    const update = () => {
      setWrapW(el.clientWidth);
      const maxH = clamp(window.innerHeight - 380, 280, 620);
      setMaxStageH(maxH);
      const s = Math.min(
        el.clientWidth / img.naturalWidth,
        maxH / img.naturalHeight,
        1,
      );
      setDisplayScale(s > 0 ? s : 1);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [img, wrapRef]);

  return { wrapW, maxStageH, displayScale };
}
