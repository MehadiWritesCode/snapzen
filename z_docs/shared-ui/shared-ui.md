# Shared UI

Components used across the tools.

| Component | Role |
| --------- | ---- |
| `Navbar.tsx` | Top navigation with dropdown groups (Resize: Resize, Crop, Favicon · Optimize: Compress, Target Size, Convert, MetaData) plus Remove BG and Batch. Has a mobile menu and highlights the active route |
| `Footer.tsx` | Author credit and contact email |
| `ThemeToggle.tsx` | Switches light/dark. Saves the choice in `localStorage` and falls back to the system preference |
| `UploadZone.tsx` | Single-file drag-and-drop upload area |
| `MultiUploadZone.tsx` | Multi-file upload area for the batch tool |
| `ImagePreview.tsx` | Before/after view with a transparency checkerboard |
| `DownloadButton.tsx` | Download button for results |
| `LoadingSpinner.tsx` | Loading indicator |

## Theme

Colors are CSS variables in `app/globals.css` (`--ink`, `--paper`, `--accent`, ...). The `[data-theme="light"]` block overrides them for light mode.

## Shared types

`types/index.ts` holds `UploadState`, `ProcessedResult`, `ApiError`, and the upload limits (`MAX_FILE_SIZE_MB = 10`, `ACCEPTED_MIME_TYPES`).
