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

import { Download, Play, Trash2 } from "lucide-react";
import type { BatchEditor } from "@/hooks/batch/useBatchEditor";

// Process / Download all / Clear all
export default function BatchActions({ editor }: { editor: BatchEditor }) {
  const { batch, zip, process } = editor;
  const { jobs, running, stats } = batch;
  const { doneCount, progress } = stats;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <button
        onClick={process}
        disabled={running}
        className={`sz-btn ${doneCount > 0 ? "sz-btn-secondary" : "sz-btn-primary"}`}
      >
        <Play size={16} />
        {running
          ? `Processing… ${progress}%`
          : `Process ${jobs.length} photo${jobs.length > 1 ? "s" : ""}`}
      </button>
      {doneCount > 0 && (
        <button
          onClick={zip.downloadZip}
          disabled={zip.zipping}
          className="sz-btn sz-btn-primary"
        >
          <Download size={17} />
          {zip.zipping ? "Zipping…" : "Download all (.zip)"}
        </button>
      )}
      <button
        onClick={batch.clearJobs}
        disabled={running}
        className="sz-btn sz-btn-ghost"
      >
        <Trash2 size={16} />
        Clear all
      </button>
    </div>
  );
}
