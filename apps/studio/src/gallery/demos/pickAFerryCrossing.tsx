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
  return isId ? `${h}j ${m}m` : `${h}h ${m}m`;
}

function Harbor({departure}: {departure: number}) {
  const early = departure === DEPARTURES[0];
  const late = departure === DEPARTURES[2];
  const k = useId().replace(/:/g, '');
  const sky = `ferry-sky-${k}`;
  const sea = `ferry-sea-${k}`;
  const glow = `ferry-glow-${k}`;
  return (
    <svg className="mh-demo-ferry-art" viewBox="0 0 220 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={early ? '#091433' : late ? '#163360' : '#171a43'} />
          <stop offset=".62" stopColor={early ? '#35325d' : late ? '#61accc' : '#87557e'} />
          <stop offset="1" stopColor={early ? '#ed8a76' : late ? '#fee6bc' : '#ffb363'} />
        </linearGradient>
        <linearGradient id={sea} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={late ? '#4588aa' : '#594974'} />
          <stop offset="1" stopColor="#0c1226" />
        </linearGradient>
        <radialGradient id={`${k}-shade`} cx=".25" cy=".33" r=".47">
          <stop offset=".36" stopColor="#0d1530" stopOpacity=".76" />
          <stop offset="1" stopColor="#0d1530" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#ffd59a" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffd59a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="220" height="176" fill={`url(#${sky})`} />
      <g opacity={early ? 1 : .26}>
        {[
          [30, 30, 1.1],
          [92, 18, 0.8],
          [150, 44, 1],
          [190, 22, 0.7],
          [122, 66, 0.7],
          [176, 84, 0.8],
        ].map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#fff" opacity=".8" />
        ))}
      </g>
      <g transform={`translate(${early ? 163 : late ? 153 : 85} ${early ? 62 : late ? 86 : 138})`}>
        <circle r={early ? 36 : 64} fill={`url(#${glow})`} opacity=".72" />
        <circle r={early ? 13 : 18} fill="#fff3c7" />
        {early && <circle cx="6" cy="-4" r="12" fill="#232646" />}
      </g>
      <path d="M0 102L42 106L88 109L0 112ZM220 103L120 109L173 112L220 110Z" fill="#fff4db" opacity=".35" />
      <rect width="220" height="176" fill={`url(#${k}-shade)`} />
      <path d="M107 112q4 -5 9 0q4 -5 9 0M129 104q3 -3 6 0q3 -3 6 0" stroke="#2c2341" strokeWidth="1.6" fill="none" />
      <path d="M0 128L42 146 62 143 132 171 188 142 220 150V176H0Z" fill="#4b426d" opacity=".55" />
      <path d="M0 155Q28 151 59 166L94 176H0Z" fill="#36365b" />
      <path d="M173 129L33 115 25 147Z" fill="#ffe4a1" opacity={early ? .26 : .13} />
      {/* The island ahead, with its lighthouse. */}
      <path d="M96 176 Q120 150 146 156 Q170 140 196 160 Q210 166 220 170 V176 Z" fill="#1a1c38" />
      <rect x="171" y="132" width="5" height="18" rx="1" fill="#e8e2d4" />
      <path d="M170 132 h7 l-1.5 -5 h-4 z" fill="#c9533f" />
      <circle cx="173.5" cy="129" r="9" fill={`url(#${glow})`} />
      <path d="M170 145H177M170 137H177" stroke="#c9533f" strokeWidth="3" />
      {Array.from({length: 9}, (_, i) => (
        <g key={i} transform={`translate(${127 + i * 10} ${164 + (i * 9 % 5)})`}>
          <path d="M0 8V0L4 -4 8 0V8Z" fill="#383553" />
          <path d="M2 2H4V5H2ZM6 2H7V5H6Z" fill="#ffcc7f" />
        </g>
      ))}
      <rect y="176" width="220" height="124" fill={`url(#${sea})`} />
      {Array.from({length: 20}, (_, i) => (
        <path key={i} d={`M${(early ? 151 : late ? 143 : 73) + 7 * Math.sin(i * 8)} ${178 + 3 * i}h${15 + (i * 17) % 20}`}
          stroke="#ffe597" strokeWidth={1 + i % 3 * .45} strokeLinecap="round" opacity={.66 - i * .03} />
      ))}
      {[188, 204, 222, 244, 270].map((yy, i) => (
        <path key={yy} d={`M${20 + i * 14} ${yy} h${60 - i * 6} M${120 - i * 4} ${yy + 6} h${44 - i * 4}`} stroke="#ffcfa3" strokeOpacity={0.32 - i * 0.04} strokeWidth="1.4" strokeLinecap="round" />
      ))}
      {/* The pier, nearest to us, with a warm lamp. */}
      <path d="M0 238 H96 L90 246 H0 Z" fill="#6b4a37" />
      <path d="M0 236 H98 V239 H0 Z" fill="#9a6d4f" />
      {[10, 34, 58, 82].map(px => (
        <rect key={px} x={px} y="244" width="5" height="40" fill="#3f2b22" />
      ))}
      <path d="M0 226Q24 244 38 224Q61 242 84 224V236M38 224V236" fill="none" stroke="#332239" strokeWidth="2" />
      <path d="M36 222H40V237H36ZM82 222H86V237H82Z" fill="#70422e" />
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
            <Harbor departure={departure} />
            <div className="mh-demo-ferry-arrival">
              <Text weight="bold" size="sm">{isId ? 'Tiba di pulau' : 'Island arrival'}</Text>
              <Text weight="bold" size="xl" hasTabularNumbers>{clock(departure + CROSSING, isId)}</Text>
              <Text size="sm">{isId ? `Min. ${MIN_STAY / 60} jam` : `Min. ${MIN_STAY / 60} hours`}</Text>
            </div>
            <span className="mh-demo-ferry-boat" data-gallery-loop="ferry" aria-hidden="true">
              <svg viewBox="0 0 84 40">
                <path d="M4 26 H80 L72 38 H12 Z" fill="#f1ede4" />
                <path d="M7 30 H77" stroke="#c9533f" strokeWidth="3" />
                <rect x="20" y="12" width="44" height="14" rx="3" fill="#e6e0d2" />
                <rect x="30" y="4" width="22" height="9" rx="2" fill="#d9d2c2" />
                <path d="M27 11H57M19 25H66M32 8H50" stroke="#344264" strokeWidth="2" />
                <circle cx="16" cy="29" r="3" fill="none" stroke="#693334" strokeWidth="1.5" />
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
              <Text size="sm" weight="bold">
                {isId ? 'Pulang' : 'Return'}
              </Text>
              <Badge
                variant={good > 0 ? 'success' : 'warning'}
                label={isId ? `${good} cocok` : `${good} ${good === 1 ? 'fits' : 'fit'}`}
              />
            </div>
            <Timeline
              label={isId ? 'Jadwal pulang' : 'Return sailings'}
              density="compact"
              items={fits.map(f => ({
                id: String(f.back),
                title: f.fit === 'gone'
                  ? (isId ? 'Terlewat' : 'Departed')
                  : duration(f.stay, isId),
                timestamp: clock(f.back, isId),
                description: f.fit === 'gone'
                  ? (isId ? 'Sebelum tiba' : 'Before arrival')
                  : f.fit === 'fits'
                    ? (isId ? 'Cukup waktu' : 'Enough time')
                    : (isId ? 'Terlalu singkat' : 'Too short'),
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
