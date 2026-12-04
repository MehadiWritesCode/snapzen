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
import MultiUploadZone from "@/components/upload/MultiUploadZone";
import BatchHero from "@/components/batch/BatchHero";
import BatchWorkspace from "@/components/batch/BatchWorkspace";
import { useBatchEditor } from "@/hooks/batch/useBatchEditor";

export default function BatchPage() {
  const editor = useBatchEditor();
  const { jobs, addFiles } = editor.batch;

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <BatchHero />

          {jobs.length === 0 ? (
            <MultiUploadZone onFilesSelected={addFiles} />
          ) : (
            <BatchWorkspace editor={editor} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
