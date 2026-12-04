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

import { useEffect, useRef, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import UploadZone from "@/components/upload/UploadZone";
import ImagePreview from "@/components/ui/ImagePreview";
import DownloadButton from "@/components/ui/DownloadButton";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { removeBackground } from "@/lib/api";
import { loadImage, canvasToBlob } from "@/lib/imageResize";
import { formatBytes } from "@/lib/imageCompress";
import { UploadState, ProcessedResult, AppError, ApiError } from "@/types";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

type BgMode = "transparent" | "white" | "black" | "custom";

export default function Home() {
  const [state, setState] = useState<UploadState>("idle");
  const [result, setResult] = useState<ProcessedResult | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  const [lastFile, setLastFile] = useState<File | null>(null);
  const [bgMode, setBgMode] = useState<BgMode>("transparent");
  const [customColor, setCustomColor] = useState("#6d4aff");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Cancel / purono request er late result ignore korar jonno
  const runId = useRef(0);

  const bg: string | null =
    bgMode === "transparent"
      ? null
      : bgMode === "white"
        ? "#ffffff"
        : bgMode === "black"
          ? "#000000"
          : customColor;

  // Result change/unmount hole purono blob URL gulo revoke (memory leak bondho)
  useEffect(() => {
    return () => {
      for (const url of [result?.originalUrl, result?.resultUrl]) {
        if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
      }
    };
  }, [result]);

  const processFile = async (file: File) => {
    const id = ++runId.current;
    setState("processing");
    setResult(null);
    setError(null);
    setNotice(null);
    setLastFile(file);
    try {
      const res = await removeBackground(file);
      // Ei majhe user cancel/reset korle result felei dei
      if (id !== runId.current) return;
      setResult(res);
      setBgMode("transparent");
      setState("done");
    } catch (err) {
      if (id !== runId.current) return;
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
    runId.current++;
    setState("idle");
    setResult(null);
    setError(null);
    setLastFile(null);
    setNotice(null);
  };

  // Colored background e download: transparent PNG er niche rong fill kore compose kori
  const downloadWithBackground = async () => {
    if (!result || !bg || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const img = await loadImage(result.resultUrl);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const blob = await canvasToBlob(canvas, "image/png");

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${result.fileName.replace(/\.[^/.]+$/, "")}-bg.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      // Sathe sathe revoke korle kichu browser e download fail kore
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice(`Saved · ${formatBytes(blob.size)}`);
    } catch {
      setNotice("Couldn't save with this background. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const showResult = state === "done" && !!result;

  return (
    <>
      <Navbar />
      <main
        className={`min-h-screen flex flex-col items-center px-4 sm:px-8 pb-8 ${
          showResult ? "pt-28 sm:pt-32" : "pt-12 sm:pt-20"
        }`}
      >
        <div className={`w-full ${showResult ? "max-w-6xl" : "max-w-2xl"}`}>
          {!showResult && (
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
          )}

          {state === "idle" && (
            <UploadZone onFileSelected={handleFileSelected} />
          )}

          {state === "processing" && (
            <div
              className="sz-card p-10 sm:p-14 flex flex-col items-center justify-center gap-5 text-center"
              role="status"
              aria-live="polite"
            >
              <LoadingSpinner />
              <div>
                <p className="font-display text-lg font-extrabold text-paper">
                  Removing the background…
                </p>
                {lastFile && (
                  <p className="sz-hint mt-1 truncate max-w-xs mx-auto">
                    {lastFile.name} · {formatBytes(lastFile.size)}
                  </p>
                )}
                <p className="sz-hint mt-1">
                  Big images can take a little longer.
                </p>
              </div>
              <button onClick={reset} className="sz-btn sz-btn-ghost">
                Cancel
              </button>
            </div>
          )}

          {showResult && result && (
            <div className="grid items-start gap-5 sz-fade-up lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="min-w-0">
                <ImagePreview
                  originalUrl={result.originalUrl}
                  resultUrl={result.resultUrl}
                  background={bg}
                />
              </div>

              <aside className="sz-card flex flex-col gap-5 p-5 lg:sticky lg:top-28">
                <div>
                  <p className="sz-label mb-3">Background</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { key: "transparent", label: "Transparent" },
                        { key: "white", label: "White" },
                        { key: "black", label: "Black" },
                        { key: "custom", label: "Custom" },
                      ] as const
                    ).map((b) => (
                      <button
                        key={b.key}
                        onClick={() => {
                          setBgMode(b.key);
                          setNotice(null);
                        }}
                        data-active={bgMode === b.key}
                        aria-pressed={bgMode === b.key}
                        className="sz-chip"
                      >
                        {b.label}
                      </button>
                    ))}
                    {bgMode === "custom" && (
                      <input
                        type="color"
                        value={customColor}
                        onChange={(e) => {
                          setCustomColor(e.target.value);
                          setNotice(null);
                        }}
                        aria-label="Custom background color"
                        className="h-9 w-12 cursor-pointer rounded-lg border border-black/10 bg-transparent p-0.5 dark:border-white/10"
                      />
                    )}
                  </div>
                  <p className="sz-hint mt-3">
                    {bg
                      ? "The download will include this background."
                      : "Transparent PNG, ready to place anywhere."}
                  </p>
                </div>

                <div className="space-y-3 border-t border-black/10 pt-4 dark:border-white/10">
                  <p className="sz-hint min-h-5" role="status">
                    {notice}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {bg ? (
                      <button
                        onClick={downloadWithBackground}
                        disabled={saving}
                        className="sz-btn sz-btn-primary"
                      >
                        <Download size={17} />
                        {saving ? "Saving…" : "Download"}
                      </button>
                    ) : (
                      <DownloadButton
                        resultUrl={result.resultUrl}
                        fileName={result.fileName}
                      />
                    )}
                    <button onClick={reset} className="sz-btn sz-btn-ghost">
                      Start over
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {state === "error" && error && (
            <div role="alert" className="sz-error p-8 text-center sz-fade-up">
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
