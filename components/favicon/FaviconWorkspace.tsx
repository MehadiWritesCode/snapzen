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

import type { FaviconEditor } from "@/hooks/favicon/useFaviconEditor";
import PreviewCard from "./PreviewCard";
import FaviconSidebar from "./FaviconSidebar";

export default function FaviconWorkspace({
  editor,
}: {
  editor: FaviconEditor;
}) {
  const { file, img, previews, smallSource } = editor;
  if (!file || !img || !previews) return null;

  return (
    <div className="grid items-start gap-5 sz-fade-up lg:grid-cols-[minmax(0,1fr)_360px]">
      <PreviewCard
        fileName={file.name}
        width={img.naturalWidth}
        height={img.naturalHeight}
        previews={previews}
        smallSource={smallSource}
      />
      <FaviconSidebar editor={editor} />
    </div>
  );
}
