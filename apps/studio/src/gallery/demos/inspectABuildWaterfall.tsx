import React, {useId} from 'react';
import {Badge, Heading, Switch, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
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

/** The launch follows the build time. A warm cache clears the clouds sooner. */
function Launch({cached}: {cached: boolean}) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className="mh-demo-build-sky" viewBox="0 0 440 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-sky`} cx=".75" cy="1" r=".72">
          <stop stopColor="#ff976c" />
          <stop offset=".33" stopColor="#a04aa8" />
          <stop offset=".67" stopColor="#33256b" />
          <stop offset="1" stopColor="#10182f" />
        </radialGradient>
        <linearGradient id={`${id}-hull`}>
          <stop stopColor="#fffbd9" /><stop offset=".42" stopColor="#f6faff" />
          <stop offset=".7" stopColor="#a1bbef" /><stop offset="1" stopColor="#7757a5" />
        </linearGradient>
        <linearGradient id={`${id}-mist`} x2="0" y2="1">
          <stop stopColor="#ffcf91" /><stop offset=".3" stopColor="#ef8d91" /><stop offset="1" stopColor="#613779" />
        </linearGradient>
        <linearGradient id={`${id}-tail`} x2="0" y2="1">
          <stop stopColor="#fffed3" /><stop offset=".5" stopColor="#ffc453" /><stop offset="1" stopColor="#f94a28" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="440" height="128" fill={`url(#${id}-sky)`} />
      {Array.from({length: 61}, (_, i) => (
        <circle key={i} cx={229 + (i * 79) % 211} cy={(i * i * 3 + i * 17) % 107} r={i % 9 ? .65 : 1.2} fill="#fff9e7" opacity={.28 + (i % 5) * .15} />
      ))}
      <path d="M217 123Q270 -14 452 31M238 141Q374 94 426 -16" fill="none" stroke="#d69bff" opacity=".38" />
      <path d="M267 76l2 -8 2 8 7 2 -7 2 -2 7 -2 -7 -7 -2ZM396 22l1 -5 1 5 5 1 -5 1 -1 5 -1 -5 -5 -1Z" fill="#fff9d1" />
      <g transform="translate(409 78) rotate(-24)">
        <ellipse rx="40" ry="8" fill="none" stroke="#f7ad87" strokeWidth="3" />
        <circle r="22" fill={`url(#${id}-mist)`} />
        <path d="M-40 0A40 8 0 0 0 40 0" fill="none" stroke="#ffdbab" strokeWidth="3" />
      </g>
      <g className="mh-demo-build-rocket" style={{transform: cached ? 'translate(355px, 42px) rotate(40deg)' : 'translate(305px, 59px) rotate(27deg)'}}>
        <path d="M-8 22L-19 105L0 127L17 107L8 22Z" fill={`url(#${id}-tail)`} />
        <path d="M-5 23L0 63L6 23" fill="#fffbd5" />
        <path d="M-8 4Q-26 12 -23 33L-9 20H9L23 33Q26 12 8 4" fill="#ff5c39" />
        <path d="M-10 15H10L8 25H-8Z" fill="#273459" stroke="#91bdff" strokeWidth="2" />
        <path d="M0 -42Q21 -19 11 18H-11Q-21 -19 0 -42" fill={`url(#${id}-hull)`} />
        <path d="M0 -42Q-8 -34 -11 -22H11Q8 -34 0 -42M-12 11H12L11 18H-11Z" fill="#ff5531" />
        <circle cy="-6" r="9" fill="#182758" stroke="#7687c2" strokeWidth="2" />
        <path d="M-6 -6Q-5 -13 2 -12L-5 -3Z" fill="#86f1ff" />
      </g>
      <path d="M185 128Q208 102 230 113Q244 86 269 99Q283 78 306 112Q326 99 337 111Q358 83 379 109Q408 88 422 108Q430 102 440 103V128Z" fill={`url(#${id}-mist)`} />
      <path d="M200 128Q218 119 247 126Q269 102 297 124Q320 113 350 128Q386 98 407 119Q420 105 440 116V128Z" fill="#503474" />
    </svg>
  );
}

function InspectABuildWaterfallDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [useCache, setUseCache] = useDemoState<boolean>(() => false);
  const plan = planBuild(useCache);
  const totals = buildTotals(useCache);
  const saved = buildTotals(false).elapsed - buildTotals(true).elapsed;
  const seconds = (n: number) => (isId ? `${n} dtk` : `${n} s`);

  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-night mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-build" padding={0}>
          <div className="mh-demo-build-banner">
            <Launch cached={useCache} />
            <div className="mh-demo-row" aria-live="polite">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                Orbit CI · {seconds(totals.elapsed)}
              </Heading>
              {useCache && <Badge variant="success" label={`−${seconds(saved)}`} />}
            </div>
            <Text size="sm" hasTabularNumbers>
              {isId ? `Berurutan ${seconds(totals.sum)}` : `One by one ${seconds(totals.sum)}`}
            </Text>
            <Switch label={isId ? 'Pakai cache' : 'Use cache'} value={useCache} onChange={setUseCache} />
          </div>
          <div className="mh-demo-build-chart" role="group" aria-label={isId ? 'Durasi langkah' : 'Step durations'}>
            {plan.map(step => {
              const meta = STEPS.find(s => s.id === step.id)!;
              const isCached = useCache && meta.cached !== undefined;
              return (
                <div key={step.id} className="mh-demo-build-lane">
                  <Text size="sm">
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
                  <Text size="sm" color="secondary" hasTabularNumbers>
                    {seconds(step.seconds)}
                  </Text>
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
  components: ['switch', 'badge', 'card'],
  loops: [
    {
      target: 'scan',
      duration: 2800,
      easing: 'linear',
      keyframes: [{transform: 'translateX(0px)'}, {transform: 'translateX(124px)'}],
    },
  ],
  Demo: InspectABuildWaterfallDemo,
};
