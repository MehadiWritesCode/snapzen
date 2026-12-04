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

import { useState } from "react";
import { Download, Target } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UploadZone from "@/components/upload/UploadZone";
import { loadImage } from "@/lib/imageResize";
import {
  compressToTargetSize,
  formatBytes,
  TargetSizeResult,
} from "@/lib/imageCompress";

type Format = "image/jpeg" | "image/webp" | "image/png";

// Bangladesh-e common form requirement gulo — quick-pick hisebe deya,
// user ke KB type na kore ekta button click korleই hoye jay.
const PRESETS = [
  { label: "50 KB", kb: 50 },
  { label: "100 KB", kb: 100 },
  { label: "150 KB", kb: 150 },
  { label: "200 KB", kb: 200 },
];

export default function TargetSizePage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [format, setFormat] = useState<Format>("image/jpeg");
  const [targetKb, setTargetKb] = useState(100);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<TargetSizeResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);

  const handleFile = (f: File) => {
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResult(null);
    setResultUrl(null);
  };

  const runCompress = async () => {
    if (!previewUrl) return;
    setProcessing(true);
    try {
      const img = await loadImage(previewUrl);
      const targetBytes = targetKb * 1024;
      const res = await compressToTargetSize(img, format, targetBytes);
      setResult(res);
      setResultUrl(URL.createObjectURL(res.blob));
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!result || !file) return;
    const ext =
      format === "image/jpeg"
        ? "jpg"
        : format === "image/webp"
          ? "webp"
          : "png";
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${file.name.replace(/\.[^/.]+$/, "")}-${targetKb}kb.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setResultUrl(null);
  };

  const savings =
    result && file && file.size > 0
      ? Math.round((1 - result.sizeBytes / file.size) * 100)
      : null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">snapzen — Target Size</span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              Name the size.
              <br />
              <span className="sz-gradient-text">We&apos;ll hit it.</span>
            </h1>
          </div>

          {!file && <UploadZone onFileSelected={handleFile} />}

          {file && previewUrl && (
            <div className="space-y-5 sz-fade-up">
              {/* Before / After */}
              <div className="grid grid-cols-2 gap-4">
                <div className="sz-card p-3">
                  <p className="sz-label px-1 pb-2">
                    Original — {formatBytes(file.size)}
                  </p>
                  <div className="sz-media checkerboard">
                    <img
                      src={previewUrl}
                      alt="Original"
                      className="w-full h-40 object-contain"
                    />
                  </div>
                </div>
                <div className="sz-card p-3 ring-2 ring-accent/25">
                  <p className="sz-label px-1 pb-2 flex items-center flex-wrap gap-x-2 gap-y-1">
                    <span>
                      Result
                      {result && ` — ${formatBytes(result.sizeBytes)}`}
                    </span>
                    {savings !== null && (
                      <span
                        className={`sz-badge ${savings >= 0 ? "" : "sz-badge-bad"}`}
                      >
                        {savings >= 0 ? "-" : "+"}
                        {Math.abs(savings)}%
                      </span>
                    )}
                  </p>
                  <div className="sz-media checkerboard">
                    {resultUrl ? (
                      <img
                        src={resultUrl}
                        alt="Compressed"
                        className="w-full h-40 object-contain"
                      />
                    ) : (
                      <div className="w-full h-40 flex items-center justify-center">
                        <span className="sz-hint">Not compressed yet</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {result && !result.achievedTarget && (
                <p className="sz-notice">
                  Couldn&apos;t reach {targetKb}KB without destroying quality —
                  got as close as possible ({formatBytes(result.sizeBytes)}).
                  Try a smaller image dimension, or raise the target.
                </p>
              )}

              {result && result.achievedTarget && (
                <p className="rounded-2xl border border-mint/40 bg-mint/15 px-4 py-3 text-sm font-medium text-paper">
                  Target hit in {result.attempts} pass
                  {result.attempts > 1 ? "es" : ""} — final size{" "}
                  {formatBytes(result.sizeBytes)}, under your {targetKb}KB
                  limit.
                </p>
              )}

              {/* Controls */}
              <div className="sz-card p-5 sm:p-6 space-y-6">
                <div>
                  <p className="sz-label mb-3">Format</p>
                  <div className="flex flex-wrap gap-2">
                    {(
                      ["image/jpeg", "image/webp", "image/png"] as Format[]
                    ).map((f) => (
                      <button
                        key={f}
                        onClick={() => setFormat(f)}
                        data-active={format === f}
                        aria-pressed={format === f}
                        className="sz-chip"
                      >
                        {f === "image/jpeg"
                          ? "JPG"
                          : f === "image/webp"
                            ? "WEBP"
                            : "PNG"}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="sz-label mb-3">Target size</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {PRESETS.map((p) => (
                      <button
                        key={p.kb}
                        onClick={() => setTargetKb(p.kb)}
                        data-active={targetKb === p.kb}
                        aria-pressed={targetKb === p.kb}
                        className="sz-chip"
                      >
                        {p.label}
                      </button>
                    ))}
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={5}
                        max={10000}
                        value={targetKb}
                        onChange={(e) => setTargetKb(Number(e.target.value))}
                        className="sz-input !w-24 !py-2"
                        aria-label="Custom target size in KB"
                      />
                      <span className="sz-label">KB</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={runCompress}
                  disabled={processing}
                  className={`sz-btn ${result ? "sz-btn-secondary" : "sz-btn-primary"}`}
                >
                  <Target size={17} />
                  {processing ? "Compressing…" : "Compress to target"}
                </button>
                {result && (
                  <button
                    onClick={handleDownload}
                    className="sz-btn sz-btn-primary"
                  >
                    <Download size={17} />
                    Download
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
