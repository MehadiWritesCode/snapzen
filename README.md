<div align="center">

# SnapZen

**Remove backgrounds and process images — entirely in your browser.**

A client-side AI background remover and image toolkit: resize, crop, compress, convert, favicon generator, EXIF cleaner and batch processing. No backend, no uploads, no API keys.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-snapzen.vercel.app-black?style=for-the-badge&logo=vercel)](https://snapzen.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)

## 📄 License

[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)

Copyright © 2026 **Md. Mehadi Hasan**.

snapzen is licensed under the [GNU Affero General Public License v3.0](./LICENSE) (AGPL-3.0-only), with additional attribution and naming terms under Section 7 of the AGPL-3.0. See the [NOTICE.md](./NOTICE.md) file for details.

## Created by **Md. Mehadi Hasan**.

</div>

---

## About

SnapZen is a privacy-first image toolkit. Every operation runs on your device using the browser's canvas and a WebAssembly/ONNX AI model, so your photos are never sent to a server. The AI model is downloaded once from the Hugging Face Hub and then cached by the browser.

---

## Features

| Tool | What it does | Docs |
| ---- | ------------ | ---- |
| **Remove BG** | AI background removal with before/after preview, optional solid background color, and PNG / JPG / WEBP export | [docs](./z_docs/background-removal/background-removal.md) |
| **Resize** | Resize to exact dimensions (stretch or fit-crop), scale chips, social media presets, aspect ratio lock, PNG / JPG / WebP export | [docs](./z_docs/resize/resize.md) |
| **Crop** | Free or zoom-and-move crop, aspect ratios, rounded corners, circle, preset shapes and custom polygon, undo/redo, copy to clipboard | [docs](./z_docs/crop/crop.md) |
| **Favicon** | Live preview with a browser tab mock, then `favicon.ico`, a 19-size PNG set or a full website package (ZIP) | [docs](./z_docs/favicon/favicon.md) |
| **Compress** | Reduce file size with a quality slider (JPG / WEBP) or color levels (PNG). Never returns a bigger file | [docs](./z_docs/compress/compress.md) |
| **Target Size** | Hit a file size such as 100 KB automatically (presets or custom KB) | [docs](./z_docs/target-size/target-size.md) |
| **Convert** | Convert between PNG, JPG, WEBP, AVIF, GIF, BMP, ICO and SVG (traced) | [docs](./z_docs/convert/convert.md) |
| **Metadata** | Read EXIF data (camera, date, GPS) and strip all metadata | [docs](./z_docs/metadata/metadata.md) |
| **Batch** | Resize, compress, convert or remove backgrounds for many images, download as ZIP | [docs](./z_docs/batch/batch.md) |
| **Shared UI** | Navbar, theme toggle, upload zones and shared components | [docs](./z_docs/shared-ui/shared-ui.md) |

Also: light / dark theme (remembers your choice, no flash on load), 100% client-side processing, drag-and-drop uploads. For how the code is organized, see the [architecture notes](./z_docs/architecture/architecture.md).

---

## Tech Stack

| Layer | Technology |
| ----- | ---------- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| AI inference | `@huggingface/transformers` (Transformers.js) running `briaai/RMBG-1.4` via ONNX Runtime Web |
| Archiving | JSZip |
| Format encoders | `gifenc` (GIF), `imagetracerjs` (SVG tracing). Both load only when needed |
| Icons | Lucide React |
| Fonts | Bricolage Grotesque, Plus Jakarta Sans, JetBrains Mono (`next/font`) |
| Deployment | Vercel |

---

## Getting Started

```bash
# install dependencies
npm install

# start the dev server at http://localhost:3000
npm run dev

# production build and run
npm run build
npm run start

# lint
npm run lint
```

No environment variables or API keys are needed.

> **Note:** the first background removal downloads the AI model (roughly 176 MB). It is cached by the browser, so later runs are fast unless site data is cleared.

To add the AGPL license header to new source files, run `node scripts/add-header.mjs`.

---

## Project Structure

```
app/
  page.tsx            # Remove BG (home)
  resize/ crop/ favicon/ compress/ target-size/ convert/ exif/ batch/
  layout.tsx          # Root layout, fonts, theme script, metadata
  globals.css         # Theme colors (dark / light) and sz-* classes
components/
  layout/             # Navbar, Footer, ThemeToggle
  upload/             # UploadZone, MultiUploadZone
  ui/                 # Chip, PanelTabs, ImagePreview, DownloadButton, LoadingSpinner
  resize/ crop/ favicon/ batch/   # Per-tool UI (workspace, sidebar, panels)
hooks/
  resize/ crop/ favicon/ batch/   # Editor state and export logic per tool
lib/
  api.ts              # AI model loading + background removal
  imageResize.ts      # High-quality resize + fit-crop, loadImage, canvasToBlob
  imageCompress.ts    # Quality compression, PNG posterize, target-size search
  imageConvert.ts     # Format conversion, AVIF detection, GIF / BMP / ICO / SVG encoders
  icoEncoder.ts       # Packs PNGs into a .ico file
  exif.ts             # JPEG EXIF reader and metadata stripper
  batchProcess.ts     # Runs one batch action on one file
  download.ts         # downloadBlob helper
  resize/ crop/ favicon/ batch/   # Per-tool constants and pure functions
types/                # index.ts (shared) + resize, crop, favicon, batch
scripts/              # add-header.mjs (license headers)
z_docs/               # One doc per feature + architecture
```

---

## Limits and Notes

- Background removal accepts PNG, JPG and WEBP up to **10 MB** per image.
- Resize, Crop and Favicon accept any image up to **50 MB**. Resize and Crop stop at 100 million output pixels (Resize also caps each side at 16384 px).
- EXIF reading works on **JPEG** files only.
- AVIF export depends on browser support (Chrome / Edge). The option is disabled when the browser cannot encode it.
- SVG export is a trace of the pixels, best for logos and flat art, not photos.
- Batch jobs run one image at a time so the browser tab does not freeze. Batch accepts PNG, JPG, WEBP and GIF, but Remove BG inside batch skips GIF with an error.

---

## License

Copyright (C) 2026 Md. Mehadi Hasan

---

<div align="center">

Made with ❤️ by [Mehadi Hasan](https://github.com/MehadiWritesCode) · Dhaka, Bangladesh 🇧🇩

</div>
