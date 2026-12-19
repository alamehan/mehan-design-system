import React from 'react';
import {Badge, Button, Heading, IconButton, Text, ToggleButton} from '@astryxdesign/core';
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
      <DemoCard className="mh-demo-sheet mh-demo-bakery">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-stack-tight">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              Crumb Club
            </Heading>
            <Text size="sm" color="secondary">
              {isId ? 'Kartu stempel toko roti' : 'Bakery stamp card'}
            </Text>
          </div>
          <Badge variant="neutral" label={isId ? `${balance} stempel` : `${balance} stamps`} />
        </div>
        <div
          className="mh-demo-bakery-card"
          role="img"
          aria-label={isId ? `${COLLECTED - spent} dari ${SPOTS} stempel tersisa` : `${COLLECTED - spent} of ${SPOTS} stamps left`}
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
