# Convert

**Route:** `/convert` · **Page:** `app/convert/page.tsx` · **Core logic:** `lib/imageConvert.ts`

Convert an image to another format.

## Supported output formats

PNG, JPG, WEBP and AVIF (see `FORMAT_EXT` and `FORMAT_LABEL`).

## How to use

1. Upload an image.
2. Select the target format.
3. Convert and download.

## Notes

- **JPG has no transparency.** Transparent pixels are flattened onto a white background.
- **AVIF depends on the browser.** `isFormatEncodable()` tests whether the browser can encode a format when the page loads, and the unsupported option is disabled. AVIF encoding works in Chrome and Edge but not in every browser.
- Conversion uses a canvas re-encode via `convertImage()`.

## Files

`app/convert/page.tsx`, `lib/imageConvert.ts`
