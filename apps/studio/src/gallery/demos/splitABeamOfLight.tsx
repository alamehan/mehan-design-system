import React, {useId} from 'react';
import {Badge, Heading, InfoTip, Slider, Text} from '@astryxdesign/core';
import {ColorSwatch} from '@mehan/astryx';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** The spectrum, red to violet; glass bends each color a little more than the one before. */
const SPECTRUM = ['#ff4b4b', '#ff9b3d', '#ffe14d', '#4fdc6a', '#3fb7ff', '#5b6bff', '#a85bff'] as const;
/** Degrees between neighboring colors as they leave the prism (a simplified model). */
const SPREAD = 3.6;
/** Ray angle of red with the prism at 0°, in degrees below the horizontal. */
const BASE = -38.5;

/** Where the light leaves the prism and where the screen stands, in scene units. */
const EXIT = {x: 136, y: 146} as const;
const SCREEN_X = 206;
const TARGET_Y = 104;

type Aim = 'red' | 'green' | 'blue';

const AIMS: ReadonlyArray<{id: Aim; band: number; label: {id: string; en: string}}> = [
  {id: 'red', band: 0, label: {id: 'Merah', en: 'Red'}},
  {id: 'green', band: 3, label: {id: 'Hijau', en: 'Green'}},
  {id: 'blue', band: 5, label: {id: 'Biru', en: 'Blue'}},
];

/** A spectrum strip for the faint reflection on the bench. */
const SPECTRUM_STOPS = SPECTRUM.map((color, i) => ({color, offset: i / (SPECTRUM.length - 1)}));

/** Where a color band meets the screen with the prism turned by `angle` degrees. */
export function bandHeight(band: number, angle: number) {
  const theta = ((BASE + angle + band * SPREAD) * Math.PI) / 180;
  return EXIT.y + Math.tan(theta) * (SCREEN_X - EXIT.x);
}

/** Whether the chosen band lands on the target ring. */
export function isOnTarget(band: number, angle: number) {
  return Math.abs(bandHeight(band, angle) - TARGET_Y) <= 2.2;
}

interface PrismState {
  aim: Aim;
  angle: number;
}

function Bench({aim, angle}: PrismState) {
  const k = useId().replace(/:/g, '');
  const room = `prism-room-${k}`;
  const glass = `prism-glass-${k}`;
  const top = `prism-top-${k}`;
  const lamp = `prism-lamp-${k}`;
  const band = AIMS.find(a => a.id === aim)!.band;
  const hit = isOnTarget(band, angle);
  const ends = SPECTRUM.map((_, i) => bandHeight(i, angle));
  const wall = `prism-wall-${k}`;
  const rainbow = `prism-rainbow-${k}`;
  const pegs = `prism-pegs-${k}`;
  return (
    <svg className="mh-demo-prism-art" viewBox="0 0 252 300" aria-hidden="true">
      <defs>
        <linearGradient id={room} x1="0" x2="0" y1="0" y2="1">
          <stop className="mh-demo-prism-room-1" />
          <stop offset="1" className="mh-demo-prism-room-2" />
        </linearGradient>
        <radialGradient id={wall} cx="120" cy="140" r="130" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" stopOpacity=".12" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <pattern id={pegs} width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="1.1" fill="#000" opacity=".28" />
        </pattern>
        <linearGradient id={glass} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#e9f6ff" stopOpacity=".6" />
          <stop offset=".5" stopColor="#9fd3ff" stopOpacity=".22" />
          <stop offset="1" stopColor="#d9c8ff" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id={top} x1="0" x2="0" y1="0" y2="1">
          <stop className="mh-demo-prism-bench-1" />
          <stop offset="1" className="mh-demo-prism-bench-2" />
        </linearGradient>
        <linearGradient id={lamp} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#6a7080" />
          <stop offset=".5" stopColor="#3b404b" />
          <stop offset="1" stopColor="#23262d" />
        </linearGradient>
        <linearGradient id={rainbow}>
          {SPECTRUM_STOPS.map(stop => (
            <stop key={stop.color} offset={stop.offset} stopColor={stop.color} />
          ))}
        </linearGradient>
        <radialGradient id={`${k}-white`}>
          <stop stopColor="#fffde6" stopOpacity=".88" />
          <stop offset="1" stopColor="#fff3d3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${k}-bloom`}>
          <stop stopColor="#fff" stopOpacity=".9" />
          <stop offset=".18" stopColor={SPECTRUM[band]} stopOpacity=".66" />
          <stop offset="1" stopColor={SPECTRUM[band]} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${k}-steel`}>
          <stop stopColor="#272a3f" />
          <stop offset=".28" stopColor="#9da9c2" />
          <stop offset=".5" stopColor="#505576" />
          <stop offset="1" stopColor="#151528" />
        </linearGradient>
      </defs>
      <rect width="252" height="300" fill={`url(#${room})`} />
      <rect width="252" height="214" fill={`url(#${pegs})`} />
      <rect width="252" height="214" fill={`url(#${wall})`} />
      {/* A shelf of glassware on the back wall. */}
      <rect x="-4" y="62" width="118" height="5" rx="1.5" className="mh-demo-prism-shelf" />
      <path d="M14 67v10h4v-6h8v-4Z M92 67v10h4v-6h8v-4Z" className="mh-demo-prism-shelf" />
      <path d="M22 62l6-14v-10h6v10l6 14Z" fill="#9be7e0" opacity=".28" />
      <path d="M23.6 58.4l2.6-6h9.6l2.6 6Z" fill="#2ec4b6" opacity=".55" />
      <path d="M22 62l6-14v-10h6v10l6 14Z" fill="none" stroke="#e8f6ff" strokeOpacity=".55" strokeWidth="1" />
      <rect x="48" y="44" width="16" height="18" rx="1.5" fill="#d8ccff" opacity=".22" stroke="#e8f6ff" strokeOpacity=".5" strokeWidth="1" />
      <rect x="49" y="52" width="14" height="9.4" rx="1" fill="#a85bff" opacity=".45" />
      <rect x="72" y="49" width="30" height="5.5" rx="1" fill="#c96b4a" opacity=".75" />
      <rect x="74" y="54.5" width="26" height="7.5" rx="1" fill="#4a7bc9" opacity=".75" />
      <rect x="70" y="43.5" width="28" height="5.5" rx="1" fill="#d9b24a" opacity=".75" />
      {/* The bench top, its front lip and a ruler. */}
      <path d="M0 214H252V300H0Z" fill={`url(#${top})`} />
      <rect y="212" width="252" height="4" className="mh-demo-prism-lip" />
      <g transform="rotate(-3 76 250)">
        <rect x="26" y="246" width="100" height="9" rx="1.5" fill="#e8c76a" opacity=".85" />
        {Array.from({length: 13}, (_, i) => (
          <rect key={i} x={30 + i * 7.5} y="246" width=".9" height={i % 2 ? 3 : 5} fill="#5a4620" opacity=".7" />
        ))}
      </g>
      <ellipse cx="195" cy="231" rx="48" ry="8" fill={`url(#${rainbow})`} opacity=".34" />
      <ellipse cx="194" cy="231" rx="72" ry="24" fill={`url(#${k}-bloom)`} opacity=".36" />
      <path d="M12 267L67 264M137 276L178 272M176 259L226 257" stroke="#fff" opacity=".12" />
      <rect x="87" y="207" width="66" height="10" rx="5" fill={`url(#${k}-steel)`} />
      <circle cx="118" cy="142" r="47" fill="#13243d" fillOpacity=".5" stroke={`url(#${k}-steel)`} strokeWidth="5" />
      <path d="M114 212V188H126V212" fill={`url(#${k}-steel)`} />
      {Array.from({length: 25}, (_, i) => (
        <path key={i} d={i % 4 === 0 ? 'M118 92V98' : 'M118 92V95'}
          transform={`rotate(${i * 5 + 120} 118 142)`} stroke="#dbe3f8" opacity=".64" />
      ))}
      {/* Light source: a slit lamp with cooling fins, on a stand. */}
      <path d="M6 214q4-30 18-56" fill="none" stroke="#1d2027" strokeWidth="2" />
      <rect x="12" y="158" width="8" height="56" fill="#2f333c" />
      <rect x="2" y="210" width="30" height="6" rx="2" fill="#262930" />
      <rect x="-6" y="124" width="48" height="36" rx="6" fill={`url(#${lamp})`} />
      {[6, 14, 22].map(x => (
        <rect key={x} x={x} y="124" width="2.4" height="36" fill="#000" opacity=".22" />
      ))}
      <rect x="36" y="131" width="9" height="22" rx="3" fill="#4b505c" />
      <rect x="41" y="137" width="4" height="10" rx="1.5" fill="#fff6d8" />
      <circle cx="45" cy="142" r="7" fill="#fffbe8" opacity=".18" />
      {/* The white beam, then its path inside the glass. */}
      <path d="M44 142H95" stroke="#fff" strokeOpacity=".16" strokeWidth="10" strokeLinecap="round" />
      <path d="M44 142H95" stroke="#fffdf2" strokeWidth="2.2" strokeLinecap="round" />
      <path d={`M95 142L${EXIT.x} ${EXIT.y}`} stroke="#fff" strokeOpacity=".7" strokeWidth="2" />
      {/* Fanned colors from the far face to the screen, with a soft glow. */}
      <path
        d={`M${EXIT.x} ${EXIT.y}L${SCREEN_X} ${ends[0] - 9}L${SCREEN_X} ${ends[SPECTRUM.length - 1] + 9}Z`}
        fill={`url(#${rainbow})`}
        opacity=".1"
      />
      {SPECTRUM.map((color, i) => (
        <path
          key={color}
          d={`M${EXIT.x} ${EXIT.y}L${SCREEN_X} ${ends[i] - 2.4}L${SCREEN_X} ${ends[i] + 2.4}Z`}
          fill={color}
          opacity={i === band ? 1 : 0.74}
        />
      ))}
      <path d={`M${EXIT.x} ${EXIT.y}L${SCREEN_X} ${ends[band]}`} stroke={SPECTRUM[band]} strokeWidth="9" opacity=".28" />
      <path d={`M${EXIT.x} ${EXIT.y}L${SCREEN_X} ${ends[band]}`} stroke="#fff" strokeWidth="1" opacity=".78" />
      <circle cx={EXIT.x} cy={EXIT.y} r="23" fill={`url(#${k}-bloom)`} />
      <circle cx="45" cy="142" r="22" fill={`url(#${k}-white)`} opacity=".35" />
      {/* The prism, a glass block turned about its center. */}
      <g style={{transform: `rotate(${angle}deg)`, transformOrigin: '118px 142px', transition: 'transform 200ms ease-out'}}>
        <path d="M127 93L165 157H89Z" fill="#cfe9ff" opacity=".12" stroke="#eaf7ff" strokeOpacity=".35" strokeWidth="1" />
        <path d="M118 100L127 93M156 164L165 157M80 164L89 157" stroke="#eaf7ff" strokeOpacity=".4" strokeWidth="1" />
        <path d="M118 100L156 164H80Z" fill={`url(#${glass})`} stroke="#eaf7ff" strokeOpacity=".8" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M118 100L127 93 165 157 156 164Z" fill="#ccf3ff" opacity=".26" />
        <path d="M107 128L115 114 147 156 133 154Z" fill="#ffffff" opacity=".15" />
        <path d="M118 100L156 164" stroke="#fff" strokeOpacity=".95" strokeWidth="1.1" />
        <path d="M111 116L97 140" stroke="#fff" strokeOpacity=".5" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M84 162H152" stroke="#000" strokeOpacity=".22" strokeWidth="3" />
      </g>
      <ellipse cx="120" cy="216" rx="46" ry="4" fill="#000" opacity=".26" />
      {/* The screen on its foot, with the target ring. */}
      <rect x={SCREEN_X + 4} y="208" width="10" height="8" rx="1.5" fill="#262930" />
      <rect x={SCREEN_X - 3} y="60" width="26" height="150" rx="3" className="mh-demo-prism-screen" />
      <rect x={SCREEN_X - 3} y="60" width="4" height="150" rx="2" fill="#000" opacity=".12" />
      {ends.map((y, i) => (
        <rect key={i} x={SCREEN_X - 2} y={y - 2.4} width="20" height="4.8" fill={SPECTRUM[i]} opacity={i === band ? 0.98 : 0.55} />
      ))}
      <path d={`M232 ${ends[band]}l7 -5v10Z`} fill={SPECTRUM[band]} stroke="white" strokeWidth=".8" />
      <circle cx={SCREEN_X + 10} cy={TARGET_Y} r="7" fill="none" className={hit ? 'mh-demo-prism-target is-hit' : 'mh-demo-prism-target'} strokeWidth="1.6" />
      <circle cx={SCREEN_X + 10} cy={TARGET_Y} r="1.6" className={hit ? 'mh-demo-prism-target-dot is-hit' : 'mh-demo-prism-target-dot'} />
      {[
        [64, 92],
        [170, 40],
        [150, 196],
        [180, 120],
        [190, 262],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r=".9" fill="#fff" opacity=".4" />
      ))}
    </svg>
  );
}

function SplitABeamOfLightDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PrismState>(() => ({aim: 'red', angle: 3}));
  const target = AIMS.find(a => a.id === state.aim)!;
  const band = target.band;
  const hit = isOnTarget(band, state.angle);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-prism" padding={0}>
        <div className="mh-demo-prism-scene">
          <Bench aim={state.aim} angle={state.angle} />
          <span className="mh-demo-prism-track" aria-hidden="true">
            <span className="mh-demo-prism-packet" data-gallery-loop="packet" />
          </span>
        </div>
        <div className="mh-demo-prism-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Pecah cahaya' : 'Split the light'}
          </Heading>
          <div className="mh-demo-row">
            <Badge
              variant={hit ? 'success' : 'neutral'}
              label={hit ? (isId ? 'Tepat sasaran' : 'On target') : isId ? 'Belum kena' : 'Off target'}
            />
            <InfoTip
              label={isId ? 'Kenapa cahaya terurai?' : 'Why does light split?'}
              content={
                isId
                  ? 'Kaca membelokkan biru lebih kuat daripada merah, jadi cahaya putih terurai menjadi pelangi. Ini model yang disederhanakan.'
                  : 'Glass bends blue more than red, so white light fans out into a spectrum. This is a simplified model.'
              }
            />
          </div>
          <div className="mh-demo-prism-aim">
            <Text size="sm" weight="bold">
              {isId ? 'Bidik' : 'Aim for'} {target.label[lang].toLowerCase()}
            </Text>
            <div className="mh-demo-row mh-demo-prism-swatches" role="radiogroup" aria-label={isId ? 'Warna yang dibidik' : 'Color to aim'}>
              {AIMS.map(a => (
                <ColorSwatch
                  key={a.id}
                  color={SPECTRUM[a.band]}
                  label={a.label[lang]}
                  size="sm"
                  isSelected={state.aim === a.id}
                  onSelect={() => setState(s => ({...s, aim: a.id}))}
                />
              ))}
            </div>
          </div>
          <Slider
            label={isId ? 'Putar prisma' : 'Turn the prism'}
            min={-12}
            max={12}
            valueDisplay="text"
            formatValue={value => `${value}°`}
            value={state.angle}
            onChange={(value: number) => setState(s => ({...s, angle: value}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const splitABeamOfLight: GalleryDemoDefinition = {
  id: 'split-a-beam-of-light',
  collection: 'play',
  title: {id: 'Pecah cahaya', en: 'Split the light'},
  subtitle: {id: 'Putar prisma, bidik satu warna', en: 'Turn a prism to aim one color'},
  idea: {
    id: 'Laboratorium sains mini tempat memutar prisma kaca untuk mengarahkan satu warna pelangi ke sasaran',
    en: 'A small science lab where you turn a glass prism to aim one color of the spectrum at a target',
  },
  components: ['color-swatch', 'slider', 'info-tip', 'badge', 'card'],
  loops: [
    {
      target: 'packet',
      duration: 1800,
      easing: 'linear',
      keyframes: [{transform: 'translateX(-16px)'}, {transform: 'translateX(52px)'}],
    },
  ],
  Demo: SplitABeamOfLightDemo,
};
