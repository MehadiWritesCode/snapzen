# Crop

**Route:** `/crop` · **Page:** `app/crop/page.tsx` · **Core logic:** `lib/crop/`, `hooks/crop/`

Crop an image visually, with free boxes, fixed aspect ratios, rounded corners, a circle, preset shapes or your own polygon.

## How to use

1. Upload an image (any image type, up to 50 MB).
2. In the **Crop** tab choose a shape, a control mode, an aspect ratio and corners.
3. Adjust the selection on the stage (see controls below).
4. In the **Export** tab choose format, quality and the longest side.
5. Click **Crop**, check the preview, then **Download** or **Copy**.

## Crop tab

| Option | Values |
| ------ | ------ |
| Shape | Rectangle, Custom (dots), Star, Triangle, Hexagon, Diamond |
| Control (rectangle only) | **Free resize** (corner and edge handles) or **Zoom & move** (fixed frame, move and zoom the image) |
| Aspect ratio | Free, Original, 1:1, 4:3, 3:4, 16:9, 9:16 |
| Corners | Square, Soft (10%), Rounded (25%), Circle (50%, locks 1:1), plus a radius slider 0 to 50% |

For **Custom (dots)**, click to add a dot, drag a dot to move it, click on a line to insert a dot, and remove one with the **Remove dot** button or the Delete key. At least 3 dots are needed. The star, triangle, hexagon and diamond presets create their dots automatically and can be edited too.

## Export tab

| Option | Values |
| ------ | ------ |
| Format | PNG, JPG, WebP |
| Quality | 40% to 100% (JPG and WebP only), default 92% |
| Longest side | Original, 2048, 1024 or 512 px. Only scales **down**, never up |

The page shows the exact output size before you crop. JPG fills transparent areas (shapes, rounded corners) with white. **Copy** puts the result on the clipboard and only works for PNG in browsers that support `ClipboardItem`. Files are named `<name>-crop.<ext>`.

## Controls

| Input | Action |
| ----- | ------ |
| Drag corners or edges | Resize the box (keeps the ratio if one is selected) |
| Drag inside the box | Move it |
| Mouse wheel or trackpad | Zoom (cursor stays fixed in Zoom & move mode) |
| Arrow keys | Nudge by 1 px (10 px with Shift) |
| `+` / `-` | Zoom the selection |
| Ctrl/Cmd + Z, Ctrl/Cmd + Shift + Z or Y | Undo / redo (60 steps) |
| Enter | Run the crop |
| Delete / Backspace | Remove the selected dot (custom shape) |

The stage is focusable so these shortcuts work. Dragging uses pointer events with pointer capture, so it works with mouse and touch.

## How it works

All selection values are in the image's **natural pixels**, not screen pixels.

| Function | File | Purpose |
| -------- | ---- | ------- |
| `resizeRect()` | `lib/crop/geometry.ts` | New box from a handle drag, with optional ratio lock, clamped to the image |
| `scaleRect()` | `lib/crop/geometry.ts` | Zoom the box in or out, optionally around an anchor point |
| `getZoomFrame()` | `lib/crop/geometry.ts` | Geometry of the fixed frame for Zoom & move mode |
| `presetPoints()`, `polyBounds()`, `findInsertIndex()` | `lib/crop/geometry.ts` | Preset shapes, bounding box, where a new dot goes |
| `renderCrop()` | `lib/crop/export.ts` | Draws the final image: rounded-rect or polygon clip, white fill for JPG, scaling to the output size |
| `getOutputSize()` | `lib/crop/export.ts` | Output size after the longest-side limit |

## Limits

- Source file: 50 MB. Minimum selection: 24 px. Maximum zoom: 16×. Maximum output: 100 million pixels (a clear error is shown above that).

## Code layout

| Part | File |
| ---- | ---- |
| Main editor hook | `hooks/crop/useCropEditor.ts` |
| Undo/redo | `hooks/crop/useCropHistory.ts` |
| Export state, download, copy | `hooks/crop/useCropExport.ts` |
| Stage size | `hooks/crop/useStageMetrics.ts` |
| Wheel zoom | `hooks/crop/useWheelZoom.ts` |
| Constants and types | `lib/crop/constants.ts`, `types/crop.ts` |
| UI | `components/crop/` (`CropWorkspace`, `CropStage`, `FreeStage`, `ZoomStage`, `CropBox`, `GridLines`, `CustomShapeOverlay`, `ZoomSlider`, `CropToolbar`, `CropSidebar`, `CropPanel`, `ExportPanel`, `ResultFooter`, `CropHero`) |
