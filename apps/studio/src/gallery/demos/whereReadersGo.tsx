import React, {useId} from 'react';
import {Badge, Divider, Heading, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const visits = [
  [360, 180, 60],
  [140, 120, 140],
];
const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
const sources = ['search', 'direct'];

function WhereReadersGoDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [filter, setFilter] = useDemoState(() => 'all');
  const sourceNames = id ? ['Pencarian', 'Langsung'] : ['Search', 'Direct'];
  const actions = id ? ['Baca', 'Simpan', 'Keluar'] : ['Read', 'Save', 'Exit'];
  const active = (i: number) => filter === 'all' || filter === sources[i];
  const totals = actions.map((_, j) => sum(visits.map((row, i) => (active(i) ? row[j] : 0))));
  const format = (n: number) => n.toLocaleString(id ? 'id-ID' : 'en-US');
  const hues = ['var(--read)', 'var(--save)', 'var(--exit)'];
  const targetStarts = [6, 76, 122];
  const starts = [11, 85];
  const unit = 0.12;
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-routes-panel" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Jejak pembaca' : 'Reader paths'}
          </Heading>
          <Badge variant="neutral" label={`${format(sum(totals))} ${id ? 'kunjungan' : 'visits'}`} />
        </div>
        <SegmentedControl size="sm" label={id ? 'Sumber' : 'Source'} value={filter} onChange={setFilter}>
          <SegmentedControlItem value="all" label={id ? 'Semua' : 'All'} />
          {sources.map((key, i) => (
            <SegmentedControlItem key={key} value={key} label={sourceNames[i]} />
          ))}
        </SegmentedControl>
        <Divider variant="subtle" />
        <div className="mh-demo-routes-chart" aria-live="polite">
          <svg viewBox="0 0 376 154" aria-hidden="true">
            <defs>
              {hues.map((h, j) => (
                <linearGradient key={j} id={u + j}>
                  <stop stopColor="var(--inlet)" stopOpacity=".32" />
                  <stop offset="1" stopColor={h} stopOpacity=".82" />
                </linearGradient>
              ))}
            </defs>
            {visits.map((row, i) => (
              <g key={i} opacity={active(i) ? 1 : 0.11}>
                {row.map((count, j) => {
                  const a = starts[i] + sum(row.slice(0, j)) * unit;
                  const b = targetStarts[j] + (i ? visits[0][j] * unit : 0);
                  const h = count * unit;
                  return (
                    <path
                      key={j}
                      d={`M98 ${a} C178 ${a} 200 ${b} 278 ${b}v${h} C200 ${b + h} 178 ${a + h} 98 ${a + h}Z`}
                      fill={`url(#${u}${j})`}
                      stroke="var(--color-background-surface)"
                      strokeWidth=".6"
                    />
                  );
                })}
                <rect
                  x="92"
                  y={starts[i]}
                  width="6"
                  height={sum(row) * unit}
                  rx="2"
                  fill="var(--inlet)"
                />
              </g>
            ))}
            {totals.map((n, j) => (
              <rect
                key={j}
                x="278"
                y={targetStarts[j] + (active(0) ? 0 : visits[0][j] * unit)}
                width="6"
                height={n * unit}
                rx="2"
                fill={hues[j]}
              />
            ))}
          </svg>
          {sourceNames.map((name, i) => (
            <div
              className="mh-demo-routes-source"
              key={name}
              style={{top: starts[i] + (sum(visits[i]) * unit) / 2, opacity: active(i) ? 1 : 0.45}}
            >
              <Text size="sm" color="secondary">
                {name}
              </Text>
              <Text size="xl" weight="bold" hasTabularNumbers>
                {format(sum(visits[i]))}
              </Text>
            </div>
          ))}
          {actions.map((action, j) => (
            <div className="mh-demo-routes-action" key={action} style={{top: [32, 87, 135][j]}}>
              <Text size="sm" color="secondary">
                {action}
              </Text>
              <Text size="lg" weight="bold" hasTabularNumbers>
                {format(totals[j])}
              </Text>
            </div>
          ))}
          <span className="mh-demo-routes-spark" data-gallery-loop="glint" aria-hidden="true" />
        </div>
      </DemoCard>
    </div>
  );
}

export const whereReadersGo: GalleryDemoDefinition = {
  id: 'where-readers-go',
  collection: 'insights',
  title: {id: 'Jejak pembaca', en: 'Where readers go'},
  subtitle: {id: 'Telusuri kunjungan menurut sumber', en: 'Follow visits by source'},
  idea: {
    id: 'Buat diagram alur yang menghubungkan sumber kunjungan dengan tindakan pembaca.',
    en: 'Build a flow diagram connecting traffic sources with reader actions.',
  },
  components: ['card', 'heading', 'badge', 'segmented-control', 'divider', 'text'],
  loops: [
    {
      target: 'glint',
      duration: 4100,
      keyframes: [
        {transform: 'translate(0,0)', opacity: 0},
        {transform: 'translate(34px,4px)', opacity: 1, offset: 0.2},
        {transform: 'translate(102px,30px)', opacity: 1, offset: 0.47},
        {transform: 'translate(158px,36px)', opacity: 0, offset: 0.7},
        {transform: 'translate(0,0)', opacity: 0},
      ],
    },
  ],
  Demo: WhereReadersGoDemo,
};
