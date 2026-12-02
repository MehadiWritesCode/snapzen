# Resize

**Route:** `/resize` · **Page:** `app/resize/page.tsx` · **Core logic:** `lib/imageResize.ts`

Resizes an image to exact pixel dimensions.

## How to use

1. Upload an image. Its original size is shown.
2. Pick a preset or type a custom width and height.
3. Choose a mode: **Stretch** or **Fit (crop)**.
4. Optionally turn on **Lock aspect ratio**.
5. Download the result.

## Presets

Instagram Post (1080×1080), Instagram Story (1080×1920), Facebook Cover (820×312), Twitter/X Post (1600×900), LinkedIn Post (1200×627), YouTube Thumbnail (1280×720).

## Modes

| Mode | Behavior | Function |
| ---- | -------- | -------- |
| Stretch | Resizes to the exact size, which may distort the image | `resizeImage()` |
| Fit (crop) | Center-crops to the target aspect ratio, then resizes with no distortion (like CSS `object-fit: cover`) | `resizeImageCropFit()` |

## Quality

`resizeImage()` uses step-down halving: it halves the image repeatedly while it is more than 2× the target, then does one precise final step. This avoids the blur and aliasing of a single large downscale.

## Files

`app/resize/page.tsx`, `lib/imageResize.ts` (also exports `loadImage()` and `canvasToBlob()`, used by other tools)
