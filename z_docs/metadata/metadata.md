# Metadata (EXIF)

**Route:** `/exif` · **Page:** `app/exif/page.tsx` · **Core logic:** `lib/exif.ts`

Shows the hidden metadata inside a photo and lets you remove it before sharing.

## How to use

1. Upload a JPEG photo.
2. Review the metadata that was found.
3. Click **Remove all metadata**, then **Download clean file**.

## Metadata that is shown

Camera Make, Camera Model, Orientation, Software, Modified Date, Date Taken, Exposure Time, ISO, Focal Length, Lens Model, and **GPS Location** (latitude and longitude). A warning is shown when GPS data is present.

## How it works

- `readExif()` is a small custom JPEG parser with no external library. It finds the APP1 segment, reads the TIFF header and walks the IFD entries. It reads **JPEG only** and returns an empty list for other formats.
- `stripMetadata()` redraws the image on a canvas and re-encodes it. A canvas keeps only pixels, so all EXIF, GPS and other metadata is dropped. JPEG output uses quality 0.95.

## Files

`app/exif/page.tsx`, `lib/exif.ts`
