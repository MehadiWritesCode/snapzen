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

import { Eraser, Maximize2, Minimize2, RefreshCw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BatchAction } from "@/lib/batchProcess";
import type { ConvertFormat } from "@/lib/imageConvert";
import type { CompressFormat } from "@/types/batch";

export const ACTIONS: {
  value: BatchAction;
  label: string;
  hint: string;
  icon: LucideIcon;
}[] = [
  { value: "resize", label: "Resize", hint: "Set exact size", icon: Maximize2 },
  {
    value: "compress",
    label: "Compress",
    hint: "Smaller files",
    icon: Minimize2,
  },
  {
    value: "convert",
    label: "Convert",
    hint: "Change format",
    icon: RefreshCw,
  },
  {
    value: "remove-bg",
    label: "Remove BG",
    hint: "Transparent PNG",
    icon: Eraser,
  },
];

export const FORMAT_LABEL: Record<string, string> = {
  "image/jpeg": "JPG",
  "image/webp": "WEBP",
  "image/png": "PNG",
};

export const COMPRESS_FORMATS: CompressFormat[] = [
  "image/jpeg",
  "image/webp",
  "image/png",
];

export const CONVERT_FORMATS: ConvertFormat[] = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

export const ZIP_FILENAME = "snapzen-batch.zip";
