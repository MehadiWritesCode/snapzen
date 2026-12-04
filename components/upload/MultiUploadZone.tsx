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

import { useCallback, useState } from "react";
import { Images } from "lucide-react";

interface MultiUploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

export default function MultiUploadZone({
  onFilesSelected,
  disabled,
}: MultiUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const files = Array.from(e.dataTransfer.files || []).filter(
        (f) => f.type.startsWith("image/") && f.type !== "image/svg+xml",
      );
      if (files.length) onFilesSelected(files);
    },
    [onFilesSelected, disabled],
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter(
      (f) => f.type !== "image/svg+xml",
    );
    if (files.length) onFilesSelected(files);
    e.target.value = ""; // same file abar select korle re-fire hoy
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      data-dragging={isDragging ? "true" : "false"}
      data-disabled={disabled ? "true" : "false"}
      className="sz-dropzone p-8 sm:p-14"
    >
      <div className="sz-float mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-[image:var(--brand-gradient)] text-white shadow-[0_16px_36px_-10px_rgba(91,61,245,0.6)]">
        <Images size={38} strokeWidth={2} />
      </div>

      <p className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-paper mb-2">
        Load the whole batch
      </p>
      <p className="text-sm sm:text-base font-medium text-paper-soft mb-7">
        Drop multiple images or select files
      </p>

      <label
        className={`sz-btn sz-btn-primary ${
          disabled ? "opacity-50" : "cursor-pointer"
        }`}
      >
        Choose photos
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={handleFileInput}
          disabled={disabled}
        />
      </label>

      <p className="sz-hint mt-6">
        JPG · PNG · WEBP — select or drop as many as you need
      </p>
    </div>
  );
}
