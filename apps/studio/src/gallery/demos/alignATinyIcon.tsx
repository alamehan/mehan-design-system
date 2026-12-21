import React, {useId} from 'react';
import {
  Heading,
  Text,
  SegmentedControl,
  SegmentedControlItem,
  Grid,
  IconButton,
} from '@astryxdesign/core';
import {ArrowLeft, ArrowRight, ArrowUp, ArrowDown} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function AlignATinyIconDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({x: 0.5, y: 0.5, weight: '1'}));
  const w = Number(s.weight);
  const shape = `M${4 + s.x} ${3 + s.y}h8v10l-4-3-4 3Z`;
  const fmt = (n: number) => n.toLocaleString(id ? 'id-ID' : 'en-US');
  const coords = (offset: number, lo: number, hi: number) =>
    fmt(lo + offset - w / 2) + '–' + fmt(hi + offset + w / 2);
  const controls = [
    ['Kiri', 'Left', -1, 0],
    ['Kanan', 'Right', 1, 0],
    ['Atas', 'Up', 0, -1],
    ['Bawah', 'Down', 0, 1],
  ] as const;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-pixel-card">
        <div className="mh-demo-pixel-art">
          <svg viewBox="0 0 190 206" aria-hidden="true">
            <defs>
              <pattern id={u} width="11" height="11" patternUnits="userSpaceOnUse">
                <path d="M0 11V0H11" stroke="var(--mesh)" strokeWidth="1" fill="none" />
              </pattern>
            </defs>
            <g transform="translate(7 15)">
              <rect width="176" height="176" fill={`url(#${u})`} stroke="var(--mesh)" />
              <path d="M88 0V176M0 88H176" stroke="var(--mesh)" strokeDasharray="2 3" />
              <path
                d={shape}
                transform="scale(11)"
                stroke="var(--mark)"
                strokeWidth={w}
                fill="var(--tint)"
                strokeLinejoin="round"
              />
              <rect
                x={(4 + s.x - w / 2) * 11}
                y={(3 + s.y - w / 2) * 11}
                width={(8 + w) * 11}
                height={(10 + w) * 11}
                stroke="var(--limit)"
                fill="none"
                strokeWidth="1.3"
                strokeDasharray="4 3"
              />
            </g>
          </svg>
          <span
            className="mh-demo-pixel-glass"
            data-gallery-loop="loupe"
            style={{top: 29 + 11 * s.y, left: 119 + 11 * s.x}}
          >
            <svg viewBox="0 0 54 54" aria-hidden="true">
              <path d="M33 33L49 49" stroke="#67442e" strokeWidth="8" strokeLinecap="round" />
              <circle cx="21" cy="21" r="18" stroke="var(--limit)" strokeWidth="4" fill="#cee9ff57" />
              <path d="M9 17Q12 9 17 10" stroke="white" fill="none" strokeWidth="3" />
            </svg>
          </span>
        </div>
        <div className="mh-demo-pixel-panel">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {id ? 'Ikon' : 'Icon'}
            </Heading>
            <div className="mh-demo-row">
              <Text size="xsm" color="secondary">
                16 px
              </Text>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path
                  d={shape}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={w}
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
          <SegmentedControl
            size="sm"
            label={id ? 'Tebal garis' : 'Stroke'}
            value={s.weight}
            onChange={(weight) => set({...s, weight})}
          >
            <SegmentedControlItem value="1" label="1 px" />
            <SegmentedControlItem value="2" label="2 px" />
          </SegmentedControl>
          <Text size="xsm" color="secondary">
            {id ? 'Geser 0,5 px' : 'Move 0.5 px'}
          </Text>
          <Grid columns={4} gap={1}>
            {controls.map(([a, b, dx, dy], i) => (
              <IconButton
                size="sm"
                variant="secondary"
                key={b}
                label={id ? a : b}
                icon={
                  [
                    <ArrowLeft key="l" size={14} />,
                    <ArrowRight key="r" size={14} />,
                    <ArrowUp key="u" size={14} />,
                    <ArrowDown key="d" size={14} />,
                  ][i]
                }
                isDisabled={Math.abs(s.x + dx * 0.5) > 1.5 || Math.abs(s.y + dy * 0.5) > 1.5}
                onClick={() => set({...s, x: s.x + dx * 0.5, y: s.y + dy * 0.5})}
              />
            ))}
          </Grid>
          <div className="mh-demo-stack-tight" aria-live="polite">
            <Text size="xsm" color="secondary">
              {id ? 'Batas luar' : 'Outer bounds'}
            </Text>
            <Text size="sm" hasTabularNumbers>
              X · {coords(s.x, 4, 12)} px
            </Text>
            <Text size="sm" hasTabularNumbers>
              Y · {coords(s.y, 3, 13)} px
            </Text>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const alignATinyIcon: GalleryDemoDefinition = {
  id: 'align-a-tiny-icon',
  collection: 'dev',
  title: {id: 'Sejajarkan ikon kecil', en: 'Align a tiny icon'},
  subtitle: {
    id: 'Lihat dampak pergeseran setengah piksel',
    en: 'Inspect a half pixel shift at actual size',
  },
  idea: {
    id: 'Geser ikon penanda setengah piksel untuk membandingkan ketebalan garis dan batas luarnya.',
    en: 'Nudge a bookmark by half a pixel to compare stroke weights, bounds and the native preview.',
  },
  components: ['card', 'heading', 'text', 'segmented-control', 'grid', 'icon-button'],
  loops: [
    {
      target: 'loupe',
      duration: 3300,
      keyframes: [
        {transform: 'translateX(0)'},
        {transform: 'translateX(6px)'},
        {transform: 'translateX(0)'},
      ],
    },
  ],
  Demo: AlignATinyIconDemo,
};
