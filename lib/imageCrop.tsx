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

// lib/imageCrop.ts

export interface CropPreset {
  label: string;
  width: number;
  height: number;
}

// Social media-r common export size gulo — user ke manually calculate
// korte hoy na, ekta click e exact pixel dimension e crop hoye jay.
export const CROP_PRESETS: CropPreset[] = [
  { label: "Instagram Post", width: 1080, height: 1080 },
  { label: "Instagram Portrait", width: 1080, height: 1350 },
  { label: "Instagram Story", width: 1080, height: 1920 },
  { label: "Facebook Post", width: 1200, height: 630 },
  { label: "Facebook Cover", width: 820, height: 312 },
  { label: "YouTube Thumbnail", width: 1280, height: 720 },
  { label: "Twitter / X Post", width: 1600, height: 900 },
  { label: "LinkedIn Banner", width: 1584, height: 396 },
];

/**
 * "Cover" fit scale — image ke target box (crop frame) er entire area
 * dhaka lage emon minimum scale, jate kono letterbox/gap na thake.
 * CSS object-fit: cover er shathe same principle.
 */
export function coverScale(
  imgWidth: number,
  imgHeight: number,
  targetWidth: number,
  targetHeight: number,
): number {
  return Math.max(targetWidth / imgWidth, targetHeight / imgHeight);
}

/**
 * Pan (image-er top-left position, target-space e) ke emonbhabe clamp kore
 * jate image target box-er baire kono gap na dekhay — image shob shomoy
 * frame ke fully cover kore rakhbe.
 */
export function clampPan(
  panX: number,
  panY: number,
  imgWidth: number,
  imgHeight: number,
  scale: number,
  targetWidth: number,
  targetHeight: number,
): { x: number; y: number } {
  const dispW = imgWidth * scale;
  const dispH = imgHeight * scale;
  const minX = targetWidth - dispW; // most-negative allowed (image right edge touches frame right edge)
  const minY = targetHeight - dispH;
  return {
    x: Math.min(0, Math.max(minX, panX)),
    y: Math.min(0, Math.max(minY, panY)),
  };
}

/**
 * Final crop render — pan/scale/target dimension theke direct original
 * image pixel-e map kore ekta exact-size canvas banay. Preview-e user
 * jetuku dekhe thik shetukui output-e ashe, resolution jai hok na kno.
 */
export function renderCrop(
  img: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  scale: number,
  panX: number,
  panY: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // panX/panY target-space e image-er top-left — source rect ber korte
  // hole eta ke abar original image pixel space e convert korte hoy.
  const srcX = -panX / scale;
  const srcY = -panY / scale;
  const srcW = targetWidth / scale;
  const srcH = targetHeight / scale;

  ctx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, targetWidth, targetHeight);
  return canvas;
}
