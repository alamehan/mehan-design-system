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

/** A stack of fluffy pancakes on a plate, with butter, syrup, berries and a measuring cup. */
function Stack() {
  const k = useId().replace(/:/g, '');
  const crust = `pancake-crust-${k}`;
  const syrup = `pancake-syrup-${k}`;
  const plate = `pancake-plate-${k}`;
  const cup = `pancake-cup-${k}`;
  return (
    <svg viewBox="0 0 180 150" aria-hidden="true">
      <defs>
        <linearGradient id={crust} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#d98b3e" />
          <stop offset=".3" stopColor="#f6cf8a" />
          <stop offset=".62" stopColor="#f2c178" />
          <stop offset="1" stopColor="#c7752f" />
        </linearGradient>
        <linearGradient id={syrup} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#b2581a" />
          <stop offset="1" stopColor="#7a330f" />
        </linearGradient>
        <radialGradient id={plate} cx=".5" cy=".4">
          <stop stopColor="#ffffff" />
          <stop offset=".75" stopColor="#eef1f4" />
          <stop offset="1" stopColor="#cfd6de" />
        </radialGradient>
        <linearGradient id={cup} x1="0" x2="1">
          <stop stopColor="#9aa7b4" />
          <stop offset=".4" stopColor="#eef2f6" />
          <stop offset="1" stopColor="#8c98a6" />
        </linearGradient>
      </defs>
      <ellipse cx="88" cy="140" rx="76" ry="7" fill="#3b2414" opacity=".14" />
      {/* Measuring cup behind the stack. */}
      <path d="M134 86H166L163 122Q162 128 150 128Q138 128 137 122Z" fill={`url(#${cup})`} />
      <ellipse cx="150" cy="86" rx="16" ry="4.5" fill="#dfe5eb" />
      <path d="M166 92Q178 92 176 100Q174 106 164 106" fill="none" stroke="#9aa7b4" strokeWidth="3.5" />
      <path d="M140 100h7M140 108h10M140 116h7" stroke="#6d7a88" strokeWidth="1.2" />
      <ellipse cx="82" cy="128" rx="72" ry="13" fill={`url(#${plate})`} />
      <ellipse cx="82" cy="126" rx="56" ry="8" fill="#e4e9ee" />
      {[0, 1, 2, 3, 4].map(i => {
        const y = 116 - i * 13;
        const nudge = [0, 2, -2, 1, -1][i];
        return (
          <g key={i} transform={`translate(${nudge} 0)`}>
            <rect x="26" y={y - 7} width="112" height="15" rx="7.5" fill={`url(#${crust})`} />
            <path d={`M33 ${y + 6}Q82 ${y + 10} 131 ${y + 6}`} fill="none" stroke="#8f4a1c" strokeWidth="1.2" opacity=".35" />
          </g>
        );
      })}
      <ellipse cx="82" cy="59" rx="55" ry="8" fill="#c27632" />
      {/* Syrup over the top, running down in two drips. */}
      <path
        d="M34 58Q34 46 82 45Q130 46 130 58Q130 64 120 65Q119 80 113 80Q107 80 106 66Q92 68 76 67Q75 88 68 88Q61 88 60 66Q44 64 38 62Q34 61 34 58Z"
        fill={`url(#${syrup})`}
      />
      <path d="M46 54Q70 48 100 50" fill="none" stroke="#f3a861" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      <ellipse cx="67" cy="80" rx="2" ry="3" fill="#f3a861" opacity=".6" />
      {/* Melting butter and berries. */}
      <path d="M70 40L94 40L96 50Q83 54 68 50Z" fill="#ffe28a" />
      <path d="M70 40L94 40L92 35H72Z" fill="#fff3c4" />
      {[
        [104, 50],
        [112, 54],
        [52, 52],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="4.6" fill="#3b4a8c" />
          <circle cx={x - 1.4} cy={y - 1.6} r="1.2" fill="#c6cdf2" />
        </g>
      ))}
      <path d="M58 44Q50 34 60 30Q64 38 58 44Z" fill="#4f9d5a" />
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
