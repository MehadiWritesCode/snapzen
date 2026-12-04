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

import type { PreviewMap } from "@/types/favicon";
import { PREVIEW_SIZES } from "@/lib/favicon/constants";

export default function SizeThumbs({ previews }: { previews: PreviewMap }) {
  return (
    <>
      {PREVIEW_SIZES.map((s) => {
        const shown = Math.min(s, 64);
        return (
          <div key={s} className="flex flex-col items-center gap-1.5">
            <div className="checkerboard rounded-lg p-1.5">
              <img
                src={previews[s]}
                alt={`${s}px preview`}
                width={shown}
                height={shown}
                style={{ width: shown, height: shown }}
              />
            </div>
            <span className="sz-hint">{s}px</span>
          </div>
        );
      })}
    </>
  );
}
