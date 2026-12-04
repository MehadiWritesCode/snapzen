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

export type UploadState =
  | "idle"
  | "uploading"
  | "processing"
  | "done"
  | "error";

export interface ProcessedResult {
  originalUrl: string;
  resultUrl: string;
  fileName: string;
}

// --- Error handling ---

export type ErrorCode =
  | "file-too-large"
  | "unsupported-format"
  | "network-error"
  | "timeout"
  | "model-failure"
  | "unknown"
  | "model-loading";

export interface AppError {
  code: ErrorCode;
  message: string; // user-facing, already friendly — UI directly dekhabe
}

export class ApiError extends Error {
  code: ErrorCode;
  constructor(code: ErrorCode, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
  }
}

// File validation constants — client-side check e reuse hobe
export const MAX_FILE_SIZE_MB = 10;
export const ACCEPTED_MIME_TYPES = ["image/png", "image/jpeg", "image/webp"];
