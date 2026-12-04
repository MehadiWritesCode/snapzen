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

export default function FaviconHero() {
  return (
    <div className="text-center mb-10 sz-fade-up">
      <span className="sz-eyebrow mb-5">snapzen — Favicon Generator</span>
      <h1 className="sz-title text-5xl sm:text-7xl">
        One image.
        <br />
        <span className="sz-gradient-text">Every favicon size.</span>
      </h1>
      <p className="text-sm sm:text-base text-paper-soft font-medium mt-5 max-w-lg mx-auto">
        Turn your image into a ready-to-use favicon and a complete set of PNG
        icons for your website.
      </p>
    </div>
  );
}
