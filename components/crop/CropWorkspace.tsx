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

import type { CropEditor } from "@/hooks/crop/useCropEditor";
import CropStage from "./CropStage";
import CropSidebar from "./CropSidebar";

export default function CropWorkspace({ editor }: { editor: CropEditor }) {
  return (
    <div className="grid items-start gap-5 sz-fade-up lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        <CropStage editor={editor} />
      </div>
      <CropSidebar editor={editor} />
    </div>
  );
}
