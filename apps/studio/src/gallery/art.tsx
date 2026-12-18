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

const PORTRAIT_BG = ['#fecfb5', '#b6defa', '#ead5ff', '#fee5a5', '#bddeda', '#cbd1ff', '#ffd9e2', '#b9e9ef'];
const PORTRAIT_SKIN = ['#f2b082', '#c98252', '#ffca91', '#fbb387', '#e89865', '#a96548', '#ffbd94', '#e59968'];
const PORTRAIT_SHIRT = ['#305fb6', '#233457', '#9280c8', '#cf545c', '#317d81', '#5a659e', '#d75a7c', '#3751af'];
const PORTRAIT_HAIR = ['#3c2321', '#242239', '#8057a1', '#532f26', '#2a2532', '#241c24', '#31232a', '#25243a'];

/**
 * A fictional person drawn in eight variations (illustration colours). Used
 * where a demo shows people; never a photo, so no real person is pictured.
 */
export function Portrait({variant}: {variant: number}) {
  const v = ((variant % 8) + 8) % 8;
  const long = [0, 2, 3, 6].includes(v);
  const scarf = v === 2;
  const glasses = v === 4 || v === 6;
  const hair = PORTRAIT_HAIR[v];
  const skin = PORTRAIT_SKIN[v];
  const hairPath = long
    ? 'M15 32C7 0 55-2 49 33Q38 26 37 14 33 23 15 28'
    : v === 5
      ? 'M15 29Q5 20 14 15q-1-8 8-7 5-8 11-2 9-5 12 4 12 4 3 18l-5-9q-10 3-23 0z'
      : 'M15 31q-7-16 2-19Q17 5 30 5q8 1 15-2l-1 6q12 6 4 20l-6-11Q28 23 20 20z';
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
      <rect width="64" height="64" fill={PORTRAIT_BG[v]} />
      {long && <path fill={hair} d="M9 56C18 45 4 7 31 6s17 33 25 50" />}
      <path fill={PORTRAIT_SHIRT[v]} d="M3 67q2-16 25-19h8q23 3 25 19" />
      <path fill="#fafafa" d="M21 50l5-3h12l5 3-11 13z" />
      <path fill={skin} d="M26 38v12q6 10 12 0V38" />
      <path d="M26 45q5 6 12 4v-9H26" fill="#7f382b" opacity=".35" />
      <path fill={skin} d="M16 26C12 22 10 36 17 36c7 16 23 16 30 0 7 0 6-13 1-10C49 2 13 2 16 26" />
      {scarf ? (
        <>
          <path
            fill={hair}
            fillRule="evenodd"
            d="M32 5C7 5 15 36 8 49l25 14 22-14C47 29 58 6 32 5M17 27Q28 25 37 14Q38 20 47 26C48 54 16 54 17 27"
          />
          <path d="M14 35q9 23 36 13L34 61Q20 55 14 35" fill="#a07fca" />
        </>
      ) : (
        <path fill={hair} d={hairPath} />
      )}
      <path d="M22 27q3-2 6-1m8 0q3-1 6 1" fill="none" stroke="#482b28" strokeWidth="1.5" strokeLinecap="round" />
      <g fill="#302026">
        <ellipse cx="25" cy="31" rx="1.55" ry="2" />
        <ellipse cx="39" cy="31" rx="1.55" ry="2" />
      </g>
      <path d="M31 32l-1 3 2 1" fill="none" stroke="#a4543b" strokeLinecap="round" />
      <path d="M27 38q5 2 10 0-5 7-10 0" fill="#fff5e6" />
      {glasses && (
        <path
          fill="none"
          stroke="#322c3b"
          strokeWidth="1.6"
          d="M19 29h11v3a5.5 5 0 0 1-11 0zM34 29h11v3a5.5 5 0 0 1-11 0zm-4 2h4"
        />
      )}
    </svg>
  );
}
