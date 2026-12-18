import React from 'react';
import {Badge, Button, IconButton, Text, ToggleButton} from '@astryxdesign/core';
import {Gift, Undo2} from 'lucide-react';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const SLOTS = 8;

const REWARDS = [
  {id: 'coffee', cost: 2, label: {id: 'Kopi susu', en: 'Milk coffee'}},
  {id: 'croissant', cost: 3, label: {id: 'Croissant', en: 'Croissant'}},
  {id: 'cake', cost: 5, label: {id: 'Kue ulang tahun', en: 'Birthday cake'}},
] as const;

interface BakeryState {
  /** Stamps collected on the card. */
  stamps: number;
  /** Stamps already spent, counted from the first slot. */
  spent: number;
  selected: string[];
  /** Spent count before the last redemption, for undo. */
  previousSpent: number | null;
}

/** Card and pastry colours of the illustration, not interface colours. */
const KRAFT = 'oklch(0.86 0.06 75)';
const INK = 'oklch(0.42 0.08 40)';

function Croissant({x, y, faded}: {x: number; y: number; faded: boolean}) {
  return (
    <g opacity={faded ? 0.3 : 1}>
      <path
        d={`M${x - 11} ${y + 3} C${x - 10} ${y - 9} ${x + 10} ${y - 9} ${x + 11} ${y + 3} C${x + 6} ${y - 2} ${x - 6} ${y - 2} ${x - 11} ${y + 3} Z`}
        fill="oklch(0.72 0.12 62)"
      />
      <path
        d={`M${x - 4} ${y - 6} L${x - 3} ${y - 1} M${x + 4} ${y - 6} L${x + 3} ${y - 1} M${x} ${y - 7} L${x} ${y - 2}`}
        stroke={INK}
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />
    </g>
  );
}

function PunchCard({stamps, spent}: {stamps: number; spent: number}) {
  return (
    <svg viewBox="0 0 200 140" aria-hidden="true">
      <rect x="6" y="10" width="188" height="122" rx="14" fill="oklch(0.3 0.03 260)" opacity="0.12" />
      <rect x="2" y="4" width="188" height="122" rx="14" fill={KRAFT} />
      <rect x="2" y="4" width="188" height="30" rx="14" fill={INK} opacity="0.9" />
      <rect x="2" y="22" width="188" height="12" fill={INK} opacity="0.9" />
      <text x="16" y="25" fill={KRAFT} fontSize="12" fontWeight="700" fontFamily="inherit">
        Roti Senja
      </text>
      {Array.from({length: SLOTS}, (_, i) => {
        const x = 30 + (i % 4) * 44;
        const y = 64 + Math.floor(i / 4) * 40;
        const isSpent = i < spent;
        const isStamped = i < stamps;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r="15" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray={isStamped ? '0' : '3 3'} opacity="0.6" />
            {isStamped && <Croissant x={x} y={y + 2} faded={isSpent} />}
            {isSpent && <path d={`M${x - 7} ${y} l5 5 l9 -10`} fill="none" stroke="oklch(0.5 0.13 150)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        );
      })}
    </svg>
  );
}

function BakeryRewardsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<BakeryState>(() => ({
    stamps: 7,
    spent: 0,
    selected: [],
    previousSpent: null,
  }));
  const balance = state.stamps - state.spent;
  const chosen = REWARDS.filter(r => state.selected.includes(r.id)).reduce((sum, r) => sum + r.cost, 0);
  const remaining = balance - chosen;
  const nextSlot = state.stamps < SLOTS ? state.stamps : null;

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-bakery">
        <div className="mh-demo-bakery-art">
          <PunchCard stamps={state.stamps} spent={state.spent} />
          {nextSlot !== null && (
            <span
              className="mh-demo-bakery-stamp"
              style={{left: 30 + (nextSlot % 4) * 44 - 7, top: 64 + Math.floor(nextSlot / 4) * 40 - 26}}
              data-gallery-loop="stamp"
              aria-hidden="true"
            />
          )}
        </div>
        <div className="mh-demo-bakery-side">
          <div className="mh-demo-row mh-demo-between">
            <Text weight="bold">{isId ? 'Tukar cap' : 'Redeem stamps'}</Text>
            <Badge variant="info" label={isId ? `${remaining} cap` : `${remaining} left`} />
          </div>
          <div className="mh-demo-rewards">
            {REWARDS.map(r => {
              const isPressed = state.selected.includes(r.id);
              return (
                <ToggleButton
                  key={r.id}
                  size="sm"
                  label={`${r.label[lang]} · ${r.cost}`}
                  isPressed={isPressed}
                  isDisabled={!isPressed && r.cost > remaining}
                  onPressedChange={pressed =>
                    setState(s => ({
                      ...s,
                      selected: pressed ? [...s.selected, r.id] : s.selected.filter(id => id !== r.id),
                    }))
                  }
                />
              );
            })}
          </div>
          <div className="mh-demo-row">
            <Button
              variant="primary"
              size="sm"
              width="100%"
              label={isId ? 'Tukar' : 'Redeem'}
              icon={<Gift size={14} />}
              isDisabled={chosen === 0}
              onClick={() =>
                setState(s => ({...s, previousSpent: s.spent, spent: s.spent + chosen, selected: []}))
              }
            />
            <IconButton
              variant="secondary"
              size="sm"
              label={isId ? 'Urungkan' : 'Undo'}
              icon={<Undo2 size={14} />}
              isDisabled={state.previousSpent === null}
              onClick={() =>
                setState(s => ({...s, spent: s.previousSpent ?? s.spent, previousSpent: null}))
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export const bakeryRewards: GalleryDemoDefinition = {
  id: 'bakery-rewards',
  collection: 'commerce',
  title: {id: 'Kartu cap bakery', en: 'Bakery rewards'},
  subtitle: {id: 'Tukar cap dengan hadiah', en: 'Spend stamps on treats'},
  idea: {
    id: 'Kartu loyalitas toko roti di mana pelanggan mengumpulkan cap lalu menukarnya dengan hadiah',
    en: 'A bakery loyalty card where customers collect stamps and spend them on treats',
  },
  components: ['toggle-button', 'badge', 'button', 'icon-button', 'card'],
  loops: [
    {
      target: 'stamp',
      duration: 2400,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translate3d(0, 0, 0)'}, {transform: 'translate3d(0, -7px, 0)'}, {transform: 'translate3d(0, 0, 0)'}],
    },
  ],
  Demo: BakeryRewardsDemo,
};
