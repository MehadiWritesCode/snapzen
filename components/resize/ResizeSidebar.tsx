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
import { PANEL_TABS } from "@/lib/resize/constants";
import PanelTabs from "@/components/ui/PanelTabs";
import SizePanel from "./SizePanel";
import ExportPanel from "./ExportPanel";
import ResizeFooter from "./ResizeFooter";

export default function ResizeSidebar({ editor }: { editor: ResizeEditor }) {
  const { panel, setPanel } = editor;

  return (
    <aside className="sz-card flex flex-col gap-4 p-5 lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)]">
      <PanelTabs tabs={PANEL_TABS} value={panel} onChange={setPanel} />
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pr-1">
        {panel === "size" && <SizePanel editor={editor} />}
        {panel === "export" && <ExportPanel editor={editor} />}
      </div>
      <ResizeFooter editor={editor} />
    </aside>
  );
}
