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

// Rule-of-thirds grid
export default function GridLines() {
  return (
    <>
      <span className="absolute top-0 bottom-0 left-1/3 w-px bg-white/40" />
      <span className="absolute top-0 bottom-0 left-2/3 w-px bg-white/40" />
      <span className="absolute left-0 right-0 top-1/3 h-px bg-white/40" />
      <span className="absolute left-0 right-0 top-2/3 h-px bg-white/40" />
    </>
  );
}
