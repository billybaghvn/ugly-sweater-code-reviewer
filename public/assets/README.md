# Custom Art Drop-In Guide

Drop your hand-drawn XP-Pen PNGs or AI-generated stickers right into this folder — no logic changes needed.

## 1. Base Sweater
- Path: `public/assets/sweater-base.png`
- Recommended: square transparent PNG (e.g. `1024x1024`) with a centered crewneck sweater silhouette.
- If missing, the app renders a clean illustrated SVG placeholder automatically.

## 2. Stickers
- Folder: `public/assets/stickers/`
- Registry: `src/config/stickers.ts` (`STICKERS` array)
- Default filenames:
  - `exhausted-santa.png`
  - `tangled-lights.png`
  - `coal-lump.png`
  - `panic-reindeer.png`
  - `spaghetti-bow.png`
  - `todo-tag.png`
  - `duct-tape-star.png`
  - `coffee-mug.png`
  - `snowflake-patch.png`
- Recommended: transparent PNG (`256x256` or `512x512`).
- Any missing PNG gracefully falls back to a clean illustrated SVG badge.
