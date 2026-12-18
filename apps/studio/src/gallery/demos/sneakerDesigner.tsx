import React from 'react';
import {Button, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {ColorSwatch} from '@mehan/astryx';
import {Check, ShoppingBag} from 'lucide-react';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Part = 'upper' | 'sole' | 'laces';

interface SneakerState {
  part: Part;
  colors: Record<Part, string>;
  added: boolean;
}

/** Material colours a buyer can pick, not interface colours. */
const MATERIALS = [
  {color: 'oklch(0.7 0.16 30)', label: {id: 'Koral', en: 'Coral'}},
  {color: 'oklch(0.86 0.15 105)', label: {id: 'Jeruk nipis', en: 'Lime'}},
  {color: 'oklch(0.8 0.1 170)', label: {id: 'Mint', en: 'Mint'}},
  {color: 'oklch(0.34 0.04 262)', label: {id: 'Tinta', en: 'Ink'}},
  {color: 'oklch(0.96 0.01 90)', label: {id: 'Awan', en: 'Cloud'}},
] as const;

function Sneaker({colors}: {colors: Record<Part, string>}) {
  const shade = (amount: number) => ({fill: `color-mix(in oklab, ${colors.upper} ${amount}%, black)`});
  return (
    <svg viewBox="0 0 220 150" aria-hidden="true">
      <circle cx="112" cy="72" r="60" fill="oklch(0.9 0.1 100)" opacity="0.75" />
      <ellipse cx="114" cy="132" rx="94" ry="8" fill="oklch(0.3 0.03 260)" opacity="0.16" />
      {/* Upper, heel counter, tongue and toe cap */}
      <path
        d="M20 112 L22 70 C22 58 32 52 44 54 L58 62 C66 56 74 46 86 42 L96 40 C100 52 110 60 124 64 C156 70 190 82 204 96 C210 102 212 108 212 112 Z"
        fill={colors.upper}
      />
      <path d="M20 112 L22 76 C32 78 40 88 42 112 Z" style={shade(78)} />
      <path d="M84 43 L94 34 C99 31 105 34 104 40 L98 50 Z" style={shade(88)} />
      <path d="M178 80 C194 86 206 96 210 106 L212 112 L172 112 C170 100 172 90 178 80 Z" style={shade(82)} />
      <path d="M56 98 C92 84 132 86 176 100" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
      {/* Laces cross the throat of the shoe */}
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i}>
          <circle cx={98 + i * 9} cy={42 + i * 5} r="1.6" fill="oklch(0.3 0.03 260)" opacity="0.5" />
          <path
            d={`M${98 + i * 9} ${42 + i * 5} L${90 + i * 9} ${54 + i * 5}`}
            stroke={colors.laces}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </g>
      ))}
      {/* Midsole and outsole */}
      <path d="M16 110 L212 110 Q216 122 202 126 L30 126 Q16 126 16 116 Z" fill={colors.sole} />
      <path d="M18 121 L210 121" stroke="oklch(0.3 0.03 260)" strokeWidth="1.4" opacity="0.25" />
    </svg>
  );
}

function SneakerDesignerDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<SneakerState>(() => ({
    part: 'upper',
    colors: {upper: MATERIALS[0].color, sole: MATERIALS[4].color, laces: MATERIALS[3].color},
    added: false,
  }));

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-sneaker">
        <div className="mh-demo-sneaker-art">
          <Sneaker colors={state.colors} />
          <span
            className="mh-demo-sneaker-lace"
            style={{background: state.colors.laces}}
            data-gallery-loop="lace"
            aria-hidden="true"
          />
        </div>
        <div className="mh-demo-sneaker-side">
          <div className="mh-demo-stack-tight">
            <Text size="lg" weight="bold">
              Aero Lari
            </Text>
            <Text size="sm" color="secondary" hasTabularNumbers>
              {isId ? 'Rp1.290.000' : '$79'}
            </Text>
          </div>
          <SegmentedControl
            label={isId ? 'Bagian sepatu' : 'Shoe part'}
            size="sm"
            layout="fill"
            value={state.part}
            onChange={value => setState(s => ({...s, part: value as Part}))}
          >
            <SegmentedControlItem value="upper" label={isId ? 'Badan' : 'Upper'} />
            <SegmentedControlItem value="sole" label={isId ? 'Sol' : 'Sole'} />
            <SegmentedControlItem value="laces" label={isId ? 'Tali' : 'Laces'} />
          </SegmentedControl>
          <div className="mh-demo-swatches" role="group" aria-label={isId ? 'Warna bahan' : 'Material colour'}>
            {MATERIALS.map(m => (
              <ColorSwatch
                key={m.color}
                color={m.color}
                label={m.label[lang]}
                size="sm"
                shape="circle"
                isSelected={state.colors[state.part] === m.color}
                onSelect={color =>
                  setState(s => ({...s, added: false, colors: {...s.colors, [s.part]: color}}))
                }
              />
            ))}
          </div>
          <Button
            variant="primary"
            size="sm"
            width="100%"
            label={state.added ? (isId ? 'Ada di tas' : 'In your bag') : isId ? 'Tambah ke tas' : 'Add to bag'}
            icon={state.added ? <Check size={14} /> : <ShoppingBag size={14} />}
            onClick={() => setState(s => ({...s, added: true}))}
          />
        </div>
      </div>
    </div>
  );
}

export const sneakerDesigner: GalleryDemoDefinition = {
  id: 'sneaker-designer',
  collection: 'commerce',
  title: {id: 'Desain sneaker', en: 'Sneaker designer'},
  subtitle: {id: 'Warnai tiap bagian sepatu', en: 'Colour each part of the shoe'},
  idea: {
    id: 'Toko sepatu yang membiarkan pembeli mewarnai badan, sol, dan tali sneaker sebelum membeli',
    en: 'A shoe store that lets buyers colour the upper, sole and laces of a sneaker before buying',
  },
  components: ['segmented-control', 'color-swatch', 'button', 'card'],
  loops: [
    {
      target: 'lace',
      duration: 2800,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(-10deg)'}, {transform: 'rotate(12deg)'}, {transform: 'rotate(-10deg)'}],
    },
  ],
  Demo: SneakerDesignerDemo,
};
