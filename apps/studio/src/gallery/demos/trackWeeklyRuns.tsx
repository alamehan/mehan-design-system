import React from 'react';
import {Badge, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {DataChart} from '@mehan/astryx';
import {Footprints, TrendingUp} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';
import type {StudioLang} from '../../studioState';

type Unit = 'km' | 'mi';

/** Distance run each day this week, in kilometres. */
const KM = [4.2, 2.8, 6.1, 8.4, 3.6, 5.9, 7.2];
/** Last week's total, in kilometres, for the change shown under this week's total. */
const LAST_WEEK_KM = 34.6;
const KM_PER_MILE = 1.609344;

const DAYS = {
  id: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
} as const;

function formatDistance(km: number, unit: Unit, lang: StudioLang): string {
  const value = unit === 'km' ? km : km / KM_PER_MILE;
  const number = new Intl.NumberFormat(lang === 'id' ? 'id-ID' : 'en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}).format(value);
  return `${number} ${unit}`;
}

function TrackWeeklyRunsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [unit, setUnit] = useDemoState<Unit>(() => 'km');
  const totalKm = KM.reduce((sum, km) => sum + km, 0);
  const change = Math.round(((totalKm - LAST_WEEK_KM) / LAST_WEEK_KM) * 100);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-run">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row mh-demo-run-total">
            <span className="mh-demo-run-icon" data-gallery-loop="step" aria-hidden="true">
              <Footprints size={20} />
            </span>
            <span className="mh-demo-run-value">{formatDistance(totalKm, unit, lang)}</span>
            <Text size="sm" color="secondary">
              {isId ? 'minggu ini' : 'this week'}
            </Text>
            <Badge
              variant="success"
              icon={<TrendingUp size={12} />}
              label={`+${change}%`}
            />
          </div>
          <SegmentedControl label={isId ? 'Satuan jarak' : 'Distance unit'} size="sm" value={unit} onChange={value => setUnit(value as Unit)}>
            <SegmentedControlItem value="km" label="km" />
            <SegmentedControlItem value="mi" label="mi" />
          </SegmentedControl>
        </div>
        {/* The chart's idle hint is English-only in the kit, so the Indonesian card hides that one line; the readout itself still appears. */}
        <div className={isId ? 'mh-demo-run-chart mh-demo-run-chart-id' : 'mh-demo-run-chart'}>
          <DataChart
            kind="bar"
            label={isId ? 'Jarak lari per hari' : 'Distance run per day'}
            height={140}
            categories={DAYS[lang]}
            series={[{id: 'distance', label: isId ? 'Jarak' : 'Distance', values: KM.map(km => (unit === 'km' ? km : km / KM_PER_MILE))}]}
            valueFormatter={value => formatDistance(unit === 'km' ? value : value * KM_PER_MILE, unit, lang)}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const trackWeeklyRuns: GalleryDemoDefinition = {
  id: 'track-weekly-runs',
  collection: 'insights',
  title: {id: 'Lari mingguan', en: 'Weekly runs'},
  subtitle: {id: 'Jarak setiap hari', en: 'Distance by day'},
  idea: {
    id: 'Catatan lari mingguan dengan total jarak, perubahan dari minggu lalu dan grafik batang per hari',
    en: 'A weekly running log with the total distance, the change from last week and a bar chart by day',
  },
  components: ['data-chart', 'segmented-control', 'badge', 'card'],
  loops: [
    {
      target: 'step',
      duration: 2600,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0) rotate(0deg)'}, {transform: 'translateY(-2px) rotate(-6deg)'}, {transform: 'translateY(0) rotate(0deg)'}],
    },
  ],
  Demo: TrackWeeklyRunsDemo,
};
