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

interface Props<T extends string> {
  tabs: readonly { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}

// Sidebar er upore 2-ta tab (Crop/Export, Style/Export)
export default function PanelTabs<T extends string>({
  tabs,
  value,
  onChange,
}: Props<T>) {
  return (
    <div
      role="tablist"
      aria-label="Editor panels"
      className="grid grid-cols-2 gap-2"
    >
      {tabs.map((t) => (
        <button
          key={t.key}
          role="tab"
          aria-selected={value === t.key}
          data-active={value === t.key}
          onClick={() => onChange(t.key)}
          className="sz-chip justify-center"
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
