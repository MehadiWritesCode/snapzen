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

import { useState } from "react";
import type { Format, ResizeMode } from "@/types/resize";
import { FORMATS } from "@/lib/resize/constants";
import { buildFilename, renderResized } from "@/lib/resize/export";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/lib/imageCompress";

interface Options {
  img: HTMLImageElement | null;
  file: File | null;
  width: number;
  height: number;
  mode: ResizeMode;
  valid: boolean;
  tooBig: boolean;
  setError: (msg: string | null) => void;
}

// Format/quality, download, processing + notice
export function useResizeExport({
  img,
  file,
  width,
  height,
  mode,
  valid,
  tooBig,
  setError,
}: Options) {
  const [format, setFormat] = useState<Format>("png");
  const [quality, setQuality] = useState(92);
  const [processing, setProcessing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const fmt = FORMATS.find((f) => f.key === format) ?? FORMATS[0];
  const clearNotice = () => setNotice(null);

  const changeFormat = (f: Format) => {
    setFormat(f);
    setNotice(null);
  };
  const changeQuality = (q: number) => {
    setQuality(q);
    setNotice(null);
  };

  const download = async () => {
    if (!img || !file || !valid || processing) return;
    if (tooBig) {
      setError(
        "This size is too large to export. Try a smaller width or height.",
      );
      return;
    }
    setProcessing(true);
    setError(null);
    setNotice(null);
    try {
      const { blob, wrongType } = await renderResized(img, {
        width,
        height,
        mode,
        fmt,
        quality,
      });
      downloadBlob(
        blob,
        buildFilename(file.name, width, height, wrongType ? "png" : fmt.ext),
      );
      setNotice(
        wrongType
          ? `Your browser can't export ${fmt.label}, so it saved a PNG (${formatBytes(blob.size)}).`
          : `Saved ${width} × ${height} px · ${formatBytes(blob.size)}`,
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Resizing failed. Try again with a smaller size.",
      );
    } finally {
      setProcessing(false);
    }
  };

  return {
    format,
    quality,
    processing,
    notice,
    clearNotice,
    changeFormat,
    changeQuality,
    download,
  };
}
