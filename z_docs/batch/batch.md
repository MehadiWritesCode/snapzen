# Batch

**Route:** `/batch` · **Page:** `app/batch/page.tsx` · **Core logic:** `lib/batchProcess.ts`

Apply one action to many images and download the results as a single ZIP.

## Actions

| Action    | Options                               |
| --------- | ------------------------------------- |
| Resize    | Width and height                      |
| Compress  | Format (JPG / WEBP / PNG) and quality |
| Convert   | Target format and quality             |
| Remove BG | None (output is transparent PNG)      |

## How to use

1. Add multiple images (PNG, JPG, WEBP or GIF).
2. Choose an action and its options.
3. Start processing and watch each job's status.
4. Click **Download all (.zip)** (file name `snapzen-batch.zip`).

## How it works

- `processBatchFile(file, config)` runs one action on one file and returns `{ blob, ext }`. It reuses the same functions as the single-image tools (`resizeImage`, `compressImage`, `convertImage`, `removeBackgroundToBlob`).
- Images are processed **one at a time** so the browser tab does not freeze.
- For Remove BG, `preloadModel()` starts the model download early so the first job is not delayed.
- Results are bundled with JSZip.

## Files

`app/batch/page.tsx`, `lib/batchProcess.ts`, `components/MultiUploadZone.tsx`
