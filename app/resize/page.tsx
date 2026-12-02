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
import { Download } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import UploadZone from "@/components/UploadZone";
import {
  resizeImage,
  resizeImageCropFit,
  loadImage,
  canvasToBlob,
} from "@/lib/imageResize";

interface Preset {
  label: string;
  width: number;
  height: number;
}

const PRESETS: Preset[] = [
  { label: "Instagram Post", width: 1080, height: 1080 },
  { label: "Instagram Story", width: 1080, height: 1920 },
  { label: "Facebook Cover", width: 820, height: 312 },
  { label: "Twitter/X Post", width: 1600, height: 900 },
  { label: "LinkedIn Post", width: 1200, height: 627 },
  { label: "YouTube Thumbnail", width: 1280, height: 720 },
];

type ResizeMode = "stretch" | "crop";

export default function ResizePage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{
    w: number;
    h: number;
  } | null>(null);
  const [width, setWidth] = useState(1080);
  const [height, setHeight] = useState(1080);
  const [lockAspect, setLockAspect] = useState(true);
  const [mode, setMode] = useState<ResizeMode>("stretch");
  const [processing, setProcessing] = useState(false);

  const handleFile = async (f: File) => {
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreviewUrl(url);
    const img = await loadImage(url);
    setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    setWidth(img.naturalWidth);
    setHeight(img.naturalHeight);
  };

  const aspectRatio = naturalSize ? naturalSize.w / naturalSize.h : 1;

  const handleWidthChange = (val: number) => {
    setWidth(val);
    if (lockAspect) setHeight(Math.round(val / aspectRatio));
  };

  const handleHeightChange = (val: number) => {
    setHeight(val);
    if (lockAspect) setWidth(Math.round(val * aspectRatio));
  };

  const applyPreset = (preset: Preset) => {
    setLockAspect(false);
    setWidth(preset.width);
    setHeight(preset.height);
  };

  const handleDownload = async () => {
    if (!previewUrl || !file) return;
    setProcessing(true);
    try {
      const img = await loadImage(previewUrl);
      const canvas =
        mode === "crop"
          ? resizeImageCropFit(img, width, height)
          : resizeImage(img, width, height);
      const blob = await canvasToBlob(canvas, "image/png");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `resized-${width}x${height}-${file.name.replace(/\.[^/.]+$/, "")}.png`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setNaturalSize(null);
  };

  const safeWidth = width > 0 ? width : 1;
  const safeHeight = height > 0 ? height : 1;

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">snapzen — Resize Tool</span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              Resize to any size.
              <br />
              <span className="sz-gradient-text">No quality loss.</span>
            </h1>
          </div>

          {!file && <UploadZone onFileSelected={handleFile} />}

          {file && previewUrl && naturalSize && (
            <div className="space-y-5 sz-fade-up">
              {/* Preview */}
              <div className="sz-card p-4 sm:p-5 space-y-4">
                <div
                  className="sz-media checkerboard mx-auto transition-all duration-200"
                  style={{
                    aspectRatio: `${safeWidth} / ${safeHeight}`,
                    maxWidth: "100%",
                    maxHeight: "24rem",
                  }}
                >
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className={`w-full h-full ${
                      mode === "crop" ? "object-cover" : "object-fill"
                    }`}
                  />
                </div>

                <p className="flex items-center justify-center flex-wrap gap-x-2 gap-y-1 text-center">
                  <span className="sz-hint">
                    Original: {naturalSize.w} × {naturalSize.h}px
                  </span>
                  <span className="sz-badge">
                    → {width} × {height}px
                  </span>
                </p>
              </div>

              {/* Controls */}
              <div className="sz-card p-5 sm:p-6 space-y-6">
                <div>
                  <p className="sz-label mb-3">Mode</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setMode("stretch")}
                      data-active={mode === "stretch"}
                      aria-pressed={mode === "stretch"}
                      className="sz-chip"
                    >
                      Stretch
                    </button>
                    <button
                      onClick={() => setMode("crop")}
                      data-active={mode === "crop"}
                      aria-pressed={mode === "crop"}
                      className="sz-chip"
                    >
                      Fit (crop)
                    </button>
                  </div>
                </div>

                <div>
                  <p className="sz-label mb-3">Quick presets</p>
                  <div className="flex flex-wrap gap-2">
                    {PRESETS.map((preset) => {
                      const active =
                        width === preset.width && height === preset.height;
                      return (
                        <button
                          key={preset.label}
                          onClick={() => applyPreset(preset)}
                          data-active={active}
                          aria-pressed={active}
                          className="sz-chip"
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <label className="flex flex-col gap-2">
                    <span className="sz-label">Width (px)</span>
                    <input
                      type="number"
                      value={width}
                      onChange={(e) =>
                        handleWidthChange(Number(e.target.value))
                      }
                      className="sz-input"
                    />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="sz-label">Height (px)</span>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) =>
                        handleHeightChange(Number(e.target.value))
                      }
                      className="sz-input"
                    />
                  </label>
                </div>

                <label className="flex items-center gap-3 cursor-pointer w-fit">
                  <input
                    type="checkbox"
                    checked={lockAspect}
                    onChange={(e) => setLockAspect(e.target.checked)}
                  />
                  <span className="sz-label">Lock aspect ratio</span>
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={handleDownload}
                  disabled={processing}
                  className="sz-btn sz-btn-primary"
                >
                  <Download size={17} />
                  {processing ? "Processing…" : "Download"}
                </button>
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
