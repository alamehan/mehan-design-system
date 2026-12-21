import React from 'react';
import {Badge, Heading, Slider, Text} from '@astryxdesign/core';
import {InlineConfirm} from '@mehan/astryx';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const TOTAL_DEVICES = 100;
const CHECKPOINT_PERCENT = 10;

interface RolloutState {
  percent: number;
  rolledBack: boolean;
}

/** Deterministic cohort order so dots light up steadily instead of shifting randomly. */
const COHORT_ORDER: readonly number[] = Array.from({length: TOTAL_DEVICES}, (_, i) => (i * 37) % TOTAL_DEVICES);

function StageAReleaseDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<RolloutState>(() => ({
    percent: 25,
    rolledBack: false,
  }));

  const isFull = state.percent === 100;
  const badgeVariant = state.rolledBack ? 'warning' : isFull ? 'success' : 'info';
  const badgeLabel = state.rolledBack
    ? isId
      ? 'Dikembalikan'
      : 'Rolled back'
    : isFull
      ? isId
        ? 'Penuh'
        : 'Full'
      : isId
        ? 'Pratinjau'
        : 'Preview';

  const thresholdRank = new Map<number, number>();
  COHORT_ORDER.forEach((cell, rank) => thresholdRank.set(cell, rank));

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-rollout" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Rilis B4' : 'Release B4'}
          </Heading>
          <Badge variant={badgeVariant} label={badgeLabel} />
        </div>
        <div
          className="mh-demo-rollout-field"
          role="img"
          aria-label={isId ? `${state.percent} dari ${TOTAL_DEVICES} perangkat di grup pratinjau` : `${state.percent} of ${TOTAL_DEVICES} devices in preview`}
        >
          {Array.from({length: TOTAL_DEVICES}, (_, cell) => {
            const active = (thresholdRank.get(cell) ?? TOTAL_DEVICES) < state.percent;
            const isRecent = active && (thresholdRank.get(cell) ?? TOTAL_DEVICES) >= state.percent - 5;
            return (
              <span
                key={cell}
                className={`mh-demo-rollout-dot${active ? ' is-on' : ''}${isRecent ? ' is-pulse' : ''}`}
                data-gallery-loop={isRecent ? 'cohort' : undefined}
                aria-hidden="true"
              />
            );
          })}
        </div>
        <Slider
          label={isId ? 'Cakupan rilis' : 'Rollout share'}
          min={0}
          max={100}
          step={5}
          valueDisplay="text"
          formatValue={value => `${value}%`}
          value={state.percent}
          onChange={(percent: number) => setState({percent, rolledBack: false})}
        />
        <div className="mh-demo-row mh-demo-between mh-demo-rollout-foot">
          <Text size="xsm" color="secondary" hasTabularNumbers>
            {isId ? `${state.percent}/${TOTAL_DEVICES} perangkat` : `${state.percent}/${TOTAL_DEVICES} devices`}
          </Text>
          <InlineConfirm
            size="sm"
            triggerLabel={isId ? 'Kembalikan' : 'Roll back'}
            prompt={isId ? `Ke ${CHECKPOINT_PERCENT}%?` : `To ${CHECKPOINT_PERCENT}%?`}
            confirmLabel={isId ? 'Kembalikan' : 'Roll back'}
            cancelLabel={isId ? 'Batal' : 'Cancel'}
            isDisabled={state.percent <= CHECKPOINT_PERCENT}
            onConfirm={() => setState({percent: CHECKPOINT_PERCENT, rolledBack: true})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const stageARelease: GalleryDemoDefinition = {
  id: 'stage-a-release',
  collection: 'dev',
  title: {id: 'Rilis bertahap', en: 'Staged rollout'},
  subtitle: {id: 'Atur grup pratinjau dan kembalikan', en: 'Size preview cohort and roll back'},
  idea: {
    id: 'Panel rilis bertahap dengan seratus titik perangkat, slider persentase, dan tombol kembalikan dengan konfirmasi inline',
    en: 'A staged release panel with a hundred device dots, a rollout slider, and inline rollback confirmation',
  },
  components: ['inline-confirm', 'slider', 'badge', 'card'],
  loops: [
    {
      target: 'cohort',
      duration: 2400,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'scale(1)', opacity: 0.72},
        {transform: 'scale(1.22)', opacity: 1},
        {transform: 'scale(1)', opacity: 0.72},
      ],
    },
  ],
  Demo: StageAReleaseDemo,
};
