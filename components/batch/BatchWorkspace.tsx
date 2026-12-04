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
import BatchControls from "./BatchControls";
import JobList from "./JobList";
import BatchActions from "./BatchActions";

export default function BatchWorkspace({ editor }: { editor: BatchEditor }) {
  return (
    <div className="space-y-5 sz-fade-up">
      <BatchControls editor={editor} />
      <JobList editor={editor} />
      <BatchActions editor={editor} />
    </div>
  );
}
