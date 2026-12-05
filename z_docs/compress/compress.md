# Compress

**Route:** `/compress` · **Page:** `app/compress/page.tsx` · **Core logic:** `lib/imageCompress.ts`

Reduces image file size and shows the result with the saved percentage.

## How to use

1. Upload an image.
2. Pick an output format: JPG, WEBP or PNG (default JPG).
3. Adjust the controls (below).
4. Compress, check the new size, then download (`compressed-<name>.<ext>`).

## Controls

| Format | Control | Range |
| ------ | ------- | ----- |
| JPG / WEBP | Quality slider | 10% to 100%, step 5%, default 70% |
| PNG | Color levels slider | 8 to 256, step 8, default 64 (256 means no reduction) |

## How it works

- **JPG / WEBP:** `compressImage()` re-encodes the image on a canvas with the chosen quality. For JPG, transparent pixels are flattened onto white so they do not turn black.
- **PNG:** PNG is lossless, so quality does not apply. `posterizeCanvas()` reduces the number of color levels per channel, which makes the PNG compress better without changing resolution or transparency.
- **Never bigger:** if the compressed result is not smaller than the original file, the page keeps the original file and shows a notice saying it was already well optimized.
- `formatBytes()` formats sizes for display. It is also used by most other tools.

## Files

`app/compress/page.tsx`, `lib/imageCompress.ts`
