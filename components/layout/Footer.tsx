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

import Link from "next/link";
import { Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full px-4 sm:px-8 pb-8 mt-16">
      <div className="mx-auto max-w-6xl sz-card px-6 py-6 sm:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm font-semibold text-paper-soft">
            Built with <span className="text-coral">♥</span> by{" "}
            <span className="text-paper font-extrabold">Md. Mehadi Hasan</span>
          </p>
          <Link
            href="mailto:mehadi.hasan.engr@gmail.com"
            className="sz-btn sz-btn-secondary sz-btn-sm"
          >
            <Mail size={15} />
            mehadi.hasan.engr@gmail.com
          </Link>
        </div>
        <p className="mt-5 pt-5 border-t border-line text-center text-xs font-medium text-paper-soft">
          © {new Date().getFullYear()} snapzen — powered by fine-tuned BiRefNet
        </p>
      </div>
    </footer>
  );
}
