import React, {useId, useRef} from 'react';
import {Button, Heading, SegmentedControl, SegmentedControlItem, Slider} from '@astryxdesign/core';
import {Download} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Sky = 'dawn' | 'dusk' | 'night';

/** Illustration palettes: sky top, sky bottom, sun, haze, far, near and front ridges. */
const PALETTES: Record<Sky, readonly [string, string, string, string, string, string, string]> = {
  dawn: ['#829cea', '#ffceae', '#fff8cb', '#fff4da', '#a286b2', '#6368a9', '#283574'],
  dusk: ['#ff7857', '#ffda87', '#fff6ce', '#ffeaa5', '#ec714a', '#983952', '#431b43'],
  night: ['#17254d', '#8377d1', '#f8f1e3', '#d2bfee', '#6662aa', '#334586', '#142249'],
};

const RIDGES =
  'M0 109L39 88 96 102 148 66 194 96 229 82 270 109 295 116 335 94 375 107 405 88 442 108 477 97 527 115 560 91 606 116 650 73 690 99 752 74 820 106V280H0Z';
const PINE = 'M0 -36L-8 -15H-5L-12 -2H-8L-16 12H-3V38H3V12H16L8 -2H12L5 -15H8Z';
/** Three birds; drawn in their own layer so the preview can move them gently. */
const BIRDS = 'M272 48q8 -1 13 6q5 -8 13 -8M304 29q5 -1 10 4q4 -6 9 -5M336 57q5 -2 10 3q4 -5 10 -6';

/** Two stands of pines follow the near hills; positions are fixed so every visit matches. */
const PINES = Array.from({length: 74}, (_, i) => {
  const x = i < 37 ? i * 7 : 820 - (i - 37) * 5.4;
  const y = i < 37 ? 146 + 0.17 * x + 0.00026 * x * x : 143 + 0.31 * (820 - x) + 0.00075 * (820 - x) ** 2;
  return {x, y, scale: (16 + ((i * 97) % 44)) / 60};
});

/** Stars scattered by the R2 sequence: even cover with no rows or clumps. */
const STARS = Array.from({length: 50}, (_, i) => ({
  x: ((i * 0.7548777 + 0.31) % 1) * 815,
  y: ((i * 0.5698403 + 0.17) % 1) * 104,
  r: 0.9 + (i % 3) * 0.35,
  opacity: 0.45 + (i % 4) * 0.13,
}));

interface VistaState {
  sky: Sky;
  height: number;
}

const Landscape = React.forwardRef<SVGSVGElement, {sky: Sky; height: number; label: string}>(
  function Landscape({sky, height, label}, ref) {
    const gradient = `vista-sky-${useId().replace(/:/g, '')}`;
    const [from, to, sun, haze, far, near, front] = PALETTES[sky];
    const sunY = 85 - height * 0.49 + 10;
    return (
      <svg
        ref={ref}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 820 280"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={label}
      >
        <defs>
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor={from} />
            <stop offset=".58" stopColor={to} />
          </linearGradient>
        </defs>
        <rect width="820" height="280" fill={`url(#${gradient})`} />
        {sky === 'night' &&
          STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="white" opacity={s.opacity} />)}
        <circle fill={sun} cx="517" cy={sunY} r="64" opacity=".14" />
        <circle fill={sun} cx="517" cy={sunY} r="46" />
        <path fill={haze} opacity=".5" d="M43 63h176l-54-7h-61zm539-9h130l-28-7h-43zM346 95h230l-74-8h-84z" />
        <path d={RIDGES} fill={far} />
        <path fill={near} d="M0 112Q105 82 226 128T435 140Q511 114 588 126L695 93 820 121V280H0Z" />
        <path fill={front} opacity=".6" d="M0 111L137 143 223 169 372 162 460 148 598 157 760 124 820 117V280H0Z" />
        <path fill={haze} d="M467 149Q678 173 457 186T591 222Q694 231 564 280H349Q692 223 407 205T470 173Q591 164 467 149" />
        <path fill={front} d="M0 150Q195 173 301 222T472 280H0ZM820 141Q657 193 563 280H820Z" />
        <g fill={front}>
          {PINES.map((p, i) => (
            <path key={i} transform={`translate(${p.x},${p.y}) scale(${p.scale})`} d={PINE} />
          ))}
        </g>
      </svg>
    );
  },
);

function WallpaperStudioDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const artRef = useRef<SVGSVGElement | null>(null);
  const [state, setState] = useDemoState<VistaState>(() => ({sky: 'dusk', height: 30}));
  const isNight = state.sky === 'night';
  const birdColor = PALETTES[state.sky][6];

  /** Saves the landscape, birds included, as an editable vector file. */
  const save = () => {
    const svg = artRef.current;
    if (!svg) return;
    const copy = svg.cloneNode(true) as SVGSVGElement;
    const birds = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    birds.setAttribute('d', BIRDS);
    birds.setAttribute('fill', 'none');
    birds.setAttribute('stroke', birdColor);
    birds.setAttribute('stroke-width', '3');
    birds.setAttribute('stroke-linecap', 'round');
    copy.appendChild(birds);
    const url = URL.createObjectURL(new Blob([copy.outerHTML], {type: 'image/svg+xml;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = `landscape-${state.sky}.svg`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-vista">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Pemandangan' : 'Landscape'}
          </Heading>
          <SegmentedControl
            label={isId ? 'Waktu' : 'Time of day'}
            size="sm"
            value={state.sky}
            onChange={value => setState(s => ({...s, sky: value as Sky}))}
          >
            <SegmentedControlItem value="dawn" label={isId ? 'Fajar' : 'Dawn'} />
            <SegmentedControlItem value="dusk" label={isId ? 'Senja' : 'Dusk'} />
            <SegmentedControlItem value="night" label={isId ? 'Malam' : 'Night'} />
          </SegmentedControl>
        </div>
        <div className="mh-demo-vista-art">
          <Landscape
            ref={artRef}
            sky={state.sky}
            height={state.height}
            label={isId ? 'Pemandangan gunung berlapis' : 'Layered mountain landscape'}
          />
          <span className="mh-demo-vista-birds" data-gallery-loop="birds" aria-hidden="true">
            <svg viewBox="268 24 96 40">
              <path d={BIRDS} fill="none" stroke={birdColor} strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
        </div>
        <Slider
          label={isNight ? (isId ? 'Tinggi bulan' : 'Moon height') : isId ? 'Tinggi matahari' : 'Sun height'}
          min={0}
          max={100}
          valueDisplay="text"
          formatValue={value => `${value}%`}
          value={state.height}
          onChange={(value: number) => setState(s => ({...s, height: value}))}
        />
        {mode === 'live' && (
          <Button
            variant="primary"
            size="sm"
            width="100%"
            label={isId ? 'Simpan wallpaper' : 'Save wallpaper'}
            icon={<Download size={14} />}
            onClick={save}
          />
        )}
      </DemoCard>
    </div>
  );
}

export const wallpaperStudio: GalleryDemoDefinition = {
  id: 'wallpaper-studio',
  collection: 'creative',
  title: {id: 'Studio wallpaper', en: 'Wallpaper studio'},
  subtitle: {id: 'Pemandangan berlapis', en: 'Layered landscape'},
  idea: {
    id: 'Aplikasi pembuat wallpaper pemandangan dengan pilihan waktu dan tinggi matahari yang bisa disimpan sebagai SVG',
    en: 'A landscape wallpaper maker with a time of day and sun height that saves as an SVG file',
  },
  components: ['segmented-control', 'slider', 'button', 'card'],
  loops: [
    {
      target: 'birds',
      duration: 5200,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translate(0, 0)'}, {transform: 'translate(5px, -3px)'}, {transform: 'translate(0, 0)'}],
    },
  ],
  Demo: WallpaperStudioDemo,
};
