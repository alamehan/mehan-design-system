import React from 'react';
import {Heading, Switch, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {MetricCard} from '@mehan/astryx';
import {DemoCard} from '../DemoCard';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type StepId = 'install' | 'lint' | 'types' | 'compile' | 'test' | 'bundle';

/** One build, in seconds. Installing waits for nothing; the rest wait for the steps they name. */
const STEPS: ReadonlyArray<{id: StepId; label: {id: string; en: string}; seconds: number; cached?: number; after: readonly StepId[]}> = [
  {id: 'install', label: {id: 'Pasang', en: 'Install'}, seconds: 18, cached: 2, after: []},
  {id: 'lint', label: {id: 'Lint', en: 'Lint'}, seconds: 9, after: ['install']},
  {id: 'types', label: {id: 'Tipe', en: 'Types'}, seconds: 14, after: ['install']},
  {id: 'compile', label: {id: 'Kompilasi', en: 'Compile'}, seconds: 26, after: ['install']},
  {id: 'test', label: {id: 'Tes', en: 'Test'}, seconds: 15, after: ['compile']},
  {id: 'bundle', label: {id: 'Bundel', en: 'Bundle'}, seconds: 8, after: ['compile']},
];

/** The chart's time axis, in seconds. */
const AXIS = 60;

export interface PlannedStep {
  id: StepId;
  start: number;
  seconds: number;
}

/** When each step starts and how long it runs, every step as early as its inputs allow. */
export function planBuild(useCache: boolean): PlannedStep[] {
  const done = new Map<StepId, number>();
  return STEPS.map(step => {
    const start = Math.max(0, ...step.after.map(id => done.get(id) ?? 0));
    const seconds = useCache && step.cached !== undefined ? step.cached : step.seconds;
    done.set(step.id, start + seconds);
    return {id: step.id, start, seconds};
  });
}

/** Wall-clock time of the build, and the sum of every step's own time. */
export function buildTotals(useCache: boolean) {
  const plan = planBuild(useCache);
  return {
    elapsed: Math.max(...plan.map(s => s.start + s.seconds)),
    sum: plan.reduce((total, s) => total + s.seconds, 0),
  };
}

/** Steps on the longest chain, drawn brighter. */
const CRITICAL = new Set<StepId>(['install', 'compile', 'test']);

function InspectABuildWaterfallDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [useCache, setUseCache] = useDemoState<boolean>(() => false);
  const plan = planBuild(useCache);
  const totals = buildTotals(useCache);
  const other = buildTotals(!useCache);
  const seconds = (n: number) => (isId ? `${n} dtk` : `${n} s`);
  const change = totals.elapsed - other.elapsed;

  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-night mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-build">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Urutan build' : 'Build waterfall'}
            </Heading>
            <Switch label={isId ? 'Pakai cache' : 'Use cache'} value={useCache} onChange={setUseCache} />
          </div>
          <div className="mh-demo-build-body">
          <div className="mh-demo-build-chart" role="img" aria-label={isId ? `Build selesai dalam ${seconds(totals.elapsed)}` : `The build takes ${seconds(totals.elapsed)}`}>
            {plan.map(step => {
              const meta = STEPS.find(s => s.id === step.id)!;
              const isCached = useCache && meta.cached !== undefined;
              return (
                <div key={step.id} className="mh-demo-build-lane">
                  <Text size="xsm" color="secondary">
                    {meta.label[lang]}
                  </Text>
                  <span className="mh-demo-build-track" aria-hidden="true">
                    <span
                      className={`mh-demo-build-bar mh-demo-build-${step.id}${CRITICAL.has(step.id) ? ' is-critical' : ''}${isCached ? ' is-cached' : ''}`}
                      style={{left: `${(step.start / AXIS) * 100}%`, width: `${(step.seconds / AXIS) * 100}%`}}
                    >
                      {step.id === 'compile' && <span className="mh-demo-build-scan" data-gallery-loop="scan" />}
                    </span>
                  </span>
                </div>
              );
            })}
            <div className="mh-demo-build-lane mh-demo-build-axis" aria-hidden="true">
              <span />
              <span className="mh-demo-build-ticks">
                {[0, 20, 40, 60].map(t => (
                  <Text key={t} size="xsm" color="secondary" hasTabularNumbers>
                    {seconds(t)}
                  </Text>
                ))}
              </span>
            </div>
          </div>
          <MetricCard
            label={isId ? 'Waktu build' : 'Build time'}
            value={seconds(totals.elapsed)}
            delta={{value: `${change > 0 ? '+' : '−'}${seconds(Math.abs(change))}`, direction: change > 0 ? 'up' : 'down', sentiment: change > 0 ? 'negative' : 'positive'}}
            caption={isId ? `Berurutan: ${seconds(totals.sum)}` : `One by one: ${seconds(totals.sum)}`}
          />
          </div>
        </DemoCard>
      </div>
    </Theme>
  );
}

export const inspectABuildWaterfall: GalleryDemoDefinition = {
  id: 'inspect-a-build-waterfall',
  collection: 'dev',
  title: {id: 'Urutan build', en: 'Build waterfall'},
  subtitle: {id: 'Lihat langkah yang berjalan paralel', en: 'See which steps run in parallel'},
  idea: {
    id: 'Dasbor CI yang menggambar langkah build sebagai garis waktu dan membandingkan waktu build dengan dan tanpa cache',
    en: 'A CI dashboard that draws build steps on a timeline and compares the build time with and without a cache',
  },
  components: ['switch', 'metric-card', 'card'],
  loops: [
    {
      target: 'scan',
      duration: 2800,
      easing: 'linear',
      keyframes: [{transform: 'translateX(0px)'}, {transform: 'translateX(84px)'}],
    },
  ],
  Demo: InspectABuildWaterfallDemo,
};
