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

import { useEffect, useState } from "react";
import { clamp } from "@/lib/resize/size";

// Viewport height onujayi preview er max height, jate scroll na korte hoy
export function useMaxPreviewHeight() {
  const [maxPreviewH, setMaxPreviewH] = useState(420);

  useEffect(() => {
    const update = () =>
      setMaxPreviewH(clamp(window.innerHeight - 360, 240, 560));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return maxPreviewH;
}
