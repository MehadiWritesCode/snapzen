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
import type { BatchAction } from "@/lib/batchProcess";
import type { ConvertFormat } from "@/lib/imageConvert";
import { preloadModel } from "@/lib/api";
import { buildBatchConfig } from "@/lib/batch/jobs";
import type { CompressFormat } from "@/types/batch";

export function useBatchSettings() {
  const [action, setAction] = useState<BatchAction>("compress");
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(800);
  const [quality, setQuality] = useState(0.75);
  const [compressFormat, setCompressFormat] =
    useState<CompressFormat>("image/jpeg");
  const [convertFormat, setConvertFormat] =
    useState<ConvertFormat>("image/webp");

  // Remove BG select korle model download shuru kore dao, "Process" chapar age
  useEffect(() => {
    if (action === "remove-bg") {
      preloadModel().catch(() => {
        // silent — actual error processBatchFile call korar somoy dhora porbe
      });
    }
  }, [action]);

  const buildConfig = () =>
    buildBatchConfig({
      action,
      width,
      height,
      quality,
      compressFormat,
      convertFormat,
    });

  return {
    action,
    setAction,
    width,
    setWidth,
    height,
    setHeight,
    quality,
    setQuality,
    compressFormat,
    setCompressFormat,
    convertFormat,
    setConvertFormat,
    buildConfig,
  };
}
