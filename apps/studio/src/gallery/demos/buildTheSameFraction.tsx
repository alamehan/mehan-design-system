import React, {useId} from 'react';
import {Badge, Button, Heading, NumberInput, Text} from '@astryxdesign/core';
import {Shuffle} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Fruit = 'orange' | 'lemon' | 'lime' | 'grapefruit';

/** Each pair: a shaded fraction on the first fruit, and how many wedges the second one has. */
const PAIRS: ReadonlyArray<{shaded: number; of: number; wedges: number; first: Fruit; second: Fruit}> = [
  {shaded: 3, of: 4, wedges: 8, first: 'orange', second: 'lemon'},
  {shaded: 1, of: 3, wedges: 6, first: 'lime', second: 'grapefruit'},
  {shaded: 2, of: 5, wedges: 10, first: 'grapefruit', second: 'orange'},
];

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** A fraction in lowest terms. */
export function simplify(top: number, bottom: number): readonly [number, number] {
  if (top === 0) return [0, 1];
  const d = gcd(top, bottom);
  return [top / d, bottom / d];
}

export function isSameFraction(a: number, b: number, c: number, d: number) {
  return a * d === b * c;
}

interface FractionState {
  pair: number;
  shaded: number;
}

/** A citrus slice seen from above: peel, pith and juicy wedges, `shaded` of them lit. */
function CitrusWheel({fruit, wedges, shaded}: {fruit: Fruit; wedges: number; shaded: number}) {
  const k = useId().replace(/:/g, '');
  const flesh = `citrus-flesh-${k}`;
  const peel = `citrus-peel-${k}`;
  const p = (a: number, r: number) => `${(50 + Math.cos(a) * r).toFixed(2)} ${(50 + Math.sin(a) * r).toFixed(2)}`;
  // A wedge with a rounded outer edge and a narrow tip toward the core.
  const wedge = (i: number) => {
    const gap = 0.07;
    const a0 = (i / wedges) * Math.PI * 2 - Math.PI / 2 + gap;
    const a1 = ((i + 1) / wedges) * Math.PI * 2 - Math.PI / 2 - gap;
    const mid = (a0 + a1) / 2;
    const r = 35;
    return `M${p(mid, 4)}L${p(a0, r - 3)}Q${p(a0 + 0.02, r + 0.6)} ${p(a0 + 0.12, r)}A${r} ${r} 0 0 1 ${p(a1 - 0.12, r)}Q${p(a1 - 0.02, r + 0.6)} ${p(a1, r - 3)}Z`;
  };
  // Juice vesicles: small teardrops that fan out from the core within each wedge.
  const vesicles = (i: number) => {
    const span = (Math.PI * 2) / wedges;
    const start = (i / wedges) * Math.PI * 2 - Math.PI / 2;
    const out: React.ReactElement[] = [];
    for (const [r, n] of [
      [13, 1],
      [21, 2],
      [29, 3],
    ] as const) {
      for (let j = 0; j < n; j++) {
        const a = start + span * ((j + 1) / (n + 1));
        const [x, y] = [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
        out.push(
          <ellipse key={`${r}-${j}`} cx={x} cy={y} rx="1.1" ry={r / 9} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} className="mh-demo-citrus-vesicle" />,
        );
      }
    }
    return out;
  };
  return (
    <svg className={`mh-demo-citrus mh-demo-citrus-${fruit}`} viewBox="0 0 100 108" aria-hidden="true">
      <defs>
        <radialGradient id={flesh} cx="50" cy="50" r="36" gradientUnits="userSpaceOnUse">
          <stop offset=".1" className="mh-demo-citrus-flesh-1" />
          <stop offset="1" className="mh-demo-citrus-flesh-2" />
        </radialGradient>
        <linearGradient id={peel} x1="0" x2="1" y1="0" y2="1">
          <stop className="mh-demo-citrus-peel-1" />
          <stop offset="1" className="mh-demo-citrus-peel-2" />
        </linearGradient>
      </defs>
      <circle cx="53" cy="57" r="46" className="mh-demo-citrus-shadow" />
      <circle cx="50" cy="54" r="46" fill={`url(#${peel})`} />
      <circle cx="50" cy="54" r="46" fill="#753515" opacity=".24" />
      <circle cx="50" cy="50" r="46" fill={`url(#${peel})`} />
      {Array.from({length: 22}, (_, i) => {
        const a = i * 1.71;
        return <circle key={i} cx={50 + Math.cos(a) * 43.6} cy={50 + Math.sin(a) * 43.6} r=".75" className="mh-demo-citrus-pore" />;
      })}
      <circle cx="50" cy="50" r="40.5" className="mh-demo-citrus-pith" />
      {Array.from({length: wedges}, (_, i) => (
        <g key={i} className={i < shaded ? 'mh-demo-citrus-wedge is-lit' : 'mh-demo-citrus-wedge'}>
          <path d={wedge(i)} fill={i < shaded ? `url(#${flesh})` : '#ab826a'} />
          {i < shaded && vesicles(i)}
        </g>
      ))}
      <circle cx="50" cy="50" r="3.4" className="mh-demo-citrus-pith" />
      <path d="M16 38A36 36 0 0 1 36 16" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function BuildTheSameFractionDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<FractionState>(() => ({pair: 0, shaded: 2}));
  const pair = PAIRS[state.pair];
  const same = isSameFraction(pair.shaded, pair.of, state.shaded, pair.wedges);
  const [top, bottom] = simplify(state.shaded, pair.wedges);
  const isReduced = top !== state.shaded;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-fraction" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Samakan pecahan' : 'Match the fraction'}
          </Heading>
          <Badge
            variant={same ? 'success' : 'neutral'}
            label={same ? (isId ? 'Sama besar' : 'Equal') : isId ? 'Belum sama' : 'Not equal yet'}
          />
        </div>
        <div className="mh-demo-fraction-board">
          <svg className="mh-demo-fraction-wood" viewBox="0 0 388 114" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({length: 16}, (_, i) => (
              <path key={i} d={`M0 ${i * 8}q70 -8 164 0t224 0`} fill="none" stroke="#743522" strokeWidth={i % 5 === 0 ? 2 : .75} opacity=".16" />
            ))}
            <path d="M0 0H67L32 114H0ZM78 0H88L53 114H43Z" fill="#fffcce" opacity=".26" />
            <g transform="translate(354 86) rotate(-36)">
              <path d="M0 1Q-45 5 -38 -26Q-3 -30 0 1" fill="#256745" />
              <path d="M0 1Q12 -26 34 -20Q27 7 0 1" fill="#519941" />
              <path d="M-30 -20L0 1 25 -14" fill="none" stroke="#a4cb78" />
            </g>
            {[14, 26, 41, 344, 360].map((x, i) => (
              <circle key={x} cx={x} cy={24 + (i * 23) % 66} r={2 + i % 3} fill="#fff5d5" fillOpacity=".52" stroke="#85451d" strokeOpacity=".22" />
            ))}
          </svg>
          <div className="mh-demo-fraction-fruit">
            <CitrusWheel fruit={pair.first} wedges={pair.of} shaded={pair.shaded} />
            <span className="mh-demo-fraction-mint" data-gallery-loop="mint" aria-hidden="true">
              <i />
              <i />
            </span>
            <Text weight="bold" hasTabularNumbers>
              {pair.shaded}/{pair.of}
            </Text>
          </div>
          <span className={same ? 'mh-demo-fraction-sign is-same' : 'mh-demo-fraction-sign'} aria-hidden="true">
            {same ? '=' : '≠'}
          </span>
          <div className="mh-demo-fraction-fruit">
            <CitrusWheel fruit={pair.second} wedges={pair.wedges} shaded={state.shaded} />
            <Text weight="bold" hasTabularNumbers>
              {state.shaded}/{pair.wedges}
              {isReduced && same ? ` = ${top}/${bottom}` : ''}
            </Text>
          </div>
        </div>
        <div className="mh-demo-row mh-demo-fraction-controls">
          <Text size="sm" weight="bold">
            {isId ? 'Arsir' : 'Shade'}
          </Text>
          <NumberInput
            label={isId ? 'Juring diarsir' : 'Shaded wedges'}
            isLabelHidden
            size="sm"
            min={0}
            max={pair.wedges}
            step={1}
            width={92}
            value={state.shaded}
            onChange={value => setState(s => ({...s, shaded: Math.max(0, Math.min(PAIRS[s.pair].wedges, Math.round(value ?? 0)))}))}
          />
          <Text size="sm" color="secondary">
            {isId ? 'juring' : 'wedges'}
          </Text>
          <span className="mh-demo-fraction-spacer" />
          <Button
            variant="secondary"
            size="sm"
            label={isId ? 'Pasangan lain' : 'Another pair'}
            icon={<Shuffle size={14} />}
            onClick={() => setState(s => ({pair: (s.pair + 1) % PAIRS.length, shaded: 1}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const buildTheSameFraction: GalleryDemoDefinition = {
  id: 'build-the-same-fraction',
  collection: 'play',
  title: {id: 'Samakan pecahan', en: 'Match the fraction'},
  subtitle: {id: 'Arsir juring sampai sama besar', en: 'Shade wedges until both match'},
  idea: {
    id: 'Permainan pecahan senilai dengan irisan jeruk yang juringnya diarsir sampai sama besar',
    en: 'An equivalent fractions game with citrus slices whose wedges you shade until they match',
  },
  components: ['number-input', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'mint',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(-7deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: BuildTheSameFractionDemo,
};
