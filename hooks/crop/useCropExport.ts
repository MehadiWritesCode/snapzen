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

import { useCallback, useEffect, useState } from "react";
import type { Format, Pt, Rect } from "@/types/crop";
import { FORMATS } from "@/lib/crop/constants";
import { downloadBlob } from "@/lib/download";
import {
  getOutputSize,
  getSelectionBox,
  renderCrop,
  stripExtension,
} from "@/lib/crop/export";

interface Options {
  img: HTMLImageElement | null;
  file: File | null;
  rect: Rect;
  points: Pt[];
  isCustom: boolean;
  radius: number;
  setError: (msg: string | null) => void;
}

// Export option (format/quality/size) + crop result + download/copy
export function useCropExport({
  img,
  file,
  rect,
  points,
  isCustom,
  radius,
  setError,
}: Options) {
  const [format, setFormat] = useState<Format>("png");
  const [quality, setQuality] = useState(92);
  const [maxSide, setMaxSide] = useState(0);

  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultDims, setResultDims] = useState<{ w: number; h: number } | null>(
    null,
  );
  const [processing, setProcessing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const fmt = FORMATS.find((f) => f.key === format) ?? FORMATS[0];
  const canCrop = !isCustom || points.length >= 3;

  const clearResult = useCallback(() => {
    setResultBlob(null);
    setResultUrl(null);
    setResultDims(null);
    setNotice(null);
  }, []);

  // Result URL change/unmount hole purono ta revoke
  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  // Selection er size (output size shoho) — user ke age theke dekhano
  const selBox = getSelectionBox(rect, points, isCustom);
  const selW = Math.round(selBox.w);
  const selH = Math.round(selBox.h);
  const out = getOutputSize(selW, selH, maxSide);

  const changeFormat = (f: Format) => {
    setFormat(f);
    clearResult();
  };
  const changeQuality = (q: number) => {
    setQuality(q);
    clearResult();
  };
  const changeMaxSide = (m: number) => {
    setMaxSide(m);
    clearResult();
  };

  const runCrop = async () => {
    if (!img || processing || !canCrop) return;
    setProcessing(true);
    setError(null);
    setNotice(null);
    try {
      const { blob, w, h } = await renderCrop(img, {
        rect,
        points,
        isCustom,
        radius,
        fmt,
        quality,
        maxSide,
      });
      // Browser WebP support na korle PNG fallback hoye jay
      if (blob.type && blob.type !== fmt.mime) {
        setNotice(
          `Your browser can't export ${fmt.label}. Switch to PNG or JPG.`,
        );
      }
      setResultBlob(blob);
      setResultUrl(URL.createObjectURL(blob));
      setResultDims({ w, h });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Cropping failed. Try again with a smaller area.",
      );
    } finally {
      setProcessing(false);
    }
  };

  const download = () => {
    if (!resultBlob || !file) return;
    downloadBlob(resultBlob, `${stripExtension(file.name)}-crop.${fmt.ext}`);
  };

  const canCopy =
    typeof ClipboardItem !== "undefined" &&
    !!navigator.clipboard &&
    resultBlob?.type === "image/png";

  const copy = async () => {
    if (!resultBlob) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": resultBlob }),
      ]);
      setNotice("Copied to clipboard.");
    } catch {
      setNotice("Couldn't copy. Download the image instead.");
    }
  };

  return {
    format,
    quality,
    maxSide,
    fmt,
    canCrop,
    canCopy,
    selW,
    selH,
    outW: out.w,
    outH: out.h,
    resultBlob,
    resultUrl,
    resultDims,
    processing,
    notice,
    clearResult,
    changeFormat,
    changeQuality,
    changeMaxSide,
    runCrop,
    download,
    copy,
  };
}
