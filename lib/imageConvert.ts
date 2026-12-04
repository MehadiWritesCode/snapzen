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

// lib/imageConvert.ts

export type ConvertFormat =
  | "image/png"
  | "image/jpeg"
  | "image/webp"
  | "image/avif"
  | "image/gif"
  | "image/bmp"
  | "image/x-icon"
  | "image/svg+xml";

export const FORMAT_EXT: Record<ConvertFormat, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/bmp": "bmp",
  "image/x-icon": "ico",
  "image/svg+xml": "svg",
};

export const FORMAT_LABEL: Record<ConvertFormat, string> = {
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WEBP",
  "image/avif": "AVIF",
  "image/gif": "GIF",
  "image/bmp": "BMP",
  "image/x-icon": "ICO",
  "image/svg+xml": "SVG",
};

// Ei format gulo canvas.toBlob() diye browser nije encode kore.
// GIF / BMP / ICO canvas e nei — tai nicher custom encoder gulo diye banano hoy.
const CUSTOM_FORMATS: ConvertFormat[] = [
  "image/gif",
  "image/bmp",
  "image/x-icon",
  "image/svg+xml",
];

/** Quality slider ei format gulo te-i kaj kore (baki gulo lossless / fixed). */
export function supportsQuality(format: ConvertFormat): boolean {
  return (
    format === "image/jpeg" ||
    format === "image/webp" ||
    format === "image/avif"
  );
}

/**
 * AVIF encode support via canvas.toBlob() browser-bhede alada — Chrome/Edge e
 * thake, Safari/Firefox e ekhono nei shob jaygay. Actual capability test na
 * kore just format list e dekhale user download er por bujhbe "failed",
 * tai age-i feature-detect kore UI theke option ta hide/disable kora hoy.
 */
export async function isFormatEncodable(
  format: ConvertFormat,
): Promise<boolean> {
  if (
    format === "image/png" ||
    format === "image/jpeg" ||
    format === "image/webp" ||
    CUSTOM_FORMATS.includes(format)
  ) {
    return true; // universally supported (canvas ba amader nijer encoder)
  }
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 2;
  try {
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), format);
    });
    // Browsers that can't encode a format silently fall back to PNG —
    // detect that fallback by checking the resulting blob's real type.
    return !!blob && blob.type === format;
  } catch {
    return false;
  }
}

// SVG er kono kono somoy intrinsic size thake na (naturalWidth = 0) —
// tokhon ekta decent default resolution e render kora hoy.
function sourceSize(
  img: HTMLImageElement,
  minSide = 0,
): { width: number; height: number } {
  let w = img.naturalWidth || 1024;
  let h = img.naturalHeight || img.naturalWidth || 1024;
  // Vector (SVG) source chhoto hole (jemon 24x24 icon) oi size e raster korle
  // jhapsa hoy — tai longest side minSide er niche hole scale up kora hoy.
  const longest = Math.max(w, h);
  if (minSide > 0 && longest < minSide) {
    const k = minSide / longest;
    w = Math.round(w * k);
    h = Math.round(h * k);
  }
  return { width: w, height: h };
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
      "image/png",
    );
  });
}

/**
 * 24-bit BMP encoder. BMP te alpha support nei (ei variant e), tai caller
 * ke age white background e flatten kore rgba dite hoy.
 */
export function encodeBmp(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): Blob {
  const rowSize = (width * 3 + 3) & ~3; // proti row 4-byte aligned
  const pixelBytes = rowSize * height;
  const fileSize = 54 + pixelBytes;
  const buf = new ArrayBuffer(fileSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // File header (14 bytes)
  bytes[0] = 0x42; // 'B'
  bytes[1] = 0x4d; // 'M'
  view.setUint32(2, fileSize, true);
  view.setUint32(10, 54, true); // pixel data offset

  // DIB header — BITMAPINFOHEADER (40 bytes)
  view.setUint32(14, 40, true);
  view.setInt32(18, width, true);
  view.setInt32(22, height, true); // positive = bottom-up
  view.setUint16(26, 1, true); // planes
  view.setUint16(28, 24, true); // bits per pixel
  view.setUint32(30, 0, true); // no compression
  view.setUint32(34, pixelBytes, true);
  view.setInt32(38, 2835, true); // ~72 DPI
  view.setInt32(42, 2835, true);

  // Pixel data: bottom row age, BGR order
  let offset = 54;
  for (let y = height - 1; y >= 0; y--) {
    let o = offset;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      bytes[o++] = rgba[i + 2]; // B
      bytes[o++] = rgba[i + 1]; // G
      bytes[o++] = rgba[i]; // R
    }
    offset += rowSize;
  }

  return new Blob([buf], { type: "image/bmp" });
}

/** PNG-embedded ICO file (Vista+ shob browser/OS e kaj kore). */
export function buildIco(sizes: number[], pngs: Uint8Array[]): Blob {
  const count = sizes.length;
  const headerSize = 6 + 16 * count;
  const total = headerSize + pngs.reduce((sum, p) => sum + p.length, 0);
  const buf = new ArrayBuffer(total);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type = icon
  view.setUint16(4, count, true);

  let offset = headerSize;
  sizes.forEach((size, i) => {
    const e = 6 + i * 16;
    bytes[e] = size >= 256 ? 0 : size; // 0 mane 256
    bytes[e + 1] = size >= 256 ? 0 : size;
    bytes[e + 2] = 0; // colour count
    bytes[e + 3] = 0; // reserved
    view.setUint16(e + 4, 1, true); // planes
    view.setUint16(e + 6, 32, true); // bpp
    view.setUint32(e + 8, pngs[i].length, true);
    view.setUint32(e + 12, offset, true);
    bytes.set(pngs[i], offset);
    offset += pngs[i].length;
  });

  return new Blob([buf], { type: "image/x-icon" });
}

async function encodeIco(
  img: HTMLImageElement,
  width: number,
  height: number,
): Promise<Blob> {
  const maxSide = Math.max(width, height);
  // Chhoto source ke jor kore bortho kora hoy na — shudhu source er cheye
  // chhoto/soman size gulo-i ICO te dhoke.
  const sizes = [16, 32, 48, 64, 128, 256].filter((s) => s <= maxSide);
  if (!sizes.length) sizes.push(16);

  const pngs: Uint8Array[] = [];
  for (const s of sizes) {
    const canvas = document.createElement("canvas");
    canvas.width = s;
    canvas.height = s;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    // Icon always square — aspect ratio thik rekhe majhkhane boshano, transparent padding
    const scale = s / maxSide;
    const dw = width * scale;
    const dh = height * scale;
    ctx.drawImage(img, (s - dw) / 2, (s - dh) / 2, dw, dh);
    const blob = await canvasToPngBlob(canvas);
    pngs.push(new Uint8Array(await blob.arrayBuffer()));
  }
  return buildIco(sizes, pngs);
}

async function encodeGif(canvas: HTMLCanvasElement): Promise<Blob> {
  // Library ta shudhu GIF choose korle load hobe (bundle chhoto thake)
  const { GIFEncoder, quantize, applyPalette } = await import("gifenc");
  const { width, height } = canvas;
  const { data } = canvas.getContext("2d")!.getImageData(0, 0, width, height);

  // GIF e shudhu 1-bit transparency — pixel hoy puro transparent, noy puro opaque
  const palette = quantize(data, 256, {
    format: "rgba4444",
    oneBitAlpha: true,
  });
  const index = applyPalette(data, palette, "rgba4444");
  const transparentIndex = palette.findIndex((c) => c.length > 3 && c[3] === 0);

  const gif = GIFEncoder();
  gif.writeFrame(index, width, height, {
    palette,
    transparent: transparentIndex >= 0,
    transparentIndex: transparentIndex >= 0 ? transparentIndex : 0,
  });
  gif.finish();
  const bytes = gif.bytes();
  return new Blob([bytes.buffer as ArrayBuffer], { type: "image/gif" });
}

/**
 * Raster -> SVG: pixel gulo ke color-region dhore vector path e "trace" kora hoy
 * (imagetracerjs). Logo / icon / flat art e darun, photo te file boro hoy ar
 * dekhte posterized lage — eta asol vector conversion na, approximation.
 */
async function encodeSvg(
  img: HTMLImageElement,
  width: number,
  height: number,
): Promise<Blob> {
  // Boro image trace korle onek slow — 800px e chhoto kore nei. SVG scalable,
  // tai output e quality loss dekha jay na.
  const scale = Math.min(1, 800 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  const imageData = ctx.getImageData(0, 0, w, h);

  // Library ta shudhu SVG choose korle load hobe
  const mod = await import("imagetracerjs");
  const ImageTracer = mod.default ?? mod;
  const svg: string = ImageTracer.imagedataToSVG(imageData, {
    numberofcolors: 24,
    colorsampling: 2,
    ltres: 1,
    qtres: 1,
    pathomit: 8,
    scale: 1,
    viewbox: true, // fixed width/height na diye viewBox — jekono size e scale hobe
  });
  return new Blob([svg], { type: "image/svg+xml" });
}

/**
 * Source image ke target format e convert kore, transparency-aware:
 * JPG / BMP-er alpha channel nei, tai white background e flatten kora hoy jate
 * transparent pixel kalo hoye na jay.
 */
export async function convertImage(
  img: HTMLImageElement,
  format: ConvertFormat,
  quality: number, // 0.1 - 1.0, sudhu JPG/WEBP/AVIF e kaj kore
  options?: { minSide?: number }, // SVG source hole 1024 dewa hoy
): Promise<Blob> {
  const { width, height } = sourceSize(img, options?.minSide);

  // ICO nijer multi-size canvas banay
  if (format === "image/x-icon") return encodeIco(img, width, height);
  if (format === "image/svg+xml") return encodeSvg(img, width, height);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  if (format === "image/jpeg" || format === "image/bmp") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);

  if (format === "image/bmp") {
    const { data } = ctx.getImageData(0, 0, width, height);
    return encodeBmp(data, width, height);
  }

  if (format === "image/gif") return encodeGif(canvas);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
      format,
      supportsQuality(format) ? quality : undefined,
    );
  });

  if (blob.type !== format) {
    // Browser silently fell back (e.g. AVIF not supported) — caller ke janano dorkar.
    throw new Error(
      `Your browser can't encode ${FORMAT_LABEL[format]}. Try a different format.`,
    );
  }

  return blob;
}
