import React from 'react';

/**
 * Clean illustrated crewneck sweater SVG placeholder shown whenever
 * `public/assets/sweater-base.png` has not been dropped in yet.
 */
export function SweaterBaseFallback({ className = '', style }) {
  return (
    <svg
      viewBox="0 0 600 540"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      role="img"
      aria-label="Cozy illustrated crewneck sweater base"
    >
      <defs>
        <linearGradient id="sweaterWool" x1="300" y1="60" x2="300" y2="495" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E3B35" />
          <stop offset="55%" stopColor="#722C28" />
          <stop offset="100%" stopColor="#58211E" />
        </linearGradient>
        <linearGradient id="sweaterShade" x1="70" y1="220" x2="530" y2="220" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
          <stop offset="18%" stopColor="#000000" stopOpacity="0" />
          <stop offset="50%" stopColor="#F5EFE6" stopOpacity="0.06" />
          <stop offset="82%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id="ribTrim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2E6D6" />
          <stop offset="100%" stopColor="#D7C3AA" />
        </linearGradient>
        <pattern id="subtleKnit" width="16" height="14" patternUnits="userSpaceOnUse">
          <path
            d="M3 4 L8 10 L13 4"
            stroke="#F5EFE6"
            strokeOpacity="0.075"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </pattern>
        <clipPath id="sweaterClip">
          <path d="M236 62 C254 88, 346 88, 364 62 L416 78 C452 90, 476 116, 496 158 L544 278 C550 293, 542 308, 526 314 L478 332 C464 336, 452 329, 446 314 L424 252 L428 456 C428 474, 414 486, 396 486 L204 486 C186 486, 172 474, 172 456 L176 252 L154 314 C148 329, 136 336, 122 332 L74 314 C58 308, 50 293, 56 278 L104 158 C124 116, 148 90, 184 78 Z" />
        </clipPath>
      </defs>

      {/* Soft grounded shadow */}
      <ellipse cx="300" cy="502" rx="170" ry="18" fill="#000000" fillOpacity="0.32" />

      {/* Main sweater silhouette */}
      <path
        d="M236 62 C254 88, 346 88, 364 62 L416 78 C452 90, 476 116, 496 158 L544 278 C550 293, 542 308, 526 314 L478 332 C464 336, 452 329, 446 314 L424 252 L428 456 C428 474, 414 486, 396 486 L204 486 C186 486, 172 474, 172 456 L176 252 L154 314 C148 329, 136 336, 122 332 L74 314 C58 308, 50 293, 56 278 L104 158 C124 116, 148 90, 184 78 Z"
        fill="url(#sweaterWool)"
      />

      {/* Clipped knit texture & cozy holiday stripes */}
      <g clipPath="url(#sweaterClip)">
        <rect x="40" y="50" width="520" height="450" fill="url(#subtleKnit)" />

        {/* Fair-isle inspired calm geometric chest & hem bands */}
        <rect x="155" y="138" width="290" height="10" fill="#D4A359" fillOpacity="0.35" />
        <rect x="155" y="156" width="290" height="4" fill="#F5EFE6" fillOpacity="0.22" />
        <rect x="155" y="388" width="290" height="10" fill="#2A4A3E" fillOpacity="0.65" />
        <rect x="155" y="406" width="290" height="4" fill="#D4A359" fillOpacity="0.45" />

        {/* Subtle sleeve stripes */}
        <path d="M52 248 L178 205 L186 226 L60 269 Z" fill="#F5EFE6" fillOpacity="0.1" />
        <path d="M548 248 L422 205 L414 226 L540 269 Z" fill="#F5EFE6" fillOpacity="0.1" />

        {/* Soft armhole seams */}
        <path
          d="M178 246 C188 188, 194 134, 198 84"
          stroke="#2E100E"
          strokeOpacity="0.26"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M422 246 C412 188, 406 134, 402 84"
          stroke="#2E100E"
          strokeOpacity="0.26"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Soft dimensional shading */}
        <rect x="40" y="50" width="520" height="450" fill="url(#sweaterShade)" />

        {/* Subtle hem ribbing */}
        <rect x="170" y="454" width="260" height="36" fill="url(#ribTrim)" fillOpacity="0.92" />
        <path
          d="M192 454 V490 M210 454 V490 M228 454 V490 M246 454 V490 M264 454 V490 M282 454 V490 M300 454 V490 M318 454 V490 M336 454 V490 M354 454 V490 M372 454 V490 M390 454 V490 M408 454 V490"
          stroke="#8E755B"
          strokeOpacity="0.32"
          strokeWidth="2"
        />

        {/* Left cuff ribbing */}
        <path
          d="M66 286 L142 315 L130 342 L54 313 Z"
          fill="url(#ribTrim)"
          fillOpacity="0.92"
        />
        {/* Right cuff ribbing */}
        <path
          d="M534 286 L458 315 L470 342 L546 313 Z"
          fill="url(#ribTrim)"
          fillOpacity="0.92"
        />
      </g>

      {/* Outer crisp outline */}
      <path
        d="M236 62 C254 88, 346 88, 364 62 L416 78 C452 90, 476 116, 496 158 L544 278 C550 293, 542 308, 526 314 L478 332 C464 336, 452 329, 446 314 L424 252 L428 456 C428 474, 414 486, 396 486 L204 486 C186 486, 172 474, 172 456 L176 252 L154 314 C148 329, 136 336, 122 332 L74 314 C58 308, 50 293, 56 278 L104 158 C124 116, 148 90, 184 78 Z"
        stroke="#F5EFE6"
        strokeOpacity="0.16"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Ribbed crewneck collar */}
      <path
        d="M232 62 C252 98, 348 98, 368 62 C360 50, 240 50, 232 62 Z"
        fill="#3A1816"
      />
      <path
        d="M228 63 C248 112, 352 112, 372 63 L360 55 C342 92, 258 92, 240 55 Z"
        fill="url(#ribTrim)"
        stroke="#8E755B"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
    </svg>
  );
}

/** Raw SVG markup used by the canvas PNG exporter when `sweater-base.png` is missing. */
export const SWEATER_FALLBACK_SVG_STRING = `<svg viewBox="0 0 600 540" width="600" height="540" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sweaterWool" x1="300" y1="60" x2="300" y2="495" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#8E3B35"/>
      <stop offset="55%" stop-color="#722C28"/>
      <stop offset="100%" stop-color="#58211E"/>
    </linearGradient>
    <linearGradient id="sweaterShade" x1="70" y1="220" x2="530" y2="220" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.22"/>
      <stop offset="18%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="50%" stop-color="#F5EFE6" stop-opacity="0.06"/>
      <stop offset="82%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.22"/>
    </linearGradient>
    <linearGradient id="ribTrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#F2E6D6"/>
      <stop offset="100%" stop-color="#D7C3AA"/>
    </linearGradient>
    <clipPath id="sweaterClip">
      <path d="M236 62 C254 88, 346 88, 364 62 L416 78 C452 90, 476 116, 496 158 L544 278 C550 293, 542 308, 526 314 L478 332 C464 336, 452 329, 446 314 L424 252 L428 456 C428 474, 414 486, 396 486 L204 486 C186 486, 172 474, 172 456 L176 252 L154 314 C148 329, 136 336, 122 332 L74 314 C58 308, 50 293, 56 278 L104 158 C124 116, 148 90, 184 78 Z"/>
    </clipPath>
  </defs>
  <ellipse cx="300" cy="502" rx="170" ry="18" fill="#000000" fill-opacity="0.32"/>
  <path d="M236 62 C254 88, 346 88, 364 62 L416 78 C452 90, 476 116, 496 158 L544 278 C550 293, 542 308, 526 314 L478 332 C464 336, 452 329, 446 314 L424 252 L428 456 C428 474, 414 486, 396 486 L204 486 C186 486, 172 474, 172 456 L176 252 L154 314 C148 329, 136 336, 122 332 L74 314 C58 308, 50 293, 56 278 L104 158 C124 116, 148 90, 184 78 Z" fill="url(#sweaterWool)"/>
  <g clip-path="url(#sweaterClip)">
    <rect x="155" y="138" width="290" height="10" fill="#D4A359" fill-opacity="0.35"/>
    <rect x="155" y="156" width="290" height="4" fill="#F5EFE6" fill-opacity="0.22"/>
    <rect x="155" y="388" width="290" height="10" fill="#2A4A3E" fill-opacity="0.65"/>
    <rect x="155" y="406" width="290" height="4" fill="#D4A359" fill-opacity="0.45"/>
    <path d="M52 248 L178 205 L186 226 L60 269 Z" fill="#F5EFE6" fill-opacity="0.1"/>
    <path d="M548 248 L422 205 L414 226 L540 269 Z" fill="#F5EFE6" fill-opacity="0.1"/>
    <path d="M178 246 C188 188, 194 134, 198 84" stroke="#2E100E" stroke-opacity="0.26" stroke-width="3" stroke-linecap="round"/>
    <path d="M422 246 C412 188, 406 134, 402 84" stroke="#2E100E" stroke-opacity="0.26" stroke-width="3" stroke-linecap="round"/>
    <rect x="40" y="50" width="520" height="450" fill="url(#sweaterShade)"/>
    <rect x="170" y="454" width="260" height="36" fill="url(#ribTrim)" fill-opacity="0.92"/>
    <path d="M192 454 V490 M210 454 V490 M228 454 V490 M246 454 V490 M264 454 V490 M282 454 V490 M300 454 V490 M318 454 V490 M336 454 V490 M354 454 V490 M372 454 V490 M390 454 V490 M408 454 V490" stroke="#8E755B" stroke-opacity="0.32" stroke-width="2"/>
    <path d="M66 286 L142 315 L130 342 L54 313 Z" fill="url(#ribTrim)" fill-opacity="0.92"/>
    <path d="M534 286 L458 315 L470 342 L546 313 Z" fill="url(#ribTrim)" fill-opacity="0.92"/>
  </g>
  <path d="M236 62 C254 88, 346 88, 364 62 L416 78 C452 90, 476 116, 496 158 L544 278 C550 293, 542 308, 526 314 L478 332 C464 336, 452 329, 446 314 L424 252 L428 456 C428 474, 414 486, 396 486 L204 486 C186 486, 172 474, 172 456 L176 252 L154 314 C148 329, 136 336, 122 332 L74 314 C58 308, 50 293, 56 278 L104 158 C124 116, 148 90, 184 78 Z" stroke="#F5EFE6" stroke-opacity="0.16" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M232 62 C252 98, 348 98, 368 62 C360 50, 240 50, 232 62 Z" fill="#3A1816"/>
  <path d="M228 63 C248 112, 352 112, 372 63 L360 55 C342 92, 258 92, 240 55 Z" fill="url(#ribTrim)" stroke="#8E755B" stroke-opacity="0.35" stroke-width="1.5"/>
</svg>`;
