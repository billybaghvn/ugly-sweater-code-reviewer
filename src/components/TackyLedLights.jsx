import React from 'react';

const UPPER_WIRE = { x0: 23, y0: 21.5, cx: 49, cy: 39.5, x1: 75.5, y1: 21.5 };
const LEFT_SWAG_WIRE = { x0: 25.5, y0: 68, cx: 28.5, cy: 72.5, x1: 31.5, y1: 70 };
const RIGHT_SWAG_WIRE = { x0: 68.5, y0: 70, cx: 71.5, cy: 72.5, x1: 74.5, y1: 68 };

function pointOnQuadBezier(wire, t) {
  const mt = 1 - t;
  return {
    x: mt * mt * wire.x0 + 2 * mt * t * wire.cx + t * t * wire.x1,
    y: mt * mt * wire.y0 + 2 * mt * t * wire.cy + t * t * wire.y1,
  };
}

// Offset bulb center slightly below the wire so the socket cap sits flush across the wire
const SOCKET_WIRE_OFFSET = 0.85;

const UPPER_BULB_SPECS = [
  { t: 0.06, color: '#EF4444', delay: '0s', duration: '1.1s' },
  { t: 0.158, color: '#22C55E', delay: '0.28s', duration: '1.25s' },
  { t: 0.256, color: '#FACC15', delay: '0.55s', duration: '0.95s' },
  { t: 0.353, color: '#22D3EE', delay: '0.12s', duration: '1.35s' },
  { t: 0.451, color: '#E879F9', delay: '0.72s', duration: '1.05s' },
  { t: 0.549, color: '#EF4444', delay: '0.4s', duration: '1.2s' },
  { t: 0.647, color: '#22C55E', delay: '0.18s', duration: '1.0s' },
  { t: 0.744, color: '#FACC15', delay: '0.64s', duration: '1.3s' },
  { t: 0.842, color: '#22D3EE', delay: '0.32s', duration: '1.15s' },
  { t: 0.94, color: '#E879F9', delay: '0.82s', duration: '1.05s' },
];

export const LED_WIRES = [
  { ...UPPER_WIRE, strokeWidth: 0.65, opacity: 0.88 },
  { ...LEFT_SWAG_WIRE, strokeWidth: 0.5, opacity: 0.7 },
  { ...RIGHT_SWAG_WIRE, strokeWidth: 0.5, opacity: 0.7 },
];

export const LED_BULBS = [
  ...UPPER_BULB_SPECS.map((spec) => {
    const pt = pointOnQuadBezier(UPPER_WIRE, spec.t);
    return {
      x: Number(pt.x.toFixed(2)),
      y: Number((pt.y + SOCKET_WIRE_OFFSET).toFixed(2)),
      color: spec.color,
      delay: spec.delay,
      duration: spec.duration,
    };
  }),
  (() => {
    const pt = pointOnQuadBezier(LEFT_SWAG_WIRE, 0.5);
    return {
      x: Number(pt.x.toFixed(2)),
      y: Number((pt.y + SOCKET_WIRE_OFFSET).toFixed(2)),
      color: '#22D3EE',
      delay: '0.5s',
      duration: '1.2s',
    };
  })(),
  (() => {
    const pt = pointOnQuadBezier(RIGHT_SWAG_WIRE, 0.5);
    return {
      x: Number(pt.x.toFixed(2)),
      y: Number((pt.y + SOCKET_WIRE_OFFSET).toFixed(2)),
      color: '#EF4444',
      delay: '0.2s',
      duration: '1.1s',
    };
  })(),
];

/**
 * Deliberately tacky blinking LED fairy-light overlay shown only on
 * high-ugliness sweaters (uglinessScore >= 80). Strictly pointer-events-none.
 */
export function TackyLedLights() {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full overflow-visible"
    >
      {/* Draped wires */}
      {LED_WIRES.map((wire, idx) => (
        <path
          key={idx}
          d={`M${wire.x0} ${wire.y0} Q${wire.cx} ${wire.cy} ${wire.x1} ${wire.y1}`}
          stroke="#1C1917"
          strokeWidth={wire.strokeWidth}
          strokeLinecap="round"
          opacity={wire.opacity}
        />
      ))}

      {LED_BULBS.map((bulb, idx) => (
        <g
          key={idx}
          className="animate-led-blink"
          style={{
            animationDelay: bulb.delay,
            animationDuration: bulb.duration,
            color: bulb.color,
          }}
        >
          {/* Socket cap */}
          <rect
            x={bulb.x - 0.55}
            y={bulb.y - 1.35}
            width="1.1"
            height="0.95"
            rx="0.25"
            fill="#292524"
          />
          {/* Glowing bulb */}
          <ellipse
            cx={bulb.x}
            cy={bulb.y}
            rx="1.05"
            ry="1.35"
            fill={bulb.color}
          />
          {/* Tiny specular highlight */}
          <circle
            cx={bulb.x - 0.3}
            cy={bulb.y - 0.45}
            r="0.28"
            fill="#FFFFFF"
            opacity="0.75"
          />
        </g>
      ))}
    </svg>
  );
}
