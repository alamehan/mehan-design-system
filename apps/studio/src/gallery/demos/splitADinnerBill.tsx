import React from 'react';
import {Badge, Heading, List, ListItem, ProgressBar, Text, ToggleButton} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

/** Diners in seat order; leftover rupiah or cents go to the first sharer in this order. */
const DINERS = ['Ayu', 'Bima', 'Citra'] as const;

/** A small drawn portrait per diner: backdrop, shirt, skin and hair. */
const LOOKS = [
  {bg: '#f6c9a8', shirt: '#d9573f', skin: '#c98d68', hair: '#3a2418'},
  {bg: '#bfe0d4', shirt: '#2f7d6b', skin: '#a8714e', hair: '#1f1a17'},
  {bg: '#d6cdf3', shirt: '#6a55c2', skin: '#e2b08c', hair: '#6b3b22'},
] as const;

/** A drawn portrait, inline so the gallery carries no image data. */
function Portrait({seat, size}: {seat: number; size: number}) {
  const l = LOOKS[seat];
  return (
    <svg className="mh-demo-bill-face" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill={l.bg} />
      <path d="M6 37 Q8 29 20 29 Q32 29 34 37 A20 20 0 0 1 6 37Z" fill={l.shirt} />
      <rect x="17" y="24" width="6" height="6" fill={l.skin} />
      <circle cx="20" cy="19" r="8" fill={l.skin} />
      {seat === 0 ? (
        <>
          <circle cx="20" cy="9" r="5" fill={l.hair} />
          <path d="M11 19 Q11 9 20 9 Q29 9 29 19 Q26 13 20 13 Q14 13 11 19Z" fill={l.hair} />
        </>
      ) : seat === 1 ? (
        <path d="M12 17 Q12 9 20 9 Q28 9 28 17 Q24 13 20 14 Q15 13 12 17Z" fill={l.hair} />
      ) : (
        <path d="M10 26 Q9 9 20 9 Q31 9 30 26 L27 26 Q28 15 20 14 Q12 15 13 26Z" fill={l.hair} />
      )}
    </svg>
  );
}

/** Each dish in the smallest currency unit of the page language (rupiah, cents). */
const DISHES: ReadonlyArray<{name: {id: string; en: string}; price: Record<StudioLang, number>}> = [
  {name: {id: 'Nasi goreng', en: 'Fried rice'}, price: {id: 48000, en: 1450}},
  {name: {id: 'Sate ayam', en: 'Chicken satay'}, price: {id: 52000, en: 1600}},
  {name: {id: 'Es jeruk', en: 'Iced orange'}, price: {id: 30000, en: 900}},
];

/** Who shares each dish, by seat index. */
type Assignment = ReadonlyArray<readonly number[]>;

const START: Assignment = [[0], [0, 1, 2], [1, 2]];

/**
 * Splits every dish evenly among its sharers in whole units. The units left over go one
 * each to the sharers in seat order, so the shares always add up to the bill exactly.
 */
export function splitBill(assignment: Assignment, prices: readonly number[]) {
  const totals = DINERS.map(() => 0);
  assignment.forEach((sharers, dish) => {
    const seats = [...sharers].sort((a, b) => a - b);
    const base = Math.floor(prices[dish] / seats.length);
    const left = prices[dish] - base * seats.length;
    seats.forEach((seat, i) => {
      totals[seat] += base + (i < left ? 1 : 0);
    });
  });
  return totals;
}

function formatMoney(minor: number, lang: StudioLang) {
  return lang === 'id'
    ? new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: 0}).format(minor)
    : new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(minor / 100);
}

function SplitADinnerBillDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [assignment, setAssignment] = useDemoState<Assignment>(() => START);
  const prices = DISHES.map(d => d.price[lang]);
  const shares = splitBill(assignment, prices);
  const bill = prices.reduce((a, b) => a + b, 0);
  const isExact = shares.reduce((a, b) => a + b, 0) === bill;

  const toggle = (dish: number, seat: number, pressed: boolean) =>
    setAssignment(a =>
      a.map((sharers, i) => (i !== dish ? sharers : pressed ? [...sharers, seat].sort((x, y) => x - y) : sharers.filter(s => s !== seat))),
    );

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-bill">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Bagi tagihan' : 'Split the bill'}
            </Heading>
            <span className="mh-demo-bill-cutlery" aria-hidden="true">
              <svg viewBox="0 0 28 20">
                <path d="M6 2v6q0 3 2 3v7M4 2v5M8 2v5" />
                <path d="M15 18V2q5 3 5 9h-5" />
                <path d="M24 18V2" />
              </svg>
              <span className="mh-demo-bill-glint" data-gallery-loop="glint" />
            </span>
          </div>
          <Badge
            variant={isExact ? 'success' : 'warning'}
            label={isId ? `Pas ${formatMoney(bill, lang)}` : `Adds up to ${formatMoney(bill, lang)}`}
          />
        </div>
        <List density="compact" hasDividers>
          {DISHES.map((dish, d) => (
            <ListItem
              key={dish.name.en}
              label={dish.name[lang]}
              endContent={
                <div className="mh-demo-row mh-demo-bill-dish">
                  <Text size="sm" color="secondary">
                    {formatMoney(dish.price[lang], lang)}
                  </Text>
                  <div className="mh-demo-row mh-demo-bill-seats">
                    {DINERS.map((name, seat) => {
                      const isPressed = assignment[d].includes(seat);
                      return (
                        <ToggleButton
                          key={name}
                          size="sm"
                          isIconOnly
                          icon={<Portrait seat={seat} size={20} />}
                          label={`${name} · ${dish.name[lang]}`}
                          isPressed={isPressed}
                          // A dish always has someone to pay for it.
                          isDisabled={isPressed && assignment[d].length === 1}
                          onPressedChange={pressed => toggle(d, seat, pressed)}
                        />
                      );
                    })}
                  </div>
                </div>
              }
            />
          ))}
        </List>
        <div className="mh-demo-bill-shares">
          {DINERS.map((name, seat) => (
            <div key={name} className="mh-demo-row mh-demo-bill-share">
              <Portrait seat={seat} size={32} />
              <span>
                <Text size="xsm" color="secondary">
                  {name}
                </Text>
                <Text size="sm" weight="bold">
                  {formatMoney(shares[seat], lang)}
                </Text>
                <ProgressBar
                  label={isId ? `Bagian ${name} dari tagihan` : `${name}'s part of the bill`}
                  isLabelHidden
                  value={shares[seat]}
                  max={bill}
                />
              </span>
            </div>
          ))}
        </div>
      </DemoCard>
    </div>
  );
}

export const splitADinnerBill: GalleryDemoDefinition = {
  id: 'split-a-dinner-bill',
  collection: 'commerce',
  title: {id: 'Bagi tagihan', en: 'Split the bill'},
  subtitle: {id: 'Tandai siapa makan apa, total selalu pas', en: 'Mark who ate what, the total always adds up'},
  idea: {
    id: 'Pembagi tagihan makan malam yang membagi hidangan bersama dan sisa rupiah secara adil',
    en: 'A dinner bill splitter that shares dishes and leftover cents fairly',
  },
  components: ['toggle-button', 'list', 'progress-bar', 'badge', 'card'],
  loops: [
    {
      target: 'glint',
      duration: 3200,
      easing: 'linear',
      keyframes: [{transform: 'translateX(-14px)'}, {transform: 'translateX(34px)'}],
    },
  ],
  Demo: SplitADinnerBillDemo,
};
