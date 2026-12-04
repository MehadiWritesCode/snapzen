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

import { useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UploadZone from "@/components/upload/UploadZone";
import { loadImage } from "@/lib/imageResize";
import { formatBytes } from "@/lib/imageCompress";
import {
  convertImage,
  isFormatEncodable,
  supportsQuality,
  ConvertFormat,
  FORMAT_EXT,
  FORMAT_LABEL,
} from "@/lib/imageConvert";

const ALL_FORMATS: ConvertFormat[] = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/bmp",
  "image/x-icon",
  "image/svg+xml",
];

export default function ConvertPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [target, setTarget] = useState<ConvertFormat>("image/webp");
  const [quality, setQuality] = useState(0.85);
  const [supported, setSupported] = useState<Record<string, boolean>>({});
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Browser-bhede AVIF encode support alada — component mount hobar shathe
  // shathe feature-detect kore niye UI te reflect kora hoy.
  useEffect(() => {
    (async () => {
      const entries = await Promise.all(
        ALL_FORMATS.map(async (f) => [f, await isFormatEncodable(f)] as const),
      );
      setSupported(Object.fromEntries(entries));
    })();
  }, []);

  const handleFile = (f: File) => {
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setResultBlob(null);
    setResultUrl(null);
    setError(null);
  };

  const runConvert = async () => {
    if (!previewUrl || !file) return;
    setProcessing(true);
    setError(null);
    try {
      const img = await loadImage(previewUrl);
      // SVG source hole boro kore render kora hoy, nahole chhoto icon jhapsa hoy
      const blob = await convertImage(
        img,
        target,
        quality,
        file?.type === "image/svg+xml" ? { minSide: 1024 } : undefined,
      );
      setResultBlob(blob);
      setResultUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed.");
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${file.name.replace(/\.[^/.]+$/, "")}.${FORMAT_EXT[target]}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setResultBlob(null);
    setResultUrl(null);
    setError(null);
  };

  const savings =
    resultBlob && file && file.size > 0
      ? Math.round((1 - resultBlob.size / file.size) * 100)
      : null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">snapzen — Format Converter</span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              Change the format.
              <br />
              <span className="sz-gradient-text">Keep the image.</span>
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
                      Converted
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
                        alt="Converted"
                        className="w-full h-40 object-contain"
                      />
                    ) : (
                      <div className="w-full h-40 flex items-center justify-center">
                        <span className="sz-hint">Not converted yet</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <p className="sz-error px-5 py-4 text-sm font-semibold text-paper">
                  {error}
                </p>
              )}

              {target === "image/svg+xml" && (
                <p className="sz-notice">
                  SVG works best for logos, icons and flat artwork — the image
                  is traced into vector shapes. Photos will look posterized and
                  produce a large file.
                </p>
              )}

              {/* Controls */}
              <div className="sz-card p-5 sm:p-6 space-y-6">
                <div>
                  <p className="sz-label mb-3">Convert to</p>
                  <div className="flex flex-wrap gap-2">
                    {ALL_FORMATS.map((f) => {
                      const isKnownUnsupported = supported[f] === false;
                      return (
                        <button
                          key={f}
                          onClick={() => setTarget(f)}
                          disabled={isKnownUnsupported}
                          data-active={target === f}
                          aria-pressed={target === f}
                          title={
                            isKnownUnsupported
                              ? "Your browser can't encode this format"
                              : undefined
                          }
                          className="sz-chip disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
                        >
                          {FORMAT_LABEL[f]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {supportsQuality(target) && (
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
                      aria-label="Quality"
                    />
                  </label>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={runConvert}
                  disabled={processing}
                  className={`sz-btn ${resultBlob ? "sz-btn-secondary" : "sz-btn-primary"}`}
                >
                  <RefreshCw size={17} />
                  {processing ? "Converting…" : "Convert"}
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
