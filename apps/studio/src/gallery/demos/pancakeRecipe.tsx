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

/** Each serving needs an exact multiple of 1/32 cup. Keep common eighths compact. */
export function friendlyAmount(value: number): string {
  const units = Math.round(value * 32);
  const whole = Math.floor(units / 32);
  const remainder = units % 32;
  if (!remainder) return String(whole);
  const part = remainder % 4 === 0
    ? EIGHTHS[remainder / 4]
    : remainder % 2 === 0 ? `${remainder / 2}/16` : `${remainder}/32`;
  return whole ? `${whole} ${part}` : part;
}

function amountLabel(cups: number, unit: Unit, isId: boolean): string {
  if (unit === 'cups') return `${friendlyAmount(cups)} ${isId ? 'cangkir' : cups > 1 ? 'cups' : 'cup'}`;
  return `${friendlyAmount(cups * TABLESPOONS_PER_CUP)} ${isId ? 'sdm' : 'tbsp'}`;
}

/** Keep the plate fixed and fit even the largest batch below the window. */
function Stack({count, unit}: {count: number; unit: Unit}) {
  const k = useId().replace(/:/g, '');
  const thickness = Math.min(11, 116 / count);
  const top = 167 - thickness * count;
  return (
    <>
      <svg viewBox="0 0 156 220" aria-hidden="true">
        <defs>
          <linearGradient id={`${k}-sky`} x2="0" y2="1">
            <stop className="mh-demo-pancake-sky" />
            <stop offset="1" stopColor="#ffe4a1" />
          </linearGradient>
          <linearGradient id={`${k}-crust`}>
            <stop stopColor="#d87b2c" /><stop offset=".14" stopColor="#ffdc82" />
            <stop offset=".45" stopColor="#ffc46a" /><stop offset=".87" stopColor="#d67a29" />
            <stop offset="1" stopColor="#8a3813" />
          </linearGradient>
          <radialGradient id={`${k}-toast`}>
            <stop stopColor="#ffb237" /><stop offset=".8" stopColor="#d96e19" /><stop offset="1" stopColor="#ffcb5b" />
          </radialGradient>
          <linearGradient id={`${k}-syrup`} x2=".25" y2="1">
            <stop stopColor="#fa9722" /><stop offset=".5" stopColor="#b83c06" />
            <stop offset="1" stopColor="#6b1a08" />
          </linearGradient>
          <linearGradient id={`${k}-metal`}>
            <stop stopColor="#7196af" /><stop offset=".3" stopColor="#fffaf0" />
            <stop offset=".7" stopColor="#a8c2d4" /><stop offset="1" stopColor="#526677" />
          </linearGradient>
          <pattern id={`${k}-linen`} patternUnits="userSpaceOnUse" width="24" height="24" patternTransform="rotate(-19)">
            <rect width="24" height="24" fill="#ffeacc" />
            <path d="M6 0V24M0 6H24" stroke="#e05850" strokeWidth="12" opacity=".5" />
          </pattern>
          <g id={`${k}-berry`}>
            <circle r="6.4" fill="#232650" />
            <circle cx="-1" cy="-1.5" r="5" fill="#4359a0" />
            <path d="M-4 -2L-2 -4" stroke="#b4cbea" strokeLinecap="round" strokeWidth="2" />
            <circle cx="2" cy="1" r="1.7" fill="#192552" />
          </g>
        </defs>
        <rect width="156" height="95" fill={`url(#${k}-sky)`} />
        <circle cx="41" cy="33" r="25" fill="#fff9cf" opacity=".35" />
        <circle cx="41" cy="33" r="17" fill="#fffce1" />
        <path d="M0 48L16 40L53 55L104 24L156 54V89H0Z" fill="#6996a8" />
        <path d="M104 24L83 37L98 34L94 40L108 33L119 33Z" fill="#ffe8cc" />
        <path d="M68 26q5 -3 8 1q3 -4 8 -4M82 16q3 -2 5 1q2 -3 5 -3" stroke="#3f6175" strokeWidth="1.4" fill="none" />
        <path d="M0 52Q31 49 66 68Q131 41 156 48V101H0Z" fill="#386f72" />
        <path d="M0 62Q66 77 156 60V106H0Z" fill="#8dd4d7" />
        <path d="M21 69H62M13 73H48M30 77H58" stroke="#ffebb6" strokeWidth="2" />
        <path d="M14 0V90M134 0V90M0 85H156" stroke="#a66543" strokeWidth="8" />
        <path d="M19 0V90M139 0V90" stroke="#ffe2a5" strokeWidth="3" />
        <rect y="89" width="156" height="131" fill={`url(#${k}-linen)`} />
        <ellipse cx="81" cy="172" rx="73" ry="20" fill="#5e2a28" opacity=".4" />
        <ellipse cx="78" cy="166" rx="75" ry="21" fill="#278292" />
        <ellipse cx="78" cy="162" rx="75" ry="20" fill="#fff9e2" stroke="#8bcac8" strokeWidth="3" />
        <ellipse cx="79" cy="164" rx="59" ry="14" fill="#cb9165" />
        <path d="M5 161L46 158L65 166L11 167Z" fill="#fff" opacity=".33" />
        {Array.from({length: count}, (_, i) => (
          <g key={i} transform={`translate(${78 + [0, 2, -1, 1][i % 4]} ${167 - thickness * (i + 1)}) scale(1 ${thickness / 10})`}>
            <path d="M-54 0Q0 -12 54 0Q60 11 48 13Q0 25 -48 13Q-60 11 -54 0" fill="#9f4415" />
            <path d="M-54 0Q0 -12 54 0Q59 9 48 11Q0 22 -48 11Q-59 9 -54 0" fill={`url(#${k}-crust)`} />
            <path d="M-48 7L-39 9M-29 11L-26 12" stroke="#fff2bd" strokeWidth="2" strokeLinecap="round" opacity={i % 3 === 1 ? .45 : .9} />
          </g>
        ))}
        <g transform={`translate(78 ${top})`}>
          <ellipse rx="55" ry="14" fill={`url(#${k}-toast)`} />
          <path d="M-46 0Q-31 -14 20 -9T42 7Q35 9 36 21Q33 31 28 22Q27 10 21 11L-6 12Q-10 13 -10 25Q-14 35 -20 27L-21 12Q-52 10 -46 0" fill={`url(#${k}-syrup)`} />
          <path d="M-36 -2Q-21 -9 -4 -6M-18 13V23M30 13L31 17" stroke="#ffca6d" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <path d="M-17 -12L12 -9L10 0L-17 -3Z" fill="#ffcf4d" />
          <path d="M-17 -12L-5 -17L22 -14L12 -9Z" fill="#fff7b1" />
          <path d="M12 -9L22 -14L21 -5L10 0Z" fill="#eda431" />
          <path d="M21 -10Q36 -32 42 -24Q42 -15 21 -10M21 -10Q9 -27 19 -30Q28 -22 21 -10" fill="#418238" />
          <use href={`#${k}-berry`} x="22" y="-9" /><use href={`#${k}-berry`} x="32" y="-5" />
          <use href={`#${k}-berry`} x="-27" y="-8" />
        </g>
        <use href={`#${k}-berry`} x="21" y="182" /><use href={`#${k}-berry`} x="33" y="188" />
        <use href={`#${k}-berry`} x="18" y="195" />
        <g transform="translate(99 198) rotate(-6)" className="mh-demo-pancake-utensil">
          {unit === 'cups' ? (
            <>
              <rect x="4" y="-6" width="39" height="8" rx="4" fill="#18667c" />
              <path d="M-40 -11H5L1 7Q-15 14 -36 7Z" fill={`url(#${k}-metal)`} />
              <ellipse cx="-17.5" cy="-11" rx="22.5" ry="6" fill="#fff6de" stroke="#5c8397" strokeWidth="2" />
              <path d="M-35 -5H-24M-34 0H-28M-33 5H-24" stroke="#436278" strokeWidth="1.4" />
            </>
          ) : (
            <>
              <path d="M-19 1H40" stroke="#18667c" strokeWidth="9" strokeLinecap="round" />
              <ellipse cx="-25" rx="20" ry="12" fill={`url(#${k}-metal)`} stroke="#587990" strokeWidth="2" />
              <ellipse cx="-26" rx="16" ry="8" fill="#fff1cc" />
            </>
          )}
        </g>
      </svg>
      <span className="mh-demo-pancake-drop" style={{top: top + 23}} data-gallery-loop="syrup" aria-hidden="true" />
    </>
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
      <DemoCard className="mh-demo-sheet mh-demo-pancake" padding={0}>
        <div className="mh-demo-pancake-art" role="img" aria-label={isId ? `${pancakes} pancake` : `${pancakes} pancakes`}>
          <Stack count={pancakes} unit={state.unit} />
        </div>
        <div className="mh-demo-pancake-recipe">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Pancake' : 'Pancakes'}
            </Heading>
            <Badge variant="neutral" label={isId ? `${pancakes} keping` : `${pancakes} pieces`} />
          </div>
          <ul className="mh-demo-pancake-list" aria-live="polite">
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
          <div className="mh-demo-row mh-demo-between">
            <Text size="sm">{isId ? 'Porsi' : 'Servings'}</Text>
            <NumberInput
              label={isId ? 'Porsi' : 'Servings'}
              size="sm"
              isLabelHidden
              width={94}
              min={1}
              max={12}
              isIntegerOnly
              value={state.servings}
              onChange={(value: number | null) => setState(s => ({...s, servings: Math.max(1, Math.min(12, value ?? s.servings))}))}
            />
          </div>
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
