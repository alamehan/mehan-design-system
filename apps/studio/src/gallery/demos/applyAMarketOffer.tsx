import React, {useId} from 'react';
import {Heading, NumberInput, Text} from '@astryxdesign/core';
import {ChoiceTiles, InlineMessage} from '@mehan/astryx';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

type Offer = 'fixed' | 'percent';

/** Prices in the smallest currency unit of the page language (rupiah, cents). */
const PRICES: Record<StudioLang, {unit: number; fixed: number; minimum: number; percent: number; cap: number}> = {
  id: {unit: 18000, fixed: 10000, minimum: 50000, percent: 20, cap: 15000},
  en: {unit: 600, fixed: 300, minimum: 1500, percent: 20, cap: 450},
};

const MAX_QTY = 6;

interface OfferState {
  offer: Offer;
  qty: number;
}

/** What an offer takes off a basket: nothing below its minimum, never more than its cap. */
export function offerSavings(offer: Offer, qty: number, lang: StudioLang) {
  const p = PRICES[lang];
  const subtotal = qty * p.unit;
  if (offer === 'fixed') return {subtotal, savings: subtotal >= p.minimum ? p.fixed : 0, isCapped: false};
  const raw = Math.round((subtotal * p.percent) / 100);
  return {subtotal, savings: Math.min(raw, p.cap), isCapped: raw > p.cap};
}

function formatMoney(minor: number, lang: StudioLang) {
  return lang === 'id'
    ? new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: 0}).format(minor)
    : new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(minor / 100);
}

/** The front pouch stays in focus as the rest of the order stacks up behind it. */
function FarmStand({qty, savings, lang}: {qty: number; savings: number; lang: StudioLang}) {
  const id = useId().replace(/:/g, '');
  const stacks = [[0, 0], [30, -9], [-27, -13], [8, -23], [-42, -30], [40, -32]];
  return (
    <div className="mh-demo-offer-stand" aria-hidden="true">
      <svg viewBox="0 0 154 248" className="mh-demo-offer-landscape">
        <defs>
          <linearGradient id={`${id}-sky`} x2="0" y2="1">
            <stop className="mh-demo-offer-zenith" />
            <stop offset=".44" className="mh-demo-offer-horizon" />
          </linearGradient>
          <linearGradient id={`${id}-kraft`} x1=".1" y1="0" x2=".9" y2=".4">
            <stop stopColor="#ffdfa2" />
            <stop offset=".4" stopColor="#eeb76a" />
            <stop offset=".92" stopColor="#cd8141" />
            <stop offset="1" stopColor="#ae5622" />
          </linearGradient>
          <linearGradient id={`${id}-wood`} x1="0" y1="0" x2=".5" y2="1">
            <stop stopColor="#f9b663" />
            <stop offset="1" stopColor="#a2452d" />
          </linearGradient>
          <g id={`${id}-bag`}>
            <path d="M-37 -61H39L38 -44L48 -25L52 60L41 65L-47 64L-42 -32L-36 -44Z" fill="#893b1b" />
            <path d="M-37 -61H39L38 -44L34 -34L38 65H-47L-42 -32L-36 -44Z" fill={`url(#${id}-kraft)`} />
            <path d="M-36 -45L-39 -36L37 -43Z" fill="#9e531f" />
            <path d="M-36 -58H38M-36 -54H38M-39 -31L-43 42M-40 60H29" stroke="#fff0b8" opacity=".65" strokeWidth="1.6" />
            <path d="M38 -44L47 -25L40 -17L34 -34M38 64L43 45L51 60" fill="#ba682e" />
            <rect x="-36" y="-25" width="65" height="73" rx="3" fill="#13483e" />
            <circle cx="-4" cy="2" r="21" fill="#fff0c6" />
            <circle cx="3" cy="-5" r="8" fill="#ff7b33" />
            <path d="M-25 5L-12 -8L5 9L12 1L20 11V24H-25Z" fill="#5da173" />
            <path d="M-28 10Q-16 15 4 7L23 4V26H-28Z" fill="#13483e" />
            <path d="M-20 15Q-4 17 12 10M-15 19Q-3 22 10 15" stroke="#ffca70" fill="none" />
            <text x="-4" y="38" textAnchor="middle" fill="#ffedba" fontSize="12" fontWeight="800" letterSpacing="2">BUKIT</text>
          </g>
          <g id={`${id}-leaf`}>
            <path d="M0 0Q-17 -30 1 -54Q23 -28 0 0" fill="#185541" />
            <path d="M0 0Q23 -28 1 -54L0 0" fill="#367d48" />
            <path d="M0 0L1 -48M0 -16L8 -32M0 -26L-6 -35" fill="none" stroke="#aada6e" />
          </g>
          <g id={`${id}-bean`}>
            <ellipse rx="9" ry="5.5" fill="#522516" />
            <path d="M-8 0C-2 -3 3 3 8 0" fill="none" stroke="#d08b56" />
            <path d="M-6 -2L-2 -4" stroke="#a66332" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </defs>
        <rect width="154" height="248" fill={`url(#${id}-sky)`} />
        <circle cx="51" cy="43" r="34" fill="#ffdea2" opacity=".25" />
        <circle cx="51" cy="43" r="23" fill="#fff5bf" />
        <path d="M0 66L32 50L59 64L96 34L154 71V148H0Z" fill="#9a747f" />
        <path d="M96 34L87 55L95 52L72 79L59 64Z" fill="#ffc184" />
        <path d="M0 81Q50 41 96 78L154 57V190H0Z" fill="#548575" />
        <path d="M0 76Q62 120 154 66V190H0Z" fill="#245952" />
        <path d="M0 86Q72 128 154 78M0 95Q68 141 154 88" stroke="#bccc67" strokeWidth="3" fill="none" />
        <path d="M7 155Q41 202 154 113V192H0V146" fill="#153d37" />
        <g transform="translate(148 72)">
          {[-73, -40, -5, 27].map(a => <use key={a} href={`#${id}-leaf`} transform={`rotate(${a})`} />)}
          {[[-18, -16], [-6, -21], [-8, -10], [3, -14]].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <circle r="6" fill="#a32219" />
              <circle r="5" cx="-1" cy="-1" fill="#f64226" />
              <circle r="1.5" cx="-3" cy="-3" fill="#ffd28e" />
            </g>
          ))}
        </g>
        <rect y="184" width="154" height="64" fill={`url(#${id}-wood)`} />
        <path d="M0 202L154 191M0 236L154 215M13 240L150 221" stroke="#793721" opacity=".5" />
        <ellipse cx="85" cy="199" rx="65" ry="13" fill="#522111" opacity=".48" />
        {stacks.slice(0, qty).reverse().map(([x, y]) => (
          <use
            key={x}
            href={`#${id}-bag`}
            className="mh-demo-offer-bag"
            transform={`translate(${72 + x} ${137 + y}) scale(${x === 0 ? 1 : .88})`}
          />
        ))}
        <use href={`#${id}-leaf`} transform="translate(-5 209) rotate(37)" />
        <use href={`#${id}-leaf`} transform="translate(-8 206) rotate(86) scale(.9)" />
        {[[38, 218, 13], [59, 210, -38], [81, 226, 46], [107, 211, -29], [122, 204, 63], [135, 221, 10]].map(([x, y, angle]) => (
          <use key={x} href={`#${id}-bean`} transform={`translate(${x} ${y}) rotate(${angle})`} />
        ))}
      </svg>
      <div className="mh-demo-offer-coupon" data-gallery-loop="coupon">
        <svg viewBox="0 0 108 53">
          <path d="M10 1L12 30L33 1" fill="none" stroke="#f9efcd" strokeWidth="1.6" />
          <path d="M1 30L15 15H104Q107 15 107 18V47Q107 50 104 50H15L1 36Z" fill={savings ? '#ffd256' : '#ffefcf'} />
          <circle cx="12" cy="32" r="4" fill="#69351c" />
          <text x="60" y="38" textAnchor="middle" fontSize="15" fontWeight="800" fill="#352014">
            {savings ? `−${formatMoney(savings, lang)}` : lang === 'id' ? 'Harga awal' : 'Full price'}
          </text>
        </svg>
      </div>
    </div>
  );
}

function ApplyAMarketOfferDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<OfferState>(() => ({offer: 'fixed', qty: 2}));
  const p = PRICES[lang];
  const money = (n: number) => formatMoney(n, lang);
  const chosen = offerSavings(state.offer, state.qty, lang);
  const describe = (offer: Offer) => {
    const r = offerSavings(offer, state.qty, lang);
    if (r.savings === 0) return `Min. ${money(p.minimum)}`;
    if (r.isCapped) return isId ? `Maks. ${money(p.cap)}` : `Max. ${money(p.cap)}`;
    return isId ? `Hemat ${money(r.savings)}` : `Save ${money(r.savings)}`;
  };
  const message =
    chosen.savings === 0
      ? isId
        ? `Belanja ${money(chosen.subtotal)}, kurang ${money(p.minimum - chosen.subtotal)} lagi.`
        : `Basket ${money(chosen.subtotal)}, ${money(p.minimum - chosen.subtotal)} to go.`
      : chosen.isCapped
        ? isId
          ? `Maks. ${money(p.cap)}. Bayar ${money(chosen.subtotal - chosen.savings)}.`
          : `Capped at ${money(p.cap)}. Pay ${money(chosen.subtotal - chosen.savings)}.`
        : isId
          ? `Hemat ${money(chosen.savings)}. Bayar ${money(chosen.subtotal - chosen.savings)}.`
          : `You save ${money(chosen.savings)}. Pay ${money(chosen.subtotal - chosen.savings)}.`;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-offer" padding={0}>
        <FarmStand qty={state.qty} savings={chosen.savings} lang={lang} />
        <div className="mh-demo-offer-side">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Pakai kupon' : 'Apply an offer'}
          </Heading>
          <div className="mh-demo-row mh-demo-offer-qty">
            <Text size="sm">{isId ? 'Kopi bubuk 250 g' : 'Coffee · 250 g'}</Text>
            <NumberInput
              label={isId ? 'Jumlah' : 'Quantity'}
              isLabelHidden
              size="sm"
              min={1}
              max={MAX_QTY}
              step={1}
              width={84}
              value={state.qty}
              onChange={value => setState(s => ({...s, qty: Math.max(1, Math.min(MAX_QTY, Math.round(value ?? 1)))}))}
            />
          </div>
          <ChoiceTiles
            label={isId ? 'Kupon' : 'Offer'}
            isLabelHidden
            columns={2}
            density="compact"
            value={state.offer}
            onChange={value => setState(s => ({...s, offer: value as Offer}))}
            options={[
              {value: 'fixed', label: isId ? money(p.fixed) : `${money(p.fixed)} off`, description: describe('fixed')},
              {value: 'percent', label: isId ? `Diskon ${p.percent}%` : `${p.percent}% off`, description: describe('percent')},
            ]}
          />
          <div aria-live="polite">
            <InlineMessage status={chosen.savings === 0 ? 'warning' : 'success'} message={message} />
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const applyAMarketOffer: GalleryDemoDefinition = {
  id: 'apply-a-market-offer',
  collection: 'commerce',
  title: {id: 'Pakai kupon', en: 'Apply an offer'},
  subtitle: {id: 'Bandingkan potongan tetap dan persen', en: 'Compare a fixed and a percentage offer'},
  idea: {
    id: 'Kasir pasar yang menunjukkan hemat sebenarnya dari kupon, lengkap dengan minimal belanja dan batas potongan',
    en: 'A market checkout that shows what each offer really saves, with its minimum and cap',
  },
  components: ['choice-tiles', 'number-input', 'inline-message', 'card'],
  loops: [
    {
      target: 'coupon',
      duration: 3000,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(-8deg)'}, {transform: 'rotate(-4deg)'}, {transform: 'rotate(-8deg)'}],
    },
  ],
  Demo: ApplyAMarketOfferDemo,
};
