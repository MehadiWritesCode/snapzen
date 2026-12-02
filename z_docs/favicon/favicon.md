# Favicon Generator

**Route:** `/favicon` · **Page:** `app/favicon/page.tsx` · **Core logic:** `lib/icoEncoder.ts`

Creates website icons from a single image.

## Outputs

| Output | Contents |
| ------ | -------- |
| `favicon.ico` | One file with 16, 32, 48 and 64 px icons |
| PNG set (`.zip`) | 19 square PNGs: 16, 24, 32, 48, 57, 60, 72, 76, 96, 114, 120, 144, 152, 167, 180, 192, 256, 384, 512 px |

## How to use

1. Upload a square-ish logo or image.
2. Click **Download favicon.ico**, or download the full PNG set.
3. Progress text shows which size is being generated.

## How it works

- Each size is made with the shared resize function, then exported as a PNG.
- `createIco()` packs the PNG blobs into one `.ico` file. Modern ICO files can embed PNG data directly, so no legacy BMP encoding is needed.
- The PNG set is bundled with JSZip.

## Files

`app/favicon/page.tsx`, `lib/icoEncoder.ts`, `lib/imageResize.ts`
