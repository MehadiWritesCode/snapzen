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

import type { BatchEditor } from "@/hooks/batch/useBatchEditor";
import JobRow from "./JobRow";

export default function JobList({ editor }: { editor: BatchEditor }) {
  const { jobs, running, stats, removeJob } = editor.batch;
  const { doneCount, errorCount, progress } = stats;

  return (
    <div className="sz-card overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-line">
        <p className="sz-label">
          {jobs.length} file{jobs.length > 1 ? "s" : ""}
        </p>
        {(doneCount > 0 || errorCount > 0) && (
          <p className="sz-hint">
            {doneCount} done
            {errorCount > 0 && ` · ${errorCount} failed`} of {jobs.length}
          </p>
        )}
      </div>

      {(running || doneCount > 0 || errorCount > 0) && (
        <div className="h-1.5 w-full bg-line/50">
          <div
            className="h-full transition-[width] duration-300"
            style={{
              width: `${progress}%`,
              background: "var(--brand-gradient)",
            }}
          />
        </div>
      )}

      <ul className="divide-y divide-line max-h-80 overflow-y-auto">
        {jobs.map((job) => (
          <JobRow
            key={job.id}
            job={job}
            canRemove={!running}
            onRemove={removeJob}
          />
        ))}
      </ul>
    </div>
  );
}
