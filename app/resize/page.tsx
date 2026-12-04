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
import ResizeHero from "@/components/resize/ResizeHero";
import ResizeWorkspace from "@/components/resize/ResizeWorkspace";
import { useResizeEditor } from "@/hooks/resize/useResizeEditor";

export default function ResizePage() {
  const editor = useResizeEditor();
  const {
    file,
    previewUrl,
    naturalSize,
    loading,
    error,
    setError,
    handleFile,
  } = editor;
  const editing = !!(file && previewUrl && naturalSize);

  return (
    <>
      <Navbar />
      <main
        className={`min-h-screen flex flex-col items-center px-4 sm:px-8 pb-8 ${
          editing ? "pt-28 sm:pt-32" : "pt-12 sm:pt-20"
        }`}
      >
        <div className={`w-full ${editing ? "max-w-6xl" : "max-w-2xl"}`}>
          {!editing && <ResizeHero />}

          {error && (
            <div
              role="alert"
              className="sz-card p-4 mb-5 text-sm flex items-start justify-between gap-3"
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

          {editing && <ResizeWorkspace editor={editor} />}
        </div>
      </main>
      <Footer />
    </>
  );
}
