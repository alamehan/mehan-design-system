import React, {useId} from 'react';
import type {GalleryLoop} from './types';

/**
 * Hand-drawn scenery for gallery demos. Static SVG only: anything that moves
 * lives in an HTML wrapper marked `data-gallery-loop`, so loops stay on the
 * compositor (transform / opacity) and never animate SVG children.
 */

/** Small seeded generator, so the art draws the same on every visit. */
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

interface RainDepth {
  /** Loop target; each depth falls at its own speed (see `RAIN_LOOPS`). */
  target: 'rain-far' | 'rain-mid' | 'rain-near';
  /** Tile height in px; its loop moves the layer by exactly this much. */
  tile: number;
  count: number;
  length: [number, number];
  width: number;
  opacity: [number, number];
}

/** Far drops are short, thin and faint; near drops long, bright and fast. */
const RAIN_DEPTHS: readonly RainDepth[] = [
  {target: 'rain-far', tile: 140, count: 46, length: [5, 9], width: 0.8, opacity: [0.18, 0.32]},
  {target: 'rain-mid', tile: 180, count: 24, length: [10, 17], width: 1.1, opacity: [0.3, 0.48]},
  {target: 'rain-near', tile: 230, count: 9, length: [20, 30], width: 1.5, opacity: [0.42, 0.62]},
];

const RAIN_TILE_WIDTH = 320;

/**
 * Loops for `RainLayer`: each depth moves by exactly one of its tiles, so the
 * fall is seamless, and the depths fall at different speeds for parallax.
 */
export const RAIN_LOOPS: readonly GalleryLoop[] = [
  {target: 'rain-far', duration: 1500, easing: 'linear', keyframes: [{transform: 'translate3d(0, 0, 0)'}, {transform: 'translate3d(0, 140px, 0)'}]},
  {target: 'rain-mid', duration: 1050, easing: 'linear', keyframes: [{transform: 'translate3d(0, 0, 0)'}, {transform: 'translate3d(0, 180px, 0)'}]},
  {target: 'rain-near', duration: 760, easing: 'linear', keyframes: [{transform: 'translate3d(0, 0, 0)'}, {transform: 'translate3d(0, 230px, 0)'}]},
];

/**
 * Rain in three depths. Each depth is a large static SVG tile of drops at
 * seeded, irregular places, each drop a streak that fades toward its tail, so
 * no grid shows; its loop moves the whole layer by exactly one tile.
 */
export function RainLayer() {
  const uid = useId().replace(/:/g, '');
  return (
    <div className="mh-demo-layer mh-demo-rain-clip" aria-hidden="true">
      {RAIN_DEPTHS.map((depth, d) => {
        const random = seeded(0x7a1d + d * 977);
        const tile = `${uid}-${depth.target}`;
        const drops = Array.from({length: depth.count}, (_, i) => {
          const length = depth.length[0] + random() * (depth.length[1] - depth.length[0]);
          return (
            <rect
              key={i}
              x={(random() * RAIN_TILE_WIDTH).toFixed(1)}
              y={(random() * depth.tile).toFixed(1)}
              width={depth.width}
              height={length.toFixed(1)}
              rx={depth.width / 2}
              fill={`url(#${tile}-fade)`}
              opacity={(depth.opacity[0] + random() * (depth.opacity[1] - depth.opacity[0])).toFixed(2)}
            />
          );
        });
        return (
          <div
            key={depth.target}
            className="mh-demo-rain"
            data-depth={depth.target}
            data-gallery-loop={depth.target}
            style={{top: -depth.tile}}
          >
            <svg width="100%" height="100%" focusable="false">
              <defs>
                <linearGradient id={`${tile}-fade`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="oklch(0.95 0.02 250)" stopOpacity="0" />
                  <stop offset="1" stopColor="oklch(0.95 0.02 250)" stopOpacity="1" />
                </linearGradient>
                <pattern id={tile} width={RAIN_TILE_WIDTH} height={depth.tile} patternUnits="userSpaceOnUse">
                  {drops}
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#${tile})`} />
            </svg>
          </div>
        );
      })}
    </div>
  );
}

const PORTRAIT_BG = ['#fecfb5', '#b6defa', '#ead5ff', '#fee5a5', '#bddeda', '#cbd1ff', '#ffd9e2', '#b9e9ef'];
const PORTRAIT_SKIN = ['#f2b082', '#c98252', '#ffca91', '#fbb387', '#e89865', '#a96548', '#ffbd94', '#e59968'];
const PORTRAIT_SHIRT = ['#305fb6', '#233457', '#9280c8', '#cf545c', '#317d81', '#5a659e', '#d75a7c', '#3751af'];
const PORTRAIT_HAIR = ['#3c2321', '#242239', '#8057a1', '#532f26', '#2a2532', '#241c24', '#31232a', '#25243a'];

/**
 * A fictional person drawn in eight variations (illustration colors). Used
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

/**
 * A city skyline at noon for the HR welcome banner, redrawn from the draft.
 * Three stacked layers share one viewBox: the sun, the clouds (which drift as
 * one HTML-wrapped layer) and the towers in front, so nothing inside an SVG moves.
 */
export function CityScape() {
  const p = `city-${useId().replace(/:/g, '')}-`;
  return (
    <div className="mh-demo-city" aria-hidden="true">
      <svg viewBox="0 0 720 184" preserveAspectRatio="xMaxYMax meet" focusable="false">
        <circle cx="451" cy="105" r="85" fill="#fff" opacity=".13" />
        <circle cx="451" cy="105" r="67" fill="#fff" opacity=".21" />
        <circle cx="451" cy="105" r="52" fill="#fff0af" />
      </svg>
      <div className="mh-demo-city-clouds" data-gallery-loop="clouds">
        <svg viewBox="0 0 720 184" preserveAspectRatio="xMaxYMax meet" focusable="false">
          <defs>
            <linearGradient id={`${p}cloud`} x2="0" y2="1"><stop stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity=".42" /></linearGradient>
            <g id={`${p}nimbus`} fill={`url(#${p}cloud)`}><path d="M0 31q6-10 18-9Q23 9 41 13C56-9 85-2 90 16q15-5 24 7 10-1 17 8z" /><rect x="92" y="34" width="49" height="2" rx="1" /></g>
          </defs>
          <use href={`#${p}nimbus`} transform="translate(55 44) scale(1.1)" />
          <use href={`#${p}nimbus`} transform="translate(277 34) scale(.64)" />
          <use href={`#${p}nimbus`} transform="translate(577 20) scale(.68)" />
          <use href={`#${p}nimbus`} transform="translate(449 65) scale(.76)" />
          <use href={`#${p}nimbus`} transform="translate(636 39) scale(1.5)" />
          <use href={`#${p}nimbus`} transform="translate(202 86) scale(.94)" />
        </svg>
      </div>
      <svg viewBox="0 0 720 184" preserveAspectRatio="xMaxYMax meet" focusable="false">
        <defs>
          <linearGradient id={`${p}glass`} x2=".2" y2="1"><stop stopColor="#96cfff" /><stop offset="1" stopColor="#4285ec" /></linearGradient>
          <linearGradient id={`${p}lit`} x2=".3" y2="1"><stop stopColor="#f1fcff" /><stop offset=".82" stopColor="#a3d5ff" /></linearGradient>
          <linearGradient id={`${p}face`} x2=".15" y2="1"><stop stopColor="#559df6" /><stop offset="1" stopColor="#235ed4" /></linearGradient>
          <linearGradient id={`${p}green`} x2="0" y2="1"><stop stopColor="#7fdec0" /><stop offset="1" stopColor="#1cacaa" /></linearGradient>
          <linearGradient id={`${p}gold`} x2="0" y2="1"><stop stopColor="#ffcf52" /><stop offset="1" stopColor="#f8932d" /></linearGradient>
          <pattern id={`${p}grid`} width="7" height="8" patternUnits="userSpaceOnUse"><rect width="4" height="5" fill="#edfbff" opacity=".7" /></pattern>
          <pattern id={`${p}slat`} width="5" height="6" patternUnits="userSpaceOnUse"><path stroke="#e7faff" strokeWidth="2.4" d="M0 2h5" /></pattern>
          <pattern id={`${p}vert`} width="6" height="6" patternUnits="userSpaceOnUse"><path d="M1 0v6" stroke="#e5f9ff" strokeWidth="2.5" /></pattern>
          <g id={`${p}bird`} stroke="#5084c9" strokeLinecap="round" strokeWidth="1.65" fill="none"><path d="M0 0q5 0 8 4Q9-1 15-2" /></g>
          <g id={`${p}tree`}><path fill="#269d98" d="M-1 0v-19h2V0z" /><path d="M0-8c-17 0-7-35 0-35s18 35 0 35" fill={`url(#${p}green)`} /><path d="M0-8v-29q14 27 0 29" fill="#249da4" opacity=".5" /></g>
        </defs>
        <use href={`#${p}bird`} transform="translate(213 68) scale(.8)" />
        <use href={`#${p}bird`} transform="translate(231 58)" />
        <use href={`#${p}bird`} transform="translate(248 72) scale(.56)" />
        <use href={`#${p}bird`} transform="translate(474 34) scale(.86)" />
        <use href={`#${p}bird`} transform="translate(493 27) scale(.54)" />
        <path fill="#c7e6ff" d="M0 167h62v-29h20v-12h14v14h16v-31h9v-6h32v27h23V94h23v19h11v-7h24v26h9V96h30v36h38v-17h11V96h15V73h5v-7h14v7h7v40h10v-9h19v30h7V83h14v17h12v29h37V92h16v14h23V91h18V56h14v28h37V73h26v32h35V78h23v22h10V61h11v-9h16v15h16v53h34v64H0z" />
        <path fill="#abd5ff" d="M71 184v-34h46v-15h22v-21h16v29h36v-12h23v-15l14-7v30h36v-38h11v-20h30v40h41v-15h17v21h6v-23h4v-6h12v6h5v30h56v-18h15v26h29v-34h17V91h26v31h55V75h33v16h67V65h32v119z" />
        {/* Glass towers west of the monument */}
        <path d="M161 167v-46l26-5 12 6v45" fill={`url(#${p}glass)`} /><path d="M187 116v51h12v-45z" fill="#68a1e8" />
        <path d="M164 125h20v40h-20z" fill={`url(#${p}grid)`} />
        <path d="M242 160V91l29-6 14 6v69" fill={`url(#${p}glass)`} />
        <path d="M271 85v74h14V91z" fill="#518ee4" /><path fill={`url(#${p}slat)`} d="M244 95l25-5v68h-25z" />
        <path d="M294 157V73h6V62l22-7 10 7v10h4v85" fill={`url(#${p}face)`} />
        <path d="M300 62l22-7v11l-22 6z" fill={`url(#${p}lit)`} /><path d="M294 73l28-7v96h-28z" fill={`url(#${p}glass)`} /><path d="M297 76l23-6v90h-23z" fill={`url(#${p}vert)`} />
        <path d="M324 73h10v87h-10z" fill={`url(#${p}vert)`} opacity=".38" />
        <path d="M332 168v-52l21-6 11 6v52" fill="#80baff" /><path d="M353 110v58h11v-52" fill="#4a91ea" /><path fill={`url(#${p}grid)`} d="M334 118h17v50h-17z" />
        <path d="M257 167v-39l22-7 17 6v40" fill="#98caff" /><path d="M279 121v46h17v-40z" fill="#387cd8" /><path d="M260 130h17v32h-17z" fill={`url(#${p}slat)`} />
        {/* Monument */}
        <path d="M424 38c-12-6-3-12-5-18 4 2 5 6 5 6 4-6 2-10 1-13 11 9 10 21 3 25z" fill={`url(#${p}gold)`} />
        <path d="M425 37c-4-3 2-8 2-10q6 7-2 10" fill="#ffeb7e" />
        <path d="M420 38h12v5h-12" fill="#d87b31" /><path d="M415 42h22l-3 5h-16z" fill="#fff" />
        <path d="M418 47h16l3 95h-22z" fill="#fffffb" /><path d="M428 47h6l4 95h-10" fill="#86b0e8" />
        <path d="M418 47h16l.1 4H418z" fill="#6394d8" /><path d="M421 53l-2 82h3V53" fill="#ffedc6" />
        <path d="M391 132q32 6 70 0l-9 11h-52z" fill="#f4fdff" /><path d="M395 137q34 3 62 0l-6 8h-50z" fill="#9abbeb" />
        <path d="M403 145h46l8 16h-62z" fill={`url(#${p}lit)`} /><path d="M387 158h78v6h-78z" fill="#fff" />
        {/* Eastern business district */}
        <path d="M466 156v-41h30v41" fill="#69a6ef" /><path d="M469 118h24v39h-24z" fill={`url(#${p}grid)`} />
        <path d="M498 157V80l19-9 15 7v81" fill={`url(#${p}glass)`} /><path d="M517 71v88h15V78" fill="#417bd8" /><path d="M501 82l14-6v75h-14z" fill={`url(#${p}vert)`} />
        <path d="M543 161V62l7-4V43l24-8 14 9 1 13 7 5v99z" fill={`url(#${p}face)`} />
        <path d="M550 43l24-8v16l-24 8z" fill={`url(#${p}lit)`} /><path d="M552 46l20-7v12l-20 7z" fill={`url(#${p}glass)`} />
        <path d="M543 62l31-11v109h-31z" fill={`url(#${p}glass)`} /><path d="M546 65l25-9v102h-25z" fill={`url(#${p}vert)`} />
        <path d="M577 57l16 8v86h-16z" fill={`url(#${p}vert)`} opacity=".47" />
        <path d="M526 167v-52l22-5 15 5v52" fill={`url(#${p}glass)`} /><path d="M548 110v57h15v-52z" fill="#3072d4" /><path d="M529 117h17v41h-17" fill={`url(#${p}grid)`} />
        <path d="M604 158V88l38-12 19 13v69z" fill={`url(#${p}glass)`} /><path d="M642 76v82h19V89z" fill={`url(#${p}face)`} /><path d="M608 91l30-9v73h-30z" fill={`url(#${p}slat)`} />
        <path d="M680 161v-58h4V93h24v11h9v58" fill={`url(#${p}face)`} /><path d="M684 108h24v50h-24z" fill={`url(#${p}grid)`} />
        <path d="M12 179q135-51 242-20t163 6q82-22 155-13t148-35v67H12" fill="#9be2d7" />
        <use href={`#${p}tree`} transform="translate(221 169) scale(.8)" /><use href={`#${p}tree`} transform="translate(237 174) scale(.58)" />
        <use href={`#${p}tree`} transform="translate(375 175) scale(.92)" /><use href={`#${p}tree`} transform="translate(392 179) scale(.58)" />
        <use href={`#${p}tree`} transform="translate(492 171) scale(.94)" /><use href={`#${p}tree`} transform="translate(508 164) scale(1.15)" />
        <path d="M0 184q144-35 268-8t206-9q85-33 174-15t72 0v32z" fill="#62c7d0" />
        <path d="M54 184q15-19 40-14 16-23 35-4 17-6 25 2 12-41 45-17 17-8 25 12 28-3 32 21M261 184q14-23 30-15 4-22 26-15 21-20 43 9 21-11 29 9 20-2 29 12M538 184q15-29 42-22 6-16 20-16 15-36 43-15 16-24 37-9 16-33 40-20v82" fill={`url(#${p}green)`} />
        <path d="M137 184q16-18 31-9 8-22 28-12 22-7 25 13 15-3 22 8M273 184q17-10 28-8 6-14 28-10 19-6 28 18M568 184q12-23 33-20 12-20 29-11 2-22 27-18 32-23 44 1 14-2 19 6v42" fill="#208eac" />
        <path d="M615 184q12-21 32-17 14-18 30-10 12-30 43-21v48" fill="#226dc1" />
        <path d="M0 183q137-18 308 5" stroke="#80cadc" strokeWidth="5" fill="none" />
      </svg>
    </div>
  );
}
