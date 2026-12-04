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

import {
  Copy,
  Download,
  FileArchive,
  Image as ImageIcon,
  Package,
} from "lucide-react";
import type { FaviconEditor } from "@/hooks/favicon/useFaviconEditor";
import { ICO_SIZES, PNG_SIZES } from "@/lib/favicon/constants";
import ExportSection from "./ExportSection";

// Sidebar "Export" tab: .ico, PNG set, website package
export default function ExportPanel({ editor }: { editor: FaviconEditor }) {
  const { exp } = editor;

  return (
    <>
      <ExportSection
        icon={<ImageIcon size={18} />}
        title="favicon.ico"
        subtitle={`${ICO_SIZES.join(", ")}px in one file`}
      >
        <button
          onClick={exp.downloadIco}
          disabled={exp.processing}
          className="sz-btn sz-btn-secondary w-full"
        >
          <Download size={17} />
          Download .ico
        </button>
      </ExportSection>

      <ExportSection
        icon={<FileArchive size={18} />}
        title="PNG icon set"
        subtitle={`${PNG_SIZES.length} sizes · 16px – 512px · ZIP`}
      >
        <button
          onClick={exp.downloadPngSet}
          disabled={exp.processing}
          className="sz-btn sz-btn-secondary w-full"
        >
          <Download size={17} />
          Download PNG set
        </button>
      </ExportSection>

      <ExportSection
        icon={<Package size={18} />}
        title="Website package"
        subtitle="ico · png · apple · manifest · HTML"
      >
        <p className="text-sm text-paper-soft leading-relaxed">
          Everything a site needs, with a ready-to-paste head snippet. The Apple
          icon gets a white background when yours is transparent.
        </p>
        <div className="flex gap-2">
          <button
            onClick={exp.copySnippet}
            className="sz-btn sz-btn-ghost flex-1"
          >
            <Copy size={16} />
            Copy HTML
          </button>
        </div>
      </ExportSection>
    </>
  );
}
