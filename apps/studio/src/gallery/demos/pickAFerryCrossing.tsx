import React, {useId} from 'react';
import {Badge, Heading, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {Timeline} from '@mehan/astryx';
import {DemoCard} from '../DemoCard';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** A fictional timetable, in minutes after midnight. The crossing takes 50 minutes each way. */
const DEPARTURES = [330, 420, 570] as const;
const RETURNS = [600, 750, 960] as const;
const CROSSING = 50;
/** Time on the island that makes the trip worth it. */
const MIN_STAY = 180;

export type ReturnFit = 'fits' | 'short' | 'gone';

/** How each return sailing works with a departure: enough time, too little, or gone before you land. */
export function returnFits(departure: number) {
  const arrive = departure + CROSSING;
  return RETURNS.map(back => {
    const stay = back - arrive;
    const fit: ReturnFit = stay < 0 ? 'gone' : stay < MIN_STAY ? 'short' : 'fits';
    return {back, stay, fit};
  });
}

function clock(minutes: number, isId: boolean) {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}${isId ? '.' : ':'}${m}`;
}

function duration(minutes: number, isId: boolean) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return isId ? `${h} j ${m} m` : `${h} h ${m} m`;
}

function Harbor() {
  const k = useId().replace(/:/g, '');
  const sky = `ferry-sky-${k}`;
  const sea = `ferry-sea-${k}`;
  const glow = `ferry-glow-${k}`;
  return (
    <svg className="mh-demo-ferry-art" viewBox="0 0 220 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0d1530" />
          <stop offset=".62" stopColor="#2a2850" />
          <stop offset="1" stopColor="#c86f6a" />
        </linearGradient>
        <linearGradient id={sea} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2b3557" />
          <stop offset="1" stopColor="#0c1226" />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#ffd59a" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="220" height="176" fill={`url(#${sky})`} />
      {[
        [30, 30, 1.1],
        [92, 18, 0.8],
        [150, 44, 1],
        [190, 22, 0.7],
        [64, 70, 0.7],
        [176, 84, 0.8],
      ].map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#fff" opacity=".8" />
      ))}
      <circle cx="160" cy="58" r="13" fill="#f4ecd8" />
      <circle cx="166" cy="54" r="12" fill="#232646" opacity=".92" />
      {/* The island ahead, with its lighthouse. */}
      <path d="M96 176 Q120 150 146 156 Q170 140 196 160 Q210 166 220 170 V176 Z" fill="#1a1c38" />
      <rect x="171" y="132" width="5" height="18" rx="1" fill="#e8e2d4" />
      <path d="M170 132 h7 l-1.5 -5 h-4 z" fill="#c9533f" />
      <circle cx="173.5" cy="129" r="9" fill={`url(#${glow})`} />
      <rect y="176" width="220" height="124" fill={`url(#${sea})`} />
      {[188, 204, 222, 244, 270].map((yy, i) => (
        <path key={yy} d={`M${20 + i * 14} ${yy} h${60 - i * 6} M${120 - i * 4} ${yy + 6} h${44 - i * 4}`} stroke="#ffcfa3" strokeOpacity={0.32 - i * 0.04} strokeWidth="1.4" strokeLinecap="round" />
      ))}
      {/* The pier, nearest to us, with a warm lamp. */}
      <path d="M0 238 H96 L90 246 H0 Z" fill="#6b4a37" />
      <path d="M0 236 H98 V239 H0 Z" fill="#9a6d4f" />
      {[10, 34, 58, 82].map(px => (
        <rect key={px} x={px} y="244" width="5" height="40" fill="#3f2b22" />
      ))}
      <rect x="64" y="196" width="2.6" height="41" fill="#2a2433" />
      <rect x="60" y="192" width="10.6" height="6" rx="2" fill="#2a2433" />
      <circle cx="65.3" cy="199" r="16" fill={`url(#${glow})`} />
      <circle cx="65.3" cy="199" r="2.6" fill="#ffe2b0" />
    </svg>
  );
}

function PickAFerryCrossingDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [departure, setDeparture] = useDemoState<number>(() => DEPARTURES[1]);
  const fits = returnFits(departure);
  const good = fits.filter(f => f.fit === 'fits').length;

  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-night mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-ferry" padding={0}>
          <div className="mh-demo-ferry-scene">
            <Harbor />
            <span className="mh-demo-ferry-boat" data-gallery-loop="ferry" aria-hidden="true">
              <svg viewBox="0 0 84 40">
                <path d="M4 26 H80 L72 38 H12 Z" fill="#f1ede4" />
                <path d="M7 30 H77" stroke="#c9533f" strokeWidth="3" />
                <rect x="20" y="12" width="44" height="14" rx="3" fill="#e6e0d2" />
                <rect x="30" y="4" width="22" height="9" rx="2" fill="#d9d2c2" />
                <rect x="56" y="0" width="5" height="12" fill="#c9533f" />
                {[24, 32, 40, 48, 56].map(wx => (
                  <rect key={wx} x={wx} y="16" width="5" height="5" rx="1" fill="#ffd38a" />
                ))}
              </svg>
            </span>
            <span className="mh-demo-ferry-wake" data-gallery-loop="wake" aria-hidden="true" />
          </div>
          <div className="mh-demo-ferry-panel">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Kapal ke pulau' : 'Island ferry'}
            </Heading>
            <SegmentedControl
              label={isId ? 'Berangkat' : 'Departure'}
              size="sm"
              value={String(departure)}
              onChange={value => setDeparture(Number(value))}
            >
              {DEPARTURES.map(d => (
                <SegmentedControlItem key={d} value={String(d)} label={clock(d, isId)} />
              ))}
            </SegmentedControl>
            <div className="mh-demo-row mh-demo-between">
              <Text size="xsm" color="secondary">
                {isId ? `Tiba ${clock(departure + CROSSING, isId)}` : `Arrive ${clock(departure + CROSSING, isId)}`}
              </Text>
              <Badge
                variant={good > 0 ? 'success' : 'warning'}
                label={isId ? `${good} jadwal pulang cocok` : `${good} ${good === 1 ? 'return fits' : 'returns fit'}`}
              />
            </div>
            <Timeline
              label={isId ? 'Jadwal pulang' : 'Return sailings'}
              density="compact"
              items={fits.map(f => ({
                id: String(f.back),
                title:
                  f.fit === 'fits'
                    ? isId
                      ? 'Cukup waktu'
                      : 'Enough time'
                    : f.fit === 'short'
                      ? isId
                        ? 'Terlalu singkat'
                        : 'Too short'
                      : isId
                        ? 'Sudah berangkat'
                        : 'Already gone',
                timestamp: clock(f.back, isId),
                description:
                  f.fit === 'gone'
                    ? isId
                      ? 'Berangkat sebelum kamu tiba'
                      : 'Leaves before you land'
                    : isId
                      ? `${duration(f.stay, isId)} di pulau`
                      : `${duration(f.stay, isId)} on the island`,
                status: f.fit === 'fits' ? 'success' : f.fit === 'short' ? 'warning' : 'default',
              }))}
            />
          </div>
        </DemoCard>
      </div>
    </Theme>
  );
}

export const pickAFerryCrossing: GalleryDemoDefinition = {
  id: 'pick-a-ferry-crossing',
  collection: 'travel',
  title: {id: 'Kapal ke pulau', en: 'Island ferry'},
  subtitle: {id: 'Pilih jam berangkat, cek waktu di pulau', en: 'Pick a sailing, check your time ashore'},
  idea: {
    id: 'Jadwal kapal feri fiktif yang menyorot jadwal pulang dengan cukup waktu di pulau',
    en: 'A fictional ferry timetable that highlights returns leaving enough time on the island',
  },
  components: ['segmented-control', 'timeline', 'badge', 'card'],
  loops: [
    {
      target: 'ferry',
      duration: 3400,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0px) rotate(0deg)'}, {transform: 'translateY(-2.5px) rotate(-1.2deg)'}, {transform: 'translateY(0px) rotate(0deg)'}],
    },
    {
      target: 'wake',
      duration: 3400,
      easing: 'ease-in-out',
      keyframes: [{transform: 'scaleY(1)', opacity: 0.55}, {transform: 'scaleY(0.6)', opacity: 0.85}, {transform: 'scaleY(1)', opacity: 0.55}],
    },
  ],
  Demo: PickAFerryCrossingDemo,
};
