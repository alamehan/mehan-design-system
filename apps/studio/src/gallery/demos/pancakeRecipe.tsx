import React, {useId} from 'react';
import {Badge, Heading, NumberInput, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Unit = 'cups' | 'spoons';

/** The recipe as written, for four servings, in cups. */
const BASE_SERVINGS = 4;
const TABLESPOONS_PER_CUP = 16;

const INGREDIENTS: ReadonlyArray<{name: {id: string; en: string}; cups: number}> = [
  {name: {id: 'Tepung terigu', en: 'Flour'}, cups: 1.5},
  {name: {id: 'Susu', en: 'Milk'}, cups: 1.25},
  {name: {id: 'Gula', en: 'Sugar'}, cups: 0.125},
];

const EIGHTHS = ['', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'];

/** A friendly amount: the nearest eighth, written as a whole number and a fraction glyph. */
export function friendlyAmount(value: number): string {
  const eighths = Math.max(1, Math.round(value * 8));
  const whole = Math.floor(eighths / 8);
  const part = EIGHTHS[eighths % 8];
  if (!whole) return part;
  return part ? `${whole} ${part}` : String(whole);
}

function amountLabel(cups: number, unit: Unit, isId: boolean): string {
  if (unit === 'cups') return `${friendlyAmount(cups)} ${isId ? 'cangkir' : cups > 1 ? 'cups' : 'cup'}`;
  return `${friendlyAmount(cups * TABLESPOONS_PER_CUP)} ${isId ? 'sdm' : 'tbsp'}`;
}

/** The stack of pancakes, butter and a pool of syrup (illustration colors). */
function Stack() {
  const cake = `pancake-cake-${useId().replace(/:/g, '')}`;
  const syrup = `pancake-syrup-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 160 150" aria-hidden="true">
      <defs>
        <linearGradient id={cake} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#f6c56f" />
          <stop offset=".55" stopColor="#e39a45" />
          <stop offset="1" stopColor="#b86a2b" />
        </linearGradient>
        <linearGradient id={syrup} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#c76b1f" />
          <stop offset="1" stopColor="#8e3f12" />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="134" rx="66" ry="10" fill="#5b3418" opacity=".14" />
      <ellipse cx="80" cy="124" rx="70" ry="13" fill="#eef0f2" />
      <ellipse cx="80" cy="122" rx="62" ry="9" fill="#d9dde2" />
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i} transform={`translate(0 ${-i * 15})`}>
          <path d="M22 112Q22 102 80 100Q138 102 138 112Q138 122 80 124Q22 122 22 112Z" fill={`url(#${cake})`} />
          <path d="M26 108Q80 98 134 108" fill="none" stroke="#fbe0a6" strokeWidth="2" opacity=".6" />
        </g>
      ))}
      <path
        d="M30 50Q30 40 80 39Q130 40 130 50Q130 56 118 57Q116 70 111 70Q106 70 105 58Q90 60 74 59Q72 76 66 76Q60 76 59 58Q40 57 34 55Q30 54 30 50Z"
        fill={`url(#${syrup})`}
      />
      <rect x="68" y="30" width="24" height="14" rx="3" fill="#fde9a0" />
      <rect x="68" y="30" width="24" height="5" rx="2.5" fill="#fff5cc" />
    </svg>
  );
}

interface RecipeState {
  servings: number;
  unit: Unit;
}

function PancakeRecipeDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<RecipeState>(() => ({servings: BASE_SERVINGS, unit: 'cups'}));
  const scale = state.servings / BASE_SERVINGS;
  const pancakes = state.servings * 2;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-pancake">
        <div className="mh-demo-pancake-body">
          <div className="mh-demo-pancake-art" role="img" aria-label={isId ? 'Tumpukan pancake' : 'A stack of pancakes'}>
            <Stack />
            <span className="mh-demo-pancake-drop" data-gallery-loop="syrup" aria-hidden="true" />
          </div>
          <div className="mh-demo-pancake-recipe">
            <div className="mh-demo-row mh-demo-between">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Pancake' : 'Pancakes'}
              </Heading>
              <Badge variant="neutral" label={isId ? `${pancakes} keping` : `${pancakes} pieces`} />
            </div>
            <ul className="mh-demo-pancake-list">
              {INGREDIENTS.map(item => (
                <li key={item.name.en} className="mh-demo-row mh-demo-between">
                  <Text size="sm" color="secondary">
                    {item.name[lang]}
                  </Text>
                  <Text size="sm" weight="bold" hasTabularNumbers>
                    {amountLabel(item.cups * scale, state.unit, isId)}
                  </Text>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mh-demo-pancake-controls">
          <NumberInput
            label={isId ? 'Porsi' : 'Servings'}
            size="sm"
            min={1}
            max={12}
            isIntegerOnly
            value={state.servings}
            onChange={(value: number | null) => setState(s => ({...s, servings: value ?? s.servings}))}
          />
          <SegmentedControl
            label={isId ? 'Satuan' : 'Units'}
            size="sm"
            layout="fill"
            value={state.unit}
            onChange={value => setState(s => ({...s, unit: value as Unit}))}
          >
            <SegmentedControlItem value="cups" label={isId ? 'Cangkir' : 'Cups'} />
            <SegmentedControlItem value="spoons" label={isId ? 'Sendok' : 'Spoons'} />
          </SegmentedControl>
        </div>
      </DemoCard>
    </div>
  );
}

export const pancakeRecipe: GalleryDemoDefinition = {
  id: 'pancake-recipe',
  collection: 'lifestyle',
  title: {id: 'Resep pancake', en: 'Pancake recipe'},
  subtitle: {id: 'Sesuaikan porsi dan takaran', en: 'Scale servings and measures'},
  idea: {
    id: 'Aplikasi resep yang menghitung ulang takaran bahan saat jumlah porsi diubah',
    en: 'A recipe app that recalculates ingredient amounts when the number of servings changes',
  },
  components: ['number-input', 'segmented-control', 'badge', 'card'],
  loops: [
    {
      target: 'syrup',
      duration: 4200,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'translateY(0px)', opacity: 0},
        {transform: 'translateY(0px)', opacity: 1, offset: 0.15},
        {transform: 'translateY(14px)', opacity: 1, offset: 0.7},
        {transform: 'translateY(16px)', opacity: 0, offset: 0.85},
        {transform: 'translateY(0px)', opacity: 0},
      ],
    },
  ],
  Demo: PancakeRecipeDemo,
};
