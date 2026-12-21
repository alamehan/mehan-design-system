import React, {useId} from 'react';
import {Badge, Button, Heading, IconButton, NumberInput, ProgressBar, Text} from '@astryxdesign/core';
import {Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const base = 7;
const minimum = 10;
const crest =
  'M0-50Q9-48 14-43Q29-44 35-31Q49-25 46-10Q55 3 45 14Q43 31 29 34Q21 47 7 44Q0 50-11 44Q-27 45-32 33Q-46 28-45 14Q-54 4-46-9Q-49-25-35-31Q-29-44-14-43Q-9-49 0-50Z';

function UnlockAProductionRunDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({qty: 3, held: 0}));
  const total = base + s.held;
  const left = minimum - total;
  const gold = `url(#${u}gold)`;
  const reserve = () => set({qty: Math.max(1, left - s.qty), held: s.held + s.qty});
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-minted-card" padding={0}>
        <div className="mh-demo-minted-art">
          <svg viewBox="0 0 174 208" aria-hidden="true">
            <defs>
              <linearGradient id={u + 'card'} x2=".4" y2="1">
                <stop stopColor="var(--cream)" />
                <stop offset="1" stopColor="var(--sand)" />
              </linearGradient>
              <linearGradient id={u + 'gold'} x2=".6" y2="1">
                <stop stopColor="#fff6c1" />
                <stop offset=".29" stopColor="#ffc46a" />
                <stop offset=".46" stopColor="#fff5b8" />
                <stop offset=".8" stopColor="#b77029" />
                <stop offset="1" stopColor="#ffdb7c" />
              </linearGradient>
              <linearGradient id={u + 'ink'} x2="0" y2="1">
                <stop stopColor="#132341" />
                <stop offset="1" stopColor="#27797a" />
              </linearGradient>
              <g id={u + 'pin'}>
                <path
                  d={crest}
                  transform="translate(0 4)"
                  fill="#85542e"
                  stroke="#764525"
                  strokeWidth="5"
                />
                <path d={crest} fill={gold} stroke="#ffd48d" strokeWidth="2" />
                <circle r="41" fill={`url(#${u}ink)`} stroke="#952" strokeWidth="1.6" />
                <circle r="38" fill="none" stroke={gold} strokeWidth="1.4" />
                <path d="M-4-29A18 18 0 1 0 17-4Q-6-6-4-29Z" fill={gold} />
                <path
                  d="M-35 11L-19-5 -2 13 15-9 36 9Q29 33 0 37Q-28 33-35 11Z"
                  fill="#307e81"
                  stroke={gold}
                  strokeWidth="2"
                />
                <path
                  d="M-29 22Q-16 5 -4 18T28 23Q5 49-29 22Z"
                  fill="#153b56"
                  stroke={gold}
                  strokeWidth="2"
                />
                <path
                  d="M-18 23L-11 9-15 9-7-4 1 9-3 9 4 23Z"
                  fill="#114448"
                  stroke={gold}
                  strokeWidth="1.5"
                />
                {[
                  [16, -21, 1],
                  [-26, -14, 0.55],
                  [25, -12, 0.5],
                  [-15, -25, 0.45],
                ].map(([x, y, k], i) => (
                  <path
                    key={i}
                    transform={`translate(${x} ${y}) scale(${k})`}
                    d="M0-7L2-2 7 0 2 2 0 7-2 2-7 0-2-2Z"
                    fill="#fff0a8"
                  />
                ))}
              </g>
            </defs>
            <rect x="14" y="8" width="148" height="137" rx="9" fill="#412630" opacity=".35" />
            <rect x="12" y="4" width="148" height="137" rx="9" fill={`url(#${u}card)`} />
            <rect x="17" y="9" width="138" height="127" rx="6" stroke="#ac7651" fill="none" />
            <rect x="72" y="12" width="28" height="6" rx="3" fill="var(--velvet)" />
            <path d="M23 28L35 16M23 16L35 28M139 28L151 16M139 16L151 28" stroke="#b57444" />
            <use href={'#' + u + 'pin'} transform="translate(86 76)" />
            <rect
              x="4"
              y="151"
              width="166"
              height="54"
              rx="8"
              fill="#271e30"
              stroke="#c08e67"
              strokeWidth="1.5"
            />
            {Array.from({length: minimum}, (_, i) => (
              <g key={i} transform={`translate(${23 + 32 * (i % 5)} ${165 + 25 * Math.floor(i / 5)})`}>
                <circle
                  r="11.6"
                  fill="#120f1e"
                  stroke={i >= base && i < total ? '#95ecd6' : '#674e5d'}
                  strokeWidth="1.6"
                />
                {i < total ? (
                  <use href={'#' + u + 'pin'} transform="scale(.19)" />
                ) : (
                  <path d="M-4 0H4M0 -4V4" stroke="#988998" />
                )}
              </g>
            ))}
          </svg>
          <span className="mh-demo-minted-polish">
            <i data-gallery-loop="gleam" />
          </span>
        </div>
        <div className="mh-demo-minted-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Pin Bulan' : 'Moon pin'}
          </Heading>
          <div aria-live="polite" className="mh-demo-stack-tight">
            <div className="mh-demo-row mh-demo-between">
              <Text weight="bold" size="sm" hasTabularNumbers>
                {total} / {minimum}
              </Text>
              <Badge
                variant={left ? 'info' : 'success'}
                label={left ? (id ? `Kurang ${left}` : `${left} needed`) : id ? 'Terpenuhi' : 'Funded'}
              />
            </div>
            <ProgressBar label={id ? 'Kuota' : 'Minimum'} isLabelHidden value={total} max={minimum} />
            <Text size="sm">
              {left
                ? id
                  ? 'Kirim menunggu kuota'
                  : 'Dispatch pending'
                : id
                  ? 'Dikirim 3–5 hari lagi'
                  : 'Ships in 3–5 days'}
            </Text>
          </div>
          {left ? (
            <div className="mh-demo-row mh-demo-between">
              <Text size="sm">{id ? 'Jumlah' : 'Quantity'}</Text>
              <NumberInput
                label={id ? 'Jumlah' : 'Quantity'}
                isLabelHidden
                width={94}
                size="sm"
                min={1}
                max={left}
                step={1}
                value={s.qty}
                onChange={(v) => set({...s, qty: Math.max(1, Math.min(left, Math.round(v ?? 1)))})}
              />
            </div>
          ) : (
            <Text size="sm" weight="semibold">
              {id ? `Pesananmu · ${s.held} pin` : `Reserved · ${s.held} pins`}
            </Text>
          )}
          <div className="mh-demo-row">
            {left > 0 && (
              <Button
                size="sm"
                variant="primary"
                label={id ? `Pesan ${s.qty} pin` : `Reserve ${s.qty} ${s.qty === 1 ? 'pin' : 'pins'}`}
                onClick={reserve}
              />
            )}
            {s.held > 0 &&
              (left ? (
                <IconButton
                  size="sm"
                  variant="secondary"
                  label={id ? 'Batalkan pesanan' : 'Cancel order'}
                  icon={<Undo2 size={14} />}
                  onClick={() => set({qty: 3, held: 0})}
                />
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  label={id ? 'Batalkan pesanan' : 'Cancel order'}
                  icon={<Undo2 size={14} />}
                  onClick={() => set({qty: 3, held: 0})}
                />
              ))}
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const unlockAProductionRun: GalleryDemoDefinition = {
  id: 'unlock-a-production-run',
  collection: 'commerce',
  title: {id: 'Mulai produksi pin', en: 'Unlock a production run'},
  subtitle: {
    id: 'Penuhi kuota minimum untuk melihat estimasi pengiriman',
    en: 'Meet the minimum to get a dispatch estimate',
  },
  idea: {
    id: 'Buat simulasi pesanan pin enamel dengan kuota produksi, estimasi kirim, dan pembatalan.',
    en: 'Create an enamel pin preorder with a production minimum, dispatch estimate and cancellation.',
  },
  components: [
    'card',
    'heading',
    'badge',
    'button',
    'icon-button',
    'number-input',
    'progress-bar',
    'text',
  ],
  loops: [
    {
      target: 'gleam',
      duration: 3800,
      keyframes: [
        {transform: 'translateX(0) skewX(-24deg)', opacity: 0},
        {transform: 'translateX(58px) skewX(-24deg)', opacity: 0.85, offset: 0.26},
        {transform: 'translateX(135px) skewX(-24deg)', opacity: 0, offset: 0.58},
        {transform: 'translateX(0) skewX(-24deg)', opacity: 0},
      ],
    },
  ],
  Demo: UnlockAProductionRunDemo,
};
