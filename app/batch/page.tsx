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

import { useEffect, useState } from "react";
import JSZip from "jszip";
import {
  Download,
  Eraser,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MultiUploadZone from "@/components/MultiUploadZone";
import { formatBytes } from "@/lib/imageCompress";
import {
  processBatchFile,
  BatchAction,
  BatchOptions,
} from "@/lib/batchProcess";
import { ConvertFormat } from "@/lib/imageConvert";
import { preloadModel } from "@/lib/api";

interface BatchJob {
  id: string;
  file: File;
  status: "queued" | "processing" | "done" | "error";
  resultBlob?: Blob;
  ext?: string;
  errorMsg?: string;
}

const ACTIONS: {
  value: BatchAction;
  label: string;
  hint: string;
  icon: LucideIcon;
}[] = [
  { value: "resize", label: "Resize", hint: "Set exact size", icon: Maximize2 },
  {
    value: "compress",
    label: "Compress",
    hint: "Smaller files",
    icon: Minimize2,
  },
  {
    value: "convert",
    label: "Convert",
    hint: "Change format",
    icon: RefreshCw,
  },
  {
    value: "remove-bg",
    label: "Remove BG",
    hint: "Transparent PNG",
    icon: Eraser,
  },
];

const FORMAT_LABEL: Record<string, string> = {
  "image/jpeg": "JPG",
  "image/webp": "WEBP",
  "image/png": "PNG",
};

function StatusBadge({ status }: { status: BatchJob["status"] }) {
  const base =
    "inline-flex items-center px-2.5 py-1 rounded-full text-[0.72rem] font-extrabold shrink-0";
  if (status === "done") return <span className="sz-badge">Done</span>;
  if (status === "error")
    return <span className="sz-badge sz-badge-bad">Failed</span>;
  if (status === "processing")
    return (
      <span className={`${base} bg-accent/15 text-accent animate-pulse`}>
        Processing…
      </span>
    );
  return <span className={`${base} bg-line/60 text-paper-soft`}>Queued</span>;
}

export default function BatchPage() {
  const [jobs, setJobs] = useState<BatchJob[]>([]);
  const [action, setAction] = useState<BatchAction>("compress");
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(800);
  const [quality, setQuality] = useState(0.75);
  const [compressFormat, setCompressFormat] = useState<
    "image/jpeg" | "image/webp" | "image/png"
  >("image/jpeg");
  const [convertFormat, setConvertFormat] =
    useState<ConvertFormat>("image/webp");
  const [running, setRunning] = useState(false);
  const [zipping, setZipping] = useState(false);

  // Remove BG select korle model download shuru kore dao, "Process" chapar age
  useEffect(() => {
    if (action === "remove-bg") {
      preloadModel().catch(() => {
        // silent — actual error processBatchFile call korar somoy dhora porbe
      });
    }
  }, [action]);

  const handleFiles = (files: File[]) => {
    const newJobs: BatchJob[] = files.map((f) => ({
      id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2)}`,
      file: f,
      status: "queued",
    }));
    setJobs((prev) => [...prev, ...newJobs]);
  };

  const buildConfig = (): BatchOptions => {
    if (action === "resize")
      return { action: "resize", options: { width, height } };
    if (action === "compress")
      return {
        action: "compress",
        options: { format: compressFormat, quality },
      };
    if (action === "remove-bg") return { action: "remove-bg" };
    return { action: "convert", options: { format: convertFormat, quality } };
  };

  // Ekta ekta kore process kora hoy (parallel na) — onek boro image ekshathe
  // process korle browser tab freeze hoye jete pare, tai sequential rakha hoyeche.
  const runBatch = async () => {
    setRunning(true);
    const config = buildConfig();

    for (const job of jobs) {
      if (job.status === "done") continue;
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, status: "processing" } : j)),
      );
      try {
        const { blob, ext } = await processBatchFile(job.file, config);
        setJobs((prev) =>
          prev.map((j) =>
            j.id === job.id
              ? { ...j, status: "done", resultBlob: blob, ext }
              : j,
          ),
        );
      } catch (err) {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === job.id
              ? {
                  ...j,
                  status: "error",
                  errorMsg: err instanceof Error ? err.message : "Failed",
                }
              : j,
          ),
        );
      }
    }
    setRunning(false);
  };

  const downloadZip = async () => {
    const doneJobs = jobs.filter((j) => j.status === "done" && j.resultBlob);
    if (!doneJobs.length) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      const usedNames = new Set<string>();
      for (const job of doneJobs) {
        const baseName = job.file.name.replace(/\.[^/.]+$/, "");
        let name = `${baseName}.${job.ext}`;
        // Duplicate filename hole ekta counter suffix jog kora hoy
        let counter = 1;
        while (usedNames.has(name)) {
          name = `${baseName}-${counter}.${job.ext}`;
          counter++;
        }
        usedNames.add(name);
        zip.file(name, job.resultBlob!);
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "snapzen-batch.zip";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setZipping(false);
    }
  };

  const removeJob = (id: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== id));
  };

  const reset = () => setJobs([]);

  const doneCount = jobs.filter((j) => j.status === "done").length;
  const errorCount = jobs.filter((j) => j.status === "error").length;
  const progress =
    jobs.length > 0
      ? Math.round(((doneCount + errorCount) / jobs.length) * 100)
      : 0;

  return (
    <>
      <Navbar />
      <main className="min-h-screen flex flex-col items-center px-4 sm:px-8 pt-12 sm:pt-20 pb-8">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10 sz-fade-up">
            <span className="sz-eyebrow mb-5">snapzen — Batch</span>
            <h1 className="sz-title text-5xl sm:text-7xl">
              One action.
              <br />
              <span className="sz-gradient-text">Every photo.</span>
            </h1>
          </div>

          {jobs.length === 0 && (
            <MultiUploadZone onFilesSelected={handleFiles} />
          )}

          {jobs.length > 0 && (
            <div className="space-y-5 sz-fade-up">
              {/* Controls */}
              <div className="sz-card p-5 sm:p-6 space-y-6">
                <div>
                  <p className="sz-label mb-3">Choose an action</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {ACTIONS.map((a) => {
                      const Icon = a.icon;
                      const active = action === a.value;
                      return (
                        <button
                          key={a.value}
                          onClick={() => setAction(a.value)}
                          disabled={running}
                          aria-pressed={active}
                          className={`group flex flex-col items-start gap-3 rounded-2xl border-[1.5px] p-4 text-left transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                            active
                              ? "border-accent bg-accent/10 ring-4 ring-accent/15 -translate-y-0.5"
                              : "border-line bg-ink-soft hover:border-accent hover:-translate-y-0.5"
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                              active
                                ? "text-white shadow-[var(--shadow-pop)]"
                                : "bg-accent/10 text-accent group-hover:bg-accent/15"
                            }`}
                            style={
                              active
                                ? { background: "var(--brand-gradient)" }
                                : undefined
                            }
                          >
                            <Icon size={17} />
                          </span>
                          <span>
                            <span className="block text-sm font-extrabold text-paper">
                              {a.label}
                            </span>
                            <span className="block text-xs font-medium text-paper-soft">
                              {a.hint}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {action === "resize" && (
                  <div className="grid grid-cols-2 gap-4">
                    <label className="flex flex-col gap-2">
                      <span className="sz-label">Width (px)</span>
                      <input
                        type="number"
                        min={1}
                        value={width}
                        onChange={(e) => setWidth(Number(e.target.value))}
                        className="sz-input"
                      />
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="sz-label">Height (px)</span>
                      <input
                        type="number"
                        min={1}
                        value={height}
                        onChange={(e) => setHeight(Number(e.target.value))}
                        className="sz-input"
                      />
                    </label>
                  </div>
                )}

                {action === "compress" && (
                  <>
                    <div>
                      <p className="sz-label mb-3">Format</p>
                      <div className="flex flex-wrap gap-2">
                        {(
                          ["image/jpeg", "image/webp", "image/png"] as const
                        ).map((f) => (
                          <button
                            key={f}
                            onClick={() => setCompressFormat(f)}
                            data-active={compressFormat === f}
                            aria-pressed={compressFormat === f}
                            className="sz-chip"
                          >
                            {FORMAT_LABEL[f]}
                          </button>
                        ))}
                      </div>
                    </div>
                    {compressFormat !== "image/png" && (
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
                  </>
                )}

                {action === "convert" && (
                  <>
                    <div>
                      <p className="sz-label mb-3">Convert to</p>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            "image/png",
                            "image/jpeg",
                            "image/webp",
                          ] as ConvertFormat[]
                        ).map((f) => (
                          <button
                            key={f}
                            onClick={() => setConvertFormat(f)}
                            data-active={convertFormat === f}
                            aria-pressed={convertFormat === f}
                            className="sz-chip"
                          >
                            {FORMAT_LABEL[f]}
                          </button>
                        ))}
                      </div>
                    </div>
                    {convertFormat !== "image/png" && (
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
                  </>
                )}

                {action === "remove-bg" && (
                  <p className="sz-notice">
                    Output will be a transparent PNG. The first run downloads
                    the AI model (~176MB) — it&apos;s cached after that.
                  </p>
                )}
              </div>

              {/* File list */}
              <div className="sz-card overflow-hidden">
                <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-line">
                  <p className="sz-label">
                    {jobs.length} file{jobs.length > 1 ? "s" : ""}
                  </p>
                  {(doneCount > 0 || errorCount > 0) && (
                    <p className="sz-hint">
                      {doneCount} done
                      {errorCount > 0 && ` · ${errorCount} failed`} of{" "}
                      {jobs.length}
                    </p>
                  )}
                </div>

                {(running || doneCount > 0 || errorCount > 0) && (
                  <div className="h-1.5 w-full bg-line/50">
                    <div
                      className="h-full transition-[width] duration-300"
                      style={{
                        width: `${progress}%`,
                        background: "var(--brand-gradient)",
                      }}
                    />
                  </div>
                )}

                <ul className="divide-y divide-line max-h-80 overflow-y-auto">
                  {jobs.map((job) => (
                    <li
                      key={job.id}
                      className="flex items-center gap-3 px-5 py-3 text-sm"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-paper truncate">
                          {job.file.name}
                        </p>
                        {job.status === "error" && job.errorMsg && (
                          <p className="text-xs font-medium text-coral truncate">
                            {job.errorMsg}
                          </p>
                        )}
                      </div>
                      <span className="sz-hint font-mono shrink-0">
                        {formatBytes(job.file.size)}
                      </span>
                      <StatusBadge status={job.status} />
                      {!running && (
                        <button
                          onClick={() => removeJob(job.id)}
                          className="shrink-0 rounded-full p-1.5 text-paper-soft transition-colors hover:text-coral hover:bg-coral/10"
                          aria-label={`Remove ${job.file.name}`}
                        >
                          <X size={16} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={runBatch}
                  disabled={running}
                  className={`sz-btn ${doneCount > 0 ? "sz-btn-secondary" : "sz-btn-primary"}`}
                >
                  <Play size={16} />
                  {running
                    ? `Processing… ${progress}%`
                    : `Process ${jobs.length} photo${jobs.length > 1 ? "s" : ""}`}
                </button>
                {doneCount > 0 && (
                  <button
                    onClick={downloadZip}
                    disabled={zipping}
                    className="sz-btn sz-btn-primary"
                  >
                    <Download size={17} />
                    {zipping ? "Zipping…" : "Download all (.zip)"}
                  </button>
                )}
                <button
                  onClick={reset}
                  disabled={running}
                  className="sz-btn sz-btn-ghost"
                >
                  <Trash2 size={16} />
                  Clear all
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
