import React from 'react';
import {
  Badge,
  Button,
  CodeBlock,
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Text,
} from '@astryxdesign/core';
import {GitMerge, RotateCcw} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Resolution = 'none' | 'current' | 'incoming' | 'both';

interface ConflictState {
  resolution: Resolution;
  merged: boolean;
}

/** Builds the diff snippet shown in CodeBlock for each conflict choice. */
export function buildMergeSnippet(resolution: Resolution): string {
  if (resolution === 'current') {
    return ['  export const retries = 2;', '+ export const timeout = 5000;', '  export const region = "sg";'].join('\n');
  }
  if (resolution === 'incoming') {
    return ['  export const retries = 2;', '+ export const timeout = 12000;', '  export const region = "sg";'].join('\n');
  }
  if (resolution === 'both') {
    return ['  export const retries = 2;', '+ export const timeout = 12000;', '+ export const fallback = 5000;'].join('\n');
  }
  return ['  export const retries = 2;', '- export const timeout = 5000;', '+ export const timeout = 12000;'].join('\n');
}

function ResolveATextConflictDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<ConflictState>(() => ({
    resolution: 'none',
    merged: false,
  }));

  const resolved = state.resolution !== 'none';
  const badgeVariant = state.merged ? 'success' : resolved ? 'info' : 'warning';
  const badgeLabel = state.merged
    ? isId
      ? 'Digabung'
      : 'Merged'
    : resolved
      ? isId
        ? 'Siap'
        : 'Ready'
      : isId
        ? '1 konflik'
        : '1 conflict';

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-conflict" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row mh-demo-conflict-title">
            <span className={`mh-demo-conflict-dot is-${badgeVariant}`} data-gallery-loop="merge" aria-hidden="true" />
            <Heading level={2} accessibilityLevel={3} weight="bold">
              config.ts
            </Heading>
          </div>
          <Badge variant={badgeVariant} label={badgeLabel} />
        </div>
        <div className="mh-demo-conflict-code">
          <CodeBlock
            code={buildMergeSnippet(state.resolution)}
            language="typescript"
            isDiff
            size="sm"
            width="100%"
            hasCopyButton={false}
            hasLanguageLabel={false}
          />
        </div>
        <div className="mh-demo-conflict-pick">
          <SegmentedControl
            label={isId ? 'Pilih versi' : 'Choose version'}
            size="sm"
            value={state.resolution === 'none' ? '' : state.resolution}
            onChange={value => setState({resolution: value as Resolution, merged: false})}
          >
            <SegmentedControlItem value="current" label={isId ? 'Saat ini' : 'Current'} />
            <SegmentedControlItem value="incoming" label={isId ? 'Masuk' : 'Incoming'} />
            <SegmentedControlItem value="both" label={isId ? 'Keduanya' : 'Both'} />
          </SegmentedControl>
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Text size="xsm" color="secondary">
            {state.merged
              ? isId
                ? 'Perubahan diterapkan lokal.'
                : 'Applied in local preview.'
              : resolved
                ? isId
                  ? 'Semua konflik teratasi.'
                  : 'Conflict ready to merge.'
                : isId
                  ? 'Pilih versi untuk menggabung.'
                  : 'Pick a side to unlock merge.'}
          </Text>
          {state.merged ? (
            <Button
              variant="secondary"
              size="sm"
              label={isId ? 'Ubah lagi' : 'Reopen'}
              icon={<RotateCcw size={14} />}
              onClick={() => setState(s => ({...s, merged: false}))}
            />
          ) : (
            <Button
              variant="primary"
              size="sm"
              isDisabled={!resolved}
              label={isId ? 'Gabung' : 'Merge'}
              icon={<GitMerge size={14} />}
              onClick={() => setState(s => ({...s, merged: true}))}
            />
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const resolveATextConflict: GalleryDemoDefinition = {
  id: 'resolve-a-text-conflict',
  collection: 'dev',
  title: {id: 'Konflik teks', en: 'Merge conflict'},
  subtitle: {id: 'Pilih revisi lalu gabung', en: 'Pick a revision and merge'},
  idea: {
    id: 'Penyelaras konflik kode mini dengan tampilan diff, pilihan versi saat ini atau masuk, dan tombol gabung lokal',
    en: 'A miniature merge conflict resolver with diff view, current or incoming choices, and local merge button',
  },
  components: ['code-block', 'segmented-control', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'merge',
      duration: 3200,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.4}, {opacity: 1}, {opacity: 0.4}],
    },
  ],
  Demo: ResolveATextConflictDemo,
};
