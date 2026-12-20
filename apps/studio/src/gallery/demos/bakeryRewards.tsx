import React, {useId} from 'react';
import {Badge, Button, Heading, IconButton, ToggleButton} from '@astryxdesign/core';
import {Gift, Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** Eight spots on the card; the visitor has collected seven. */
const SPOTS = 8;
const COLLECTED = 7;

const REWARDS: ReadonlyArray<{id: string; label: {id: string; en: string}; cost: number}> = [
  {id: 'cookie', label: {id: 'Kukis', en: 'Cookie'}, cost: 2},
  {id: 'coffee', label: {id: 'Kopi', en: 'Coffee'}, cost: 3},
  {id: 'loaf', label: {id: 'Roti', en: 'Loaf'}, cost: 5},
];

interface RewardState {
  chosen: readonly string[];
  /** Stamps punched by the last redemption; null when nothing is redeemed. */
  redeemed: number | null;
  /** The choice before the last redemption, for undo. */
  before: readonly string[];
}

const costOf = (ids: readonly string[]) => REWARDS.filter(r => ids.includes(r.id)).reduce((sum, r) => sum + r.cost, 0);

/** A slight, fixed tilt per spot, so the stamps look pressed by hand. */
const TILT = [-8, 5, -3, 9, -6, 3, -10, 0];

/** One spot: an inked croissant when stamped, a hole when redeemed, a dashed ring when empty. */
function Spot({kind, index}: {kind: 'stamp' | 'punched' | 'empty'; index: number}) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {kind === 'empty' && (
        <g>
          <circle cx="20" cy="20" r="15" fill="none" className="mh-demo-bakery-ink-line" strokeWidth="1.4" strokeDasharray="2.5 3" />
          <text x="20" y="24.5" textAnchor="middle" fontSize="12" fontWeight="700" className="mh-demo-bakery-ink-text">
            {index + 1}
          </text>
        </g>
      )}
      {kind === 'stamp' && (
        <g transform={`rotate(${TILT[index]} 20 20)`} className="mh-demo-bakery-ink">
          <circle cx="20" cy="20" r="16" fill="none" strokeWidth="1.6" stroke="currentColor" opacity=".8" />
          <path d="M7 25Q9 12 20 11Q31 12 33 25Q29 21 26 22Q23 18 20 18Q17 18 14 22Q11 21 7 25Z" fill="currentColor" />
          <path d="M14 14L16 20M20 11.5V18M26 14L24 20" stroke="#f6e7cf" strokeWidth="1.3" strokeLinecap="round" opacity=".9" />
          <circle cx="11" cy="27" r=".8" fill="currentColor" opacity=".6" />
          <circle cx="30" cy="12" r=".6" fill="currentColor" opacity=".5" />
        </g>
      )}
      {kind === 'punched' && (
        <g>
          <circle cx="20" cy="20" r="11" className="mh-demo-bakery-hole" />
          <path d="M11 17A11 11 0 0 1 29 15" fill="none" stroke="#000" strokeOpacity=".35" strokeWidth="2.4" />
          <circle cx="20" cy="20" r="11" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}

/** A high view of the breakfast counter, lit from the window on the left. */
function Breakfast() {
  const id = useId().replace(/:/g, '');
  const glaze = `url(#${id}-glaze)`;
  return (
    <svg className="mh-demo-bakery-breakfast" viewBox="0 0 388 140" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-counter`} x2="1" y2=".4">
          <stop stopColor="#ffedcd" />
          <stop offset=".6" stopColor="#ffdaa0" />
          <stop offset="1" stopColor="#d08750" />
        </linearGradient>
        <linearGradient id={`${id}-glaze`} x1=".23" y1="0" x2=".51" y2="1">
          <stop stopColor="#ae3c0d" />
          <stop offset=".19" stopColor="#ffb337" />
          <stop offset=".36" stopColor="#ffe496" />
          <stop offset=".59" stopColor="#f89417" />
          <stop offset=".88" stopColor="#b6420e" />
          <stop offset="1" stopColor="#ffbd58" />
        </linearGradient>
        <radialGradient id={`${id}-espresso`} cx=".45" cy=".57" r=".56">
          <stop stopColor="#aa4c1b" />
          <stop offset=".77" stopColor="#813012" />
          <stop offset=".91" stopColor="#ed9d4e" />
          <stop offset=".96" stopColor="#a74b20" />
          <stop offset="1" stopColor="#481a0a" />
        </radialGradient>
        <pattern id={`${id}-napkin`} width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill="#fff1ce" />
          <path d="M0 5H18M5 0V18" stroke="#bc2739" strokeOpacity=".46" strokeWidth="9" />
        </pattern>
      </defs>
      <rect width="388" height="140" fill={`url(#${id}-counter)`} />
      <path d="M143 0H207L111 140H47ZM222 0H246L150 140H126Z" fill="#fff" opacity=".22" />
      <g transform="rotate(18 312 70)">
        <rect x="251" y="-70" width="200" height="280" fill={`url(#${id}-napkin)`} />
        <path d="M256 -60V210" stroke="#fffae5" strokeDasharray="3 2" />
      </g>
      <g className="mh-demo-bakery-shadow" transform="translate(318 43) rotate(32)">
        <circle r="60" fill="#b4cabb" stroke="#fff9df" strokeWidth="3" />
        <circle r="52" fill="#6d998e" stroke="#effcdf" />
        <circle r="46" cx="3" cy="5" fill="#315347" />
        <rect x="37" y="-9" width="26" height="18" rx="9" fill="none" stroke="#ffffe9" strokeWidth="7" />
        <circle r="42" fill={`url(#${id}-espresso)`} stroke="#fffae4" strokeWidth="5" />
        <g fill="#fff1ce">
          <path d="M0 27C-32 14 -31 -6 -23 -13Q-26 0 -10 6Q-3 10 0 20Q3 10 10 6Q26 0 23 -13C31 -6 32 14 0 27Z" />
          <path d="M0 11C-20 0 -22 -9 -15 -16Q-17 -9 -7 -6L0 1L7 -6Q17 -9 15 -16C22 -9 20 0 0 11Z" />
          <path d="M0 -4C-20 -19 -6 -27 0 -20C6 -27 20 -19 0 -4M-1 -12L1 32L3 30Z" />
          {Array.from({length: 14}, (_, i) => (
            <circle key={i} r={i % 3 ? .7 : 1.5} cy={30 + (i % 4)} transform={`rotate(${i * 7 + 45})`} />
          ))}
        </g>
      </g>
      <g className="mh-demo-bakery-shadow" transform="translate(281 80) rotate(-8) scale(.96)">
        <path d="M-75 24Q-74 -29 0 -35Q74 -29 75 24Q68 44 50 28Q15 1 0 9Q-15 1 -50 28Q-68 44 -75 24" fill="#953509" />
        {[-1, 1].map(side => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path fill={glaze} d="M48 19Q59 3 70 3Q82 23 68 42Q64 31 48 19" />
            <path fill={glaze} d="M36 12Q39 -15 56 -15Q72 -8 74 13Q59 13 54 27Z" />
            <path fill={glaze} d="M17 9Q23 -30 32 -34Q55 -28 60 1Q43 3 41 20Q28 21 17 9" />
            <path d="M27 -28Q43 -25 49 -10M43 -24L47 -20M55 -10L62 -4M40 7L35 13M61 20L66 17" stroke="#ffdf81" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </g>
        ))}
        <path fill={glaze} d="M-35 -32Q-6 -49 35 -32L18 14Q1 9 -18 14Z" />
        <path d="M-26 -30Q-4 -40 24 -31M-22 -22L-8 -24M13 -23L20 -21M-14 8Q0 4 14 8" fill="none" stroke="#ffe59d" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-14 20l6 4 -7 1zM34 29l2 6 -9 -4zM42 32l3 3 -6 1zM-61 -24l7 -4 -2 8z" fill="#ee9538" />
      </g>
    </svg>
  );
}

function BakeryRewardsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<RewardState>(() => ({chosen: [], redeemed: null, before: []}));
  const spent = state.redeemed ?? 0;
  const balance = COLLECTED - spent;
  const pending = state.redeemed === null ? costOf(state.chosen) : 0;

  const toggle = (id: string, pressed: boolean) =>
    setState(s => ({...s, chosen: pressed ? [...s.chosen, id] : s.chosen.filter(c => c !== id)}));
  const redeem = () => setState(s => ({chosen: [], redeemed: costOf(s.chosen), before: s.chosen}));
  const undo = () => setState(s => ({chosen: s.before, redeemed: null, before: []}));

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-bakery" padding={0}>
        <div className="mh-demo-bakery-counter">
          <Breakfast />
          <div className="mh-demo-row">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              Crumb Club
            </Heading>
            <span aria-live="polite">
              <Badge variant="neutral" label={isId ? `${balance} stempel` : `${balance} stamps`} />
            </span>
          </div>
          <div
            className="mh-demo-bakery-card"
            role="img"
            aria-label={isId ? `${balance} dari ${SPOTS} stempel tersisa` : `${balance} of ${SPOTS} stamps left`}
          >
            {Array.from({length: SPOTS}, (_, i) => (
              <span key={i} className="mh-demo-bakery-spot">
                <Spot index={i} kind={i >= COLLECTED ? 'empty' : i < spent ? 'punched' : 'stamp'} />
                {i === COLLECTED && (
                  <span className="mh-demo-bakery-stamp" data-gallery-loop="stamp">
                    <svg viewBox="0 0 36 40" aria-hidden="true">
                      <circle cx="18" cy="6" r="5.5" fill="#a8693d" />
                      <circle cx="16.5" cy="4.5" r="1.6" fill="#e2b48a" />
                      <path d="M15 10H21L22 22H14Z" fill="#8a5a33" />
                      <rect x="8" y="21" width="20" height="5" rx="1.5" fill="#5c3a22" />
                      <rect x="9" y="26" width="18" height="4" rx="1" fill="#c2532f" />
                    </svg>
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>
        <div className="mh-demo-row mh-demo-bakery-rewards" role="group" aria-label={isId ? 'Hadiah' : 'Rewards'}>
          {REWARDS.map(r => {
            const isPressed = state.chosen.includes(r.id);
            const tooMuch = !isPressed && pending + r.cost > balance;
            return (
              <ToggleButton
                key={r.id}
                size="sm"
                label={`${r.label[lang]} · ${r.cost}`}
                isPressed={isPressed}
                isDisabled={state.redeemed !== null || tooMuch}
                onPressedChange={pressed => toggle(r.id, pressed)}
              />
            );
          })}
        </div>
        <div className="mh-demo-row">
          <Button
            variant="primary"
            size="sm"
            width="100%"
            label={
              state.redeemed !== null
                ? isId
                  ? `${state.redeemed} stempel ditukar`
                  : `${state.redeemed} stamps redeemed`
                : pending === 0
                  ? isId
                    ? 'Pilih hadiah'
                    : 'Choose a reward'
                  : isId
                    ? `Tukar ${pending} stempel`
                    : `Redeem ${pending} stamps`
            }
            icon={<Gift size={14} />}
            isDisabled={state.redeemed !== null || pending === 0}
            onClick={redeem}
          />
          <IconButton
            size="sm"
            variant="secondary"
            label={isId ? 'Batalkan penukaran' : 'Undo redemption'}
            icon={<Undo2 size={16} />}
            isDisabled={state.redeemed === null}
            onClick={undo}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const bakeryRewards: GalleryDemoDefinition = {
  id: 'bakery-rewards',
  collection: 'commerce',
  title: {id: 'Hadiah toko roti', en: 'Bakery rewards'},
  subtitle: {id: 'Tukar stempel dengan hadiah', en: 'Trade stamps for treats'},
  idea: {
    id: 'Kartu stempel digital untuk toko roti tempat pelanggan menukar stempel dengan hadiah',
    en: 'A digital stamp card for a bakery where customers trade stamps for treats',
  },
  components: ['toggle-button', 'badge', 'button', 'icon-button', 'card'],
  loops: [
    {
      target: 'stamp',
      duration: 3000,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0px)'}, {transform: 'translateY(-4px)'}, {transform: 'translateY(0px)'}],
    },
  ],
  Demo: BakeryRewardsDemo,
};
