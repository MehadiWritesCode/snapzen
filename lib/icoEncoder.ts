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

// lib/icoEncoder.ts

/**
 * Packs multiple PNG blobs into a single .ico file.
 * Modern ICO format supports embedding PNG data directly (since Vista),
 * so no need for legacy BMP-based encoding — every current OS/browser reads this.
 */
export async function createIco(
  pngBlobs: { size: number; blob: Blob }[],
): Promise<Blob> {
  const buffers = await Promise.all(
    pngBlobs.map(async ({ size, blob }) => ({
      size,
      data: new Uint8Array(await blob.arrayBuffer()),
    })),
  );

  const numImages = buffers.length;
  const headerSize = 6;
  const dirEntrySize = 16;
  const dirSize = dirEntrySize * numImages;

  let offset = headerSize + dirSize;
  const header = new ArrayBuffer(headerSize + dirSize);
  const view = new DataView(header);

  // ICONDIR header
  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type: 1 = icon
  view.setUint16(4, numImages, true);

  buffers.forEach(({ size, data }, i) => {
    const entryOffset = headerSize + i * dirEntrySize;
    const dim = size >= 256 ? 0 : size; // 0 means 256px per ICO spec
    view.setUint8(entryOffset + 0, dim); // width
    view.setUint8(entryOffset + 1, dim); // height
    view.setUint8(entryOffset + 2, 0); // color palette
    view.setUint8(entryOffset + 3, 0); // reserved
    view.setUint16(entryOffset + 4, 1, true); // color planes
    view.setUint16(entryOffset + 6, 32, true); // bits per pixel
    view.setUint32(entryOffset + 8, data.byteLength, true); // image size
    view.setUint32(entryOffset + 12, offset, true); // image offset
    offset += data.byteLength;
  });

  const parts: BlobPart[] = [header, ...buffers.map((b) => b.data)];
  return new Blob(parts, { type: "image/x-icon" });
}
