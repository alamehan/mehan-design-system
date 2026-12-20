import React, {useId} from 'react';
import {Badge, Button, Heading, Slider} from '@astryxdesign/core';
import {MetricCard} from '@mehan/astryx';
import {Mountain} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** Elevation in meters every half kilometer of a fictional 12 km ridge trail. */
const ELEVATION = [
  820, 840, 870, 905, 950, 990, 1010, 1030, 1080, 1150, 1190, 1210, 1230, 1300, 1390, 1470, 1520, 1540, 1530, 1500, 1470, 1480, 1520, 1560, 1580,
] as const;

const STEP_KM = 0.5;
const LENGTH_KM = (ELEVATION.length - 1) * STEP_KM;

/** The elevation at any point, read between the two nearest samples. */
export function elevationAt(km: number) {
  const i = Math.min(ELEVATION.length - 2, Math.floor(km / STEP_KM));
  const t = (km - i * STEP_KM) / STEP_KM;
  return Math.round(ELEVATION[i] + (ELEVATION[i + 1] - ELEVATION[i]) * t);
}

/** The steepest climb that starts at or after `km`, as a grade in percent; null at the summit. */
export function steepestAhead(km: number) {
  let best: {from: number; to: number; grade: number} | null = null;
  for (let i = Math.ceil(km / STEP_KM - 1e-9); i < ELEVATION.length - 1; i += 1) {
    const grade = ((ELEVATION[i + 1] - ELEVATION[i]) / (STEP_KM * 1000)) * 100;
    if (grade > 0 && (!best || grade > best.grade)) best = {from: i * STEP_KM, to: (i + 1) * STEP_KM, grade: Math.round(grade)};
  }
  return best;
}

const W = 440;
const H = 160;
const x = (km: number) => 10 + (km / LENGTH_KM) * (W - 20);
const y = (m: number) => 132 - ((m - 800) / 800) * 74;

/** The same trail seen from above, for the little map; t runs from 0 to 1. */
function mapPoint(t: number) {
  return {x: 12 + t * 70 + Math.sin(t * 9) * 7, y: 56 - t * 40 + Math.cos(t * 7) * 6};
}

function TrailArt({km, steep}: {km: number; steep: ReturnType<typeof steepestAhead>}) {
  const k = useId().replace(/:/g, '');
  const sky = `trail-sky-${k}`;
  const land = `trail-land-${k}`;
  const line = ELEVATION.map((m, i) => `${i ? 'L' : 'M'}${x(i * STEP_KM).toFixed(1)} ${y(m).toFixed(1)}`).join(' ');
  const route = Array.from({length: 25}, (_, i) => mapPoint(i / 24));
  const here = mapPoint(km / LENGTH_KM);
  const at = elevationAt(km);
  return (
    <svg className="mh-demo-trail-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" x2="0" y1="0" y2="1">
          <stop className="mh-demo-trail-sky-1" />
          <stop offset="1" className="mh-demo-trail-sky-2" />
        </linearGradient>
        <linearGradient id={land} x1="0" x2="0" y1="0" y2="1">
          <stop className="mh-demo-trail-land-1" />
          <stop offset="1" className="mh-demo-trail-land-2" />
        </linearGradient>
        <radialGradient id={`${k}-glow`}>
          <stop stopColor="#fff4ad" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffb455" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${k}-ridge`}>
          <path d={`${line} H440V160H0V${y(ELEVATION[0])}Z`} />
        </clipPath>
      </defs>
      <rect width={W} height={H} fill={`url(#${sky})`} />
      <circle cx="356" cy="34" r="72" fill={`url(#${k}-glow)`} />
      <path d="M338 14Q370 10 418 17L369 18ZM120 43Q169 38 201 45L158 47Z" fill="#fffcec" opacity=".55" />
      <path d="M148 28q4 -5 9 0q5 -5 9 0M166 22q3 -3 6 0q3 -3 6 0" stroke="#425368" opacity=".75" strokeWidth="1.6" fill="none" />
      <circle cx="356" cy="34" r="14" className="mh-demo-trail-sun" />
      <path d="M0 83L68 46 115 74 177 41 204 60 228 49 280 78 322 47 346 58 399 28 440 49V160H0Z" fill="#6b7c9a" opacity=".56" />
      <path d="M121 72L177 41 161 62 150 61 145 69ZM358 52L399 28 384 50 380 44Z" fill="#ffdc9c" opacity=".62" />
      {/* Two far ridges, paler with distance. */}
      <path d="M0 96 Q60 62 120 80 T250 66 T370 58 T440 70 V160 H0Z" className="mh-demo-trail-far" />
      <path d="M0 112 Q80 86 150 100 T300 90 T440 96 V160 H0Z" className="mh-demo-trail-mid" />
      {/* A line of pines along the near ridge. */}
      {[
        [138, 99],
        [150, 100],
        [160, 98],
        [226, 94],
        [236, 92],
        [312, 90],
        [324, 91],
        [404, 95],
        [414, 96],
      ].map(([px, py], i) => (
        <path key={px} d={`M${px} ${py - (i % 2 ? 12 : 15)} l${i % 2 ? 4 : 5} ${i % 2 ? 12 : 15} h${i % 2 ? -8 : -10}z`} className="mh-demo-trail-pine" />
      ))}
      <g clipPath={`url(#${k}-ridge)`}>
        <rect width={W} height={H} fill={`url(#${land})`} />
        <path d="M0 150Q111 116 200 120T363 81L440 77V160H0Z" fill="#173c36" opacity=".25" />
        {Array.from({length: 37}, (_, i) => (
          <g key={i} transform={`translate(${12 * i} 162) scale(${.48 + ((i * 7) % 11) * .11})`}>
            <path d="M0 -42L-8 -24H-4L-11 -13H-6L-15 0H15L6 -13H11L4 -24H8Z" fill="#112e31" opacity=".54" />
            <path d="M0 -42L8 -24H4L11 -13H6L15 0H6Z" fill="#f9df85" opacity=".15" />
          </g>
        ))}
      </g>
      <g transform="translate(348 66)">
        <rect x="-10" y="-13" width="20" height="14" fill="#673d2d" />
        <path d="M-15 -12L0 -25 15 -12Z" fill="#c05d34" stroke="#663327" strokeWidth="2" />
        <path d="M-7 -10H-2V-4H-7ZM2 -10H7V-4H2Z" fill="#ffdc80" />
      </g>
      {steep && (
        <path
          d={`M${x(steep.from)} ${y(elevationAt(steep.from))} L${x(steep.to)} ${y(elevationAt(steep.to))}`}
          className="mh-demo-trail-steep"
        />
      )}
      <path d={line} className="mh-demo-trail-line" />
      {[2, 4, 6, 8, 10].map(m => (
        <line key={m} x1={x(m)} x2={x(m)} y1={H - 8} y2={H} className="mh-demo-trail-tick" />
      ))}
      <g transform={`translate(${x(km)} ${y(at)})`}>
        <path d="M0 -3V-22" stroke="#27333c" strokeWidth="2" />
        <path d={`M0 -23L${km > LENGTH_KM / 2 ? -17 : 17} -17L0 -12Z`} fill="#f36932" stroke="#fff4d1" />
      </g>
      <line x1={x(km)} x2={x(km)} y1={y(at)} y2={H} className="mh-demo-trail-cursor" />
      <circle cx={x(km)} cy={y(at)} r="5.5" className="mh-demo-trail-dot" />
      {/* The little map, top left: the same point on the trail seen from above. */}
      <g transform="translate(26 12) scale(.92)">
        <rect width="94" height="70" rx="8" className="mh-demo-trail-map" />
        <path d="M6 22 q20 -10 40 0 t42 -4 M4 44 q24 -8 44 2 t44 -6" className="mh-demo-trail-contour" />
        <path d={route.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')} className="mh-demo-trail-route" />
        {[0.25, 0.5, 0.75].map(t => {
          const p = mapPoint(t);
          return <circle key={t} cx={p.x} cy={p.y} r="1.8" className="mh-demo-trail-mark" />;
        })}
        <circle cx={here.x} cy={here.y} r="4.2" className="mh-demo-trail-dot" />
        <path d={`M${mapPoint(1).x - 3} ${mapPoint(1).y + 2} l3 -6 l3 6z`} className="mh-demo-trail-peak" />
      </g>
    </svg>
  );
}

function InspectATrailProfileDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [km, setKm] = useDemoState<number>(() => 2);
  const steep = steepestAhead(km);
  const fmt = (n: number, digits = 0) =>
    new Intl.NumberFormat(isId ? 'id-ID' : 'en-US', {minimumFractionDigits: digits, maximumFractionDigits: digits}).format(n);
  const at = elevationAt(km);
  const gain = at - ELEVATION[0];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-trail" padding={0}>
        <div className="mh-demo-trail-scene">
          <TrailArt km={km} steep={steep} />
          <span className="mh-demo-trail-mist" data-gallery-loop="mist" aria-hidden="true" />
          {steep && (
            <span className="mh-demo-trail-flag" style={{left: km > 5 ? '42%' : '56%'}}>
              <Badge variant="warning" label={`${isId ? 'Tercuram' : 'Steepest'} ${steep.grade}%`} />
            </span>
          )}
        </div>
        <div className="mh-demo-trail-panel">
          <div className="mh-demo-trail-controls">
            <div className="mh-demo-row mh-demo-between mh-demo-trail-head">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Jalur Pinus' : 'Pine Ridge'}
              </Heading>
              <Button
                variant="secondary"
                size="sm"
                label={isId ? 'Ke tanjakan' : 'Next climb'}
                icon={<Mountain size={14} />}
                isDisabled={!steep || steep.from === km}
                onClick={() => steep && setKm(steep.from)}
              />
            </div>
            <Slider
              label={isId ? 'Posisi' : 'Position'}
              min={0}
              max={LENGTH_KM}
              step={STEP_KM}
              valueDisplay="text"
              formatValue={value => `${fmt(value, 1)} km`}
              value={km}
              onChange={(value: number) => setKm(value)}
            />
          </div>
          <MetricCard
            label={isId ? 'Elevasi (m)' : 'Height (m)'}
            value={fmt(at)}
            delta={{value: `${gain >= 0 ? '+' : ''}${fmt(gain)} m`, direction: gain >= 0 ? 'up' : 'down', sentiment: 'neutral'}}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const inspectATrailProfile: GalleryDemoDefinition = {
  id: 'inspect-a-trail-profile',
  collection: 'travel',
  title: {id: 'Profil jalur', en: 'Trail profile'},
  subtitle: {id: 'Geser di sepanjang jalur, lihat tanjakan di depan', en: 'Scrub the trail and see the climb ahead'},
  idea: {
    id: 'Profil ketinggian jalur pendakian dengan peta kecil dan tanjakan tercuram yang disorot',
    en: 'A hiking trail elevation profile with a small map and the steepest climb highlighted',
  },
  components: ['slider', 'metric-card', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'mist',
      duration: 7000,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateX(0px)'}, {transform: 'translateX(46px)'}, {transform: 'translateX(0px)'}],
    },
  ],
  Demo: InspectATrailProfileDemo,
};
