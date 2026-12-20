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

function Receipt({qty, hasDiscount}: {qty: number; hasDiscount: boolean}) {
  const k = useId().replace(/:/g, '');
  const paper = `offer-paper-${k}`;
  const bottom = 92 + qty * 11 + (hasDiscount ? 12 : 0);
  // Torn bottom edge: small teeth from right to left.
  const teeth = Array.from({length: 13}, (_, i) => `L${114 - i * 8 - 4} ${bottom + 5} L${114 - (i + 1) * 8} ${bottom}`).join(' ');
  const shape = `M10 24 H114 V${bottom} ${teeth} Z`;
  return (
    <svg className="mh-demo-offer-art" viewBox="0 0 124 210" aria-hidden="true">
      <defs>
        <linearGradient id={paper} x1="0" x2="0" y1="0" y2="1">
          <stop className="mh-demo-offer-paper-1" />
          <stop offset="1" className="mh-demo-offer-paper-2" />
        </linearGradient>
      </defs>
      {/* The printer mouth the receipt comes out of. */}
      <rect x="2" y="8" width="120" height="22" rx="7" className="mh-demo-offer-printer" />
      <rect x="10" y="22" width="104" height="4" rx="2" className="mh-demo-offer-slot" />
      <path d={shape} transform="translate(2 3)" className="mh-demo-offer-shadow" />
      <path d={shape} fill={`url(#${paper})`} />
      {/* Header: a market stall mark and two lines of print. */}
      <circle cx="62" cy="42" r="7" className="mh-demo-offer-mark" />
      <path d="M58 42 q4 -6 8 0" className="mh-demo-offer-mark-ink" />
      <rect x="40" y="54" width="44" height="3" rx="1.5" className="mh-demo-offer-ink" />
      <rect x="48" y="61" width="28" height="2.4" rx="1.2" className="mh-demo-offer-ink-soft" />
      <path d="M18 72 H106" className="mh-demo-offer-rule" />
      {Array.from({length: qty}, (_, i) => (
        <g key={i}>
          <rect x="18" y={80 + i * 11} width={36 + ((i * 7) % 14)} height="3" rx="1.5" className="mh-demo-offer-ink" />
          <rect x="86" y={80 + i * 11} width="20" height="3" rx="1.5" className="mh-demo-offer-ink" />
        </g>
      ))}
      {hasDiscount && (
        <g>
          <rect x="18" y={80 + qty * 11} width="30" height="3" rx="1.5" className="mh-demo-offer-saving" />
          <rect x="84" y={80 + qty * 11} width="22" height="3" rx="1.5" className="mh-demo-offer-saving" />
        </g>
      )}
    </svg>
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
    return isId ? `Hemat ${money(r.savings)}${r.isCapped ? ' (maks)' : ''}` : `Save ${money(r.savings)}${r.isCapped ? ' (max)' : ''}`;
  };
  const message =
    chosen.savings === 0
      ? isId
        ? `Belanja ${money(chosen.subtotal)}, kurang ${money(p.minimum - chosen.subtotal)} lagi.`
        : `Basket ${money(chosen.subtotal)}, ${money(p.minimum - chosen.subtotal)} to go.`
      : chosen.isCapped
        ? isId
          ? `Kena batas ${money(p.cap)}. Bayar ${money(chosen.subtotal - chosen.savings)}.`
          : `Capped at ${money(p.cap)}. Pay ${money(chosen.subtotal - chosen.savings)}.`
        : isId
          ? `Hemat ${money(chosen.savings)}. Bayar ${money(chosen.subtotal - chosen.savings)}.`
          : `You save ${money(chosen.savings)}. Pay ${money(chosen.subtotal - chosen.savings)}.`;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-offer">
        <div className="mh-demo-offer-receipt">
          <Receipt qty={state.qty} hasDiscount={chosen.savings > 0} />
          <span className="mh-demo-offer-coupon" data-gallery-loop="coupon" aria-hidden="true">
            <i>%</i>
          </span>
        </div>
        <div className="mh-demo-offer-side">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Pakai kupon' : 'Apply an offer'}
          </Heading>
          <div className="mh-demo-row mh-demo-offer-qty">
            <Text size="sm">{isId ? 'Kopi bubuk 250 g' : 'Ground coffee 250 g'}</Text>
            <NumberInput
              label={isId ? 'Jumlah' : 'Quantity'}
              isLabelHidden
              size="sm"
              min={1}
              max={MAX_QTY}
              step={1}
              width={84}
              value={state.qty}
              onChange={value => setState(s => ({...s, qty: Math.max(1, Math.min(MAX_QTY, value ?? 1))}))}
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
              {value: 'fixed', label: isId ? `Potong ${money(p.fixed)}` : `${money(p.fixed)} off`, description: describe('fixed')},
              {value: 'percent', label: isId ? `Diskon ${p.percent}%` : `${p.percent}% off`, description: describe('percent')},
            ]}
          />
          <InlineMessage status={chosen.savings === 0 ? 'warning' : 'success'} message={message} />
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
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(-7deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: ApplyAMarketOfferDemo,
};
