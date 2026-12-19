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

/** One stamp spot: a croissant when stamped, punched through when redeemed, dashed when empty. */
function Spot({kind}: {kind: 'stamp' | 'punched' | 'empty'}) {
  return (
    <svg viewBox="0 0 36 36" aria-hidden="true">
      {kind === 'empty' && <circle cx="18" cy="18" r="14" fill="none" stroke="#b08a5a" strokeWidth="1.6" strokeDasharray="3 3" />}
      {kind === 'stamp' && (
        <g>
          <circle cx="18" cy="18" r="15" fill="#c2532f" opacity=".14" />
          <path d="M7 22Q9 11 18 10Q27 11 29 22Q24 19 18 19Q12 19 7 22Z" fill="#c2532f" />
          <path d="M13 12L15 19M18 10V19M23 12L21 19" stroke="#f6e3c7" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )}
      {kind === 'punched' && (
        <g>
          <circle cx="18" cy="18" r="11" fill="#4a3320" opacity=".85" />
          <circle cx="18" cy="18" r="11" fill="none" stroke="#7a5a3a" strokeWidth="1.5" />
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
              <Spot kind={i >= COLLECTED ? 'empty' : i < spent ? 'punched' : 'stamp'} />
              {i === COLLECTED && (
                <span className="mh-demo-bakery-stamp" data-gallery-loop="stamp">
                  <svg viewBox="0 0 36 36" aria-hidden="true">
                    <rect x="14" y="2" width="8" height="14" rx="4" fill="#8a5a33" />
                    <rect x="8" y="15" width="20" height="7" rx="2" fill="#c2532f" />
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
