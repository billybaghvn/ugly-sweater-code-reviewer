---
name: frontend-design
description: Design system, layout hierarchy, and canvas knit-stitch rules for Ugly Sweater Code Reviewer.
---

# Ugly Sweater Code Reviewer — Frontend Design Rules

## 1. Color Restraint & Theme
- **UI Chrome Palette:** Cozy, minimal dark-warm holiday workshop:
  - Background: `#1A1512`
  - Subtle cards / surfaces: `#241D18`
  - Crisp off-white text: `#F5EFE6`
  - Muted gold accent: `#D4A359`
- **Strict Rule:** Do **not** use garish red or green colors on the UI chrome (buttons, borders, badges, headers, or scrollbars). Save all neon chaos and holiday color clashes strictly for the knitted `<canvas>` sweater itself.

## 2. Layout & Visual Hierarchy
- **Desktop 2-column layout** (stacked on mobile), generous airy padding:
  - **Left Column (`38%`):** Compact `JetBrains Mono` code editor box, 3 small pill buttons for preset spaghetti code, and one bold primary button (**"Knit My Sweater"**).
  - **Right Column (`62%`):** Hero spotlight stage showcasing the generated `<canvas>` sweater front and center. Directly below: sweater title + ugliness score pill, Santa's short roast in a clean quote card, a compact 4-item metric bar, and 2 subtle action buttons (**Download PNG** / **Re-roll Roast**).

## 3. Typography & Icons
- **UI Sans:** `Inter` (or `Geist`)
- **Code Monospace:** `JetBrains Mono`
- **Icons:** Minimal inline SVGs via `lucide-react`. Zero emojis anywhere.

## 4. Canvas Sweater Renderer (`SweaterCanvas.jsx`)
- **Pixel-Grid Knit Stitch Engine:** Render every grid cell as a V-shaped knit stitch with recessed valley shadow, twisted yarn highlight, and subtle per-stitch variation.
- **Ribbed Trim:** Render collar, cuffs, and bottom hem with 1x1 vertical knit/purl ribbing.
- **Symmetry vs. Chaos:** Keep the outer crewneck silhouette crisp and bilaterally symmetrical; confine all intentional ugliness to the inner pattern (mismatched neon sleeve bands, tilted pixel pine tree, blinking warm-white LED bulbs, broken/dropped stitch ladders) driven by `pattern_config`.
- **Procedural Grain:** Composite a deterministic procedural wool/fabric grain overlay directly on the canvas so it looks rich without external image assets.
