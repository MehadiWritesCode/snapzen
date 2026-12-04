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

import { Download } from "lucide-react";
import type { ResizeEditor } from "@/hooks/resize/useResizeEditor";

// Sidebar er niche: notice + Download / Start over
export default function ResizeFooter({ editor }: { editor: ResizeEditor }) {
  const { exp, valid, tooBig, reset } = editor;

  return (
    <div className="space-y-3 border-t border-black/10 pt-4 dark:border-white/10">
      <p className="sz-hint min-h-5" role="status">
        {exp.notice}
      </p>
      <div className="flex items-center gap-2 flex-wrap">
        <button
          onClick={exp.download}
          disabled={exp.processing || !valid || tooBig}
          className="sz-btn sz-btn-primary"
        >
          <Download size={17} />
          {exp.processing ? "Processing…" : "Download"}
        </button>
        <button onClick={reset} className="sz-btn sz-btn-ghost">
          Start over
        </button>
      </div>
    </div>
  );
}
