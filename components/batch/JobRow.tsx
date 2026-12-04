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

import { X } from "lucide-react";
import type { BatchJob } from "@/types/batch";
import { formatBytes } from "@/lib/imageCompress";
import StatusBadge from "./StatusBadge";

interface Props {
  job: BatchJob;
  canRemove: boolean;
  onRemove: (id: string) => void;
}

export default function JobRow({ job, canRemove, onRemove }: Props) {
  return (
    <li className="flex items-center gap-3 px-5 py-3 text-sm">
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-paper truncate">{job.file.name}</p>
        {job.status === "error" && job.errorMsg && (
          <p className="text-xs font-medium text-coral truncate">
            {job.errorMsg}
          </p>
        )}
      </div>
      <span className="sz-hint font-mono shrink-0">
        {formatBytes(job.file.size)}
      </span>
      <StatusBadge status={job.status} />
      {canRemove && (
        <button
          onClick={() => onRemove(job.id)}
          className="shrink-0 rounded-full p-1.5 text-paper-soft transition-colors hover:text-coral hover:bg-coral/10"
          aria-label={`Remove ${job.file.name}`}
        >
          <X size={16} />
        </button>
      )}
    </li>
  );
}
