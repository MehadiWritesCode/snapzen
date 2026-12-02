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

import { useRef, useState, useCallback, useEffect } from "react";
import { Crop, Download, Move } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import UploadZone from "@/components/UploadZone";
import { loadImage } from "@/lib/imageResize";
import { canvasToBlob } from "@/lib/imageResize";
import { formatBytes } from "@/lib/imageCompress";
import {
  CROP_PRESETS,
  CropPreset,
  coverScale,
  clampPan,
  renderCrop,
} from "@/lib/imageCrop";

const MAX_PREVIEW_WIDTH = 420;

export default function CropPage() {
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [preset, setPreset] = useState<CropPreset>(CROP_PRESETS[0]);
  const [customW, setCustomW] = useState(1080);
  const [customH, setCustomH] = useState(1080);
  const [useCustom, setUseCustom] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const dragState = useRef<{
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const target = useCustom ? { width: customW, height: customH } : preset;

  const previewScale = Math.min(1, MAX_PREVIEW_WIDTH / target.width);
  const previewW = target.width * previewScale;
  const previewH = target.height * previewScale;

  const baseScale = img
    ? coverScale(img.width, img.height, target.width, target.height)
    : 1;
  const scale = baseScale * zoom;

  // Preset/custom size palte gele ba notun image load hole, pan center kore
  // reset kora hoy — nahole purano crop position notun aspect ratio te
  // out-of-bounds hoye jete pare.
  const recenter = useCallback(
    (imageEl: HTMLImageElement, w: number, h: number) => {
      const s = coverScale(imageEl.width, imageEl.height, w, h);
      const dispW = imageEl.width * s;
      const dispH = imageEl.height * s;
      setPan({ x: (w - dispW) / 2, y: (h - dispH) / 2 });
      setZoom(1);
    },
    [],
  );

  useEffect(() => {
    if (img) recenter(img, target.width, target.height);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, useCustom, customW, customH, img]);

  const handleFile = async (f: File) => {
    setFile(f);
    setResultBlob(null);
    setResultUrl(null);
    const url = URL.createObjectURL(f);
    const image = await loadImage(url);
    setImg(image);
    recenter(image, target.width, target.height);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState.current || !img) return;
    const dxScreen = e.clientX - dragState.current.startX;
    const dyScreen = e.clientY - dragState.current.startY;
    // Preview screen-e dragged pixel ke actual target-space e convert kora hoy
    const dxTarget = dxScreen / previewScale;
    const dyTarget = dyScreen / previewScale;
    const next = clampPan(
      dragState.current.panX + dxTarget,
      dragState.current.panY + dyTarget,
      img.width,
      img.height,
      scale,
      target.width,
      target.height,
    );
    setPan(next);
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  const handleZoomChange = (z: number) => {
    if (!img) return;
    setZoom(z);
    const newScale = baseScale * z;
    setPan((prev) =>
      clampPan(
        prev.x,
        prev.y,
        img.width,
        img.height,
        newScale,
        target.width,
        target.height,
      ),
    );
  };

  const runCrop = async () => {
    if (!img) return;
    setProcessing(true);
    try {
      const canvas = renderCrop(
        img,
        target.width,
        target.height,
        scale,
        pan.x,
        pan.y,
      );
      const blob = await canvasToBlob(canvas, "image/png");
      setResultBlob(blob);
      setResultUrl(URL.createObjectURL(blob));
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (!resultBlob || !file) return;
    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${file.name.replace(/\.[^/.]+$/, "")}-crop.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setImg(null);
    setResultBlob(null);
    setResultUrl(null);
    setZoom(1);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">snapzen — Cropper</span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              Frame it right.
              <br />
              <span className="sz-gradient-text">For every platform.</span>
            </h1>
          </div>

          {!file && <UploadZone onFileSelected={handleFile} />}

          {file && img && (
            <div className="space-y-5 sz-fade-up">
              {/* Size presets */}
              <div className="sz-card p-5 sm:p-6 space-y-5">
                <div>
                  <p className="sz-label mb-3">Frame size</p>
                  <div className="flex flex-wrap gap-2">
                    {CROP_PRESETS.map((p) => {
                      const active = !useCustom && preset.label === p.label;
                      return (
                        <button
                          key={p.label}
                          onClick={() => {
                            setUseCustom(false);
                            setPreset(p);
                          }}
                          data-active={active}
                          aria-pressed={active}
                          className="sz-chip"
                        >
                          {p.label}
                          <span className="opacity-70 font-semibold">
                            {p.width}×{p.height}
                          </span>
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setUseCustom(true)}
                      data-active={useCustom}
                      aria-pressed={useCustom}
                      className="sz-chip"
                    >
                      Custom
                    </button>
                  </div>
                </div>

                {useCustom && (
                  <div className="grid grid-cols-2 gap-4">
                    <label className="flex flex-col gap-2">
                      <span className="sz-label">Width (px)</span>
                      <input
                        type="number"
                        min={16}
                        value={customW}
                        onChange={(e) => setCustomW(Number(e.target.value))}
                        className="sz-input"
                      />
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="sz-label">Height (px)</span>
                      <input
                        type="number"
                        min={16}
                        value={customH}
                        onChange={(e) => setCustomH(Number(e.target.value))}
                        className="sz-input"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Crop frame */}
              <div className="sz-card p-5 sm:p-6 space-y-5">
                <p className="sz-hint flex items-center justify-center gap-2 text-center">
                  <Move size={14} />
                  Drag inside the frame to reposition · exports at{" "}
                  {target.width}×{target.height}
                </p>

                <div
                  className="relative overflow-hidden mx-auto touch-none select-none cursor-move checkerboard rounded-2xl border-2 border-accent shadow-[var(--shadow-pop)]"
                  style={{ width: previewW, height: previewH }}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                >
                  <img
                    src={img.src}
                    alt="Crop preview"
                    draggable={false}
                    className="absolute top-0 left-0 max-w-none pointer-events-none"
                    style={{
                      width: img.width * scale * previewScale,
                      height: img.height * scale * previewScale,
                      transform: `translate(${pan.x * previewScale}px, ${pan.y * previewScale}px)`,
                    }}
                  />
                </div>

                <label className="flex flex-col gap-3">
                  <span className="sz-label flex items-center justify-between">
                    Zoom
                    <span className="sz-badge">{Math.round(zoom * 100)}%</span>
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.01}
                    value={zoom}
                    onChange={(e) => handleZoomChange(Number(e.target.value))}
                    aria-label="Zoom"
                  />
                </label>
              </div>

              {/* Result */}
              {resultUrl && (
                <div className="sz-card p-3 ring-2 ring-accent/25 max-w-xs mx-auto w-full">
                  <p className="sz-label px-1 pb-2">
                    Result — {resultBlob && formatBytes(resultBlob.size)}
                  </p>
                  <div className="sz-media checkerboard">
                    <img
                      src={resultUrl}
                      alt="Cropped result"
                      className="w-full object-contain"
                    />
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={runCrop}
                  disabled={processing}
                  className={`sz-btn ${resultBlob ? "sz-btn-secondary" : "sz-btn-primary"}`}
                >
                  <Crop size={17} />
                  {processing ? "Cropping…" : "Crop"}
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
