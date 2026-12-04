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

import type { BatchOptions } from "@/lib/batchProcess";
import type { BatchJob, BatchSettings, BatchStats } from "@/types/batch";

export function createJobs(files: File[]): BatchJob[] {
  return files.map((f) => ({
    id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2)}`,
    file: f,
    status: "queued",
  }));
}

export function buildBatchConfig(s: BatchSettings): BatchOptions {
  if (s.action === "resize")
    return { action: "resize", options: { width: s.width, height: s.height } };
  if (s.action === "compress")
    return {
      action: "compress",
      options: { format: s.compressFormat, quality: s.quality },
    };
  if (s.action === "remove-bg") return { action: "remove-bg" };
  return {
    action: "convert",
    options: { format: s.convertFormat, quality: s.quality },
  };
}

export function getBatchStats(jobs: BatchJob[]): BatchStats {
  const doneCount = jobs.filter((j) => j.status === "done").length;
  const errorCount = jobs.filter((j) => j.status === "error").length;
  const progress =
    jobs.length > 0
      ? Math.round(((doneCount + errorCount) / jobs.length) * 100)
      : 0;
  return { doneCount, errorCount, progress };
}
