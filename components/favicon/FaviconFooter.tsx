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

import { Package, RefreshCw, RotateCcw } from "lucide-react";
import type { FaviconEditor } from "@/hooks/favicon/useFaviconEditor";

// Sidebar er niche: progress + Download package / Start over
export default function FaviconFooter({ editor }: { editor: FaviconEditor }) {
  const { exp, reset } = editor;
  const { processing, progress } = exp;

  return (
    <div className="space-y-3 border-t border-black/10 pt-4 dark:border-white/10">
      {(processing || progress) && (
        <div role="status" className="space-y-2">
          <div className="flex items-center gap-3">
            {processing ? (
              <RefreshCw
                size={16}
                className="shrink-0 animate-spin text-accent"
              />
            ) : (
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-mint" />
            )}
            <p className="text-sm font-semibold text-paper">{progress}</p>
          </div>
          {processing && (
            <div className="h-1.5 overflow-hidden rounded-full bg-accent/10">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-brand-gradient" />
            </div>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={exp.downloadPackage}
          disabled={processing}
          className="sz-btn sz-btn-primary"
        >
          <Package size={17} />
          {processing ? "Working…" : "Download package"}
        </button>
        <button
          onClick={reset}
          disabled={processing}
          className="sz-btn sz-btn-ghost"
        >
          <RotateCcw size={16} />
          Start over
        </button>
      </div>
    </div>
  );
}
