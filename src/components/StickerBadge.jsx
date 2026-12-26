import React, { useEffect, useState } from 'react';

function renderStickerGlyph(id, accent, ink) {
  switch (id) {
    case 'sticker-santa':
      return (
        <g>
          <path d="M36 46 C42 25, 76 22, 84 46 Z" fill="#C44D42" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="84" cy="30" r="6" fill={accent} />
          <rect x="34" y="42" width="52" height="10" rx="5" fill={accent} />
          <circle cx="60" cy="60" r="14" fill="#F2C6A0" />
          <path d="M44 62 C44 82, 76 82, 76 62 Z" fill={accent} />
          <path d="M51 58 H57 M63 58 H69" stroke="#3B2320" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M56 68 Q60 65 64 68" stroke="#3B2320" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'sticker-bug':
      return (
        <g>
          <path
            d="M28 52 C40 34, 54 72, 66 48 C78 28, 86 68, 94 50"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="38" cy="46" r="7" fill="#E07A5F" />
          <circle cx="58" cy="60" r="7" fill={accent} />
          <circle cx="77" cy="42" r="7" fill="#81B29A" />
          <circle cx="91" cy="56" r="6" fill="#E07A5F" />
        </g>
      );
    case 'sticker-snowman':
      return (
        <g>
          <circle cx="60" cy="70" r="16" fill={accent} stroke={ink} strokeWidth="2.5" />
          <circle cx="60" cy="46" r="12" fill={accent} stroke={ink} strokeWidth="2.5" />
          <circle cx="56" cy="43" r="2" fill="#242933" />
          <circle cx="64" cy="43" r="2" fill="#242933" />
          <path d="M60 47 L72 50 L60 52 Z" fill="#E07A5F" />
          <path d="M46 60 Q60 66 74 60" stroke="#98C1D9" strokeWidth="4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'sticker-reindeer':
      return (
        <g>
          <path d="M44 42 L34 26 M38 33 L30 35 M76 42 L86 26 M82 33 L90 35" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="60" cy="60" rx="22" ry="18" fill="#8C5A3C" stroke={ink} strokeWidth="2.5" />
          <circle cx="52" cy="55" r="4.5" fill={ink} />
          <circle cx="68" cy="55" r="4.5" fill={ink} />
          <circle cx="52" cy="55" r="2" fill="#1E1612" />
          <circle cx="68" cy="55" r="2" fill="#1E1612" />
          <circle cx="60" cy="66" r="6.5" fill="#D9534F" />
        </g>
      );
    case 'sticker-yarn':
      return (
        <g>
          <path d="M60 56 C44 34, 24 44, 30 62 C36 78, 52 70, 60 56 Z" fill={accent} stroke={ink} strokeWidth="2.5" />
          <path d="M60 56 C76 34, 96 44, 90 62 C84 78, 68 70, 60 56 Z" fill={accent} stroke={ink} strokeWidth="2.5" />
          <path d="M52 64 L40 86 M68 64 L80 86" stroke={accent} strokeWidth="6" strokeLinecap="round" />
          <circle cx="60" cy="56" r="8" fill="#F2CC8F" stroke={ink} strokeWidth="2.5" />
        </g>
      );
    case 'sticker-tree':
      return (
        <g>
          <rect x="54" y="72" width="12" height="12" rx="2" fill="#8C5A3C" />
          <path d="M60 28 L82 56 H68 L86 74 H34 L52 56 H38 Z" fill="#2D6A4F" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="60" cy="27" r="5" fill={accent} />
          <circle cx="52" cy="62" r="3" fill="#E07A5F" />
          <circle cx="68" cy="52" r="3" fill={accent} />
        </g>
      );
    case 'sticker-star':
      return (
        <g>
          <path
            d="M60 26 L69 47 L92 49 L74 64 L80 86 L60 74 L40 86 L46 64 L28 49 L51 47 Z"
            fill={accent}
            stroke={ink}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="38" y="54" width="44" height="10" rx="2" transform="rotate(-14 60 59)" fill="#C9C4BA" fillOpacity="0.88" />
        </g>
      );
    case 'sticker-fox':
      return (
        <g>
          <path d="M36 52 L42 28 L56 44 H64 L78 28 L84 52 C84 70, 72 82, 60 82 C48 82, 36 70, 36 52 Z" fill="#E07A5F" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M38 56 C44 74, 52 80, 60 80 C68 80, 76 74, 82 56 C72 62, 66 64, 60 64 C54 64, 48 62, 38 56 Z" fill={accent} />
          <circle cx="50" cy="55" r="3" fill="#242933" />
          <circle cx="70" cy="55" r="3" fill="#242933" />
          <circle cx="60" cy="64" r="3.5" fill="#242933" />
        </g>
      );
    case 'sticker-secret-sprite':
      return (
        <g>
          {/* Crooked festive hot-air balloon */}
          <g transform="rotate(-10 60 40)">
            <path d="M44 40 C44 22, 76 22, 76 40 C76 50, 66 56, 60 58 C54 56, 44 50, 44 40 Z" fill="#A855F7" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M53 26 C50 36, 52 48, 57 56 M67 26 C70 36, 68 48, 63 56" stroke="#F2CC8F" strokeWidth="2.2" fill="none" />
            <path d="M47 41 H73" stroke="#E07A5F" strokeWidth="3" />
            <path d="M56 58 L54 66 M64 58 L66 66" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
            <rect x="52" y="65" width="16" height="9" rx="2" fill="#8C5A3C" stroke={ink} strokeWidth="2" />
          </g>
          {/* Goofy neon-purple sprite clinging to the balloon */}
          <circle cx="66" cy="70" r="12" fill="#C026D3" stroke={ink} strokeWidth="2.5" />
          {/* Retro sunglasses */}
          <rect x="56" y="64" width="9" height="6" rx="1.5" fill="#181412" stroke={ink} strokeWidth="1.5" />
          <rect x="67" y="64" width="9" height="6" rx="1.5" fill="#181412" stroke={ink} strokeWidth="1.5" />
          <path d="M65 66 H67" stroke={ink} strokeWidth="1.8" />
          <path d="M58 66 H61 M69 66 H72" stroke="#67E8F9" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M62 75 Q66 78 70 74" stroke={ink} strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="38" cy="36" r="2.2" fill="#E879F9" />
          <circle cx="84" cy="48" r="2" fill="#67E8F9" />
        </g>
      );
    default:
      return (
        <g stroke={ink} strokeWidth="3.5" strokeLinecap="round">
          <path d="M60 28 V88 M34 43 L86 73 M86 43 L34 73" />
          <path d="M60 36 L53 31 M60 36 L67 31 M60 80 L53 85 M60 80 L67 85" stroke={accent} strokeWidth="2.5" />
          <circle cx="60" cy="58" r="5" fill={accent} stroke="none" />
        </g>
      );
  }
}

export function buildStickerFallbackSvgString(sticker) {
  const { accent, ink } = sticker.palette;

  let glyph = '';
  switch (sticker.id) {
    case 'sticker-santa':
      glyph = `<path d="M36 46 C42 25, 76 22, 84 46 Z" fill="#C44D42" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="84" cy="30" r="6" fill="${accent}"/><rect x="34" y="42" width="52" height="10" rx="5" fill="${accent}"/><circle cx="60" cy="60" r="14" fill="#F2C6A0"/><path d="M44 62 C44 82, 76 82, 76 62 Z" fill="${accent}"/><path d="M51 58 H57 M63 58 H69" stroke="#3B2320" stroke-width="2.5" stroke-linecap="round"/><path d="M56 68 Q60 65 64 68" stroke="#3B2320" stroke-width="2" stroke-linecap="round" fill="none"/>`;
      break;
    case 'sticker-bug':
      glyph = `<path d="M28 52 C40 34, 54 72, 66 48 C78 28, 86 68, 94 50" stroke="${ink}" stroke-width="3" stroke-linecap="round" fill="none"/><circle cx="38" cy="46" r="7" fill="#E07A5F"/><circle cx="58" cy="60" r="7" fill="${accent}"/><circle cx="77" cy="42" r="7" fill="#81B29A"/><circle cx="91" cy="56" r="6" fill="#E07A5F"/>`;
      break;
    case 'sticker-snowman':
      glyph = `<circle cx="60" cy="70" r="16" fill="${accent}" stroke="${ink}" stroke-width="2.5"/><circle cx="60" cy="46" r="12" fill="${accent}" stroke="${ink}" stroke-width="2.5"/><circle cx="56" cy="43" r="2" fill="#242933"/><circle cx="64" cy="43" r="2" fill="#242933"/><path d="M60 47 L72 50 L60 52 Z" fill="#E07A5F"/><path d="M46 60 Q60 66 74 60" stroke="#98C1D9" stroke-width="4" stroke-linecap="round" fill="none"/>`;
      break;
    case 'sticker-reindeer':
      glyph = `<path d="M44 42 L34 26 M38 33 L30 35 M76 42 L86 26 M82 33 L90 35" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="60" cy="60" rx="22" ry="18" fill="#8C5A3C" stroke="${ink}" stroke-width="2.5"/><circle cx="52" cy="55" r="4.5" fill="${ink}"/><circle cx="68" cy="55" r="4.5" fill="${ink}"/><circle cx="52" cy="55" r="2" fill="#1E1612"/><circle cx="68" cy="55" r="2" fill="#1E1612"/><circle cx="60" cy="66" r="6.5" fill="#D9534F"/>`;
      break;
    case 'sticker-yarn':
      glyph = `<path d="M60 56 C44 34, 24 44, 30 62 C36 78, 52 70, 60 56 Z" fill="${accent}" stroke="${ink}" stroke-width="2.5"/><path d="M60 56 C76 34, 96 44, 90 62 C84 78, 68 70, 60 56 Z" fill="${accent}" stroke="${ink}" stroke-width="2.5"/><path d="M52 64 L40 86 M68 64 L80 86" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="56" r="8" fill="#F2CC8F" stroke="${ink}" stroke-width="2.5"/>`;
      break;
    case 'sticker-tree':
      glyph = `<rect x="54" y="72" width="12" height="12" rx="2" fill="#8C5A3C"/><path d="M60 28 L82 56 H68 L86 74 H34 L52 56 H38 Z" fill="#2D6A4F" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="27" r="5" fill="${accent}"/><circle cx="52" cy="62" r="3" fill="#E07A5F"/><circle cx="68" cy="52" r="3" fill="${accent}"/>`;
      break;
    case 'sticker-star':
      glyph = `<path d="M60 26 L69 47 L92 49 L74 64 L80 86 L60 74 L40 86 L46 64 L28 49 L51 47 Z" fill="${accent}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><rect x="38" y="54" width="44" height="10" rx="2" transform="rotate(-14 60 59)" fill="#C9C4BA" fill-opacity="0.88"/>`;
      break;
    case 'sticker-fox':
      glyph = `<path d="M36 52 L42 28 L56 44 H64 L78 28 L84 52 C84 70, 72 82, 60 82 C48 82, 36 70, 36 52 Z" fill="#E07A5F" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 56 C44 74, 52 80, 60 80 C68 80, 76 74, 82 56 C72 62, 66 64, 60 64 C54 64, 48 62, 38 56 Z" fill="${accent}"/><circle cx="50" cy="55" r="3" fill="#242933"/><circle cx="70" cy="55" r="3" fill="#242933"/><circle cx="60" cy="64" r="3.5" fill="#242933"/>`;
      break;
    case 'sticker-secret-sprite':
      glyph = `<g transform="rotate(-10 60 40)"><path d="M44 40 C44 22, 76 22, 76 40 C76 50, 66 56, 60 58 C54 56, 44 50, 44 40 Z" fill="#A855F7" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M53 26 C50 36, 52 48, 57 56 M67 26 C70 36, 68 48, 63 56" stroke="#F2CC8F" stroke-width="2.2" fill="none"/><path d="M47 41 H73" stroke="#E07A5F" stroke-width="3"/><path d="M56 58 L54 66 M64 58 L66 66" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/><rect x="52" y="65" width="16" height="9" rx="2" fill="#8C5A3C" stroke="${ink}" stroke-width="2"/></g><circle cx="66" cy="70" r="12" fill="#C026D3" stroke="${ink}" stroke-width="2.5"/><rect x="56" y="64" width="9" height="6" rx="1.5" fill="#181412" stroke="${ink}" stroke-width="1.5"/><rect x="67" y="64" width="9" height="6" rx="1.5" fill="#181412" stroke="${ink}" stroke-width="1.5"/><path d="M65 66 H67" stroke="${ink}" stroke-width="1.8"/><path d="M58 66 H61 M69 66 H72" stroke="#67E8F9" stroke-width="1.4" stroke-linecap="round"/><path d="M62 75 Q66 78 70 74" stroke="${ink}" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="38" cy="36" r="2.2" fill="#E879F9"/><circle cx="84" cy="48" r="2" fill="#67E8F9"/>`;
      break;
    default:
      glyph = `<g stroke="${ink}" stroke-width="3.5" stroke-linecap="round"><path d="M60 28 V88 M34 43 L86 73 M86 43 L34 73"/><path d="M60 36 L53 31 M60 36 L67 31 M60 80 L53 85 M60 80 L67 85" stroke="${accent}" stroke-width="2.5"/><circle cx="60" cy="58" r="5" fill="${accent}" stroke="none"/></g>`;
      break;
  }

  return `<svg viewBox="20 18 80 80" width="240" height="240" fill="none" xmlns="http://www.w3.org/2000/svg">
    ${glyph}
  </svg>`;
}

/**
 * Renders a raw transparent sticker PNG from `public/assets/stickers/` directly
 * onto the sweater with a subtle drop shadow (no circular dark badge wrapper).
 * Falls back to a transparent die-cut SVG silhouette if the PNG is missing.
 */
export function StickerBadge({ sticker }) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [sticker.src]);

  if (!imageFailed) {
    return (
      <img
        src={sticker.src}
        alt={sticker.label}
        draggable={false}
        onError={() => setImageFailed(true)}
        className="h-full w-full select-none object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
      />
    );
  }

  const { accent, ink } = sticker.palette;

  return (
    <svg
      viewBox="20 18 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={sticker.label}
      className="h-full w-full select-none object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
    >
      {renderStickerGlyph(sticker.id, accent, ink)}
    </svg>
  );
}
