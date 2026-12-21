import React, {useId} from 'react';
import {ClickableCard, Heading, Badge, Text, ProgressBar, Button, IconButton} from '@astryxdesign/core';
import {Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const coins = [1, 2, 5],
  stock = [3, 2, 1],
  fare = 8;
const fresh = () => ({picks: [] as number[], paid: false});

function CountForeignChangeDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(fresh);
  const u = useId();
  const total = s.picks.reduce((a, b) => a + b, 0);
  const equivalent = (n: number) =>
    id ? 'Rp ' + (4000 * n).toLocaleString('id-ID') : '$' + (0.25 * n).toFixed(2);
  const enough = total >= fare;
  const change = total - fare;
  const optimal = total === fare && s.picks.length === 3;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-purse-card">
        <div className="mh-demo-purse-art">
          <svg viewBox="0 0 189 206" aria-hidden="true">
            <defs>
              <linearGradient id={u + 'hide'} x2=".5" y2="1">
                <stop stopColor="#cd8145" />
                <stop offset="1" stopColor="#88452d" />
              </linearGradient>
            </defs>
            <path d="M8 85L27 45 171 50 182 108 10 117Z" fill="#5d3029" />
            <g transform="rotate(-7 94 53)">
              <rect x="23" y="16" width="146" height="81" rx="9" fill="#fcf1d0" />
              <rect
                x="26"
                y="19"
                width="140"
                height="75"
                rx="7"
                fill="none"
                stroke="#946041"
                strokeDasharray="3 2"
              />
              <text x="96" y="39" fontSize="11" fontWeight="650" fill="#855333" textAnchor="middle">
                {id ? 'KURS CONTOH' : 'SAMPLE RATE'}
              </text>
              <text x="96" y="60" fontSize="15" fontWeight="800" fill="#343541" textAnchor="middle">
                1 = {equivalent(1)}
              </text>
            </g>
            <path d="M8 79Q90 102 182 79V187Q182 198 169 198H20Q8 198 8 186Z" fill={`url(#${u}hide)`} />
            <path
              d="M13 86Q100 108 177 86V185Q177 192 169 192H19Q13 192 13 185Z"
              stroke="#ffcd91"
              strokeDasharray="3 3"
              fill="none"
            />
          </svg>
          <div className="mh-demo-purse-coins">
            {coins.map((value, i) => {
              const left = stock[i] - s.picks.filter((n) => n === value).length;
              const coin = (
                <span className="mh-demo-purse-coin" data-empty={!left}>
                  <svg viewBox="0 0 54 54" aria-hidden="true">
                    <circle cx="27" cy="29" r="24" fill="#693f30" />
                    <circle
                      cx="27"
                      cy="26"
                      r="24"
                      stroke="#ffe9af"
                      fill={['#e7925a', '#d2e0ea', '#ffc54f'][i]}
                    />
                    <circle
                      cx="27"
                      cy="26"
                      r="20"
                      stroke="#694432"
                      fill="none"
                      strokeDasharray="1 2.65"
                      strokeWidth="2"
                    />
                    <circle cx="27" cy="26" r="16" stroke="#fff4cb" fill="none" strokeWidth="1.6" />
                    <text
                      x="27"
                      y="34"
                      fontSize="23"
                      fontWeight="850"
                      fill="#513729"
                      textAnchor="middle"
                    >
                      {value}
                    </text>
                  </svg>
                  {i === 2 && <i data-gallery-loop="spark" />}
                </span>
              );
              return (
                <div key={value} className="mh-demo-purse-stack">
                  {left && !s.paid ? (
                    <ClickableCard
                      className="mh-demo-purse-tile"
                      variant="transparent"
                      padding={0}
                      label={String(value)}
                      onClick={() => set({...s, picks: [...s.picks, value]})}
                    >
                      {coin}
                    </ClickableCard>
                  ) : (
                    coin
                  )}
                  <strong>×{left}</strong>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mh-demo-purse-panel">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {id ? 'Ongkos' : 'Fare'}
            </Heading>
            <Badge variant="neutral" label={id ? '8 unit' : '8 units'} />
          </div>
          <div className="mh-demo-stack-tight" aria-live="polite">
            <Text size="lg" weight="bold" hasTabularNumbers>
              {total} · {equivalent(total)}
            </Text>
            <ProgressBar
              label={id ? 'Pembayaran' : 'Payment'}
              isLabelHidden
              value={Math.min(total, 8)}
              max={8}
            />
            <Text size="sm">
              {enough
                ? (id ? 'Kembali ' : 'Change ') + change
                : (id ? 'Kurang ' : 'Still due ') + -change}
            </Text>
          </div>
          <div className="mh-demo-stack-tight">
            <Text size="sm" weight="semibold">
              {s.picks.length + (id ? ' koin' : s.picks.length === 1 ? ' coin' : ' coins')}
            </Text>
            <Text size="xsm" color="secondary">
              {s.paid
                ? optimal
                  ? id
                    ? 'Pas dan paling hemat!'
                    : 'Exact and minimal!'
                  : id
                    ? 'Coba 5 + 2 + 1'
                    : 'Try 5 + 2 + 1'
                : id
                  ? 'Target · 3 koin, pas'
                  : 'Goal · exact in 3 coins'}
            </Text>
          </div>
          {s.paid ? (
            <Button
              size="sm"
              variant="secondary"
              label={id ? 'Ulangi' : 'Again'}
              onClick={() => set(fresh())}
            />
          ) : (
            <div className="mh-demo-row mh-demo-between">
              <IconButton
                size="sm"
                variant="secondary"
                label={id ? 'Urungkan' : 'Undo'}
                isDisabled={!s.picks.length}
                icon={<Undo2 size={15} />}
                onClick={() => set({...s, picks: s.picks.slice(0, -1)})}
              />
              <Button
                size="sm"
                variant="primary"
                label={id ? 'Bayar' : 'Pay'}
                isDisabled={!enough}
                onClick={() => set({...s, paid: true})}
              />
            </div>
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const countForeignChange: GalleryDemoDefinition = {
  id: 'count-foreign-change',
  collection: 'travel',
  title: {id: 'Hitung uang kembalian', en: 'Count foreign change'},
  subtitle: {
    id: 'Bayar ongkos dengan sesedikit mungkin koin',
    en: 'Pay a fare with as few coins as possible',
  },
  idea: {
    id: 'Buat simulasi dompet koin yang menghitung ongkos, kembalian, dan nilai setara dengan kurs contoh tetap.',
    en: 'Build a coin wallet that compares a fare, change due and the converted amount at a fixed sample rate.',
  },
  components: [
    'card',
    'clickable-card',
    'heading',
    'badge',
    'text',
    'progress-bar',
    'button',
    'icon-button',
  ],
  loops: [
    {
      target: 'spark',
      duration: 3800,
      keyframes: [
        {transform: 'translateX(-20px) skewX(-24deg)', opacity: 0},
        {transform: 'translateX(24px) skewX(-24deg)', opacity: 0.8},
        {transform: 'translateX(65px) skewX(-24deg)', opacity: 0, offset: 0.72},
        {transform: 'translateX(-20px) skewX(-24deg)', opacity: 0},
      ],
    },
  ],
  Demo: CountForeignChangeDemo,
};
