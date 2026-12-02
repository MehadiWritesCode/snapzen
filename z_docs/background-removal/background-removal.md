# Background Removal

**Route:** `/` · **Page:** `app/page.tsx` · **Core logic:** `lib/api.ts`

Removes the background from a photo and returns a transparent PNG. Runs fully in the browser.

## How to use

1. Drop an image on the upload zone or pick a file.
2. Wait while the model processes it.
3. Compare the original and the result in the preview (transparent areas show a checkerboard).
4. Download the PNG, or click **Start over**.

## How it works

1. `loadModel()` loads `briaai/RMBG-1.4` (`fp32`) and its processor from the Hugging Face Hub using Transformers.js. The promise is cached, so the model loads only once per page session.
2. The image is read with `RawImage`, passed through the processor, then through the model.
3. The predicted mask is scaled back to the original image size.
4. The original image is drawn on a `<canvas>`, and the mask is written into the alpha channel.
5. The canvas is exported as a PNG `Blob`.

Exports from `lib/api.ts`:

| Function | Purpose |
| -------- | ------- |
| `removeBackground(file)` | Single-image flow. Returns original URL, result URL and file name |
| `removeBackgroundToBlob(file)` | Returns just the PNG `Blob`. Reused by the batch tool |
| `preloadModel()` | Starts the model download early (used by the batch page) |

## Limits and errors

- Formats: PNG, JPG, WEBP. Maximum size: 10 MB (`types/index.ts`).
- Errors use `ApiError` with a code (`file-too-large`, `unsupported-format`, `model-failure`, ...) and a user-friendly message. The page shows a **Try again** button for the last file.
- The first run downloads roughly 176 MB of model weights. Later runs use the browser cache.

## Files

`app/page.tsx`, `lib/api.ts`, `types/index.ts`, `components/UploadZone.tsx`, `ImagePreview.tsx`, `DownloadButton.tsx`, `LoadingSpinner.tsx`
