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
import type { IconStyle } from "@/types/favicon";
import { SNIPPET } from "@/lib/favicon/constants";
import {
  makeIco,
  makePackageZip,
  makePngSetZip,
} from "@/lib/favicon/packages";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/lib/imageCompress";

interface Options {
  img: HTMLImageElement | null;
  style: IconStyle;
  setError: (msg: string | null) => void;
}

// ICO / PNG set / full package download + progress state
export function useFaviconExport({ img, style, setError }: Options) {
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);

  // Shob download ek-i jaygay: processing/error handling
  const run = async (start: string, task: (img: HTMLImageElement) => Promise<string>) => {
    if (!img || processing) return;
    setProcessing(true);
    setError(null);
    setProgress(start);
    try {
      setProgress(await task(img));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Try again with a smaller image.",
      );
      setProgress(null);
    } finally {
      setProcessing(false);
    }
  };

  const downloadIco = () =>
    run("Generating favicon.ico…", async (image) => {
      const ico = await makeIco(image, style);
      downloadBlob(ico, "favicon.ico");
      return `favicon.ico is ready (${formatBytes(ico.size)}).`;
    });

  const downloadPngSet = () =>
    run("Generating PNG files…", async (image) => {
      const zip = await makePngSetZip(image, style, setProgress);
      downloadBlob(zip, "favicon-png-set.zip");
      return `PNG set is ready (${formatBytes(zip.size)}).`;
    });

  const downloadPackage = () =>
    run("Building your favicon package…", async (image) => {
      const zip = await makePackageZip(image, style, setProgress);
      downloadBlob(zip, "favicon-package.zip");
      return `Package is ready (${formatBytes(zip.size)}).`;
    });

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(SNIPPET);
      setProgress("HTML snippet copied.");
    } catch {
      setProgress("Couldn't copy. Allow clipboard access and try again.");
    }
  };

  return {
    processing,
    progress,
    setProgress,
    downloadIco,
    downloadPngSet,
    downloadPackage,
    copySnippet,
  };
}
