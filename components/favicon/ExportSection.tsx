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

import type { ReactNode } from "react";

interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
  children: ReactNode;
}

// Export tab er prottek box (icon + title + content)
export default function ExportSection({
  icon,
  title,
  subtitle,
  children,
}: Props) {
  return (
    <section className="space-y-3 rounded-2xl border border-black/10 p-4 dark:border-white/10">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/10 text-accent">
          {icon}
        </div>
        <div>
          <h2 className="font-display text-base font-extrabold text-paper">
            {title}
          </h2>
          <p className="sz-label">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
