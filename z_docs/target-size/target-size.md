# Target Size

**Route:** `/target-size` · **Page:** `app/target-size/page.tsx` · **Core logic:** `compressToTargetSize()` in `lib/imageCompress.ts`

Compress an image to fit under a file size limit, for example job forms or portals that require "under 100 KB".

## How to use

1. Upload an image.
2. Choose a format (JPG, WEBP or PNG). Default is JPG.
3. Pick a target: 50 KB, 100 KB, 150 KB or 200 KB, or type a custom value from 5 to 10000 KB. Default is 100 KB.
4. Run it. The page shows the final size and whether the target was reached, then download (`<name>-<kb>kb.<ext>`).

## How it works

- **JPG / WEBP:** binary search over quality (0.05 to 1.0), up to 8 attempts, stopping early when the range is narrower than 0.02. It keeps the largest result that is still under the target.
- **PNG:** quality does not apply, so it tries posterize color levels from high to low (256, 128, 96, 64, 48, 32, 24, 16) and stops at the first result under the target. With the default 8 attempts the lowest level tried is 16.
- The result includes `quality`, `attempts` and `achievedTarget`. If the image cannot reach the target, the best attempt is returned and `achievedTarget` is `false`; the page then says the target could not be reached without destroying quality.
- Only quality changes. The image resolution stays the same, so for very small targets try the [Resize](../resize/resize.md) tool first.

## Files

`app/target-size/page.tsx`, `lib/imageCompress.ts`
