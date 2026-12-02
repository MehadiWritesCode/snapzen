"use client";

/*
 * Snapzen - <one-line project description>
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import ImagePreview from "@/components/ImagePreview";
import DownloadButton from "@/components/DownloadButton";
import LoadingSpinner from "@/components/LoadingSpinner";
import { removeBackground } from "@/lib/api";
import { UploadState, ProcessedResult, AppError, ApiError } from "@/types";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Home() {
  const [state, setState] = useState<UploadState>("idle");
  const [result, setResult] = useState<ProcessedResult | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);

  const processFile = async (file: File) => {
    setState("processing");
    setResult(null);
    setError(null);
    setLastFile(file);
    try {
      const res = await removeBackground(file);
      setResult(res);
      setState("done");
    } catch (err) {
      if (err instanceof ApiError) {
        setError({ code: err.code, message: err.message });
      } else {
        setError({
          code: "unknown",
          message: "Something unexpected happened. Please try again.",
        });
      }
      setState("error");
    }
  };

  const handleFileSelected = (file: File) => processFile(file);

  const retry = () => {
    if (lastFile) processFile(lastFile);
  };

  const reset = () => {
    setState("idle");
    setResult(null);
    setError(null);
    setLastFile(null);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">
              snapzen — Studio Cutout Tool
            </span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              Cut the background.
              <br />
              <span className="sz-gradient-text">Keep the subject.</span>
            </h1>
          </div>

          {state === "idle" && (
            <UploadZone onFileSelected={handleFileSelected} />
          )}

          {state === "processing" && (
            <div className="sz-card p-16 flex items-center justify-center">
              <LoadingSpinner />
            </div>
          )}

          {state === "done" && result && (
            <div className="space-y-6 sz-fade-up">
              <ImagePreview
                originalUrl={result.originalUrl}
                resultUrl={result.resultUrl}
              />
              <div className="flex items-center gap-3 flex-wrap">
                <DownloadButton
                  resultUrl={result.resultUrl}
                  fileName={result.fileName}
                />
                <button onClick={reset} className="sz-btn sz-btn-ghost">
                  Start over
                </button>
              </div>
            </div>
          )}

          {state === "error" && error && (
            <div className="sz-error p-8 text-center sz-fade-up">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-coral/15 text-xl font-extrabold text-coral">
                !
              </div>
              <p className="font-display text-xl font-extrabold text-paper mb-1">
                {errorLabel(error.code)}
              </p>
              <p className="text-sm font-medium text-paper-soft">
                {error.message}
              </p>
              <div className="flex items-center justify-center gap-3 mt-6">
                {lastFile && (
                  <button onClick={retry} className="sz-btn sz-btn-primary">
                    <RotateCcw size={16} />
                    Try again
                  </button>
                )}
                <button onClick={reset} className="sz-btn sz-btn-ghost">
                  Start over
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function errorLabel(code: AppError["code"]) {
  switch (code) {
    case "file-too-large":
      return "File too large";
    case "unsupported-format":
      return "Unsupported format";
    case "timeout":
      return "Timed out";
    case "network-error":
      return "Connection error";
    case "model-failure":
      return "Processing failed";
    default:
      return "Something went wrong";
  }
}
