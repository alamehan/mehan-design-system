import React, {useId} from 'react';

/**
 * Hand-drawn scenery for gallery demos. Static SVG only: anything that moves
 * lives in an HTML wrapper marked `data-gallery-loop`, so loops stay on the
 * compositor (transform / opacity) and never animate SVG children.
 */

/**
 * Rain streak layer. The streaks are a static SVG pattern whose tile is 60 px
 * tall; the loop moves the whole layer by exactly one tile, so it never repaints.
 */
export function RainLayer() {
  const uid = useId().replace(/:/g, '');
  const tile = `rain-${uid}`;
  return (
    <div className="mh-demo-layer mh-demo-rain-clip" aria-hidden="true">
      <div className="mh-demo-rain" data-gallery-loop="rain">
        <svg width="100%" height="100%" focusable="false">
          <defs>
            <pattern id={tile} width="17" height="60" patternUnits="userSpaceOnUse">
              <rect x="0" y="24" width="1.5" height="13" rx="0.75" fill="oklch(0.92 0.02 250 / 0.38)" />
              <rect x="9" y="52" width="1.5" height="10" rx="0.75" fill="oklch(0.92 0.02 250 / 0.22)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${tile})`} />
        </svg>
      </div>
    </div>
  );
}

/** Pendant lamp drawn from the ceiling anchor; colour comes from `--lamp-light`. */
export function PendantLamp({isOn}: {isOn: boolean}) {
  const uid = useId().replace(/:/g, '');
  const shade = `shade-${uid}`;
  return (
    <svg viewBox="0 0 120 150" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={shade} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="oklch(0.32 0.02 260)" />
          <stop offset="0.55" stopColor="oklch(0.46 0.02 260)" />
          <stop offset="1" stopColor="oklch(0.28 0.02 260)" />
        </linearGradient>
      </defs>
      <line x1="60" y1="0" x2="60" y2="70" stroke="oklch(0.55 0.01 260)" strokeWidth="1.5" />
      <rect x="54" y="66" width="12" height="12" rx="2" fill="oklch(0.38 0.02 260)" />
      <path d="M60 76 C 30 78 14 104 10 124 L 110 124 C 106 104 90 78 60 76 Z" fill={`url(#${shade})`} />
      <ellipse
        cx="60"
        cy="124"
        rx="50"
        ry="7"
        style={{fill: isOn ? 'var(--lamp-light)' : 'oklch(0.3 0.01 260)'}}
      />
      <ellipse cx="60" cy="127" rx="16" ry="6" fill={isOn ? 'oklch(0.98 0.02 90)' : 'oklch(0.36 0.01 260)'} />
    </svg>
  );
}
