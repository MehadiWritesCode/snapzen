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

import JSZip from "jszip";
import type { BatchJob } from "@/types/batch";

// Done job gulo ekta ZIP e pack kore. Ekoi nam hole counter suffix jog hoy.
export async function buildBatchZip(jobs: BatchJob[]): Promise<Blob | null> {
  const doneJobs = jobs.filter((j) => j.status === "done" && j.resultBlob);
  if (!doneJobs.length) return null;

  const zip = new JSZip();
  const usedNames = new Set<string>();
  for (const job of doneJobs) {
    const baseName = job.file.name.replace(/\.[^/.]+$/, "");
    let name = `${baseName}.${job.ext}`;
    let counter = 1;
    while (usedNames.has(name)) {
      name = `${baseName}-${counter}.${job.ext}`;
      counter++;
    }
    usedNames.add(name);
    zip.file(name, job.resultBlob!);
  }
  return zip.generateAsync({ type: "blob" });
}
