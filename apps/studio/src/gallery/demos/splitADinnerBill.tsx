import React, {useId} from 'react';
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

/** Overhead view. The glass positions follow seat order, even when a guest opts out. */
function DinnerTable({drinks}: {drinks: readonly number[]}) {
  const wood = useId();
  const check = useId();
  const plate = useId();
  const rice = useId();
  const yolk = useId();
  const glaze = useId();
  const juice = useId();
  const slice = useId();
  return (
    <div className="mh-demo-bill-table" aria-hidden="true">
      <svg viewBox="0 0 440 122" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={wood} x2="1" y2=".25">
            <stop stopColor="#ffecc7" />
            <stop offset=".5" stopColor="#e9aa68" />
            <stop offset="1" stopColor="#b96236" />
          </linearGradient>
          <pattern id={check} width="24" height="24" patternUnits="userSpaceOnUse">
            <rect width="24" height="24" fill="#ffebca" />
            <path d="M0 6h24M6 0v24" stroke="#d73725" strokeWidth="12" opacity=".45" />
          </pattern>
          <radialGradient id={plate}>
            <stop offset=".68" stopColor="#fff8e9" />
            <stop offset=".83" stopColor="#dcd2c2" />
            <stop offset=".9" stopColor="#fffdf6" />
            <stop offset="1" stopColor="#f4ecda" />
          </radialGradient>
          <radialGradient id={rice} cx=".28" cy=".25" r=".8">
            <stop stopColor="#ffbe52" />
            <stop offset=".66" stopColor="#dd7624" />
            <stop offset="1" stopColor="#883710" />
          </radialGradient>
          <radialGradient id={yolk} cx=".3" cy=".22" r=".8">
            <stop stopColor="#fff996" />
            <stop offset=".49" stopColor="#ffbe00" />
            <stop offset="1" stopColor="#fa7506" />
          </radialGradient>
          <linearGradient id={glaze} x2="0" y2="1">
            <stop stopColor="#6c1f0e" />
            <stop offset=".3" stopColor="#e7822f" />
            <stop offset=".65" stopColor="#a03910" />
            <stop offset="1" stopColor="#39131a" />
          </linearGradient>
          <radialGradient id={juice}>
            <stop stopColor="#ffcc41" />
            <stop offset=".85" stopColor="#ff900d" />
            <stop offset="1" stopColor="#e9550a" />
          </radialGradient>
          <g id={slice}>
            <circle r="10" fill="#339046" />
            <circle r="8.5" fill="#ddeb86" />
            <path d="M-6-3Q0-9 6-3L1-1ZM-5-1l4 2v5q-5-1-4-7M6-1Q6 5 1 6V1" fill="#8abd49" />
          </g>
        </defs>
        <rect width="440" height="122" fill={`url(#${wood})`} />
        {[8, 22, 49, 67, 88, 102, 117].map(y => (
          <path key={y} d={`M0 ${y}q57 4 110 0t122 1 208-1`} fill="none" stroke="#914510" opacity=".16" />
        ))}
        <g transform="rotate(-17 250 50)">
          <rect x="165" y="-54" width="146" height="234" rx="4" fill={`url(#${check})`} />
          <path d="M169-46v229M307-46v229" stroke="#fff8e7" strokeWidth="2" />
        </g>
        <g className="mh-demo-bill-plates">
          <g transform="translate(344 15) rotate(-18)">
            <rect x="-58" y="-31" width="116" height="62" rx="18" fill={`url(#${plate})`} />
            <path d="M-49 8Q-49-28 14-21L29 0 4 21Z" fill="#619641" />
            {[-15, 0, 15].map((y, i) => (
              <g key={y} transform={`translate(${i * 2} ${y}) rotate(${i * 3 - 4})`}>
                <path d="M-47 1h115" stroke="#af672f" strokeWidth="3" strokeLinecap="round" />
                <path d="M-47 0h115" stroke="#ffe695" strokeWidth="2" strokeLinecap="round" />
                {[0, 1, 2, 3, 4].map(n => (
                  <g key={n} transform={`translate(${n * 13 - 43} 0) rotate(${n % 2 ? 6 : -6})`}>
                    <path d="M0-3Q2-9 9-7l5 3-1 9-7 2-6-3Z" fill={`url(#${glaze})`} />
                    <path d="M4-6l1 6m4-4 1 7" stroke="#531d0d" strokeWidth="2" />
                  </g>
                ))}
              </g>
            ))}
          </g>
          <g transform="translate(230 62)">
            <circle r="58" fill={`url(#${plate})`} />
            <circle r="54" fill="none" stroke="#277471" strokeWidth="2.5" />
            <circle r="51" fill="none" stroke="#47958a" />
            <path d="M-41-19Q-11-57 35-27L27 32Q-6 54-41 19Z" fill="#50883c" />
            <circle cx="-5" cy="3" r="38" fill={`url(#${rice})`} />
            {Array.from({length: 74}, (_, i) => {
              const angle = i * 2.4;
              const radius = Math.sqrt(i / 74) * 36;
              return (
                <rect key={i} x="-2" y="-1" width="5" height={i % 5 ? 2 : 4} rx="1"
                  transform={`translate(${Math.cos(angle) * radius - 5} ${Math.sin(angle) * radius + 3}) rotate(${i * 47})`}
                  fill={['#fff0ac', '#9f450e', '#ffcb62', '#f4a238', '#458138', '#f04514', '#ffdda1'][i % 7]} />
              );
            })}
            <path d="M-31-6Q-30-24-17-23C-5-34 7-22 9-16 28-13 22 9 12 12 7 26-9 23-16 17-32 20-40 4-31-6Z" fill="#fffbed" stroke="#d9842a" strokeWidth="2" />
            <circle cx="-7" cy="-3" r="13" fill={`url(#${yolk})`} />
            <path d="M-16-6q1-5 7-6" stroke="#fffacd" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            {[[-18, 34], [-6, 38], [7, 37]].map(([x, y]) => <use key={x} href={`#${slice}`} x={x} y={y} />)}
            <path d="M23 28q-7-19 12-23l9 7q-5 16-21 16" fill="#ea3721" />
            <path d="M30 19l6-7m0 7 4-5" stroke="#ffad5f" strokeWidth="2" />
          </g>
          {[[328, 83], [407, 54], [372, 83]].map(([x, y], seat) => drinks.includes(seat) && (
            <g key={seat} transform={`translate(${x} ${y})`}>
              <circle r="19" fill={`url(#${juice})`} stroke="#fff9e6" strokeWidth="3" />
              <path d="M-12-7h9v9h-9ZM3 3h9v8H3Z" fill="#fff8d0" opacity=".65" />
              <path d="M1 3 12-24l7-3" stroke="white" strokeWidth="4" fill="none" />
              <path d="M1 3 12-24l7-3" stroke={LOOKS[seat].shirt} strokeWidth="2.8" fill="none" />
              <use href={`#${slice}`} x="-12" y="11" />
            </g>
          ))}
        </g>
      </svg>
      <span className="mh-demo-bill-steam" data-gallery-loop="steam">
        <svg viewBox="0 0 42 32"><path d="M13 32C-6 15 24 15 8 0M28 32C9 18 39 16 24 4" fill="none" stroke="#fffef2" strokeWidth="4" /></svg>
      </span>
    </div>
  );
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
      <DemoCard className="mh-demo-sheet mh-demo-bill" padding={0}>
        <div className="mh-demo-bill-banner">
          <DinnerTable drinks={assignment[2]} />
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Bagi tagihan' : 'Split the bill'}
          </Heading>
          <Badge variant={isExact ? 'success' : 'warning'} label={`Total ${formatMoney(bill, lang)}`} />
        </div>
        <List density="compact" edge="flush" hasDividers>
          {DISHES.map((dish, d) => (
            <ListItem
              key={dish.name.en}
              label={dish.name[lang]}
              endContent={
                <div className="mh-demo-row mh-demo-bill-dish">
                  <Text size="sm" color="secondary" hasTabularNumbers>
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
                          icon={<Portrait seat={seat} size={16} />}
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
        <div className="mh-demo-bill-shares" aria-live="polite">
          {DINERS.map((name, seat) => (
            <div key={name} className="mh-demo-row mh-demo-bill-share">
              <Portrait seat={seat} size={32} />
              <span>
                <Text size="xsm" color="secondary">
                  {name}
                </Text>
                <Text size="sm" weight="bold" hasTabularNumbers>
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
      target: 'steam',
      duration: 4200,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'translate(0,0)', opacity: 0},
        {transform: 'translate(4px,-10px)', opacity: 0.82},
        {transform: 'translate(8px,-26px)', opacity: 0},
        {transform: 'translate(0,0)', opacity: 0},
      ],
    },
  ],
  Demo: SplitADinnerBillDemo,
};
