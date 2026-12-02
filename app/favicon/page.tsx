"use client";

import { useEffect, useState } from "react";
import {
  Download,
  FileArchive,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import JSZip from "jszip";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import UploadZone from "@/components/UploadZone";
import { resizeImage, loadImage, canvasToBlob } from "@/lib/imageResize";
import { createIco } from "@/lib/icoEncoder";

const ICO_SIZES = [16, 32, 48, 64];

const PNG_SIZES = [
  16, 24, 32, 48, 57, 60, 72, 76, 96, 114, 120, 144, 152, 167, 180, 192, 256,
  384, 512,
];

export default function FaviconPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = (selectedFile: File) => {
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setError(null);
    setProgress(null);
  };

  const buildSizedBlobs = async (sizes: number[]) => {
    if (!previewUrl) return [];
    const img = await loadImage(previewUrl);
    const results: { size: number; blob: Blob }[] = [];

    for (const size of sizes) {
      const canvas = resizeImage(img, size, size);
      const blob = await canvasToBlob(canvas, "image/png");
      results.push({ size, blob });
    }

    return results;
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadIco = async () => {
    if (!previewUrl) return;

    setProcessing(true);
    setError(null);
    setProgress("Generating favicon.ico…");

    try {
      const sizedBlobs = await buildSizedBlobs(ICO_SIZES);
      const ico = await createIco(sizedBlobs);
      downloadBlob(ico, "favicon.ico");
      setProgress("Your favicon.ico is ready.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate favicon.ico.",
      );
      setProgress(null);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadPngSet = async () => {
    if (!previewUrl) return;

    setProcessing(true);
    setError(null);

    try {
      const zip = new JSZip();
      const img = await loadImage(previewUrl);

      for (let index = 0; index < PNG_SIZES.length; index++) {
        const size = PNG_SIZES[index];
        setProgress(
          `Generating ${size}×${size}px… (${index + 1}/${PNG_SIZES.length})`,
        );

        const canvas = resizeImage(img, size, size);
        const blob = await canvasToBlob(canvas, "image/png");
        zip.file(`favicon-${size}x${size}.png`, blob);
      }

      setProgress("Packing your PNG files…");
      const zipBlob = await zip.generateAsync({ type: "blob" });
      downloadBlob(zipBlob, "favicon-png-set.zip");
      setProgress("Your PNG set is ready.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not generate the PNG set.",
      );
      setProgress(null);
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreviewUrl(null);
    setProgress(null);
    setError(null);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">snapzen — Favicon Generator</span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              One image.
              <br />
              <span className="sz-gradient-text">Every favicon size.</span>
            </h1>
            <p className="text-sm sm:text-base text-paper-soft font-medium mt-5 max-w-lg mx-auto">
              Turn your image into a ready-to-use favicon and a complete set of
              PNG icons for your website.
            </p>
          </div>

          {!file && <UploadZone onFileSelected={handleFile} />}

          {file && previewUrl && (
            <div className="space-y-6 sz-fade-up">
              <div className="sz-card p-4 sm:p-6">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <p className="sz-label mb-1">Image preview</p>
                    <p className="text-sm font-bold text-paper truncate max-w-[220px] sm:max-w-sm">
                      {file.name}
                    </p>
                  </div>
                  <span className="sz-badge">Ready to generate</span>
                </div>

                <div className="sz-media checkerboard min-h-56 sm:min-h-72 flex items-center justify-center p-6">
                  <img
                    src={previewUrl}
                    alt="Favicon source preview"
                    className="max-h-56 max-w-full object-contain"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sz-card p-5 sm:p-6 flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-accent/10 text-accent">
                      <ImageIcon size={20} />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-extrabold text-paper">
                        favicon.ico
                      </h2>
                      <p className="sz-label">4 sizes in one file</p>
                    </div>
                  </div>

                  <p className="text-sm text-paper-soft leading-relaxed mb-5 flex-1">
                    A browser-ready ICO file containing 16, 32, 48 and 64px
                    versions of your image.
                  </p>

                  <div className="flex flex-wrap gap-2 mb-5">
                    {ICO_SIZES.map((size) => (
                      <span key={size} className="sz-chip">
                        {size}px
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={handleDownloadIco}
                    disabled={processing}
                    className="sz-btn sz-btn-primary w-full"
                  >
                    <Download size={17} />
                    Download favicon.ico
                  </button>
                </div>

                <div className="sz-card p-5 sm:p-6 flex flex-col">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center bg-accent/10 text-accent">
                      <FileArchive size={20} />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-extrabold text-paper">
                        PNG icon set
                      </h2>
                      <p className="sz-label">
                        {PNG_SIZES.length} sizes · ZIP archive
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-paper-soft leading-relaxed mb-5 flex-1">
                    A complete collection of PNG icons from 16px up to 512px,
                    bundled into one convenient ZIP file.
                  </p>

                  <div className="flex flex-wrap gap-2 mb-5">
                    <span className="sz-chip">16px – 512px</span>
                    <span className="sz-chip">
                      {PNG_SIZES.length} PNG files
                    </span>
                  </div>

                  <button
                    onClick={handleDownloadPngSet}
                    disabled={processing}
                    className="sz-btn sz-btn-secondary w-full"
                  >
                    <Download size={17} />
                    Download PNG set
                  </button>
                </div>
              </div>

              {(processing || progress) && (
                <div className="sz-panel p-4 sm:p-5">
                  <div className="flex items-center gap-3">
                    {processing ? (
                      <RefreshCw
                        size={18}
                        className="text-accent animate-spin shrink-0"
                      />
                    ) : (
                      <span className="h-2.5 w-2.5 rounded-full bg-mint shrink-0" />
                    )}
                    <p className="text-sm font-semibold text-paper">
                      {progress}
                    </p>
                  </div>
                  {processing && (
                    <div className="h-1.5 rounded-full bg-accent/10 overflow-hidden mt-4">
                      <div className="h-full w-1/3 rounded-full bg-brand-gradient animate-pulse" />
                    </div>
                  )}
                </div>
              )}

              {error && (
                <div className="sz-error px-5 py-4 text-sm font-semibold text-paper">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-center">
                <button
                  onClick={reset}
                  disabled={processing}
                  className="sz-btn sz-btn-ghost"
                >
                  <RotateCcw size={16} />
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
