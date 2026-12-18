import React, {useMemo} from 'react';
import {Badge, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {DataChart} from '@mehan/astryx';
import {useDemoState} from '../runtime';
import type {GalleryDemo, GalleryDemoProps} from '../types';

type Range = 'week' | 'month' | 'quarter';

/** Revenue in thousands of US dollars; Indonesian copy converts at a flat demo rate. */
const SERIES: Record<Range, {labels: {id: string[]; en: string[]}; values: number[]; previous: number[]}> = {
  week: {
    labels: {
      id: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
      en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    values: [18, 22, 19, 27, 31, 36, 29],
    previous: [16, 19, 20, 22, 26, 30, 27],
  },
  month: {
    labels: {id: ['M1', 'M2', 'M3', 'M4'], en: ['W1', 'W2', 'W3', 'W4']},
    values: [142, 158, 171, 196],
    previous: [131, 140, 152, 160],
  },
  quarter: {
    labels: {id: ['Jan', 'Feb', 'Mar'], en: ['Jan', 'Feb', 'Mar']},
    values: [612, 688, 741],
    previous: [570, 598, 650],
  },
};

const IDR_PER_USD = 16000;

function formatMoney(thousandsUsd: number, lang: GalleryDemoProps['lang']) {
  if (lang === 'id') {
    const rupiah = thousandsUsd * 1000 * IDR_PER_USD;
    return `Rp${new Intl.NumberFormat('id-ID', {notation: 'compact', maximumFractionDigits: 1}).format(rupiah)}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(thousandsUsd * 1000);
}

function SalesAnalyticsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [range, setRange] = useDemoState<Range>(() => 'week');
  const data = SERIES[range];

  const {total, change} = useMemo(() => {
    const sum = data.values.reduce((a, b) => a + b, 0);
    const prev = data.previous.reduce((a, b) => a + b, 0);
    return {total: sum, change: ((sum - prev) / prev) * 100};
  }, [data]);

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-sales">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-stack-tight">
            <Text size="xsm" color="secondary">
              {isId ? 'Pendapatan' : 'Revenue'}
            </Text>
            <div className="mh-demo-row">
              <Text size="xl" weight="semibold" hasTabularNumbers>
                {formatMoney(total, lang)}
              </Text>
              <Badge
                variant="success"
                label={`+${change.toLocaleString(isId ? 'id-ID' : 'en-US', {maximumFractionDigits: 1})}%`}
              />
            </div>
          </div>
          <SegmentedControl
            label={isId ? 'Rentang waktu' : 'Time range'}
            size="sm"
            value={range}
            onChange={value => setRange(value as Range)}
          >
            <SegmentedControlItem value="week" label={isId ? 'Minggu' : 'Week'} />
            <SegmentedControlItem value="month" label={isId ? 'Bulan' : 'Month'} />
            <SegmentedControlItem value="quarter" label={isId ? 'Kuartal' : 'Quarter'} />
          </SegmentedControl>
        </div>
        <DataChart
          kind="area"
          height={128}
          label={isId ? 'Grafik pendapatan' : 'Revenue chart'}
          categories={data.labels[lang]}
          series={[
            {id: 'now', label: isId ? 'Periode ini' : 'This period', values: data.values},
            {id: 'before', label: isId ? 'Periode lalu' : 'Previous period', values: data.previous},
          ]}
          valueFormatter={v => formatMoney(v, lang)}
          showLegend={false}
        />
      </div>
      <span className="mh-demo-live-dot" aria-hidden="true">
        <span className="mh-demo-live-ring" data-gallery-loop="pulse" />
      </span>
    </div>
  );
}

export const salesAnalytics: GalleryDemo = {
  id: 'sales-analytics',
  collection: 'insights',
  title: {id: 'Analitik penjualan', en: 'Sales analytics'},
  subtitle: {id: 'Dasbor pendapatan', en: 'Revenue dashboard'},
  idea: {
    id: 'Dasbor penjualan toko online dengan grafik pendapatan per minggu, bulan, dan kuartal',
    en: 'An online store sales dashboard with revenue charts by week, month and quarter',
  },
  components: ['segmented-control', 'data-chart', 'badge', 'card'],
  scenery: {
    light:
      'linear-gradient(180deg, color-mix(in oklab, var(--color-accent) 10%, var(--color-background-body)), color-mix(in oklab, var(--color-accent) 24%, var(--color-background-body)))',
    dark:
      'linear-gradient(180deg, var(--color-background-body), color-mix(in oklab, var(--color-accent) 26%, var(--color-background-body)))',
  },
  loops: [
    {
      target: 'pulse',
      duration: 2000,
      easing: 'ease-out',
      keyframes: [
        {transform: 'scale(1)', opacity: 0},
        {transform: 'scale(1)', opacity: 0.7, offset: 0.08},
        {transform: 'scale(2.6)', opacity: 0, offset: 0.75},
        {transform: 'scale(1)', opacity: 0},
      ],
    },
  ],
  Demo: SalesAnalyticsDemo,
};
