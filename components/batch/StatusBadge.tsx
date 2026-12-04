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

import type { JobStatus } from "@/types/batch";

export default function StatusBadge({ status }: { status: JobStatus }) {
  const base =
    "inline-flex items-center px-2.5 py-1 rounded-full text-[0.72rem] font-extrabold shrink-0";
  if (status === "done") return <span className="sz-badge">Done</span>;
  if (status === "error")
    return <span className="sz-badge sz-badge-bad">Failed</span>;
  if (status === "processing")
    return (
      <span className={`${base} bg-accent/15 text-accent animate-pulse`}>
        Processing…
      </span>
    );
  return <span className={`${base} bg-line/60 text-paper-soft`}>Queued</span>;
}
