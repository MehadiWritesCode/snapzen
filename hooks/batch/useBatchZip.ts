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
import { downloadBlob } from "@/lib/download";
import { buildBatchZip } from "@/lib/batch/zip";
import { ZIP_FILENAME } from "@/lib/batch/constants";
import type { BatchJob } from "@/types/batch";

export function useBatchZip(jobs: BatchJob[]) {
  const [zipping, setZipping] = useState(false);

  const downloadZip = async () => {
    setZipping(true);
    try {
      const blob = await buildBatchZip(jobs);
      if (blob) downloadBlob(blob, ZIP_FILENAME);
    } finally {
      setZipping(false);
    }
  };

  return { zipping, downloadZip };
}
