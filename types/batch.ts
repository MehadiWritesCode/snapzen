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

import type { BatchAction } from "@/lib/batchProcess";
import type { ConvertFormat } from "@/lib/imageConvert";

export type JobStatus = "queued" | "processing" | "done" | "error";

export interface BatchJob {
  id: string;
  file: File;
  status: JobStatus;
  resultBlob?: Blob;
  ext?: string;
  errorMsg?: string;
}

export type CompressFormat = "image/jpeg" | "image/webp" | "image/png";

// Controls panel er shob value ekshathe
export interface BatchSettings {
  action: BatchAction;
  width: number;
  height: number;
  /** 0.1 .. 1 */
  quality: number;
  compressFormat: CompressFormat;
  convertFormat: ConvertFormat;
}

export interface BatchStats {
  doneCount: number;
  errorCount: number;
  /** 0..100 */
  progress: number;
}
