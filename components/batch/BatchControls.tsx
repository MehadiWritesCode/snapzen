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
import ActionPicker from "./ActionPicker";
import ActionOptions from "./ActionOptions";

export default function BatchControls({ editor }: { editor: BatchEditor }) {
  const { settings, batch } = editor;

  return (
    <div className="sz-card p-5 sm:p-6 space-y-6">
      <ActionPicker
        value={settings.action}
        onChange={settings.setAction}
        disabled={batch.running}
      />
      <ActionOptions editor={editor} />
    </div>
  );
}
