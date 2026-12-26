export type StickerCategory =
  | 'chaos'
  | 'bug'
  | 'any'
  | 'catch'
  | 'nesting'
  | 'spaghetti'
  | 'todo'
  | 'legacy'
  | 'leak'
  | 'config'
  | 'console'
  | 'vibe'
  | 'magic'
  | 'general';

export interface StickerConfig {
  id: string;
  label: string;
  /** Drop your hand-drawn XP-Pen PNG or AI-generated sticker at this path inside /public */
  src: string;
  /** Which code-smell categories should favor this sticker (first tag is primary) */
  tags: StickerCategory[];
  /** Fallback badge colors when the PNG file isn't added yet */
  palette: {
    bg: string;
    border: string;
    accent: string;
    ink: string;
  };
  /** Visual scale multiplier relative to the default sticker size */
  scale?: number;
}

/**
 * Drop-in Sticker Registry
 * ------------------------
 * Add or replace entries here and drop the matching transparent PNGs into
 * `public/assets/stickers/`. No other logic changes are needed.
 * If a PNG is missing, the UI renders a transparent SVG silhouette fallback.
 */
export const STICKERS: StickerConfig[] = [
  {
    id: 'sticker-fox',
    label: 'Derpy Santa Fox',
    src: '/assets/stickers/sticker-fox.png',
    tags: ['console', 'vibe', 'general'],
    palette: {
      bg: '#3B2320',
      border: '#E07A5F',
      accent: '#F4F1DE',
      ink: '#F5EFE6',
    },
    scale: 1.08,
  },
  {
    id: 'sticker-bug',
    label: 'Fairy Light Bug',
    src: '/assets/stickers/sticker-bug.png',
    tags: ['any', 'bug', 'general'],
    palette: {
      bg: '#1F3029',
      border: '#81B29A',
      accent: '#F2CC8F',
      ink: '#F5EFE6',
    },
    scale: 1.08,
  },
  {
    id: 'sticker-tree',
    label: 'Lopsided Neon Tree',
    src: '/assets/stickers/sticker-tree.png',
    tags: ['magic', 'nesting', 'general'],
    palette: {
      bg: '#1F3029',
      border: '#D4A359',
      accent: '#F2CC8F',
      ink: '#F5EFE6',
    },
    scale: 1.12,
  },
  {
    id: 'sticker-santa',
    label: 'Exhausted Santa',
    src: '/assets/stickers/sticker-santa.png',
    tags: ['legacy', 'todo', 'general'],
    palette: {
      bg: '#3B2320',
      border: '#E07A5F',
      accent: '#F4F1DE',
      ink: '#F5EFE6',
    },
    scale: 1.1,
  },
  {
    id: 'sticker-snowman',
    label: 'Melting Snowman',
    src: '/assets/stickers/sticker-snowman.png',
    tags: ['leak', 'chaos', 'general'],
    palette: {
      bg: '#23303A',
      border: '#98C1D9',
      accent: '#F4F1DE',
      ink: '#F5EFE6',
    },
    scale: 1.12,
  },
  {
    id: 'sticker-yarn',
    label: 'Tangled Yarn Ball',
    src: '/assets/stickers/sticker-yarn.png',
    tags: ['spaghetti', 'nesting', 'chaos'],
    palette: {
      bg: '#3A1F24',
      border: '#E07A5F',
      accent: '#81B29A',
      ink: '#F5EFE6',
    },
    scale: 1.08,
  },
  {
    id: 'sticker-star',
    label: 'Burnt-Out Star',
    src: '/assets/stickers/sticker-star.png',
    tags: ['catch', 'bug', 'legacy'],
    palette: {
      bg: '#352B19',
      border: '#D4A359',
      accent: '#F2CC8F',
      ink: '#F5EFE6',
    },
    scale: 1.08,
  },
  {
    id: 'sticker-reindeer',
    label: 'Stressed USB Reindeer',
    src: '/assets/stickers/sticker-reindeer.png',
    tags: ['config', 'todo', 'magic'],
    palette: {
      bg: '#2D221C',
      border: '#81B29A',
      accent: '#D4A359',
      ink: '#F5EFE6',
    },
    scale: 1.12,
  },
];

export const SECRET_STICKER: StickerConfig = {
  id: 'sticker-secret-sprite',
  label: 'Hack-mas Sprite',
  src: '/assets/stickers/sticker-secret-sprite.png',
  tags: ['chaos', 'vibe', 'general'],
  palette: {
    bg: '#2A183B',
    border: '#C026D3',
    accent: '#E879F9',
    ink: '#F5EFE6',
  },
  scale: 1.18,
};

export const SWEATER_BASE_SRC = '/assets/sweater-base.png';

export interface SweaterColorOption {
  id: string;
  label: string;
  swatch: string;
  filter: string;
}

export const SECRET_SWEATER_COLOR: SweaterColorOption = {
  id: 'radioactive-sprite',
  label: 'Radioactive Sprite',
  swatch: '#C026D3',
  filter: 'hue-rotate(210deg) saturate(1.85) contrast(1.08) brightness(1.02)',
};

export const SWEATER_COLORS: SweaterColorOption[] = [
  {
    id: 'forest',
    label: 'Forest Green',
    swatch: '#274E31',
    filter: 'none',
  },
  {
    id: 'crimson',
    label: 'Santa Crimson',
    swatch: '#9B2226',
    filter: 'hue-rotate(-135deg) saturate(1.45) brightness(0.92)',
  },
  {
    id: 'navy',
    label: 'Midnight Navy',
    swatch: '#1E3A5F',
    filter: 'hue-rotate(85deg) saturate(1.15) brightness(0.9)',
  },
  {
    id: 'plum',
    label: 'Plum Ugly',
    swatch: '#5B2C6F',
    filter: 'hue-rotate(155deg) saturate(1.1) brightness(0.92)',
  },
  {
    id: 'mustard',
    label: 'Mustard Chaos',
    swatch: '#B6892C',
    filter: 'hue-rotate(-80deg) saturate(1.25) brightness(1.05)',
  },
];
