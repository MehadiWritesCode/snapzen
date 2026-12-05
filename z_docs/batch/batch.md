# Batch

**Route:** `/batch` · **Page:** `app/batch/page.tsx` · **Core logic:** `lib/batchProcess.ts`, `lib/batch/`, `hooks/batch/`

Apply one action to many images and download the results as a single ZIP.

## Actions

| Action | Options | Output |
| ------ | ------- | ------ |
| Resize | Width and height (px) | Exact size (stretch), keeps the input file's format |
| Compress | Format (JPG / WEBP / PNG) and quality (not shown for PNG) | Re-encoded image |
| Convert | Target format (PNG / JPG / WEBP) and quality (not shown for PNG) | Converted image |
| Remove BG | None | Transparent PNG |

Defaults: action `compress`, JPG, quality 75%, resize 800 × 800, convert to WEBP.

## How to use

1. Add multiple images (PNG, JPG, WEBP or GIF). More can be added later; single files can be removed from the list.
2. Choose an action and its options.
3. Click **Process N photos** and watch each job's status (queued, processing, done, error).
4. Click **Download all (.zip)** (file name `snapzen-batch.zip`). **Clear all** empties the list.

## How it works

- `processBatchFile(file, config)` runs one action on one file and returns `{ blob, ext }`. It reuses the same functions as the single-image tools (`resizeImage`, `compressImage`, `convertImage`, `removeBackgroundToBlob`).
- `useBatchJobs.runBatch()` goes through the jobs **one at a time** so the browser tab does not freeze. Jobs that are already `done` are skipped, so pressing Process again only retries the rest.
- Selecting Remove BG calls `preloadModel()` right away, so the model download starts before the first job.
- `buildBatchZip()` packs the finished jobs with JSZip. If two results share a name, a counter is added (`photo.jpg`, `photo-1.jpg`).
- Progress is `(done + errors) / total`, from `getBatchStats()`.

## Code layout

| Part | File |
| ---- | ---- |
| Page | `app/batch/page.tsx` |
| Hook that combines everything | `hooks/batch/useBatchEditor.ts` (`settings` + `batch` + `zip`) |
| Settings state | `hooks/batch/useBatchSettings.ts` |
| Job queue and runner | `hooks/batch/useBatchJobs.ts` |
| ZIP download | `hooks/batch/useBatchZip.ts` |
| Pure helpers | `lib/batch/constants.ts`, `lib/batch/jobs.ts`, `lib/batch/zip.ts` |
| Types | `types/batch.ts` |
| UI | `components/batch/` (`BatchHero`, `BatchWorkspace`, `BatchControls`, `ActionPicker`, `ActionOptions`, `FormatPicker`, `QualitySlider`, `BatchActions`, `JobList`, `JobRow`, `StatusBadge`) and `components/upload/MultiUploadZone.tsx` |

## Notes

- Remove BG inside batch uses the same validation as the single tool: PNG, JPG and WEBP only, up to 10 MB. A GIF fails with an error for that job and the others continue.
- Batch Convert offers only PNG, JPG and WEBP. The extra formats (AVIF, GIF, BMP, ICO, SVG) are in the single [Convert](../convert/convert.md) tool.
