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
    [8, 34, 120],
    [48, 22, 100],
    [86, 40, 128],
    [150, 36, 84],
    [196, 26, 110],
    [296, 48, 92],
    [352, 22, 116],
    [384, 50, 124],
  ],
  'old-town': [
    [0, 52, 130],
    [60, 30, 116],
    [100, 44, 132],
    [206, 36, 68],
    [250, 30, 122],
    [296, 52, 128],
    [352, 26, 100],
    [392, 48, 126],
  ],
  hill: [
    [20, 44, 138],
    [74, 24, 126],
    [112, 40, 134],
    [236, 40, 90],
    [282, 30, 136],
    [322, 40, 128],
    [368, 24, 112],
    [398, 42, 134],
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

type Crown = 'flat' | 'step' | 'dome' | 'slant' | 'spire';

/** How each foreground tower ends at its top, by position in its skyline. */
const CROWNS: readonly Crown[] = ['step', 'spire', 'flat', 'dome', 'slant'];

/** A tower's body, its crown kept inside its box so what you see is what blocks the sun. */
function towerPath(left: number, width: number, top: number, crown: Crown) {
  const r = left + width;
  const b = 170;
  switch (crown) {
    case 'step':
      return `M${left} ${b}V${top + 14}H${left + 6}V${top + 6}H${left + 12}V${top}H${r - 12}V${top + 6}H${r - 6}V${top + 14}H${r}V${b}Z`;
    case 'dome':
      return `M${left} ${b}V${top + width / 2}A${width / 2} ${width / 2} 0 0 1 ${r} ${top + width / 2}V${b}Z`;
    case 'slant':
      return `M${left} ${b}V${top}L${r} ${top + 16}V${b}Z`;
    default:
      return `M${left} ${b}V${top}H${r}V${b}Z`;
  }
}

/** A hazy far skyline and a middle one, the same from every viewpoint. */
const FAR_SKYLINE =
  'M0 170V128H14V120H26V128H40V112H48V104H56V112H62V126H80V116H96V108H104V96H108V108H116V124H134V114H150V122H168V106H176V98H186V106H192V120H214V110H226V118H244V100H250V90H254V100H260V118H280V112H296V122H316V108H332V114H346V102H358V96H364V102H372V120H392V112H410V124H424V116H440V170Z';
const MID_TOWERS: ReadonlyArray<readonly [number, number, number]> = [
  [4, 30, 132],
  [44, 22, 124],
  [104, 26, 128],
  [162, 20, 120],
  [222, 34, 130],
  [262, 18, 118],
  [318, 26, 126],
  [404, 32, 128],
];

function Scene({view, minute}: {view: Viewpoint; minute: number}) {
  const k = useId().replace(/:/g, '');
  const sky = `sunset-sky-${k}`;
  const glow = `sunset-glow-${k}`;
  const horizon = `sunset-horizon-${k}`;
  const lit = `sunset-lit-${k}`;
  const litFar = `sunset-litfar-${k}`;
  const cloud = `sunset-cloud-${k}`;
  const sun = sunAt(minute);
  const dusk = Math.max(0, (minute - 25) / (MINUTES - 25));
  const isUp = sun.y + SUN_RADIUS * 0.4 < HORIZON;
  const isSeen = isClear(view, minute);
  return (
    <svg viewBox="0 0 440 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" x2="0" y1="0" y2="1">
          <stop style={{stopColor: 'var(--mh-sunset-sky-1)'}} />
          <stop offset=".55" style={{stopColor: 'var(--mh-sunset-sky-2)'}} />
          <stop offset="1" style={{stopColor: 'var(--mh-sunset-sky-3)'}} />
        </linearGradient>
        <radialGradient id={glow}>
          <stop stopColor="#fff6cf" />
          <stop offset=".3" stopColor="#ffd27a" stopOpacity=".85" />
          <stop offset="1" stopColor="#ff8a4c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={horizon} cx=".5" cy="1" r=".9">
          <stop stopColor="#ffd38a" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd38a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={cloud} x1="0" x2="1">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset=".3" style={{stopColor: 'var(--mh-sunset-cloud)'}} stopOpacity=".85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${k}-bay`} x2="0" y2="1">
          <stop stopColor="#ff9569" />
          <stop offset=".45" stopColor="#cf6080" />
          <stop offset="1" stopColor="#523c7d" />
        </linearGradient>
        <linearGradient id={`${k}-dusk`} x2="0" y2="1">
          <stop stopColor="#4e3170" stopOpacity="0" />
          <stop offset=".5" stopColor="#583478" />
          <stop offset="1" stopColor="#35235d" />
        </linearGradient>
        <pattern id={lit} width="7" height="9" patternUnits="userSpaceOnUse">
          <rect x="1.5" y="2" width="2.4" height="3.4" rx=".5" className="mh-demo-sunset-window" />
          <rect x="5" y="6.5" width="1.4" height="1.8" className="mh-demo-sunset-window" opacity=".45" />
        </pattern>
        <pattern id={litFar} width="6" height="7" patternUnits="userSpaceOnUse">
          <rect x="1" y="1.5" width="1.6" height="2" className="mh-demo-sunset-window" opacity=".55" />
        </pattern>
      </defs>
      <rect width="440" height="170" fill={`url(#${sky})`} />
      <rect width="440" height="170" fill={`url(#${k}-dusk)`} opacity={dusk * .85} />
      <path d="M0 77Q32 76 53 84L89 87 0 90ZM440 55Q391 65 376 76L307 84 440 80Z" fill="#fff4bc" opacity=".32" />
      <ellipse cx={sun.x} cy={HORIZON} rx="260" ry="70" fill={`url(#${horizon})`} />
      <path
        d={`M${ARC[0].join(' ')}Q${ARC[1].join(' ')} ${ARC[2].join(' ')}`}
        fill="none"
        stroke="#fff"
        strokeWidth="1.1"
        strokeDasharray="1.5 5"
        strokeLinecap="round"
        opacity=".55"
      />
      <circle cx={sun.x} cy={sun.y} r={SUN_RADIUS * 6.4} fill={`url(#${glow})`} />
      <circle cx={sun.x} cy={sun.y} r={SUN_RADIUS} fill="#fff1b8" />
      <circle cx={sun.x} cy={sun.y} r={SUN_RADIUS - 3} fill="#fffef0" />
      <path d="M240 14Q340 6 470 16Q380 22 290 22Z" fill={`url(#${cloud})`} opacity=".85" />
      <path d="M250 96Q330 90 420 96Q350 100 280 100Z" fill={`url(#${cloud})`} opacity=".5" />
      <path d="M-30 104Q40 98 120 104Q60 108 0 108Z" fill={`url(#${cloud})`} opacity=".45" />
      <g className="mh-demo-sunset-birds" transform="translate(-18 8)" fill="none" strokeLinecap="round" strokeWidth="1.3">
        <path d="M300 54q3-3 6 0q3-3 6 0" />
        <path d="M316 46q2-2 4 0q2-2 4 0" />
        <path d="M290 62q2-2 4 0q2-2 4 0" />
      </g>
      <path d="M0 96L42 104 64 100 147 122 232 133 310 115 364 104 377 106 418 89 440 92V150H0Z" fill="#8e4872" opacity=".32" />
      <path d={FAR_SKYLINE} className="mh-demo-sunset-far" />
      <path d={FAR_SKYLINE} fill={`url(#${litFar})`} opacity=".5" />
      {MID_TOWERS.map(([left, width, top]) => (
        <g key={left}>
          <rect x={left} y={top} width={width} height={170 - top} className="mh-demo-sunset-mid" />
          <rect x={left + 3} y={top + 4} width={width - 6} height={166 - top} fill={`url(#${litFar})`} />
        </g>
      ))}
      {SKYLINES[view].map(([left, width, top], i) => {
        const crown = CROWNS[i % CROWNS.length];
        const rimLeft = left + width / 2 > sun.x;
        return (
          <g key={`${left}-${top}`}>
            <path d={towerPath(left, width, top, crown)} className="mh-demo-sunset-near" />
            {crown === 'spire' && <rect x={left + width / 2 - 1} y={top - 16} width="2" height="16" className="mh-demo-sunset-near" />}
            {crown === 'spire' && <circle cx={left + width / 2} cy={top - 17} r="1.6" fill="#ff6b5a" />}
            {crown === 'flat' && <rect x={left + 6} y={top - 5} width={width / 3} height="5" className="mh-demo-sunset-near" />}
            <rect
              x={left + 4}
              y={top + (crown === 'dome' ? width / 2 : 18)}
              width={width - 8}
              height={HORIZON - top}
              fill={`url(#${lit})`}
            />
            <path d={towerPath(left, width, top, crown)} fill={`url(#${k}-bay)`} opacity=".13" />
            {view === 'old-town' && i === 3 && (
              <g transform={`translate(${left + width / 2} ${top + 17})`}>
                <circle r="11" fill="#513151" stroke="#d9986c" />
                <circle r="8" fill="#ffe698" />
                <path d="M-5 -1L0 0V-6" stroke="#452341" strokeWidth="2" fill="none" />
              </g>
            )}
            {isUp && (
              <rect
                x={rimLeft ? left : left + width - 2}
                y={top + (crown === 'dome' ? width / 2 : crown === 'step' ? 14 : 0)}
                width="2"
                height={HORIZON - top}
                className="mh-demo-sunset-rim"
              />
            )}
          </g>
        );
      })}
      <rect y={HORIZON} width="440" height={170 - HORIZON} className="mh-demo-sunset-water" />
      <rect y={HORIZON} width="440" height="22" fill={`url(#${k}-bay)`} opacity={.72 - dusk * .5} />
      {SKYLINES[view].map(([x, w]) => (
        <path key={x} d={`M${x} 148h${w}l-3 4 5 2 -6 5 4 11h-${w}l4 -8 -5 -4 3 -4Z`} className="mh-demo-sunset-near" opacity=".54" />
      ))}
      {Array.from({length: 38}, (_, i) => (
        <path key={i} d={`M${i * 79 % 440} ${150 + (i * 7) % 20}h${4 + (i * 13) % 22}`} className="mh-demo-sunset-ripple" />
      ))}
      <g opacity={isSeen ? 1 : .28 * (1 - dusk)}>
        <ellipse cx={sun.x} cy="148" rx="72" ry="29" fill={`url(#${glow})`} opacity=".7" />
        {Array.from({length: 11}, (_, i) => (
          <rect key={i} x={sun.x - 22 + i + 4 * Math.sin(i * 5)} y={149 + i * 2}
            width={44 - i * 2.5} height="1.3" rx=".65" fill="#fff8bd" opacity={1 - i * .06} />
        ))}
      </g>
      {view === 'harbor' && (
        <g transform="translate(117 157)">
          <path d="M-16 -2H14L9 2H-10Z" fill="#281d41" />
          <path d="M-1 -4V-29L-13 -4Z" fill="#fff4cc" />
          <path d="M1 -4V-24Q10 -13 11 -4Z" fill="#fca468" />
          <path d="M-18 4H8M-8 7H4" stroke="#ffce9c" />
        </g>
      )}
      {view === 'hill' && <path d="M0 122Q53 140 115 154T290 162Q370 154 440 116V170H0Z" className="mh-demo-sunset-near" />}
      <path d={`M0 ${HORIZON}H440`} stroke="#ffd38a" strokeOpacity=".35" strokeWidth="1" />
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
  const sunY = sunAt(state.minute).y;
  const blocked = sunY - SUN_RADIUS >= HORIZON
    ? (isId ? 'Sudah terbenam' : 'Sun has set')
    : sunY + SUN_RADIUS > HORIZON
      ? (isId ? 'Mulai terbenam' : 'Sun setting')
      : (isId ? 'Tertutup gedung' : 'Behind towers');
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
              label={clear ? (isId ? 'Matahari terlihat' : 'Sun in view') : blocked}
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
          <div className="mh-demo-sunset-time">
            <Text weight="bold">{isId ? 'Waktu' : 'Time'}</Text>
            <Slider
              label={isId ? 'Waktu' : 'Time'}
              isLabelHidden
              min={0}
              max={MINUTES}
              valueDisplay="text"
              formatValue={value => clock(value, isId)}
              value={state.minute}
              onChange={(value: number) => setState(s => ({...s, minute: value}))}
            />
          </div>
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
