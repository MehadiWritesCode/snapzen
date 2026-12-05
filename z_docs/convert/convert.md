# Convert

**Route:** `/convert` · **Page:** `app/convert/page.tsx` · **Core logic:** `lib/imageConvert.ts`

Convert an image to another format and compare the size with the original.

## Supported output formats

| Format | How it is made | Quality slider |
| ------ | -------------- | -------------- |
| PNG | Canvas `toBlob` | No |
| JPG | Canvas `toBlob`, transparent pixels flattened onto white | Yes |
| WEBP | Canvas `toBlob` | Yes |
| AVIF | Canvas `toBlob` (browser dependent) | Yes |
| GIF | `gifenc`: 256-color palette, 1-bit transparency | No |
| BMP | Custom 24-bit encoder (`encodeBmp`), flattened onto white | No |
| ICO | Custom encoder (`buildIco`): PNG-embedded, sizes 16, 32, 48, 64, 128, 256 up to the source size | No |
| SVG | `imagetracerjs` traces the pixels into vector paths | No |

Defaults: WEBP at 85% quality. The labels and extensions live in `FORMAT_LABEL` and `FORMAT_EXT`.

## How to use

1. Upload an image.
2. Select the target format.
3. Click **Convert**. The page shows the new size and the percentage saved (or added).
4. Download. The file keeps the original name with the new extension.

## Notes

- **JPG and BMP have no transparency.** Transparent pixels are flattened onto a white background.
- **AVIF depends on the browser.** `isFormatEncodable()` tests whether the browser can really encode a format when the page loads, and unsupported options are disabled. If a browser silently falls back to another type, `convertImage()` throws a clear error.
- **SVG is an approximation.** The image is scaled to at most 800 px, traced with 24 colors and exported with a `viewBox`. Great for logos, icons and flat art. Photos look posterized and the file gets large. A page note warns about this.
- **SVG as input:** SVG files often have no natural size, so they are rendered at a minimum of 1024 px on the long side.
- GIF and SVG libraries are loaded with dynamic `import()` only when those formats are chosen, which keeps the main bundle small.

## Files

`app/convert/page.tsx`, `lib/imageConvert.ts`
