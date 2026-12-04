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

// lib/imageResize.ts

/**
 * High-quality resize using step-down halving technique.
 * Directly downscaling a large image in one step causes aliasing/blur.
 * Halving repeatedly until close to target, then final precise step,
 * gives much sharper results (same principle browsers' own mipmapping uses).
 */
export function resizeImage(
  source: HTMLImageElement | HTMLCanvasElement,
  targetWidth: number,
  targetHeight: number,
): HTMLCanvasElement {
  let currentCanvas = document.createElement("canvas");
  let currentWidth = source.width;
  let currentHeight = source.height;
  currentCanvas.width = currentWidth;
  currentCanvas.height = currentHeight;
  const firstCtx = currentCanvas.getContext("2d")!;
  firstCtx.drawImage(source, 0, 0);

  // Step down by halves while more than 2x the target size (only matters for downscale)
  while (currentWidth > targetWidth * 2 && currentHeight > targetHeight * 2) {
    const nextWidth = Math.max(Math.floor(currentWidth / 2), targetWidth);
    const nextHeight = Math.max(Math.floor(currentHeight / 2), targetHeight);

    const nextCanvas = document.createElement("canvas");
    nextCanvas.width = nextWidth;
    nextCanvas.height = nextHeight;
    const ctx = nextCanvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(currentCanvas, 0, 0, nextWidth, nextHeight);

    currentCanvas = nextCanvas;
    currentWidth = nextWidth;
    currentHeight = nextHeight;
  }

  // Final precise step to exact target size
  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = targetWidth;
  finalCanvas.height = targetHeight;
  const finalCtx = finalCanvas.getContext("2d")!;
  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = "high";
  finalCtx.drawImage(currentCanvas, 0, 0, targetWidth, targetHeight);

  return finalCanvas;
}

/**
 * "Fit crop" resize — center-crops the source to match target aspect ratio,
 * then resizes (no stretching/distortion). Same idea as CSS object-fit: cover.
 */
export function resizeImageCropFit(
  source: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
): HTMLCanvasElement {
  const sourceRatio = source.width / source.height;
  const targetRatio = targetWidth / targetHeight;

  let cropWidth = source.width;
  let cropHeight = source.height;
  let cropX = 0;
  let cropY = 0;

  if (sourceRatio > targetRatio) {
    // source wider than target — crop left/right
    cropWidth = source.height * targetRatio;
    cropX = (source.width - cropWidth) / 2;
  } else {
    // source taller than target — crop top/bottom
    cropHeight = source.width / targetRatio;
    cropY = (source.height - cropHeight) / 2;
  }

  // First: crop to an intermediate canvas at cropped-source resolution
  const croppedCanvas = document.createElement("canvas");
  croppedCanvas.width = cropWidth;
  croppedCanvas.height = cropHeight;
  const croppedCtx = croppedCanvas.getContext("2d")!;
  croppedCtx.drawImage(
    source,
    cropX,
    cropY,
    cropWidth,
    cropHeight,
    0,
    0,
    cropWidth,
    cropHeight,
  );

  // Then: high-quality step-down resize to target size (reuse existing logic)
  return resizeImage(croppedCanvas, targetWidth, targetHeight);
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      mime,
      quality,
    );
  });
}
