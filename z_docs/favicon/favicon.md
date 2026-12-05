# Favicon Generator

**Route:** `/favicon` · **Page:** `app/favicon/page.tsx` · **Core logic:** `lib/favicon/`, `lib/icoEncoder.ts`, `hooks/favicon/`

Creates website icons from a single image, with a live preview.

## Outputs

| Output | Contents |
| ------ | -------- |
| `favicon.ico` | One file with 16, 32, 48 and 64 px icons (PNG-embedded) |
| `favicon-png-set.zip` | 19 square PNGs: 16, 24, 32, 48, 57, 60, 72, 76, 96, 114, 120, 144, 152, 167, 180, 192, 256, 384, 512 px, named `favicon-<size>x<size>.png` |
| `favicon-package.zip` | Everything a site needs: `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `android-chrome-192x192.png`, `android-chrome-512x512.png`, `apple-touch-icon.png` (180 px), `site.webmanifest` and `head.html` |

The **Copy HTML** button copies the `<link>` tags from `head.html` to the clipboard. The package is also the main **Download package** button under the sidebar.

## How to use

1. Upload an image (JPG, PNG, WebP or SVG, up to 50 MB).
2. **Style** tab: choose how the image fits the square, the background and the padding. The preview (main icon, small sizes and a browser tab mock) updates instantly.
3. **Export** tab: download the `.ico`, the PNG set or the website package.
4. Progress text shows which size is being generated.

## Style options

| Option | Values |
| ------ | ------ |
| Fit to square | **Fit whole image** (`contain`) or **Fill (crop edges)** (`cover`). Non-square images are never stretched |
| Background | Transparent, White, Black, Custom color |
| Padding | 0% to 30% of the icon size |

A hint is shown when the source image is smaller than 512 px, because every size is scaled down from a 512 px master.

## How it works

- `renderIcon()` draws one 512 px master square with the chosen fit, background and padding.
- `downscale()` brings the master down to each size by repeated halving, then one exact step. This keeps small icons like 16 px sharp.
- `createIco()` packs PNG blobs into one `.ico` file. Modern ICO files can embed PNG data directly, so no legacy BMP encoding is needed.
- `makePackageZip()` builds the website package. The Apple touch icon gets a white background when your icon is transparent, because iOS shows transparency as black.
- ZIP files are built with JSZip. Preview data URLs come from `renderPreviews()`.

## Code layout

| Part | File |
| ---- | ---- |
| Editor hook | `hooks/favicon/useFaviconEditor.ts` |
| Downloads and progress | `hooks/favicon/useFaviconExport.ts` |
| Sizes, snippet, manifest | `lib/favicon/constants.ts` |
| Rendering | `lib/favicon/render.ts` |
| ICO / ZIP builders | `lib/icoEncoder.ts`, `lib/favicon/packages.ts` |
| Types | `types/favicon.ts` |
| UI | `components/favicon/` (`FaviconWorkspace`, `FaviconSidebar`, `PreviewCard`, `SizeThumbs`, `BrowserTabMock`, `StylePanel`, `ExportPanel`, `ExportSection`, `FaviconFooter`, `FaviconHero`) |
