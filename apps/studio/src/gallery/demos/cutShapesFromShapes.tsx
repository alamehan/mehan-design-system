import React, {useId} from 'react';
import {
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Slider,
  Text,
  ToggleButton,
} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function CutShapesFromShapesDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({op: 'subtract', x: 65, swap: false}));
  const disc = <circle cx={s.x} cy="64" r="38" />;
  const arch = <path d="M80 107V57A39 39 0 0 1 158 57V107Z" />;
  const a = s.swap ? arch : disc,
    b = s.swap ? disc : arch;
  const noOverlap = s.x + 38 <= 80;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-shapes-card">
        <div className="mh-demo-shapes-art">
          <svg viewBox="0 0 190 206" aria-hidden="true">
            <defs>
              <pattern id={u + 'dot'} width="10" height="10" patternUnits="userSpaceOnUse">
                <circle r="1" cx="4" cy="4" fill="var(--ink)" opacity=".22" />
              </pattern>
              <clipPath id={u + 'cut'}>{b}</clipPath>
              <mask id={u + 'sub'} maskUnits="userSpaceOnUse" x="0" y="0" width="190" height="120">
                <g fill="white">{a}</g>
                <g fill="black">{b}</g>
              </mask>
            </defs>
            <rect width="190" height="206" fill={`url(#${u}dot)`} />
            <g fill="#ffae68" fillOpacity=".85" stroke="#bc612a" strokeWidth="1.5">
              {arch}
            </g>
            <g fill="#275ce7" fillOpacity=".84" stroke="var(--blue)" strokeWidth="1.5">
              {disc}
            </g>
            <g fill="#6747ae" clipPath={`url(#${u}cut)`}>
              {a}
            </g>
            <path d="M13 158H36M30 152L36 158 30 164" stroke="var(--ink)" strokeWidth="2" fill="none" />
            <rect
              x="43"
              y="120"
              width="108"
              height="78"
              rx="9"
              fill="var(--tile)"
              stroke="var(--ink)"
              strokeOpacity=".38"
              strokeDasharray="6 6"
            />
            <g fill="var(--ink)" transform="translate(52 126) scale(.52)">
              {s.op === 'union' ? (
                <>
                  {a}
                  {b}
                </>
              ) : s.op === 'intersect' ? (
                <g clipPath={`url(#${u}cut)`}>{a}</g>
              ) : (
                <rect width="190" height="120" mask={`url(#${u}sub)`} />
              )}
            </g>
          </svg>
          <span className="mh-demo-shapes-clip">
            <i data-gallery-loop="dashes" />
          </span>
        </div>
        <div className="mh-demo-shapes-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Dua bentuk' : 'Two shapes'}
          </Heading>
          <SegmentedControl
            size="sm"
            label={id ? 'Operasi' : 'Operation'}
            value={s.op}
            onChange={(op) => set({...s, op})}
          >
            <SegmentedControlItem value="union" label="∪" />
            <SegmentedControlItem value="intersect" label="∩" />
            <SegmentedControlItem value="subtract" label="−" />
          </SegmentedControl>
          <Slider
            valueDisplay="text"
            label={id ? 'Posisi X' : 'Circle X'}
            min={40}
            max={148}
            value={s.x}
            step={1}
            formatValue={(v) => v + ' px'}
            onChange={(x: number) => set({...s, x})}
          />
          <div className="mh-demo-stack-tight" aria-live="polite">
            <Text size="xsm" color="secondary">
              {s.op === 'union'
                ? id
                  ? 'Gabungan'
                  : 'Union'
                : s.op === 'intersect'
                  ? id
                    ? 'Irisan'
                    : 'Intersection'
                  : id
                    ? 'Selisih'
                    : 'Subtraction'}
            </Text>
            <Text size="sm" weight="semibold">
              {noOverlap && s.op === 'intersect'
                ? id
                  ? 'Tidak beririsan'
                  : 'No overlap'
                : (s.swap ? 'B ' : 'A ') +
                  (s.op === 'union' ? '∪' : s.op === 'intersect' ? '∩' : '−') +
                  (s.swap ? ' A' : ' B')}
            </Text>
            <Text size="xsm" color="secondary">
              {id ? 'A lingkaran · B lengkung' : 'A circle · B arch'}
            </Text>
          </div>
          <ToggleButton
            size="sm"
            label={id ? 'Tukar urutan' : 'Swap order'}
            isPressed={s.swap}
            onPressedChange={(swap) => set({...s, swap})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const cutShapesFromShapes: GalleryDemoDefinition = {
  id: 'cut-shapes-from-shapes',
  collection: 'creative',
  title: {id: 'Potong bentuk', en: 'Cut shapes from shapes'},
  subtitle: {
    id: 'Geser lingkaran dan bandingkan hasilnya',
    en: 'Move the circle and compare the results',
  },
  idea: {
    id: 'Gabungkan, iris, atau kurangi dua bentuk dan tampilkan hasilnya saat lingkaran digeser.',
    en: 'Move a circle over an arch and preview the resulting union, intersection or difference.',
  },
  components: ['card', 'heading', 'segmented-control', 'slider', 'text', 'toggle-button'],
  loops: [
    {
      target: 'dashes',
      duration: 1400,
      easing: 'linear',
      keyframes: [{transform: 'translateX(0px)'}, {transform: 'translateX(12px)'}],
    },
  ],
  Demo: CutShapesFromShapesDemo,
};
