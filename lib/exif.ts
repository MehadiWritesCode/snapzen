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

// lib/exif.ts
//
// Minimal JPEG EXIF parser — external library chara. JPEG file er APP1
// segment e ekta TIFF-structured block thake, tar bhitor IFD (Image File
// Directory) entries hisebe metadata store thake. Amra shudhu common,
// human-relevant tag gulo porjonto parse kori.

export interface ExifEntry {
  label: string;
  value: string;
}

const TAGS: Record<number, string> = {
  0x010f: "Camera Make",
  0x0110: "Camera Model",
  0x0112: "Orientation",
  0x0131: "Software",
  0x0132: "Modified Date",
  0x9003: "Date Taken",
  0x829a: "Exposure Time",
  0x829d: "F-Number",
  0x8827: "ISO",
  0x920a: "Focal Length",
  0xa434: "Lens Model",
};

const ORIENTATION_LABELS: Record<number, string> = {
  1: "Normal",
  3: "Rotated 180°",
  6: "Rotated 90° CW",
  8: "Rotated 90° CCW",
};

function readIFD(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  little: boolean,
  entries: ExifEntry[],
  gps: { lat?: number; lon?: number },
) {
  const numEntries = view.getUint16(tiffStart + ifdOffset, little);
  let gpsIfdOffset: number | null = null;

  for (let i = 0; i < numEntries; i++) {
    const entryOffset = tiffStart + ifdOffset + 2 + i * 12;
    const tag = view.getUint16(entryOffset, little);
    const type = view.getUint16(entryOffset + 2, little);
    const count = view.getUint32(entryOffset + 4, little);
    const valueOffset = entryOffset + 8;

    // GPS IFD pointer — alada sub-directory te GPS tag gulo thake
    if (tag === 0x8825) {
      gpsIfdOffset = view.getUint32(valueOffset, little);
      continue;
    }

    if (tag in TAGS) {
      let raw: number | string = "";

      if (type === 2) {
        // ASCII string
        const strOffset =
          count > 4
            ? tiffStart + view.getUint32(valueOffset, little)
            : valueOffset;
        let str = "";
        for (let j = 0; j < count - 1; j++) {
          str += String.fromCharCode(view.getUint8(strOffset + j));
        }
        raw = str.trim();
      } else if (type === 3) {
        // SHORT
        raw = view.getUint16(valueOffset, little);
      } else if (type === 4) {
        // LONG
        raw = view.getUint32(valueOffset, little);
      } else if (type === 5) {
        // RATIONAL (numerator/denominator)
        const ratOffset = tiffStart + view.getUint32(valueOffset, little);
        const num = view.getUint32(ratOffset, little);
        const den = view.getUint32(ratOffset + 4, little);
        raw = den !== 0 ? Math.round((num / den) * 100) / 100 : 0;
      }

      if (raw !== "") {
        let display = String(raw);
        if (tag === 0x0112)
          display = ORIENTATION_LABELS[raw as number] ?? display;
        if (tag === 0x829a) display = `1/${Math.round(1 / Number(raw))}s`;
        if (tag === 0x829d) display = `f/${raw}`;
        if (tag === 0x920a) display = `${raw}mm`;
        entries.push({ label: TAGS[tag], value: display });
      }
    }
  }

  if (gpsIfdOffset !== null) {
    readGpsIFD(view, tiffStart, gpsIfdOffset, little, gps);
  }
}

function readGpsIFD(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  little: boolean,
  gps: { lat?: number; lon?: number },
) {
  const numEntries = view.getUint16(tiffStart + ifdOffset, little);
  let latRef = "N";
  let lonRef = "E";
  let latVals: number[] | null = null;
  let lonVals: number[] | null = null;

  const readRationalTriplet = (offset: number) => {
    const vals: number[] = [];
    for (let k = 0; k < 3; k++) {
      const num = view.getUint32(offset + k * 8, little);
      const den = view.getUint32(offset + k * 8 + 4, little);
      vals.push(den !== 0 ? num / den : 0);
    }
    return vals;
  };

  for (let i = 0; i < numEntries; i++) {
    const entryOffset = tiffStart + ifdOffset + 2 + i * 12;
    const tag = view.getUint16(entryOffset, little);
    const valueOffset = entryOffset + 8;

    if (tag === 0x0001)
      latRef = String.fromCharCode(view.getUint8(valueOffset));
    if (tag === 0x0003)
      lonRef = String.fromCharCode(view.getUint8(valueOffset));
    if (tag === 0x0002) {
      const off = tiffStart + view.getUint32(valueOffset, little);
      latVals = readRationalTriplet(off);
    }
    if (tag === 0x0004) {
      const off = tiffStart + view.getUint32(valueOffset, little);
      lonVals = readRationalTriplet(off);
    }
  }

  if (latVals) {
    const deg = latVals[0] + latVals[1] / 60 + latVals[2] / 3600;
    gps.lat = latRef === "S" ? -deg : deg;
  }
  if (lonVals) {
    const deg = lonVals[0] + lonVals[1] / 60 + lonVals[2] / 3600;
    gps.lon = lonRef === "W" ? -deg : deg;
  }
}

export async function readExif(file: File): Promise<ExifEntry[]> {
  if (file.type !== "image/jpeg") return [];

  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);

  if (view.getUint16(0) !== 0xffd8) return []; // not a valid JPEG

  let offset = 2;
  while (offset < view.byteLength - 4) {
    const marker = view.getUint16(offset, false);
    if (marker === 0xffe1) {
      // APP1 segment — EXIF thake ekhane
      const exifHeader = view.getUint32(offset + 4, false);
      if (exifHeader === 0x45786966) {
        // "Exif"
        const tiffStart = offset + 10;
        const little = view.getUint16(tiffStart, false) === 0x4949;
        const firstIfdOffset = view.getUint32(tiffStart + 4, little);

        const entries: ExifEntry[] = [];
        const gps: { lat?: number; lon?: number } = {};
        try {
          readIFD(view, tiffStart, firstIfdOffset, little, entries, gps);
        } catch {
          // malformed/truncated EXIF
        }
        if (gps.lat !== undefined && gps.lon !== undefined) {
          entries.push({
            label: "GPS Location",
            value: `${gps.lat.toFixed(6)}, ${gps.lon.toFixed(6)}`,
          });
        }
        return entries;
      }
    } else if ((marker & 0xff00) !== 0xff00) {
      break; // not a valid marker, stop
    }
    if (marker === 0xffd8 || marker === 0xffd9) {
      offset += 2;
    } else {
      const length = view.getUint16(offset + 2, false);
      offset += 2 + length;
    }
  }

  return [];
}

/**
 * Metadata shoriye sob file format-e strip kore — canvas e redraw kore
 * re-encode korle EXIF/GPS/all metadata automatically bad hoye jay, karon
 * canvas pixel data chara kichu retain kore na.
 */
export async function stripMetadata(
  img: HTMLImageElement,
  mimeType: string,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;

  if (mimeType === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
      mimeType,
      mimeType === "image/jpeg" ? 0.95 : undefined,
    );
  });
}
