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
import { processBatchFile, type BatchOptions } from "@/lib/batchProcess";
import { createJobs, getBatchStats } from "@/lib/batch/jobs";
import type { BatchJob } from "@/types/batch";

export function useBatchJobs() {
  const [jobs, setJobs] = useState<BatchJob[]>([]);
  const [running, setRunning] = useState(false);

  const patchJob = (id: string, patch: Partial<BatchJob>) =>
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));

  const addFiles = (files: File[]) =>
    setJobs((prev) => [...prev, ...createJobs(files)]);

  const removeJob = (id: string) =>
    setJobs((prev) => prev.filter((j) => j.id !== id));

  const clearJobs = () => setJobs([]);

  // Ekta ekta kore process kora hoy (parallel na) — onek boro image ekshathe
  // process korle browser tab freeze hoye jete pare, tai sequential rakha hoyeche.
  const runBatch = async (config: BatchOptions) => {
    setRunning(true);
    for (const job of jobs) {
      if (job.status === "done") continue;
      patchJob(job.id, { status: "processing" });
      try {
        const { blob, ext } = await processBatchFile(job.file, config);
        patchJob(job.id, { status: "done", resultBlob: blob, ext });
      } catch (err) {
        patchJob(job.id, {
          status: "error",
          errorMsg: err instanceof Error ? err.message : "Failed",
        });
      }
    }
    setRunning(false);
  };

  return {
    jobs,
    running,
    stats: getBatchStats(jobs),
    addFiles,
    removeJob,
    clearJobs,
    runBatch,
  };
}
