# Architecture

How the code is organized, so new tools and changes follow the same shape.

## Two kinds of tools

**Simple tools** keep their state and handlers inside the page file: Remove BG (`app/page.tsx`), Compress, Target Size, Convert and Metadata. Their logic lives in `lib/`.

**Editor tools** are split into layers: Resize, Crop, Favicon and Batch.

```
app/<tool>/page.tsx            page: calls the hook, decides upload vs workspace
hooks/<tool>/use<Tool>Editor.ts  state and actions; returns one `editor` object
hooks/<tool>/use<Tool>Export.ts  export / download state
components/<tool>/             Hero, Workspace, Sidebar, panels, footer
lib/<tool>/                    constants and pure functions (no React)
types/<tool>.ts                shared types
```

- The hook returns one object and exports its type (`ResizeEditor`, `CropEditor`, `FaviconEditor`, `BatchEditor`). Components take `{ editor }` as their only prop.
- Files in `lib/<tool>/` are plain functions, so they are easy to test and reuse.
- Sidebars use `PanelTabs` with a tab list from the tool's `constants.ts`.

## Flow of an editor page

1. The page calls `use<Tool>Editor()`.
2. With no image, it shows the Hero and `UploadZone`. After a file is loaded, it shows the Workspace in a wider container.
3. `handleFile()` checks the type and size, loads the image with `loadImage()` and sets the state.
4. Image blob URLs are revoked in an effect when the image changes or the page unmounts.

## Shared libraries in `lib/`

| File | Purpose |
| ---- | ------- |
| `api.ts` | AI model loading and background removal |
| `imageResize.ts` | High-quality resize, fit-crop, `loadImage()`, `canvasToBlob()` |
| `imageCompress.ts` | Quality compression, PNG posterize, target-size search, `formatBytes()` |
| `imageConvert.ts` | Format conversion (PNG, JPG, WEBP, AVIF, GIF, BMP, ICO, SVG) |
| `icoEncoder.ts` | Packs PNG blobs into an `.ico` file (favicon tool) |
| `exif.ts` | JPEG EXIF reader and metadata stripper |
| `batchProcess.ts` | Runs one batch action on one file |
| `download.ts` | `downloadBlob()` |

## Conventions

- Every source file starts with the AGPL license header. `node scripts/add-header.mjs` adds it to files in `app`, `lib`, `hooks`, `components`, `types` and others that are missing it.
- The import alias `@/` points to the project root.
- Everything runs in the browser. No API routes and no environment variables.
- Next.js 16 has breaking changes compared to older versions. `AGENTS.md` tells coding agents to read the guides in `node_modules/next/dist/docs/` before writing Next.js code.
