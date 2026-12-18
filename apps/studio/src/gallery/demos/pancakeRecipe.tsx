import React from 'react';
import {Badge, NumberInput, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Unit = 'cup' | 'spoon';

interface PancakeState {
  servings: number;
  unit: Unit;
}

/** The recipe as written, for four servings. */
const BASE_SERVINGS = 4;
const TABLESPOONS_PER_CUP = 16;
const MAX_LAYERS = 7;

const INGREDIENTS = [
  {key: 'flour', cups: 1.5, label: {id: 'Tepung terigu', en: 'Flour'}},
  {key: 'milk', cups: 1.25, label: {id: 'Susu', en: 'Milk'}},
  {key: 'sugar', cups: 0.25, label: {id: 'Gula', en: 'Sugar'}},
] as const;

/** Food colours of the illustration, not interface colours. */
const PANCAKE = 'oklch(0.8 0.11 72)';
const PANCAKE_RIM = 'oklch(0.64 0.12 58)';
const BUTTER = 'oklch(0.94 0.1 98)';
const SYRUP = 'oklch(0.5 0.12 48)';
const BERRY = 'oklch(0.42 0.12 275)';

/** Rounds to the nearest quarter and writes it the way a cook would: "1 ½". */
function friendlyCups(cups: number): string {
  const quarters = Math.max(1, Math.round(cups * 4));
  const whole = Math.floor(quarters / 4);
  const fraction = ['', '¼', '½', '¾'][quarters % 4];
  if (whole === 0) return fraction;
  return fraction === '' ? String(whole) : `${whole} ${fraction}`;
}

/** Height of one pancake in the stack, in illustration units. */
const LAYER_STEP = 14;

/** The y of the bottom pancake, keeping the stack centred whatever its height. */
const stackBase = (layers: number) => 112 + ((layers - 1) * LAYER_STEP) / 2;
/** The y of the top pancake. */
const stackTop = (layers: number) => stackBase(layers) - (layers - 1) * LAYER_STEP;

function PancakeStack({layers}: {layers: number}) {
  const base = stackBase(layers);
  const top = stackTop(layers);
  return (
    <svg viewBox="0 0 168 200" aria-hidden="true">
      <circle cx="84" cy="100" r="74" style={{fill: 'var(--color-background-card)'}} opacity="0.7" />
      <ellipse cx="84" cy={base + 16} rx="78" ry="13" style={{fill: 'var(--color-background-card)'}} />
      <ellipse cx="84" cy={base + 14} rx="66" ry="9" style={{fill: 'var(--color-border)'}} />
      {Array.from({length: layers}, (_, i) => {
        const y = base - i * LAYER_STEP;
        return (
          <g key={i}>
            <ellipse cx="84" cy={y + 4} rx="62" ry="12" fill={PANCAKE_RIM} />
            <ellipse cx="84" cy={y} rx="62" ry="11" fill={PANCAKE} />
          </g>
        );
      })}
      <path
        d={`M34 ${top - 2} C52 ${top - 9} 116 ${top - 9} 134 ${top - 2} C132 ${top + 8} 124 ${top + 6} 122 ${top + 18} C120 ${top + 24} 113 ${top + 22} 113 ${top + 11} C104 ${top + 9} 70 ${top + 11} 58 ${top + 7} C52 ${top + 15} 44 ${top + 13} 34 ${top - 2} Z`}
        fill={SYRUP}
        opacity="0.88"
      />
      <rect x="73" y={top - 16} width="22" height="13" rx="3" fill={BUTTER} />
      <rect x="76" y={top - 15} width="9" height="3" rx="1.5" fill="white" opacity="0.7" />
      <circle cx="56" cy={top - 5} r="4.5" fill={BERRY} />
      <circle cx="108" cy={top - 4} r="4" fill={BERRY} />
      <circle cx="116" cy={top - 8} r="3.5" fill={BERRY} />
    </svg>
  );
}

function PancakeRecipeDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PancakeState>(() => ({servings: 4, unit: 'cup'}));
  const scale = state.servings / BASE_SERVINGS;
  const layers = Math.min(MAX_LAYERS, Math.max(1, state.servings));
  const eggs = Math.max(1, Math.round(scale));

  const amount = (cups: number) =>
    state.unit === 'cup'
      ? `${friendlyCups(cups * scale)} ${isId ? 'gelas' : 'cups'}`
      : `${Math.max(1, Math.round(cups * scale * TABLESPOONS_PER_CUP))} ${isId ? 'sdm' : 'tbsp'}`;

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-pancake">
        <div className="mh-demo-pancake-art">
          <PancakeStack layers={layers} />
          <span
            className="mh-demo-pancake-bead"
            style={{top: stackTop(layers) + 20}}
            data-gallery-loop="syrup"
            aria-hidden="true"
          />
        </div>
        <div className="mh-demo-pancake-side">
          <div className="mh-demo-row mh-demo-between">
            <Text size="lg" weight="bold">
              {isId ? 'Pancake susu' : 'Buttermilk pancakes'}
            </Text>
          </div>
          <NumberInput
            label={isId ? 'Jumlah porsi' : 'Servings'}
            isLabelHidden
            size="sm"
            width="100%"
            min={1}
            max={12}
            isIntegerOnly
            hasNumberSteppers
            units={isId ? 'porsi' : 'servings'}
            value={state.servings}
            onChange={(servings: number) => setState(s => ({...s, servings}))}
          />
          <SegmentedControl
            label={isId ? 'Satuan' : 'Units'}
            size="sm"
            layout="fill"
            value={state.unit}
            onChange={value => setState(s => ({...s, unit: value as Unit}))}
          >
            <SegmentedControlItem value="cup" label={isId ? 'Gelas' : 'Cups'} />
            <SegmentedControlItem value="spoon" label={isId ? 'Sendok' : 'Spoons'} />
          </SegmentedControl>
          <ul className="mh-demo-ingredients">
            {INGREDIENTS.map(item => (
              <li key={item.key} className="mh-demo-ingredient">
                <Text size="sm">{item.label[lang]}</Text>
                <Text size="sm" weight="semibold" hasTabularNumbers>
                  {amount(item.cups)}
                </Text>
              </li>
            ))}
            <li className="mh-demo-ingredient">
              <Text size="sm">{isId ? 'Telur' : 'Eggs'}</Text>
              <Badge variant="neutral" label={isId ? `${eggs} butir` : String(eggs)} />
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export const pancakeRecipe: GalleryDemoDefinition = {
  id: 'pancake-recipe',
  collection: 'lifestyle',
  title: {id: 'Resep pancake', en: 'Pancake recipe'},
  subtitle: {id: 'Takaran yang ikut porsi', en: 'Amounts that follow the servings'},
  idea: {
    id: 'Aplikasi resep yang menghitung ulang takaran bahan saat jumlah porsi diubah',
    en: 'A recipe app that recalculates ingredient amounts when the servings change',
  },
  components: ['number-input', 'segmented-control', 'badge', 'card'],
  loops: [
    {
      target: 'syrup',
      duration: 3600,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'translate3d(0, 0, 0)', opacity: 1},
        {transform: 'translate3d(0, 9px, 0)', opacity: 0.55},
        {transform: 'translate3d(0, 0, 0)', opacity: 1},
      ],
    },
  ],
  Demo: PancakeRecipeDemo,
};
