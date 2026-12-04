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

import { useEffect, useMemo, useState } from "react";
import type {
  BgMode,
  FaviconPanelKey,
  Fit,
  IconStyle,
} from "@/types/favicon";
import { loadImage } from "@/lib/imageResize";
import { formatBytes } from "@/lib/imageCompress";
import { MASTER_SIZE, MAX_FILE_BYTES } from "@/lib/favicon/constants";
import { renderPreviews, resolveBg } from "@/lib/favicon/render";
import { useFaviconExport } from "./useFaviconExport";

export function useFaviconEditor() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panel, setPanel] = useState<FaviconPanelKey>("style");
  const [fit, setFit] = useState<Fit>("contain");
  const [bgMode, setBgMode] = useState<BgMode>("transparent");
  const [customColor, setCustomColor] = useState("#6d4aff");
  const [padding, setPadding] = useState(0);

  const bg = resolveBg(bgMode, customColor);
  const style = useMemo<IconStyle>(
    () => ({ fit, bg, padding }),
    [fit, bg, padding],
  );

  const exp = useFaviconExport({ img, style, setError });
  const { setProgress } = exp;

  // Source image er blob URL change/unmount e revoke
  useEffect(() => {
    return () => {
      if (img?.src.startsWith("blob:")) URL.revokeObjectURL(img.src);
    };
  }, [img]);

  const handleFile = async (selectedFile: File) => {
    setError(null);
    setProgress(null);
    if (!selectedFile.type.startsWith("image/")) {
      setError("This file isn't an image. Choose a JPG, PNG, WebP or SVG.");
      return;
    }
    if (selectedFile.size > MAX_FILE_BYTES) {
      setError(
        `This image is ${formatBytes(selectedFile.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)}.`,
      );
      return;
    }
    setLoading(true);
    const url = URL.createObjectURL(selectedFile);
    try {
      const image = await loadImage(url);
      if (!image.naturalWidth || !image.naturalHeight) {
        throw new Error("empty");
      }
      setFile(selectedFile);
      setImg(image);
      setFit("contain");
      setBgMode("transparent");
      setPadding(0);
      setPanel("style");
    } catch {
      URL.revokeObjectURL(url);
      setError("Couldn't open this image. The file may be damaged.");
    } finally {
      setLoading(false);
    }
  };

  // Live preview: setting bodlalei notun preview (state/effect chhara, shorashori hisab)
  const previews = useMemo(
    () => (img ? renderPreviews(img, style) : null),
    [img, style],
  );

  const smallSource = img
    ? Math.min(img.naturalWidth, img.naturalHeight) < MASTER_SIZE
    : false;

  const reset = () => {
    setFile(null);
    setImg(null);
    setProgress(null);
    setError(null);
  };

  return {
    file,
    img,
    loading,
    error,
    setError,
    handleFile,
    reset,
    previews,
    smallSource,
    panel,
    setPanel,
    fit,
    setFit,
    bgMode,
    setBgMode,
    customColor,
    setCustomColor,
    padding,
    setPadding,
    exp,
  };
}

export type FaviconEditor = ReturnType<typeof useFaviconEditor>;
