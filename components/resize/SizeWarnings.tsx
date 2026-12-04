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
  valid: boolean;
  tooBig: boolean;
  upscaling: boolean;
}

export default function SizeWarnings({ valid, tooBig, upscaling }: Props) {
  return (
    <>
      {!valid && (
        <p className="sz-hint" role="alert">
          Enter a width and height of at least 1 px.
        </p>
      )}
      {valid && tooBig && (
        <p className="sz-hint" role="alert">
          This size is too large to export. Try something smaller.
        </p>
      )}
      {upscaling && !tooBig && (
        <p className="sz-hint">
          Larger than the original, so the image may look softer.
        </p>
      )}
    </>
  );
}
