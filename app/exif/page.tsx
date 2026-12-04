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
import { Download, ShieldCheck } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import UploadZone from "@/components/upload/UploadZone";
import { loadImage } from "@/lib/imageResize";
import { formatBytes } from "@/lib/imageCompress";
import { readExif, stripMetadata, ExifEntry } from "@/lib/exif";

export default function ExifPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [entries, setEntries] = useState<ExifEntry[] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [cleanedBlob, setCleanedBlob] = useState<Blob | null>(null);
  const [cleaning, setCleaning] = useState(false);

  const handleFile = async (f: File) => {
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setEntries(null);
    setCleanedBlob(null);
    setScanning(true);
    try {
      const result = await readExif(f);
      setEntries(result);
    } finally {
      setScanning(false);
    }
  };

  const handleClean = async () => {
    if (!file || !previewUrl) return;
    setCleaning(true);
    try {
      const img = await loadImage(previewUrl);
      const blob = await stripMetadata(img, file.type);
      setCleanedBlob(blob);
    } finally {
      setCleaning(false);
    }
  };

  const handleDownload = () => {
    if (!cleanedBlob || !file) return;
    const url = URL.createObjectURL(cleanedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `clean-${file.name}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setEntries(null);
    setCleanedBlob(null);
  };

  const hasGps = !!entries?.some((e) => e.label === "GPS Location");

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">snapzen — Metadata Viewer</span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              See what&apos;s hidden.
              <br />
              <span className="sz-gradient-text">Then erase it.</span>
            </h1>
          </div>

          {!file && <UploadZone onFileSelected={handleFile} />}

          {file && previewUrl && (
            <div className="space-y-5 sz-fade-up">
              {/* Preview */}
              <div className="sz-card p-3">
                <div className="sz-media checkerboard">
                  <img
                    src={previewUrl}
                    alt="Uploaded"
                    className="w-full h-48 object-contain"
                  />
                </div>
                <p className="sz-label px-1 pt-3 truncate">
                  {file.name} — {formatBytes(file.size)}
                </p>
              </div>

              {/* Metadata */}
              <div className="sz-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="sz-label">Metadata found</p>
                  {entries && entries.length > 0 && (
                    <span className="sz-badge">{entries.length} fields</span>
                  )}
                </div>

                {scanning && <p className="sz-hint animate-pulse">Scanning…</p>}

                {!scanning && entries && entries.length === 0 && (
                  <p className="sz-notice">
                    No EXIF metadata found in this file — either it&apos;s
                    already clean, or this format doesn&apos;t carry EXIF (only
                    JPEG is scanned).
                  </p>
                )}

                {!scanning && entries && entries.length > 0 && (
                  <div className="space-y-3">
                    <div className="divide-y divide-line">
                      {entries.map((e, i) => (
                        <div
                          key={i}
                          className="flex items-start justify-between gap-4 py-2.5 text-sm"
                        >
                          <span className="font-semibold text-paper-soft shrink-0">
                            {e.label}
                          </span>
                          <span className="text-paper text-right font-mono text-xs break-all">
                            {e.value}
                          </span>
                        </div>
                      ))}
                    </div>
                    {hasGps && (
                      <p className="sz-error px-5 py-4 text-sm font-semibold text-paper">
                        ⚠ This file exposes exact location data
                      </p>
                    )}
                  </div>
                )}
              </div>

              {cleanedBlob && (
                <p className="rounded-2xl border border-mint/40 bg-mint/15 px-4 py-3 text-sm font-medium text-paper">
                  All metadata removed — your clean file is ready (
                  {formatBytes(cleanedBlob.size)}).
                </p>
              )}

              {/* Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={handleClean}
                  disabled={cleaning}
                  className={`sz-btn ${cleanedBlob ? "sz-btn-secondary" : "sz-btn-primary"}`}
                >
                  <ShieldCheck size={17} />
                  {cleaning ? "Removing…" : "Remove all metadata"}
                </button>
                {cleanedBlob && (
                  <button
                    onClick={handleDownload}
                    className="sz-btn sz-btn-primary"
                  >
                    <Download size={17} />
                    Download clean file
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
