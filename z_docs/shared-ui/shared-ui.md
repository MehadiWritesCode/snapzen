# Shared UI

Components, hooks and helpers used across the tools.

## Layout

| Component | Role |
| --------- | ---- |
| `components/layout/Navbar.tsx` | Top navigation. **Remove BG**, a **Resize** group (Resize, Crop, Favicon), an **Optimize** group (Compress, Target Size, Convert, MetaData) and **Batch**. Dropdowns on desktop, a mobile menu, and the active route is highlighted (a group shows the name of its active page) |
| `components/layout/Footer.tsx` | Author credit and contact email |
| `components/layout/ThemeToggle.tsx` | Switches light/dark. Saves the choice in `localStorage` under `snapzen-theme` |

## Upload

| Component | Role |
| --------- | ---- |
| `components/upload/UploadZone.tsx` | Single-file drag-and-drop area. Accepts `image/*`; each tool then applies its own checks |
| `components/upload/MultiUploadZone.tsx` | Multi-file area for the batch tool (PNG, JPG, WEBP, GIF) |

## UI pieces

| Component | Role |
| --------- | ---- |
| `components/ui/Chip.tsx` | Selectable option button used in every panel |
| `components/ui/PanelTabs.tsx` | Tab switcher for sidebars (Size / Export, Crop / Export, Style / Export) |
| `components/ui/ImagePreview.tsx` | Before/after view for Remove BG, with a transparency checkerboard or a chosen background color |
| `components/ui/DownloadButton.tsx` | Download button with a PNG / JPG / WEBP dropdown (keyboard accessible) for Remove BG |
| `components/ui/LoadingSpinner.tsx` | Loading indicator |

## Shared helpers

| Helper | File | Used for |
| ------ | ---- | -------- |
| `loadImage()`, `canvasToBlob()` | `lib/imageResize.ts` | Loading an image URL and exporting a canvas |
| `formatBytes()` | `lib/imageCompress.ts` | Human-readable sizes |
| `downloadBlob()` | `lib/download.ts` | Saving a blob as a file (used by crop, resize, favicon and batch) |

## Theme

- Colors are CSS variables in `app/globals.css` (`--ink`, `--paper`, `--accent`, `--coral`, `--mint`, ...) and mapped to Tailwind colors. The `[data-theme="dark"]` block overrides them.
- An inline script in `app/layout.tsx` sets `data-theme` on `<html>` before the first paint, so there is no flash. Priority: saved choice, then the system preference, then light.
- Reusable classes start with `sz-`: `sz-card`, `sz-btn` (`-primary`, `-secondary`, `-ghost`, `-sm`), `sz-chip`, `sz-label`, `sz-hint`, `sz-badge`, `sz-input`, `sz-notice`, `sz-error` and others.
- Fonts (`next/font/google`): Bricolage Grotesque (display), Plus Jakarta Sans (body), JetBrains Mono (technical text).

## Shared types

`types/index.ts` holds `UploadState`, `ProcessedResult`, `AppError`, `ApiError` and the Remove BG upload limits (`MAX_FILE_SIZE_MB = 10`, `ACCEPTED_MIME_TYPES`). Each larger tool has its own file: `types/crop.ts`, `types/resize.ts`, `types/favicon.ts`, `types/batch.ts`.
