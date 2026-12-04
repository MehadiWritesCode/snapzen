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

import type { ReactNode } from "react";

interface Props {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}

// Toggle chip — shape/aspect/format/size shob jaygay ekoi button
export default function Chip({ active, onClick, children }: Props) {
  return (
    <button
      onClick={onClick}
      data-active={active}
      aria-pressed={active}
      className="sz-chip"
    >
      {children}
    </button>
  );
}
