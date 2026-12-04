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

import type { BatchAction } from "@/lib/batchProcess";
import { ACTIONS } from "@/lib/batch/constants";

interface Props {
  value: BatchAction;
  onChange: (a: BatchAction) => void;
  disabled: boolean;
}

export default function ActionPicker({ value, onChange, disabled }: Props) {
  return (
    <div>
      <p className="sz-label mb-3">Choose an action</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {ACTIONS.map((a) => {
          const Icon = a.icon;
          const active = value === a.value;
          return (
            <button
              key={a.value}
              onClick={() => onChange(a.value)}
              disabled={disabled}
              aria-pressed={active}
              className={`group flex flex-col items-start gap-3 rounded-2xl border-[1.5px] p-4 text-left transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                active
                  ? "border-accent bg-accent/10 ring-4 ring-accent/15 -translate-y-0.5"
                  : "border-line bg-ink-soft hover:border-accent hover:-translate-y-0.5"
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                  active
                    ? "text-white shadow-[var(--shadow-pop)]"
                    : "bg-accent/10 text-accent group-hover:bg-accent/15"
                }`}
                style={
                  active ? { background: "var(--brand-gradient)" } : undefined
                }
              >
                <Icon size={17} />
              </span>
              <span>
                <span className="block text-sm font-extrabold text-paper">
                  {a.label}
                </span>
                <span className="block text-xs font-medium text-paper-soft">
                  {a.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
