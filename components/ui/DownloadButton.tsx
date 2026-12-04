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

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Download } from "lucide-react";

interface DownloadButtonProps {
  resultUrl: string;
  fileName: string;
}

type FormatOption = "png" | "jpg" | "webp";

const FORMAT_MIME: Record<FormatOption, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
};

const FORMAT_LABELS: Record<FormatOption, string> = {
  png: "PNG (transparent)",
  jpg: "JPG (white bg)",
  webp: "WEBP (transparent)",
};

const FORMAT_OPTIONS: FormatOption[] = ["png", "jpg", "webp"];

export default function DownloadButton({
  resultUrl,
  fileName,
}: DownloadButtonProps) {
  const [format, setFormat] = useState<FormatOption>("png");
  const [converting, setConverting] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<FormatOption>("png");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Bairey click korle dropdown bondho hobe
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    const idx = FORMAT_OPTIONS.indexOf(highlighted);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted(FORMAT_OPTIONS[(idx + 1) % FORMAT_OPTIONS.length]);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted(
        FORMAT_OPTIONS[
          (idx - 1 + FORMAT_OPTIONS.length) % FORMAT_OPTIONS.length
        ],
      );
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFormat(highlighted);
      setOpen(false);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const handleDownload = async () => {
    setConverting(true);
    try {
      const img = new window.Image();
      img.src = resultUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      // JPG transparency support kore na, tai shada background boshiye dicchi
      if (format === "jpg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `cutout-${fileName.replace(/\.[^/.]+$/, "")}.${format}`;
          a.click();
          URL.revokeObjectURL(url);
        },
        FORMAT_MIME[format],
        format === "jpg" ? 0.95 : undefined,
      );
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Custom dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex items-center justify-between gap-3 min-w-[210px] text-sm font-bold bg-ink-soft text-paper border-[1.5px] border-line rounded-full px-5 py-3 outline-none transition-all hover:border-accent focus:border-accent focus:ring-4 focus:ring-accent/15"
        >
          <span>{FORMAT_LABELS[format]}</span>
          <ChevronDown
            size={16}
            className={`shrink-0 text-accent transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <ul
            role="listbox"
            className="absolute z-10 mt-2 w-full bg-ink-soft border border-line rounded-2xl shadow-xl shadow-accent/15 p-1.5 overflow-hidden"
          >
            {FORMAT_OPTIONS.map((opt) => (
              <li
                key={opt}
                role="option"
                aria-selected={format === opt}
                onMouseEnter={() => setHighlighted(opt)}
                onClick={() => {
                  setFormat(opt);
                  setOpen(false);
                }}
                className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold cursor-pointer transition-colors ${
                  highlighted === opt
                    ? "bg-accent/12 text-accent"
                    : "text-paper"
                }`}
              >
                <span>{FORMAT_LABELS[opt]}</span>
                {format === opt && <Check size={15} className="shrink-0" />}
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        onClick={handleDownload}
        disabled={converting}
        className="sz-btn sz-btn-primary"
      >
        <Download size={17} />
        {converting ? "Preparing…" : "Download"}
      </button>
    </div>
  );
}
