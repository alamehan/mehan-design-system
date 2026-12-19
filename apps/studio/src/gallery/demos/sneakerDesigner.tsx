import React, {useId} from 'react';
import {Button, Heading, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {ColorSwatch} from '@mehan/astryx';
import {Check, ShoppingBag} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type View = 'side' | 'heel';

/** Colorways of the fictional shoe (illustration colors, not kit tokens). */
const COLORWAYS: ReadonlyArray<{
  label: {id: string; en: string};
  upper: string;
  accent: string;
  sole: string;
  lace: string;
}> = [
  {label: {id: 'Jeruk', en: 'Citrus'}, upper: '#f5f2ea', accent: '#efb227', sole: '#3c4a3a', lace: '#efb227'},
  {label: {id: 'Laguna', en: 'Lagoon'}, upper: '#e6f0f3', accent: '#2e8c9a', sole: '#ecdcc0', lace: '#1f5f69'},
  {label: {id: 'Bara', en: 'Ember'}, upper: '#2d2d35', accent: '#e05a3d', sole: '#f1ede4', lace: '#f1ede4'},
];

type Colorway = (typeof COLORWAYS)[number];

/** The upper, heel on the left and toe on the right, with a raised collar and tongue. */
const UPPER = 'M46 104Q38 72 58 52L78 34Q90 28 100 36L108 32Q118 26 124 34L140 58Q190 66 232 80Q258 88 262 104Z';

/** The plinth the shoe stands on. */
function Plinth() {
  return (
    <svg className="mh-demo-sneaker-plinth" viewBox="0 0 300 140" aria-hidden="true">
      <ellipse cx="150" cy="124" rx="118" ry="13" fill="#e8b93e" />
      <ellipse cx="150" cy="119" rx="118" ry="13" fill="#ffd86b" />
      <ellipse cx="150" cy="117" rx="96" ry="8" fill="#ffe49a" />
    </svg>
  );
}

function SideView({c}: {c: Colorway}) {
  const mesh = `sneaker-mesh-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 300 140" aria-hidden="true">
      <defs>
        <pattern id={mesh} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.1" fill="#000" opacity=".12" />
        </pattern>
      </defs>
      <ellipse cx="150" cy="117" rx="104" ry="6" fill="#000" opacity=".16" />
      <path d={UPPER} fill={c.upper} />
      <path d={UPPER} fill={`url(#${mesh})`} />
      <path d="M46 104Q40 76 54 58L72 66Q64 86 70 104Z" fill={c.accent} />
      <path d="M96 100Q124 74 176 72Q222 74 246 90Q252 96 252 102Q190 92 130 104Z" fill={c.accent} />
      <path d="M226 82Q250 86 258 98L262 104H232Q236 92 226 82Z" fill={c.accent} opacity=".7" />
      <path d="M40 104H264Q270 104 268 110L264 116Q262 120 254 120H50Q40 120 40 112Z" fill={c.sole} />
      <path d="M42 114H266" stroke="#000" strokeWidth="1.4" opacity=".16" />
      {[0, 1, 2, 3, 4].map(i => (
        <path
          key={i}
          d={`M${118 + i * 14} ${44 + i * 5.4}L${132 + i * 14} ${46 + i * 5.4}`}
          stroke={c.lace}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      ))}
      <path d="M60 50L78 34Q90 28 100 36L96 44Q86 38 76 46Z" fill={c.accent} />
      <path d="M104 36Q110 26 120 30L136 56Q126 54 118 46Z" fill={c.upper} stroke="#000" strokeOpacity=".08" />
    </svg>
  );
}

function LaceTip({c}: {c: Colorway}) {
  return (
    <svg viewBox="0 0 300 140" aria-hidden="true">
      <path d="M118 45Q108 56 110 70" fill="none" stroke={c.lace} strokeWidth="3" strokeLinecap="round" />
      <path d="M110 70L109 78" stroke={c.sole} strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  );
}

function HeelView({c}: {c: Colorway}) {
  return (
    <svg viewBox="0 0 300 140" aria-hidden="true">
      <ellipse cx="150" cy="117" rx="46" ry="5" fill="#000" opacity=".16" />
      <path d="M122 106Q113 70 118 44Q121 30 150 29Q179 30 182 44Q187 70 178 106Z" fill={c.upper} />
      <ellipse cx="150" cy="38" rx="25" ry="7" fill="#2b2b30" />
      <path d="M121 106Q116 86 121 74Q150 86 179 74Q184 86 179 106Z" fill={c.accent} />
      <rect x="143" y="20" width="14" height="26" rx="5" fill={c.accent} />
      <circle cx="150" cy="28" r="2.6" fill={c.upper} />
      <path d="M115 104H185Q191 104 190 110L188 118Q187 122 179 122H121Q113 122 112 118L110 110Q109 104 115 104Z" fill={c.sole} />
      <path d="M111 116H189" stroke="#000" strokeWidth="1.4" opacity=".16" />
    </svg>
  );
}

interface SneakerState {
  colorway: number;
  view: View;
  inBag: boolean;
}

function SneakerDesignerDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<SneakerState>(() => ({colorway: 0, view: 'side', inBag: false}));
  const c = COLORWAYS[state.colorway];
  const viewLabel = state.view === 'side' ? (isId ? 'tampak samping' : 'side view') : isId ? 'tampak tumit' : 'heel view';

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-sneaker">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-stack-tight">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              Trail Runner 02
            </Heading>
            <Text size="sm" color="secondary">
              {isId ? 'Rancang sendiri · Rp 1.290.000' : 'Made to order · $129'}
            </Text>
          </div>
          <SegmentedControl
            label={isId ? 'Tampilan' : 'View'}
            size="sm"
            value={state.view}
            onChange={value => setState(s => ({...s, view: value as View}))}
          >
            <SegmentedControlItem value="side" label={isId ? 'Samping' : 'Side'} />
            <SegmentedControlItem value="heel" label={isId ? 'Tumit' : 'Heel'} />
          </SegmentedControl>
        </div>
        <div
          className="mh-demo-sneaker-stage"
          role="img"
          aria-label={`Trail Runner 02, ${c.label[lang]}, ${viewLabel}`}
        >
          <Plinth />
          {state.view === 'side' ? <SideView c={c} /> : <HeelView c={c} />}
          {state.view === 'side' && (
            <span className="mh-demo-sneaker-tip" data-gallery-loop="lace-tip">
              <LaceTip c={c} />
            </span>
          )}
        </div>
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row mh-demo-sneaker-colors" role="group" aria-label={isId ? 'Warna' : 'Colorway'}>
            {COLORWAYS.map((way, i) => (
              <ColorSwatch
                key={way.accent}
                color={way.accent}
                label={way.label[lang]}
                size="sm"
                isSelected={state.colorway === i}
                onSelect={() => setState(s => ({...s, colorway: i, inBag: false}))}
              />
            ))}
            <Text size="sm" weight="bold">
              {c.label[lang]}
            </Text>
          </div>
          <Button
            variant={state.inBag ? 'secondary' : 'primary'}
            size="sm"
            label={state.inBag ? (isId ? 'Ada di tas' : 'In your bag') : isId ? 'Tambah ke tas' : 'Add to bag'}
            icon={state.inBag ? <Check size={14} /> : <ShoppingBag size={14} />}
            onClick={() => setState(s => ({...s, inBag: !s.inBag}))}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const sneakerDesigner: GalleryDemoDefinition = {
  id: 'sneaker-designer',
  collection: 'commerce',
  title: {id: 'Rancang sepatu', en: 'Sneaker studio'},
  subtitle: {id: 'Pilih warna, lihat dari dua sisi', en: 'Pick a colorway, see two views'},
  idea: {
    id: 'Toko sepatu yang memungkinkan pembeli merancang warna sepatunya dan melihatnya dari samping dan belakang',
    en: 'A sneaker shop where buyers design a colorway and see the shoe from the side and the heel',
  },
  components: ['segmented-control', 'color-swatch', 'button', 'card'],
  loops: [
    {
      target: 'lace-tip',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(9deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: SneakerDesignerDemo,
};
