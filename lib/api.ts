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

import {
  AutoModel,
  AutoProcessor,
  env,
  RawImage,
  PreTrainedModel,
  Processor,
} from "@huggingface/transformers";
import {
  ProcessedResult,
  ApiError,
  MAX_FILE_SIZE_MB,
  ACCEPTED_MIME_TYPES,
} from "@/types";

// Model runs entirely in the browser — no backend needed
env.allowLocalModels = false;

interface LoadedModel {
  model: PreTrainedModel;
  processor: Processor;
}

let modelPromise: Promise<LoadedModel> | null = null;

function loadModel(): Promise<LoadedModel> {
  if (!modelPromise) {
    modelPromise = (async () => {
      const model = await AutoModel.from_pretrained("briaai/RMBG-1.4", {
        dtype: "fp32", // full precision — better quality, larger download
      });
      const processor = await AutoProcessor.from_pretrained("briaai/RMBG-1.4");
      return { model, processor };
    })();
  }
  return modelPromise;
}

// Exposed so pages (e.g. batch page) can kick off the model download early
export function preloadModel(): Promise<LoadedModel> {
  return loadModel();
}

function validateFile(file: File) {
  if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
    throw new ApiError(
      "unsupported-format",
      "This file format isn't supported. Please upload a PNG, JPG, or WEBP image.",
    );
  }
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new ApiError(
      "file-too-large",
      `File is too large. Please upload an image under ${MAX_FILE_SIZE_MB}MB.`,
    );
  }
}

// Core logic — returns just a Blob. Reused by both the single-upload flow
// and the batch flow.
export async function removeBackgroundToBlob(file: File): Promise<Blob> {
  validateFile(file);

  try {
    const { model, processor } = await loadModel();

    const objectUrl = URL.createObjectURL(file);
    let image;
    try {
      image = await RawImage.fromURL(objectUrl);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }

    const { pixel_values } = await processor(image);
    const { output } = await model({ input: pixel_values });

    // Resize the predicted mask back to the original image resolution
    const maskTensor = output[0].mul(255).to("uint8");
    const maskImage = await RawImage.fromTensor(maskTensor).resize(
      image.width,
      image.height,
    );

    // Composite the original image with the mask as an alpha channel via canvas
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new ApiError("model-failure", "Canvas context unavailable.");
    }

    const imgBitmap = await createImageBitmap(file);
    ctx.drawImage(imgBitmap, 0, 0, image.width, image.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < maskImage.data.length; i++) {
      imageData.data[i * 4 + 3] = maskImage.data[i];
    }
    ctx.putImageData(imageData, 0, 0);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else
          reject(
            new ApiError("model-failure", "Failed to generate output image."),
          );
      }, "image/png");
    });
  } catch (err) {
    if (err instanceof ApiError) throw err;
    console.error("Background removal error:", err);
    throw new ApiError(
      "model-failure",
      "Something went wrong while processing your image. Please try again.",
    );
  }
}

// Single-upload flow wrapper — includes before/after preview URLs
export async function removeBackground(file: File): Promise<ProcessedResult> {
  const originalUrl = URL.createObjectURL(file);
  const blob = await removeBackgroundToBlob(file);
  return {
    originalUrl,
    resultUrl: URL.createObjectURL(blob),
    fileName: file.name,
  };
}
