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

import Chip from "@/components/ui/Chip";
import { FORMAT_LABEL } from "@/lib/batch/constants";

interface Props<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}

// Format chip list (Compress e "Format", Convert e "Convert to")
export default function FormatPicker<T extends string>({
  label,
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <div>
      <p className="sz-label mb-3">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((f) => (
          <Chip key={f} active={value === f} onClick={() => onChange(f)}>
            {FORMAT_LABEL[f]}
          </Chip>
        ))}
      </div>
    </div>
  );
}
