# Target Size

**Route:** `/target-size` · **Page:** `app/target-size/page.tsx` · **Core logic:** `compressToTargetSize()` in `lib/imageCompress.ts`

Compress an image to fit under a file size limit, for example job forms or portals that require "under 100 KB".

## How to use

1. Upload an image.
2. Choose a format (JPG, WEBP or PNG).
3. Pick a target: 50 KB, 100 KB, 150 KB or 200 KB.
4. Run it. The page shows the final size and whether the target was reached.

## How it works

- **JPG / WEBP:** binary search over quality (0.05 to 1.0), up to 8 attempts. It keeps the largest result that is still under the target.
- **PNG:** quality does not apply, so the search runs over posterize color levels instead (fewer colors means a smaller file).
- The result includes `quality`, `attempts` and `achievedTarget`. If the image cannot reach the target, the best attempt is returned and `achievedTarget` is `false`.

## Files

`app/target-size/page.tsx`, `lib/imageCompress.ts`
