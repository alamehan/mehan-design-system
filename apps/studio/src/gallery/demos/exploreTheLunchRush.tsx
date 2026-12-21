import React, {useId} from 'react';
import {Badge, Heading, SegmentedControl, SegmentedControlItem, Switch, Text} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

// [items, minutes]. The unusually long wait belongs to a two-item order.
const orders = [
  [1, 3],
  [1, 6],
  [2, 5],
  [2, 9],
  [3, 7],
  [3, 10],
  [3, 13],
  [4, 11],
  [4, 15],
  [5, 13],
  [5, 17],
  [5, 20],
  [6, 16],
  [6, 21],
  [7, 19],
  [7, 23],
  [8, 21],
  [8, 25],
  [2, 32],
] as const;
const outlier = orders.length - 1;
const x = (n: number) => 30 + 28 * (n - 1);
const y = (n: number) => 124 - n * 3.34;
function ExploreTheLunchRushDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(() => ({group: 'all', exclude: false}));
  const active = ([n]: (typeof orders)[number], i: number) =>
    (s.group === 'all' || n <= 3 === (s.group === 'small')) && (!s.exclude || i !== outlier);
  const sample = orders.filter(active);
  const average = sample.reduce((sum, [, mins]) => sum + mins, 0) / sample.length;
  const fmt = average.toLocaleString(id ? 'id-ID' : 'en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-rush-view">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Jam makan siang' : 'Lunch rush'}
          </Heading>
          <Badge variant="neutral" label={`${sample.length} ${id ? 'pesanan' : 'orders'}`} />
        </div>
        <SegmentedControl
          size="sm"
          label={id ? 'Ukuran pesanan' : 'Order size'}
          value={s.group}
          onChange={(group) => set({...s, group})}
        >
          <SegmentedControlItem value="all" label={id ? 'Semua' : 'All'} />
          <SegmentedControlItem value="small" label={id ? '1–3 menu' : '1–3 items'} />
          <SegmentedControlItem value="large" label={id ? '4–8 menu' : '4–8 items'} />
        </SegmentedControl>
        <div className="mh-demo-rush-data">
          <div className="mh-demo-rush-grid">
            <svg
              viewBox="0 0 240 146"
              role="img"
              aria-label={
                id
                  ? 'Durasi persiapan dalam menit menurut jumlah menu'
                  : 'Prep time in minutes by item count'
              }
            >
              {[0, 10, 20, 30].map((n) => (
                <g key={n}>
                  <text x="15" y={y(n) + 4} fill="currentColor" textAnchor="end" fontSize="11">
                    {n}
                  </text>
                  <path d={`M21 ${y(n)}H238`} stroke="var(--color-border)" />
                </g>
              ))}
              {Array.from({length: 8}, (_, i) => (
                <text x={x(i + 1)} y="141" key={i} textAnchor="middle" fill="currentColor" fontSize="11">
                  {i + 1}
                </text>
              ))}
              <path
                d={`M21 ${y(average)}H238`}
                stroke="currentColor"
                strokeDasharray="4 4"
                strokeWidth="1.3"
                opacity=".72"
              />
              {orders.map((pair, i) => (
                <circle
                  key={i}
                  cx={x(pair[0])}
                  cy={y(pair[1])}
                  r={i === outlier ? 6 : 4.6}
                  opacity={active(pair, i) ? 1 : 0.11}
                  fill={i === outlier ? '#e6c589' : pair[0] <= 3 ? 'var(--small)' : 'var(--large)'}
                  stroke={i === outlier ? '#9c681d' : 'var(--color-background-surface)'}
                  strokeWidth="1.4"
                />
              ))}
            </svg>
            <i
              className="mh-demo-rush-halo"
              hidden={s.exclude || s.group === 'large'}
              data-gallery-loop="beacon"
              aria-hidden="true"
            />
          </div>
          <div className="mh-demo-rush-legend" aria-live="polite">
            <Text size="sm" color="secondary">
              {id ? 'Rata-rata' : 'Average wait'}
            </Text>
            <Text size="2xl" weight="bold" hasTabularNumbers>
              {fmt} <Text size="sm">{id ? 'menit' : 'min'}</Text>
            </Text>
            <span className="mh-demo-rush-anomaly">
              <i />
              <Text size="sm" hasTabularNumbers>
                32 {id ? 'menit' : 'min'}
              </Text>
            </span>
            <Text size="xsm" color="secondary">
              {s.exclude || s.group === 'large'
                ? id
                  ? 'Dikecualikan'
                  : 'Excluded'
                : id
                  ? 'Termasuk'
                  : 'Included'}
            </Text>
          </div>
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Text size="xsm" color="secondary">
            {id ? 'Jumlah menu →' : 'Items per order →'}
          </Text>
          <Switch
            size="sm"
            label={id ? 'Abaikan pencilan' : 'Exclude outlier'}
            value={s.exclude}
            isDisabled={s.group === 'large'}
            onChange={(exclude) => set({...s, exclude})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const exploreTheLunchRush: GalleryDemoDefinition = {
  id: 'explore-the-lunch-rush',
  collection: 'insights',
  title: {id: 'Jelajahi jam makan siang', en: 'Explore the lunch rush'},
  subtitle: {
    id: 'Bandingkan waktu tunggu menurut ukuran pesanan',
    en: 'Compare wait times by order size',
  },
  idea: {
    id: 'Buat diagram sebar pesanan makan siang yang menghitung ulang rata-rata waktu tunggu ketika pesanan difilter.',
    en: 'Build a lunch order scatterplot that updates the average wait as orders are filtered.',
  },
  components: ['card', 'heading', 'segmented-control', 'switch', 'badge', 'text'],
  loops: [
    {
      target: 'beacon',
      duration: 3600,
      keyframes: [
        {transform: 'scale(.7)', opacity: 0},
        {transform: 'scale(1)', opacity: 0.85, offset: 0.22},
        {transform: 'scale(1.9)', opacity: 0, offset: 0.75},
        {transform: 'scale(.7)', opacity: 0},
      ],
    },
  ],
  Demo: ExploreTheLunchRushDemo,
};
