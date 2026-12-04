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
import type React from "react";
import type { Preset, ResizeMode, ResizePanelKey } from "@/types/resize";
import { loadImage } from "@/lib/imageResize";
import { formatBytes } from "@/lib/imageCompress";
import { MAX_DIM, MAX_FILE_BYTES } from "@/lib/resize/constants";
import {
  clamp,
  getSizeStatus,
  parseDimension,
  scaledSize,
} from "@/lib/resize/size";
import { useMaxPreviewHeight } from "./useMaxPreviewHeight";
import { useResizeExport } from "./useResizeExport";

export function useResizeEditor() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1080);
  const [lockAspect, setLockAspect] = useState(true);
  const [mode, setMode] = useState<ResizeMode>("stretch");
  const [panel, setPanel] = useState<ResizePanelKey>("size");

  const maxPreviewH = useMaxPreviewHeight();

  const naturalSize = img
    ? { w: img.naturalWidth, h: img.naturalHeight }
    : null;
  const previewUrl = img?.src ?? null;
  const aspectRatio = naturalSize ? naturalSize.w / naturalSize.h : 1;

  const { valid, tooBig, upscaling } = getSizeStatus(
    width,
    height,
    naturalSize,
  );

  const exp = useResizeExport({
    img,
    file,
    width,
    height,
    mode,
    valid,
    tooBig,
    setError,
  });
  const { clearNotice } = exp;

  // Source image er blob URL change/unmount e revoke
  useEffect(() => {
    return () => {
      if (img?.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
    };
  }, [img]);

  const handleFile = async (f: File) => {
    setError(null);
    clearNotice();
    if (!f.type.startsWith("image/")) {
      setError("This file isn't an image. Choose a JPG, PNG, WebP or GIF.");
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setError(
        `This image is ${formatBytes(f.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`,
      );
      return;
    }
    setLoading(true);
    const url = URL.createObjectURL(f);
    try {
      const image = await loadImage(url);
      setFile(f);
      setImg(image);
      setWidth(image.naturalWidth);
      setHeight(image.naturalHeight);
      setLockAspect(true);
      setMode("stretch");
      setPanel("size");
    } catch {
      URL.revokeObjectURL(url);
      setError("Couldn't open this image. The file may be damaged.");
    } finally {
      setLoading(false);
    }
  };

  const handleWidthChange = (raw: string) => {
    const val = parseDimension(raw);
    setWidth(val);
    clearNotice();
    if (lockAspect) setHeight(clamp(Math.round(val / aspectRatio), 0, MAX_DIM));
  };

  const handleHeightChange = (raw: string) => {
    const val = parseDimension(raw);
    setHeight(val);
    clearNotice();
    if (lockAspect) setWidth(clamp(Math.round(val * aspectRatio), 0, MAX_DIM));
  };

  const applyPreset = (preset: Preset) => {
    setLockAspect(false);
    setWidth(preset.width);
    setHeight(preset.height);
    clearNotice();
  };

  const applyScale = (pct: number) => {
    if (!naturalSize) return;
    const s = scaledSize(naturalSize, pct);
    setLockAspect(true);
    setWidth(s.w);
    setHeight(s.h);
    clearNotice();
  };

  const swap = () => {
    setLockAspect(false);
    setWidth(height);
    setHeight(width);
    clearNotice();
  };

  const resetSize = () => {
    if (!naturalSize) return;
    setLockAspect(true);
    setWidth(naturalSize.w);
    setHeight(naturalSize.h);
    clearNotice();
  };

  const reset = () => {
    setFile(null);
    setImg(null);
    setError(null);
    clearNotice();
  };

  const onInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      void exp.download();
    }
  };

  return {
    file,
    img,
    loading,
    error,
    setError,
    handleFile,
    reset,
    naturalSize,
    previewUrl,
    width,
    height,
    safeWidth: width > 0 ? width : 1,
    safeHeight: height > 0 ? height : 1,
    handleWidthChange,
    handleHeightChange,
    lockAspect,
    setLockAspect,
    mode,
    setMode,
    panel,
    setPanel,
    valid,
    tooBig,
    upscaling,
    maxPreviewH,
    applyPreset,
    applyScale,
    swap,
    resetSize,
    onInputKeyDown,
    exp,
  };
}

export type ResizeEditor = ReturnType<typeof useResizeEditor>;
