import React, {useId} from 'react';
import {Badge, Heading, RadioList, RadioListItem, Slider, Text} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Viewpoint = 'harbor' | 'old-town' | 'hill';

/** The evening runs for an hour from 17:40; the slider counts minutes. */
const START_MINUTES = 17 * 60 + 40;
const MINUTES = 60;
/** The sun drops below this line (in scene units) at the end of the evening. */
const HORIZON = 148;
const SUN_RADIUS = 13;
/** The sun's path: start, control point and end, in scene units. */
const ARC = [
  [120, 86],
  [262, 58],
  [372, HORIZON + SUN_RADIUS + 2],
] as const;

/** Foreground towers per viewpoint, as [left, width, top] in the 440 × 170 scene. */
const SKYLINES: Record<Viewpoint, ReadonlyArray<readonly [number, number, number]>> = {
  harbor: [
    [18, 46, 118],
    [150, 40, 84],
    [196, 30, 112],
    [292, 54, 96],
    [370, 40, 124],
  ],
  'old-town': [
    [10, 70, 128],
    [94, 44, 120],
    [212, 34, 70],
    [252, 60, 126],
    [340, 44, 104],
  ],
  hill: [
    [40, 60, 136],
    [118, 30, 132],
    [238, 46, 92],
    [300, 34, 138],
    [352, 70, 130],
  ],
};

const VIEWPOINTS: ReadonlyArray<{id: Viewpoint; label: {id: string; en: string}}> = [
  {id: 'harbor', label: {id: 'Pelabuhan', en: 'Harbor'}},
  {id: 'old-town', label: {id: 'Kota tua', en: 'Old town'}},
  {id: 'hill', label: {id: 'Bukit', en: 'Hill'}},
];

/** Where the sun is, in scene units, at a minute of the evening. */
export function sunAt(minute: number) {
  // A quadratic arc from the upper left to below the horizon, drawn as the dotted path.
  const t = minute / MINUTES;
  const u = 1 - t;
  return {x: u * u * ARC[0][0] + 2 * u * t * ARC[1][0] + t * t * ARC[2][0], y: u * u * ARC[0][1] + 2 * u * t * ARC[1][1] + t * t * ARC[2][1]};
}

/** Whether the whole sun stands clear of the towers and above the horizon. */
export function isClear(view: Viewpoint, minute: number) {
  const sun = sunAt(minute);
  if (sun.y + SUN_RADIUS > HORIZON) return false;
  return SKYLINES[view].every(([left, width, top]) => {
    const overlapsX = sun.x + SUN_RADIUS > left && sun.x - SUN_RADIUS < left + width;
    return !overlapsX || sun.y + SUN_RADIUS <= top;
  });
}

/** The longest stretch of the evening with a clear sun, in minutes from the start. */
export function clearStretch(view: Viewpoint): readonly [number, number] | null {
  let best: [number, number] | null = null;
  let start: number | null = null;
  for (let m = 0; m <= MINUTES + 1; m++) {
    const clear = m <= MINUTES && isClear(view, m);
    if (clear && start === null) start = m;
    if (!clear && start !== null) {
      if (!best || m - 1 - start > best[1] - best[0]) best = [start, m - 1];
      start = null;
    }
  }
  return best;
}

function clock(minute: number, isId: boolean) {
  const total = START_MINUTES + minute;
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}${isId ? '.' : ':'}${mm}`;
}

function Scene({view, minute}: {view: Viewpoint; minute: number}) {
  const sky = `sunset-sky-${useId().replace(/:/g, '')}`;
  const glow = `sunset-glow-${useId().replace(/:/g, '')}`;
  const sun = sunAt(minute);
  return (
    <svg viewBox="0 0 440 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" x2="0" y1="0" y2="1">
          <stop style={{stopColor: 'var(--mh-sunset-sky-1)'}} />
          <stop offset=".55" style={{stopColor: 'var(--mh-sunset-sky-2)'}} />
          <stop offset="1" style={{stopColor: 'var(--mh-sunset-sky-3)'}} />
        </linearGradient>
        <radialGradient id={glow}>
          <stop stopColor="#fff2b8" />
          <stop offset=".45" stopColor="#ffb35c" stopOpacity=".7" />
          <stop offset="1" stopColor="#ff8a4c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="440" height="170" fill={`url(#${sky})`} />
      <path d={`M${ARC[0].join(' ')}Q${ARC[1].join(' ')} ${ARC[2].join(' ')}`} fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="2 5" opacity=".45" />
      <circle cx={sun.x} cy={sun.y} r={SUN_RADIUS * 3} fill={`url(#${glow})`} />
      <circle cx={sun.x} cy={sun.y} r={SUN_RADIUS} fill="#ffe08a" />
      <path
        d="M0 170V140H30V132H58V142H96V128H120V138H170V126H200V136H250V130H280V140H330V128H360V138H400V132H440V170Z"
        className="mh-demo-sunset-far"
      />
      {SKYLINES[view].map(([left, width, top]) => (
        <g key={`${left}-${top}`} className="mh-demo-sunset-near">
          <rect x={left} y={top} width={width} height={170 - top} />
          <rect x={left + width / 2 - 1} y={top - 10} width="2" height="10" />
        </g>
      ))}
      <rect y={HORIZON} width="440" height={170 - HORIZON} className="mh-demo-sunset-ground" />
    </svg>
  );
}

interface SunsetState {
  view: Viewpoint;
  minute: number;
}

function SunsetViewpointsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<SunsetState>(() => ({view: 'harbor', minute: 24}));
  const clear = isClear(state.view, state.minute);
  const span = clearStretch(state.view);
  const spanText = span
    ? isId
      ? `Pandangan bebas ${clock(span[0], true)}–${clock(span[1], true)}`
      : `Clear view ${clock(span[0], false)}–${clock(span[1], false)}`
    : isId
      ? 'Tidak ada pandangan bebas'
      : 'No clear view tonight';

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-sunset" padding={0}>
        <div
          className="mh-demo-sunset-sky"
          role="img"
          aria-label={isId ? `Matahari terbenam pukul ${clock(state.minute, true)}` : `Sunset at ${clock(state.minute, false)}`}
        >
          <Scene view={state.view} minute={state.minute} />
          <span className="mh-demo-sunset-cloud" data-gallery-loop="cloud" aria-hidden="true" />
          <div className="mh-demo-row mh-demo-between mh-demo-sunset-head">
            <div className="mh-demo-stack-tight">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Bingkai senja' : 'Frame the sunset'}
              </Heading>
              <Text size="sm">{spanText}</Text>
            </div>
            <Badge
              variant={clear ? 'success' : 'neutral'}
              label={clear ? (isId ? 'Matahari terlihat' : 'Sun in view') : isId ? 'Tertutup gedung' : 'Behind towers'}
            />
          </div>
        </div>
        <div className="mh-demo-sunset-panel">
          <RadioList
            label={isId ? 'Titik pandang' : 'Viewpoint'}
            isLabelHidden
            orientation="horizontal"
            size="sm"
            value={state.view}
            onChange={value => setState(s => ({...s, view: value as Viewpoint}))}
          >
            {VIEWPOINTS.map(v => (
              <RadioListItem key={v.id} value={v.id} label={v.label[lang]} />
            ))}
          </RadioList>
          <Slider
            label={isId ? 'Waktu' : 'Time'}
            min={0}
            max={MINUTES}
            valueDisplay="text"
            formatValue={value => clock(value, isId)}
            value={state.minute}
            onChange={(value: number) => setState(s => ({...s, minute: value}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const sunsetViewpoints: GalleryDemoDefinition = {
  id: 'sunset-viewpoints',
  collection: 'travel',
  title: {id: 'Bingkai senja', en: 'Sunset viewpoints'},
  subtitle: {id: 'Cari kapan matahari tak tertutup', en: 'Find when the sun stays clear'},
  idea: {
    id: 'Aplikasi perjalanan yang menunjukkan kapan matahari terbenam terlihat bebas dari tiap titik pandang kota',
    en: 'A travel app that shows when the sunset is clear of buildings from each viewpoint in a city',
  },
  components: ['radio-list', 'slider', 'badge', 'card'],
  loops: [
    {
      target: 'cloud',
      duration: 26000,
      easing: 'linear',
      keyframes: [{transform: 'translateX(0px)'}, {transform: 'translateX(560px)'}],
    },
  ],
  Demo: SunsetViewpointsDemo,
};
