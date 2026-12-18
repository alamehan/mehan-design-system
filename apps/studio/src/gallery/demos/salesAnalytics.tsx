import React from 'react';
import {Badge, Heading, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {Sparkline} from '@mehan/astryx';
import {ChartNoAxesCombined, TrendingUp} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Range = 'week' | 'month' | 'quarter';

interface RangeData {
  /** Revenue for the range in US dollars; the Indonesian copy converts at a flat demo rate. */
  total: number;
  /** Change against the range before, in percent. */
  change: number;
  /** The shape of the range, thirteen samples as in the draft. */
  values: number[];
  ticks: {id: string[]; en: string[]};
}

const RANGES: Record<Range, RangeData> = {
  week: {
    total: 12680,
    change: 8.2,
    values: [12, 20, 31, 19, 24, 43, 46, 33, 44, 65, 54, 79, 69],
    ticks: {id: ['11 Des', '13 Des', '15 Des', '17 Des'], en: ['Dec 11', 'Dec 13', 'Dec 15', 'Dec 17']},
  },
  month: {
    total: 48250,
    change: 12.4,
    values: [13, 21, 40, 27, 49, 45, 60, 48, 50, 71, 58, 82, 89],
    ticks: {id: ['18 Nov', '28 Nov', '8 Des', '17 Des'], en: ['Nov 18', 'Nov 28', 'Dec 8', 'Dec 17']},
  },
  quarter: {
    total: 134570,
    change: 17.5,
    values: [20, 38, 27, 46, 33, 62, 54, 73, 79, 67, 91, 81, 87],
    ticks: {id: ['19 Sep', '19 Okt', '18 Nov', '17 Des'], en: ['Sep 19', 'Oct 19', 'Nov 18', 'Dec 17']},
  },
};

const IDR_PER_USD = 16000;
/** Sparkline geometry (its own 5 px inner padding included). */
const CHART = {width: 340, height: 104, pad: 5} as const;

function formatMoney(usd: number, lang: GalleryDemoProps['lang']) {
  if (lang === 'id') {
    return `Rp${new Intl.NumberFormat('id-ID', {notation: 'compact', maximumFractionDigits: 1}).format(usd * IDR_PER_USD)}`;
  }
  return new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}).format(usd);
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
  const [range, setRange] = useDemoState<Range>(() => 'month');
  const data = RANGES[range];
  const end = endPoint(data.values);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-sales">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row">
            <span className="mh-demo-icon-chip" aria-hidden="true">
              <ChartNoAxesCombined size={16} />
            </span>
            <Heading level={2} accessibilityLevel={3} weight="bold">{isId ? 'Pendapatan' : 'Revenue'}</Heading>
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
            {formatMoney(data.total, lang)}
          </Text>
          <Badge
            variant="success"
            icon={<TrendingUp size={12} />}
            label={`${data.change.toLocaleString(isId ? 'id-ID' : 'en-US', {maximumFractionDigits: 1})}%`}
          />
        </div>
        <div className="mh-demo-sales-chart">
          <span className="mh-demo-sales-grid" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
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
      </DemoCard>
    </div>
  );
}

export const salesAnalytics: GalleryDemoDefinition = {
  id: 'sales-analytics',
  collection: 'insights',
  title: {id: 'Analitik penjualan', en: 'Sales analytics'},
  subtitle: {id: 'Dasbor pendapatan', en: 'Revenue dashboard'},
  idea: {
    id: 'Dasbor penjualan toko online dengan grafik pendapatan 7, 30, dan 90 hari',
    en: 'An online store sales dashboard with 7, 30 and 90 day revenue charts',
  },
  components: ['segmented-control', 'sparkline', 'badge', 'card'],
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
