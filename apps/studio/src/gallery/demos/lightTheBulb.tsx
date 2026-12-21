import React, {useId} from 'react';
import {Badge, Button, ClickableCard, Heading, InfoTip, StatusDot, Switch, Text} from '@astryxdesign/core';
import {RotateCw, Shuffle} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Dir = 'N' | 'E' | 'S' | 'W';

const CLOCKWISE: readonly Dir[] = ['N', 'E', 'S', 'W'];

/** Rotates a tile's copper trace ports clockwise by `turns` quarter turns. */
export function rotateDirs(base: readonly Dir[], turns: number): Dir[] {
  return base.map(dir => CLOCKWISE[(CLOCKWISE.indexOf(dir) + ((turns % 4) + 4)) % 4]);
}

interface TileSpec {
  id: string;
  col: number;
  row: number;
  base: readonly [Dir, Dir];
  start: number;
}

/**
 * 2 × 2 corner-trace tiles bridging the battery cell (West of 0,0) to the
 * filament bulb (East of 1,0). Starting layout leaves the last tile one turn
 * away from closing the loop.
 */
const TILES: readonly TileSpec[] = [
  {id: 'tl', col: 0, row: 0, base: ['W', 'S'], start: 0},
  {id: 'bl', col: 0, row: 1, base: ['N', 'E'], start: 0},
  {id: 'br', col: 1, row: 1, base: ['W', 'N'], start: 0},
  {id: 'tr', col: 1, row: 0, base: ['S', 'E'], start: 3},
];

const NEIGHBORS: ReadonlyArray<{from: number; dir: Dir; to: number; opposite: Dir}> = [
  {from: 0, dir: 'S', to: 1, opposite: 'N'},
  {from: 1, dir: 'E', to: 2, opposite: 'W'},
  {from: 2, dir: 'N', to: 3, opposite: 'S'},
  {from: 0, dir: 'E', to: 3, opposite: 'W'},
];

/** Traces continuity from battery (+) through the rotated 2 × 2 PCB tiles. */
export function evaluateCircuit(turns: readonly number[]) {
  const ports = TILES.map((tile, i) => rotateDirs(tile.base, turns[i]));
  const energized = new Set<number>();
  if (ports[0].includes('W')) {
    const queue = [0];
    energized.add(0);
    while (queue.length > 0) {
      const idx = queue.shift()!;
      for (const edge of NEIGHBORS) {
        if (edge.from === idx && ports[idx].includes(edge.dir) && ports[edge.to].includes(edge.opposite) && !energized.has(edge.to)) {
          energized.add(edge.to);
          queue.push(edge.to);
        }
        if (edge.to === idx && ports[idx].includes(edge.opposite) && ports[edge.from].includes(edge.dir) && !energized.has(edge.from)) {
          energized.add(edge.from);
          queue.push(edge.from);
        }
      }
    }
  }
  const closed = energized.has(3) && ports[3].includes('E');
  return {energized, closed, ports};
}

interface CircuitState {
  turns: readonly number[];
  power: boolean;
}

function TraceGlyph({turns, live}: {turns: number; live: boolean}) {
  const id = useId().replace(/:/g, '');
  const deg = (turns % 4) * 90;
  return (
    <svg className="mh-demo-bulb-tile-svg" viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-cu`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={live ? '#ffe28a' : '#d2a06c'} />
          <stop offset="1" stopColor={live ? '#f59e0b' : '#96653d'} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="8" fill={live ? '#174838' : '#1b352f'} />
      <rect x="2" y="2" width="44" height="44" rx="6" fill="none" stroke={live ? '#5ce1b8' : '#356054'} strokeOpacity={live ? 0.45 : 0.4} strokeWidth="1" />
      <g transform={`rotate(${deg} 24 24)`}>
        {/* Default elbow connects W (0,24) through center (24,24) to S (24,48) via base mapping */}
        <path d="M0 24 H18 Q24 24 24 30 V48" fill="none" stroke={live ? '#432106' : '#0f201b'} strokeWidth="10" strokeLinecap="round" strokeOpacity="0.45" />
        <path d="M0 24 H18 Q24 24 24 30 V48" fill="none" stroke={`url(#${id}-cu)`} strokeWidth="6" strokeLinecap="round" />
        <circle cx="24" cy="24" r="4.2" fill={live ? '#fff5c2' : '#d8b07f'} stroke="#17332b" strokeWidth="1.2" />
        <circle cx="5" cy="24" r="2.2" fill={live ? '#fde68a' : '#8b6844'} />
        <circle cx="24" cy="43" r="2.2" fill={live ? '#fde68a' : '#8b6844'} />
      </g>
    </svg>
  );
}

/** Rotate the canonical W-S elbow drawing to align with each tile's base ports. */
function baseOffset(base: readonly [Dir, Dir]): number {
  const key = base.join('');
  if (key === 'WS') return 0;
  if (key === 'NW') return 1;
  if (key === 'NE') return 2;
  return 3; // SE
}

function LightTheBulbDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const uid = useId().replace(/:/g, '');
  const [state, setState] = useDemoState<CircuitState>(() => ({
    turns: TILES.map(t => t.start),
    power: true,
  }));
  const {energized, closed} = evaluateCircuit(state.turns);
  const isLit = state.power && closed;

  const rotate = (index: number) =>
    setState(s => ({
      ...s,
      turns: s.turns.map((t, i) => (i === index ? (t + 1) % 4 : t)),
    }));

  const scramble = () => setState({turns: [1, 0, 2, 3], power: true});

  const statusText = isLit
    ? isId
      ? 'Menyala'
      : 'Lit'
    : closed
      ? isId
        ? 'Sakelar mati'
        : 'Switch off'
      : isId
        ? 'Jalur putus'
        : 'Open loop';

  const statusVariant = isLit ? 'success' : closed ? 'warning' : 'neutral';

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-bulb" padding={0}>
        <div className={`mh-demo-bulb-board${isLit ? ' is-lit' : ''}`}>
          <svg className="mh-demo-bulb-pcb" viewBox="0 0 226 210" aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-pcb`} x1="0" y1="0" x2="1" y2="1">
                <stop className="mh-demo-bulb-pcb-1" />
                <stop offset="1" className="mh-demo-bulb-pcb-2" />
              </linearGradient>
              <radialGradient id={`${uid}-glow`}>
                <stop stopColor="#fff3b0" stopOpacity="0.95" />
                <stop offset="0.45" stopColor="#f59e0b" stopOpacity="0.38" />
                <stop offset="1" stopColor="#f59e0b" stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`${uid}-cell`} x1="0" y1="0" x2="1" y2="0">
                <stop stopColor="#7c4223" />
                <stop offset="0.3" stopColor="#e58d46" />
                <stop offset="0.65" stopColor="#b9602d" />
                <stop offset="1" stopColor="#5a2e18" />
              </linearGradient>
              <linearGradient id={`${uid}-glass`} x1="0" y1="0" x2="1" y2="1">
                <stop stopColor={isLit ? '#fffbe0' : '#dce6e9'} stopOpacity={isLit ? 0.96 : 0.7} />
                <stop offset="1" stopColor={isLit ? '#fbbf24' : '#7f9aa3'} stopOpacity={isLit ? 0.85 : 0.4} />
              </linearGradient>
            </defs>
            {/* Board surface and subtle grid traces */}
            <rect width="226" height="210" rx="10" fill={`url(#${uid}-pcb)`} />
            <path d="M0 30H226M0 60H226M0 90H226M0 120H226M0 150H226M0 180H226M32 0V210M64 0V210M96 0V210M128 0V210M160 0V210M192 0V210" stroke="#68d3b3" strokeOpacity="0.08" strokeWidth="1" />
            {/* Corner brass mounting screws */}
            {[[12, 12], [214, 12], [12, 198], [214, 198]].map(([x, y]) => (
              <g key={`${x}-${y}`}>
                <circle cx={x} cy={y} r="5" fill="#9a7241" stroke="#3c2814" strokeWidth="1" />
                <circle cx={x - 1} cy={y - 1} r="3" fill="#d9ad68" />
                <line x1={x - 2.6} y1={y} x2={x + 2.6} y2={y} stroke="#4e3418" strokeWidth="1.2" />
              </g>
            ))}
            {/* Copper rails: exact alignment to tile (0,0) center-left (61,51) and tile (1,0) center-right (165,51) */}
            <path d="M36 70 V61 Q36 51 46 51 H61" fill="none" stroke={state.power ? '#f5b041' : '#8b6844'} strokeWidth="5" strokeLinecap="round" />
            <path d="M165 51 H184 Q194 51 194 61 V82" fill="none" stroke={isLit ? '#ffd86b' : '#8b6844'} strokeWidth="5" strokeLinecap="round" />
            <path d="M194 128 V176 Q194 186 184 186 H46 Q36 186 36 176 V138" fill="none" stroke={isLit ? '#ffd86b' : '#6c5a44'} strokeWidth="4" strokeLinecap="round" strokeDasharray={isLit ? undefined : '4 3'} />
            {/* Gold contact pads around the tile bay */}
            {[[58, 51], [168, 51], [85, 79], [141, 79], [113, 51], [113, 107]].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" fill="#d9a85c" stroke="#2d2010" strokeWidth="0.8" />
            ))}
            {/* Battery cell (left) */}
            <rect x="20" y="76" width="32" height="58" rx="5" fill="#182220" stroke="#0d1715" strokeWidth="1.5" />
            <rect x="22" y="78" width="28" height="22" rx="3" fill={`url(#${uid}-cell)`} />
            <rect x="29" y="68" width="14" height="9" rx="2" fill="#e5b869" stroke="#6d471d" strokeWidth="1" />
            <path d="M36 85v8m-4-4h8" stroke="#fff7e2" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M32 122h8" stroke="#9eb3ac" strokeWidth="1.8" strokeLinecap="round" />
            {/* Recessed bay under the 2 × 2 rotatable tiles */}
            <rect x="55" y="21" width="116" height="116" rx="12" fill="#0d221c" stroke="#366c5c" strokeWidth="1.5" />
            {/* Filament bulb glow halo */}
            {isLit && <circle cx="194" cy="92" r="44" fill={`url(#${uid}-glow)`} />}
            {/* Edison filament bulb (right) */}
            <g transform="translate(194 98)">
              <rect x="-8" y="14" width="16" height="14" rx="3" fill="#c79a52" stroke="#5d3f18" strokeWidth="1" />
              <line x1="-8" y1="18" x2="8" y2="18" stroke="#6e4b1c" strokeWidth="1.2" />
              <line x1="-8" y1="22" x2="8" y2="22" stroke="#6e4b1c" strokeWidth="1.2" />
              <rect x="-5" y="28" width="10" height="4" rx="2" fill="#4f3d28" />
              <path d="M-11 14 Q-15 6 -16 -3 A16 16 0 1 1 16 -3 Q15 6 11 14 Z" fill={`url(#${uid}-glass)`} stroke={isLit ? '#fef3c7' : '#96b1ba'} strokeWidth="1.2" />
              <path d="M-4 14 V0 L0 -6 L4 0 V14" fill="none" stroke={isLit ? '#fffbe6' : '#53686f'} strokeWidth={isLit ? 2 : 1.3} strokeLinejoin="round" />
              <path d="M-9 -9 A11 11 0 0 1 -2 -14" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" />
            </g>
            {/* Subtle silkscreen legends placed clear of copper rails */}
            <text x="19" y="152" textAnchor="middle" fill="#a7e3cf" fillOpacity="0.62" fontSize="7" fontFamily="monospace" letterSpacing="0.5">+3V</text>
            <text x="171" y="152" textAnchor="middle" fill="#a7e3cf" fillOpacity="0.62" fontSize="7" fontFamily="monospace" letterSpacing="0.5">LAMP</text>
            <text x="113" y="174" textAnchor="middle" fill="#a7e3cf" fillOpacity="0.62" fontSize="8" fontFamily="monospace" letterSpacing="1.3">
              {isLit ? 'LOOP CLOSED · ON' : 'LOOP OPEN · PCB'}
            </text>
          </svg>
          {isLit && <span className="mh-demo-bulb-halo" data-gallery-loop="glow" aria-hidden="true" />}
          {/* Interactive 2 × 2 rotatable trace tiles built with real ClickableCard */}
          <div className="mh-demo-bulb-grid" role="group" aria-label={isId ? 'Jalur papan sirkuit' : 'Circuit trace tiles'}>
            {TILES.map((tile, i) => {
              const live = state.power && energized.has(i);
              return (
                <ClickableCard
                  key={tile.id}
                  padding={0}
                  variant="transparent"
                  label={isId ? `Putar jalur ${i + 1}` : `Rotate trace ${i + 1}`}
                  className="mh-demo-bulb-slot"
                  onClick={() => rotate(i)}
                >
                  <TraceGlyph turns={baseOffset(tile.base) + state.turns[i]} live={live} />
                  <RotateCw size={10} className="mh-demo-bulb-spin" aria-hidden="true" />
                </ClickableCard>
              );
            })}
          </div>
        </div>
        <div className="mh-demo-bulb-side">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Sirkuit' : 'Circuit'}
            </Heading>
            <InfoTip
              size="xsm"
              label={isId ? 'Tentang sirkuit' : 'About circuits'}
              content={
                isId
                  ? 'Arus mengalir saat semua jalur dari baterai ke bohlam terhubung rapat.'
                  : 'Current flows only when every trace closes the path from cell to bulb.'
              }
            />
          </div>
          <div className="mh-demo-bulb-status">
            <StatusDot variant={statusVariant} isPulsing={isLit} label={statusText} />
            <Badge variant={statusVariant} label={statusText} />
          </div>
          <Text size="xsm" color="secondary">
            {isLit
              ? isId
                ? 'Arus mengalir penuh.'
                : 'Closed path energized.'
              : closed
                ? isId
                  ? 'Nyalakan sakelar.'
                  : 'Flip power switch on.'
                : isId
                  ? 'Ketuk ubin untuk memutar.'
                  : 'Tap a tile to rotate.'}
          </Text>
          <Switch
            label={isId ? 'Sakelar' : 'Power'}
            value={state.power}
            onChange={power => setState(s => ({...s, power}))}
          />
          <Button
            variant="secondary"
            size="sm"
            width="100%"
            label={isId ? 'Acak jalur' : 'Scramble'}
            icon={<Shuffle size={14} />}
            onClick={scramble}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const lightTheBulb: GalleryDemoDefinition = {
  id: 'light-the-bulb',
  collection: 'play',
  title: {id: 'Nyalakan bohlam', en: 'Light the bulb'},
  subtitle: {id: 'Putar jalur agar arus mengalir', en: 'Rotate traces to close the loop'},
  idea: {
    id: 'Teka-teki sirkuit mini untuk memutar jalur papan listrik dan menyalakan sakelar sampai bohlam berpijar',
    en: 'A miniature circuit puzzle where you rotate board traces and flip a switch to light a bulb',
  },
  components: ['clickable-card', 'status-dot', 'switch', 'info-tip', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'glow',
      duration: 2800,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'scale(0.95)', opacity: 0.65},
        {transform: 'scale(1.08)', opacity: 1},
        {transform: 'scale(0.95)', opacity: 0.65},
      ],
    },
  ],
  Demo: LightTheBulbDemo,
};
