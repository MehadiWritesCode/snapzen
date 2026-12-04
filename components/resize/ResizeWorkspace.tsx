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

import type { ResizeEditor } from "@/hooks/resize/useResizeEditor";
import ResizePreview from "./ResizePreview";
import ResizeSidebar from "./ResizeSidebar";

export default function ResizeWorkspace({ editor }: { editor: ResizeEditor }) {
  const {
    previewUrl,
    naturalSize,
    width,
    height,
    safeWidth,
    safeHeight,
    maxPreviewH,
    mode,
  } = editor;
  if (!previewUrl || !naturalSize) return null;

  return (
    <div className="grid items-start gap-5 sz-fade-up lg:grid-cols-[minmax(0,1fr)_360px]">
      <ResizePreview
        previewUrl={previewUrl}
        naturalSize={naturalSize}
        width={width}
        height={height}
        safeWidth={safeWidth}
        safeHeight={safeHeight}
        maxPreviewH={maxPreviewH}
        mode={mode}
      />
      <ResizeSidebar editor={editor} />
    </div>
  );
}
