# Background Removal

**Route:** `/` · **Page:** `app/page.tsx` · **Core logic:** `lib/api.ts`

Removes the background from a photo and returns a transparent PNG. Runs fully in the browser.

## How to use

1. Drop an image on the upload zone or pick a file.
2. Wait while the model processes it. You can click **Cancel** at any time.
3. Compare the original and the result in the preview (transparent areas show a checkerboard).
4. Pick a **Background** in the side panel: Transparent, White, Black or Custom (color picker). The preview updates live.
5. Download, or click **Start over**.

## Downloading

| Background | Button | Output |
| ---------- | ------ | ------ |
| Transparent | `DownloadButton` with a format dropdown | PNG (transparent), JPG (white background) or WEBP (transparent). File name: `cutout-<name>.<ext>` |
| White / Black / Custom | Plain **Download** button | PNG with the chosen color painted under the cutout. File name: `<name>-bg.png`. Shows `Saved · <size>` when done |

## How it works

1. `loadModel()` loads `briaai/RMBG-1.4` (`fp32`) and its processor from the Hugging Face Hub using Transformers.js (`env.allowLocalModels = false`). The promise is cached, so the model loads only once per page session.
2. The image is read with `RawImage`, passed through the processor, then through the model.
3. The predicted mask is scaled back to the original image size.
4. The original image is drawn on a `<canvas>`, and the mask is written into the alpha channel.
5. The canvas is exported as a PNG `Blob`.

Exports from `lib/api.ts`:

| Function | Purpose |
| -------- | ------- |
| `removeBackground(file)` | Single-image flow. Returns original URL, result URL and file name |
| `removeBackgroundToBlob(file)` | Returns just the PNG `Blob`. Reused by the batch tool |
| `preloadModel()` | Starts the model download early (used by the batch settings hook) |

## Page behavior

- State machine: `idle` → `processing` → `done` or `error` (`UploadState` in `types/index.ts`).
- A `runId` ref makes Cancel and Start over safe: the result of an older run is ignored if the user already moved on.
- Blob URLs for the original and the result are revoked when the result changes or the page unmounts.
- **Try again** re-runs the last file after an error.

## Limits and errors

- Formats: PNG, JPG, WEBP. Maximum size: 10 MB (`MAX_FILE_SIZE_MB` and `ACCEPTED_MIME_TYPES` in `types/index.ts`).
- Errors use `ApiError` with a code (`file-too-large`, `unsupported-format`, `model-failure`, ...) and a user-friendly message. The error card title comes from `errorLabel()` in the page.
- The first run downloads roughly 176 MB of model weights. Later runs use the browser cache.

## Files

`app/page.tsx`, `lib/api.ts`, `types/index.ts`, `components/upload/UploadZone.tsx`, `components/ui/ImagePreview.tsx`, `components/ui/DownloadButton.tsx`, `components/ui/LoadingSpinner.tsx`
