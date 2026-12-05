# Resize

**Route:** `/resize` · **Page:** `app/resize/page.tsx` · **Core logic:** `lib/imageResize.ts`, `lib/resize/`, `hooks/resize/`

Resizes an image to exact pixel dimensions with a live preview.

## How to use

1. Upload an image (any image type, up to 50 MB). Its original size is shown.
2. **Size** tab: choose a mode, a scale or preset, or type a custom width and height.
3. Optionally turn **Lock aspect ratio** on or off. Use **Original size** to reset.
4. **Export** tab: choose PNG, JPG or WebP (and quality for JPG / WebP).
5. Click download. Pressing Enter in a size field also downloads.

## Size tab

| Option | Values |
| ------ | ------ |
| Mode | **Stretch** or **Fit (crop)** |
| Scale | 25%, 50%, 75%, 100%, 200% of the original (locks the aspect ratio) |
| Quick presets | Instagram Post (1080×1080), Instagram Story (1080×1920), Facebook Cover (820×312), Twitter/X Post (1600×900), LinkedIn Post (1200×627), YouTube Thumbnail (1280×720) |
| Width / height | Free typing, swap button, aspect ratio lock (on by default) |

Presets turn the lock off, so the exact size is applied. Warnings appear for sizes below 1 px, sizes that are too large to export, and upscaling (the image may look softer).

## Modes

| Mode | Behavior | Function |
| ---- | -------- | -------- |
| Stretch | Resizes to the exact size, which may distort the image | `resizeImage()` |
| Fit (crop) | Center-crops to the target aspect ratio, then resizes with no distortion (like CSS `object-fit: cover`) | `resizeImageCropFit()` |

## Export

| Format | Note |
| ------ | ---- |
| PNG | Full quality, keeps transparency |
| JPG | Smaller files, transparent areas become white |
| WebP | Small files, keeps transparency |

Quality is 40% to 100% (default 92%). If the browser cannot encode the chosen type it saves a PNG instead and says so. Files are named `resized-<W>x<H>-<name>.<ext>` and a notice shows the final size.

## Quality

`resizeImage()` uses step-down halving: it halves the image repeatedly while it is more than 2× the target, then does one precise final step. This avoids the blur and aliasing of a single large downscale.

## Limits

Maximum side 16384 px, maximum 100 million pixels, source file 50 MB (`lib/resize/constants.ts`).

## Code layout

| Part | File |
| ---- | ---- |
| Editor hook | `hooks/resize/useResizeEditor.ts` |
| Export and download | `hooks/resize/useResizeExport.ts` |
| Preview height | `hooks/resize/useMaxPreviewHeight.ts` |
| Rendering and file name | `lib/resize/export.ts` |
| Size math | `lib/resize/size.ts` |
| Constants and types | `lib/resize/constants.ts`, `types/resize.ts` |
| Resize functions | `lib/imageResize.ts` (also exports `loadImage()` and `canvasToBlob()`, used by other tools) |
| UI | `components/resize/` (`ResizeWorkspace`, `ResizePreview`, `ResizeSidebar`, `SizePanel`, `DimensionInputs`, `SizeWarnings`, `ExportPanel`, `ResizeFooter`, `ResizeHero`) |
