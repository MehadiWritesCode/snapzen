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
import { Download, Minimize2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UploadZone from "@/components/upload/UploadZone";
import { loadImage } from "@/lib/imageResize";
import {
  compressImage,
  posterizeCanvas,
  formatBytes,
} from "@/lib/imageCompress";

type Format = "image/jpeg" | "image/webp" | "image/png";

export default function CompressPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [format, setFormat] = useState<Format>("image/jpeg");
  const [quality, setQuality] = useState(0.7);
  const [posterizeLevels, setPosterizeLevels] = useState(64);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [fellBackToOriginal, setFellBackToOriginal] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleFile = (f: File) => {
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setOriginalSize(f.size);
    setResultBlob(null);
    setResultUrl(null);
    setFellBackToOriginal(false);
  };

  // Compressed file original theke boro hole, original-i rekhe dao —
  // "compression" jeno kokhono file boro na kore dey
  const finalizeResult = (blob: Blob) => {
    if (file && blob.size >= file.size) {
      setResultBlob(file);
      setResultUrl(URL.createObjectURL(file));
      setFellBackToOriginal(true);
    } else {
      setResultBlob(blob);
      setResultUrl(URL.createObjectURL(blob));
      setFellBackToOriginal(false);
    }
  };

  const runCompress = async () => {
    if (!previewUrl || !file) return;
    setProcessing(true);
    try {
      const img = await loadImage(previewUrl);

      if (format === "image/png" && posterizeLevels < 256) {
        const posterized = await posterizeCanvas(img, posterizeLevels);
        const blob = await new Promise<Blob>((resolve, reject) => {
          posterized.toBlob(
            (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
            "image/png",
          );
        });
        finalizeResult(blob);
      } else {
        const result = await compressImage(img, format, quality);
        finalizeResult(result.blob);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const ext =
      format === "image/jpeg"
        ? "jpg"
        : format === "image/webp"
          ? "webp"
          : "png";
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `compressed-${file.name.replace(/\.[^/.]+$/, "")}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setResultBlob(null);
    setResultUrl(null);
    setOriginalSize(0);
    setFellBackToOriginal(false);
  };

  const savings =
    resultBlob && originalSize > 0
      ? Math.round((1 - resultBlob.size / originalSize) * 100)
      : null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">snapzen — Compressor</span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              Shrink the file.
              <br />
              <span className="sz-gradient-text">Keep the quality.</span>
            </h1>
          </div>

          {!file && <UploadZone onFileSelected={handleFile} />}

          {file && previewUrl && (
            <div className="space-y-5 sz-fade-up">
              {/* Before / After */}
              <div className="grid grid-cols-2 gap-4">
                <div className="sz-card p-3">
                  <p className="sz-label px-1 pb-2">
                    Original — {formatBytes(originalSize)}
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
                      Compressed
                      {resultBlob && ` — ${formatBytes(resultBlob.size)}`}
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

              {/* Fallback notice — file size er niche, controls er upore */}
              {fellBackToOriginal && (
                <p className="sz-notice">
                  Your original was already well-optimized — re-compressing
                  would have increased the size, so we kept the original file
                  instead.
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

                {format !== "image/png" ? (
                  <label className="flex flex-col gap-3">
                    <span className="sz-label flex items-center justify-between">
                      Quality
                      <span className="sz-badge">
                        {Math.round(quality * 100)}%
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={quality}
                      onChange={(e) => setQuality(Number(e.target.value))}
                    />
                  </label>
                ) : (
                  <label className="flex flex-col gap-3">
                    <span className="sz-label flex items-center justify-between gap-3">
                      <span>
                        Color levels
                        <span className="sz-hint ml-2">
                          {posterizeLevels >= 256
                            ? "(off, lossless)"
                            : "(fewer = smaller file)"}
                        </span>
                      </span>
                      <span className="sz-badge">{posterizeLevels}</span>
                    </span>
                    <input
                      type="range"
                      min={8}
                      max={256}
                      step={8}
                      value={posterizeLevels}
                      onChange={(e) =>
                        setPosterizeLevels(Number(e.target.value))
                      }
                    />
                  </label>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={runCompress}
                  disabled={processing}
                  className={`sz-btn ${resultBlob ? "sz-btn-secondary" : "sz-btn-primary"}`}
                >
                  <Minimize2 size={17} />
                  {processing ? "Compressing…" : "Compress"}
                </button>
                {resultBlob && (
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
