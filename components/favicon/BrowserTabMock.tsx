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

interface Props {
  /** 32px preview data URL */
  src: string;
}

// Browser tab er moto kore favicon ta dekhay
export default function BrowserTabMock({ src }: Props) {
  return (
    <div className="flex items-center gap-2 rounded-t-xl border border-black/10 bg-white/70 px-3 py-2 text-xs font-semibold text-paper dark:border-white/10 dark:bg-white/5">
      <img
        src={src}
        alt=""
        width={16}
        height={16}
        style={{ width: 16, height: 16 }}
      />
      <span className="truncate max-w-[9rem]">Your website</span>
    </div>
  );
}
