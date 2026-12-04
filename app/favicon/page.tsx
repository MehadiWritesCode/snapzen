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

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UploadZone from "@/components/upload/UploadZone";
import FaviconHero from "@/components/favicon/FaviconHero";
import FaviconWorkspace from "@/components/favicon/FaviconWorkspace";
import { useFaviconEditor } from "@/hooks/favicon/useFaviconEditor";

export default function FaviconPage() {
  const editor = useFaviconEditor();
  const { file, img, previews, loading, error, setError, handleFile } = editor;
  const editing = !!(file && img && previews);

  return (
    <>
      <Navbar />
      <main
        className={`min-h-screen flex flex-col items-center px-4 sm:px-8 pb-8 ${
          editing ? "pt-28 sm:pt-32" : "pt-12 sm:pt-20"
        }`}
      >
        <div className={`w-full ${editing ? "max-w-6xl" : "max-w-2xl"}`}>
          {!editing && <FaviconHero />}

          {error && (
            <div
              role="alert"
              className="sz-error px-5 py-4 mb-5 text-sm font-semibold text-paper flex items-start justify-between gap-3"
            >
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="sz-btn sz-btn-ghost sz-btn-sm"
              >
                Dismiss
              </button>
            </div>
          )}

          {!file && !loading && <UploadZone onFileSelected={handleFile} />}
          {loading && (
            <p className="sz-hint text-center" role="status">
              Opening image…
            </p>
          )}

          {editing && <FaviconWorkspace editor={editor} />}
        </div>
      </main>
      <Footer />
    </>
  );
}
