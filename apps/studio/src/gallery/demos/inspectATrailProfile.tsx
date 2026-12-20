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
const x = (km: number) => (km / LENGTH_KM) * W;
const y = (m: number) => 146 - ((m - 800) / 800) * 104;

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
    <svg className="mh-demo-trail-art" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" x2="0" y1="0" y2="1">
          <stop className="mh-demo-trail-sky-1" />
          <stop offset="1" className="mh-demo-trail-sky-2" />
        </linearGradient>
        <linearGradient id={land} x1="0" x2="0" y1="0" y2="1">
          <stop className="mh-demo-trail-land-1" />
          <stop offset="1" className="mh-demo-trail-land-2" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${sky})`} />
      <circle cx="356" cy="34" r="14" className="mh-demo-trail-sun" />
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
      <path d={`${line} V${H} H0Z`} fill={`url(#${land})`} />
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
      <line x1={x(km)} x2={x(km)} y1={y(at)} y2={H} className="mh-demo-trail-cursor" />
      <circle cx={x(km)} cy={y(at)} r="5.5" className="mh-demo-trail-dot" />
      {/* The little map, top left: the same point on the trail seen from above. */}
      <g transform="translate(26 18)">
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
            <span className="mh-demo-trail-flag" style={{left: `${Math.min(70, Math.max(30, ((steep.from + steep.to) / 2 / LENGTH_KM) * 100))}%`}}>
              <Badge variant="warning" label={`${isId ? 'Tercuram' : 'Steepest'} ${steep.grade}%`} />
            </span>
          )}
        </div>
        <div className="mh-demo-trail-panel">
          <div className="mh-demo-trail-controls">
            <div className="mh-demo-row mh-demo-between mh-demo-trail-head">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Profil jalur' : 'Trail profile'}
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
              formatValue={value => `km ${fmt(value, 1)}`}
              value={km}
              onChange={(value: number) => setKm(value)}
            />
          </div>
          <MetricCard
            label={isId ? 'Ketinggian' : 'Elevation'}
            value={`${fmt(at)} m`}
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
