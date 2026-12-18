import React from 'react';
import {Badge, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {Sparkline} from '@mehan/astryx';
import {ChartNoAxesCombined, TrendingUp} from 'lucide-react';
import {useDemoState} from '../runtime';
import {pastelScenery} from '../scenery';
import type {GalleryDemo, GalleryDemoProps} from '../types';

type Range = 'week' | 'month' | 'quarter';

interface RangeData {
  /** Revenue per point in US dollars; the Indonesian copy converts at a flat demo rate. */
  values: number[];
  previousTotal: number;
  ticks: {id: string[]; en: string[]};
}

const RANGES: Record<Range, RangeData> = {
  week: {
    values: [5200, 6100, 5600, 7300, 6900, 8400, 9100],
    previousTotal: 43100,
    ticks: {id: ['Sen', 'Kam', 'Min'], en: ['Mon', 'Thu', 'Sun']},
  },
  month: {
    values: [31200, 29800, 33400, 32100, 35900, 34700, 38200, 37400, 40100, 39300, 42800, 44600],
    previousTotal: 398000,
    ticks: {id: ['1 Mar', '15 Mar', '31 Mar'], en: ['Mar 1', 'Mar 15', 'Mar 31']},
  },
  quarter: {
    values: [98000, 104000, 101000, 112000, 118000, 115000, 124000, 131000, 127000, 138000, 142000, 149000],
    previousTotal: 1320000,
    ticks: {id: ['Jan', 'Feb', 'Mar'], en: ['Jan', 'Feb', 'Mar']},
  },
};

const IDR_PER_USD = 16000;
/** Sparkline geometry (its own 5 px inner padding included). */
const CHART = {width: 340, height: 92, pad: 5} as const;

function formatMoney(usd: number, lang: GalleryDemoProps['lang']) {
  if (lang === 'id') {
    return `Rp${new Intl.NumberFormat('id-ID', {notation: 'compact', maximumFractionDigits: 1}).format(usd * IDR_PER_USD)}`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(usd);
}

/** Where the Sparkline draws its last point, so the live ping can sit on it. */
function endPoint(values: number[]) {
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const last = values[values.length - 1];
  const innerH = CHART.height - CHART.pad * 2;
  return {x: CHART.width - CHART.pad, y: CHART.pad + innerH - ((last - min) / range) * innerH};
}

function SalesAnalyticsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [range, setRange] = useDemoState<Range>(() => 'week');
  const data = RANGES[range];
  const total = data.values.reduce((a, b) => a + b, 0);
  const change = ((total - data.previousTotal) / data.previousTotal) * 100;
  const end = endPoint(data.values);

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-sales">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row">
            <span className="mh-demo-icon-chip" aria-hidden="true">
              <ChartNoAxesCombined size={16} />
            </span>
            <Text size="lg" weight="semibold">
              {isId ? 'Pendapatan' : 'Revenue'}
            </Text>
          </div>
          <SegmentedControl
            label={isId ? 'Rentang waktu' : 'Time range'}
            size="sm"
            value={range}
            onChange={value => setRange(value as Range)}
          >
            <SegmentedControlItem value="week" label={isId ? '7 hr' : '7 d'} />
            <SegmentedControlItem value="month" label={isId ? '30 hr' : '30 d'} />
            <SegmentedControlItem value="quarter" label={isId ? '90 hr' : '90 d'} />
          </SegmentedControl>
        </div>
        <div className="mh-demo-row mh-demo-sales-figure">
          <Text size="3xl" weight="bold" hasTabularNumbers>
            {formatMoney(total, lang)}
          </Text>
          <Badge
            variant="success"
            icon={<TrendingUp size={12} />}
            label={`${change.toLocaleString(isId ? 'id-ID' : 'en-US', {maximumFractionDigits: 1})}%`}
          />
        </div>
        <div className="mh-demo-sales-chart">
          <Sparkline
            data={data.values}
            label={isId ? 'Grafik pendapatan' : 'Revenue chart'}
            variant="area"
            width={CHART.width}
            height={CHART.height}
          />
          <span
            className="mh-demo-live-dot"
            style={{left: end.x - 4, top: end.y - 4}}
            aria-hidden="true"
          >
            <span className="mh-demo-live-ring" data-gallery-loop="pulse" />
          </span>
        </div>
        <div className="mh-demo-row mh-demo-between mh-demo-ticks" aria-hidden="true">
          {data.ticks[lang].map(tick => (
            <Text key={tick} size="xsm" color="secondary">
              {tick}
            </Text>
          ))}
        </div>
      </div>
    </div>
  );
}

export const salesAnalytics: GalleryDemo = {
  id: 'sales-analytics',
  collection: 'insights',
  title: {id: 'Analitik penjualan', en: 'Sales analytics'},
  subtitle: {id: 'Dasbor pendapatan', en: 'Revenue dashboard'},
  idea: {
    id: 'Dasbor penjualan toko online dengan grafik pendapatan 7, 30, dan 90 hari',
    en: 'An online store sales dashboard with 7, 30 and 90 day revenue charts',
  },
  components: ['segmented-control', 'sparkline', 'badge', 'card'],
  scenery: pastelScenery(40),
  loops: [
    {
      target: 'pulse',
      duration: 2200,
      easing: 'ease-out',
      keyframes: [
        {transform: 'scale(1)', opacity: 0},
        {transform: 'scale(1)', opacity: 0.7, offset: 0.08},
        {transform: 'scale(2.8)', opacity: 0, offset: 0.75},
        {transform: 'scale(1)', opacity: 0},
      ],
    },
  ],
  Demo: SalesAnalyticsDemo,
};
