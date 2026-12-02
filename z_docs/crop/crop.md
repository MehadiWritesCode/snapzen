# Crop

**Route:** `/crop` · **Page:** `app/crop/page.tsx` · **Core logic:** `lib/imageCrop.tsx`

Crop an image to an exact output size by dragging it inside a fixed frame.

## How to use

1. Upload an image.
2. Pick a preset or choose **Custom** and enter width and height (minimum 16 px).
3. Drag inside the frame to reposition the image. Use the zoom control to scale it.
4. Export. The result is exactly the selected size.

## Presets

Instagram Post (1080×1080), Instagram Portrait (1080×1350), Instagram Story (1080×1920), Facebook Post (1200×630), Facebook Cover (820×312), YouTube Thumbnail (1280×720), Twitter / X Post (1600×900), LinkedIn Banner (1584×396).

## How it works

| Function | Purpose |
| -------- | ------- |
| `coverScale()` | Smallest scale that fills the whole crop frame, so there are no gaps |
| `clampPan()` | Keeps the image covering the frame while dragging |
| `renderCrop()` | Draws the final cropped image at the target size |

Dragging uses pointer events with pointer capture, so it works with mouse and touch. When the preset changes or a new image loads, the image is re-centered and zoom resets to 1.

## Files

`app/crop/page.tsx`, `lib/imageCrop.tsx`
