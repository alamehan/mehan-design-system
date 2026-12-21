import React from 'react';
import {
  Heading,
  Badge,
  Text,
  SegmentedControl,
  SegmentedControlItem,
  Grid,
  ToggleButton,
  Divider,
  Button,
} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function ExchangeASizeDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const sizes = ['S', 'M', 'L', 'XL'],
    colors = id ? ['Pasir', 'Biru', 'Hijau'] : ['Sand', 'Blue', 'Green'];
  const [s, set] = useDemoState(() => ({size: 0, color: '0', done: false}));
  const color = Number(s.color);
  const missing = [[2], [0], [1, 3]][color];
  const out = missing.includes(s.size);
  const original = color === 0 && s.size === 1;
  const diff = [0, 2, -1][color] + (s.size === 3 ? 2 : 0);
  const money = (v: number) => (id ? 'Rp ' + (v * 15000).toLocaleString('id-ID') : '$' + v.toFixed(2));
  const change =
    diff === 0
      ? id
        ? 'Harga sama'
        : 'Same price'
      : (diff > 0 ? (id ? 'Tambah ' : 'Pay ') : id ? 'Kembali ' : 'Refund ') + money(Math.abs(diff));

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-fitting-card">
        <div className="mh-demo-fitting-art">
          <svg viewBox="0 0 173 206" aria-hidden="true">
            <path
              d="M4 66L20 36 53 23Q85 51 116 23L150 37 169 66 145 89 134 77 140 166H32L36 76 24 88Z"
              fill={['#cba479', '#537ca8', '#669586'][color]}
              stroke="#4b353c"
              strokeOpacity=".35"
            />
            <path d="M53 24Q82 76 117 24Q89 41 53 24" fill="#212533" opacity=".36" />
            <path
              d="M34 76L43 47M133 78L125 46M36 159H137"
              fill="none"
              stroke="#fff5ce"
              strokeDasharray="3 3"
              opacity=".7"
            />
            <path d="M39 112Q25 34 86 14Q130 26 128 78" fill="none" stroke="#684126" strokeWidth="2" />
            <g transform="translate(43 97) rotate(9)">
              <path d="M-30-31L-10-46H10L30-31V37H-30Z" fill="#ffefcf" stroke="#b48958" />
              <circle cy="-33" r="4" fill="#866241" />
              <text textAnchor="middle" fill="#664632" fontSize="10" y="-13">
                {id ? 'Dibeli' : 'Bought'}
              </text>
              <text y="15" textAnchor="middle" fontWeight="800" fontSize="27" fill="#382f3c">
                M
              </text>
              <path d="M-18 23H18" stroke="#866241" strokeWidth="6" strokeDasharray="1 2 3 1 2 1" />
            </g>
            <path d="M78 99H94M87 93L94 99 87 105" stroke="white" strokeWidth="3" fill="none" />
          </svg>
          <div className="mh-demo-fitting-tag" data-gallery-loop="swing">
            <svg viewBox="0 0 63 99" aria-hidden="true">
              <path d="M31 1L61 20V94H2V20Z" fill="#26334d" stroke="#ffedc6" />
              <circle cx="31" cy="13" r="5" fill="#e0b478" />
              <text x="31" y="35" textAnchor="middle" fontSize="10" fill="#fff">
                {id ? 'Baru' : 'New'}
              </text>
              <text x="31" y="66" textAnchor="middle" fontSize="27" fontWeight="800" fill="#fff">
                {sizes[s.size]}
              </text>
              <text x="31" y="85" textAnchor="middle" fontSize="10" fill="#f4ccc8">
                {colors[color]}
              </text>
            </svg>
          </div>
          <div className="mh-demo-fitting-scale" aria-hidden="true">
            {sizes.map((size, i) => (
              <b key={size} data-sold={missing.includes(i)} data-on={s.size === i}>
                {size}
              </b>
            ))}
          </div>
        </div>
        <div className="mh-demo-fitting-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Tukar baju' : 'Exchange'}
          </Heading>
          {s.done ? (
            <div className="mh-demo-stack-tight" aria-live="polite">
              <div>
                <Badge variant="success" label={id ? 'Dikonfirmasi' : 'Confirmed'} />
              </div>
              <Text weight="semibold">
                {sizes[s.size]} · {colors[color]}
              </Text>
              <Text size="sm">{change}</Text>
              <Text size="xsm" color="secondary">
                {id ? 'Simulasi lokal' : 'Local simulation'}
              </Text>
            </div>
          ) : (
            <>
              <SegmentedControl
                size="sm"
                label={id ? 'Warna' : 'Color'}
                value={s.color}
                onChange={(color) => set({...s, color})}
              >
                {colors.map((label, i) => (
                  <SegmentedControlItem key={i} value={String(i)} label={label} />
                ))}
              </SegmentedControl>
              <Grid columns={4} gap={1}>
                {sizes.map((size, i) => (
                  <ToggleButton
                    key={size}
                    size="sm"
                    label={size}
                    isPressed={i === s.size}
                    onPressedChange={() => set({...s, size: i})}
                  />
                ))}
              </Grid>
              <Divider variant="subtle" />
              <div className="mh-demo-stack-tight" aria-live="polite">
                <Text size="xsm" color="secondary">
                  {money(18)} → {money(18 + diff)}
                </Text>
                <Text size="sm" weight="semibold">
                  {out
                    ? id
                      ? 'Stok habis'
                      : 'Sold out'
                    : original
                      ? id
                        ? 'Pilih yang berbeda'
                        : 'Pick another option'
                      : change}
                </Text>
              </div>
            </>
          )}
          <Button
            size="sm"
            label={s.done ? (id ? 'Ubah pilihan' : 'Change selection') : id ? 'Konfirmasi' : 'Confirm'}
            variant={s.done ? 'secondary' : 'primary'}
            isDisabled={out || original}
            onClick={() => set({...s, done: !s.done})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const exchangeASize: GalleryDemoDefinition = {
  id: 'exchange-a-size',
  collection: 'commerce',
  title: {id: 'Tukar ukuran baju', en: 'Exchange a size'},
  subtitle: {
    id: 'Cek stok dan selisih harga sebelum menukar',
    en: 'Check stock and price before exchanging',
  },
  idea: {
    id: 'Buat simulasi tukar ukuran dan warna baju dengan status stok dan selisih harga sebelum konfirmasi.',
    en: 'Simulate a garment exchange with stock checks and price differences before local confirmation.',
  },
  components: [
    'card',
    'heading',
    'badge',
    'text',
    'segmented-control',
    'grid',
    'toggle-button',
    'divider',
    'button',
  ],
  loops: [
    {
      target: 'swing',
      duration: 4200,
      keyframes: [
        {transform: 'rotate(-5deg)'},
        {transform: 'rotate(4deg)'},
        {transform: 'rotate(-5deg)'},
      ],
    },
  ],
  Demo: ExchangeASizeDemo,
};
