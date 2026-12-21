import React, {useRef} from 'react';
import {
  Heading,
  Badge,
  Button,
  MoreMenu,
  Text,
  SegmentedControl,
  SegmentedControlItem,
  Slider,
} from '@astryxdesign/core';
import {GripVertical} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function TestAResponsiveComponentDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(() => ({width: 284, tab: 0}));
  const names = id ? ['Awal', 'Tim', 'File', 'Log'] : ['Home', 'Team', 'Files', 'Log'];
  const widths = [172, 284, 368],
    visible = s.width >= 343 ? 4 : s.width >= 279 ? 3 : s.width >= 217 ? 2 : 1;
  const select = (tab: number) => set({...s, tab});
  const resize = (width: number) => set({...s, width});
  const area = useRef<HTMLDivElement>(null);
  const drag = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = area.current?.getBoundingClientRect();
    if (!box) return;
    resize(Math.max(160, Math.min(368, Math.round(((e.clientX - box.left) * 376) / box.width))));
  };

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-viewport-card">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Navigasi' : 'Navigation'}
          </Heading>
          <Badge variant="neutral" label={id ? 'Geser tepi kanan' : 'Drag right edge'} />
        </div>
        <div className="mh-demo-viewport-area" ref={area}>
          <div className="mh-demo-viewport-window" style={{width: s.width}}>
            <div className="mh-demo-viewport-bar">
              <i />
              <i />
              <i />
              <span data-gallery-loop="tick" />
            </div>
            <div className="mh-demo-viewport-nav">
              {names.slice(0, visible).map((label, i) => (
                <Button
                  size="sm"
                  variant={i === s.tab ? 'secondary' : 'ghost'}
                  key={label}
                  label={label}
                  onClick={() => select(i)}
                />
              ))}
              {visible < 4 && (
                <MoreMenu
                  size="sm"
                  label={id ? 'Perintah lain' : 'More commands'}
                  items={names
                    .slice(visible)
                    .map((label, i) => ({label, onClick: () => select(visible + i)}))}
                />
              )}
            </div>
            <div className="mh-demo-viewport-page" aria-live="polite">
              <Text weight="semibold" size="sm">
                {names[s.tab]}
              </Text>
              <i />
              <i />
            </div>
            <div
              className="mh-demo-viewport-handle"
              aria-hidden="true"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                drag(e);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e);
              }}
            >
              <GripVertical size={17} />
            </div>
          </div>
        </div>
        <div className="mh-demo-row mh-demo-between">
          <SegmentedControl
            size="sm"
            label={id ? 'Ukuran' : 'Presets'}
            value={String(s.width)}
            onChange={(v) => resize(Number(v))}
          >
            {widths.map((v, i) => (
              <SegmentedControlItem
                key={v}
                value={String(v)}
                label={(id ? ['Kecil', 'Sedang', 'Besar'] : ['Small', 'Medium', 'Large'])[i]}
              />
            ))}
          </SegmentedControl>
          <Text size="xsm" color="secondary">
            {id ? 'Di menu' : 'In menu'} · {4 - visible}
          </Text>
        </div>
        <Slider
          valueDisplay="text"
          min={160}
          max={368}
          label={id ? 'Lebar bingkai' : 'Frame width'}
          isLabelHidden
          step={1}
          value={s.width}
          formatValue={(v) => v + ' px'}
          onChange={resize}
        />
      </DemoCard>
    </div>
  );
}

export const testAResponsiveComponent: GalleryDemoDefinition = {
  id: 'test-a-responsive-component',
  collection: 'dev',
  title: {id: 'Uji komponen responsif', en: 'Test a responsive component'},
  subtitle: {
    id: 'Perkecil bilah navigasi dan cari menu lainnya',
    en: 'Shrink a navigation bar and find the extra actions',
  },
  idea: {
    id: 'Uji bilah navigasi yang memindahkan perintah ke menu lain saat bingkai dipersempit.',
    en: 'Test a resizable navigation bar that puts extra commands in a menu when the frame gets narrower.',
  },
  components: ['card', 'heading', 'badge', 'button', 'more-menu', 'text', 'segmented-control', 'slider'],
  loops: [
    {
      target: 'tick',
      duration: 3200,
      keyframes: [
        {transform: 'translateX(0)'},
        {transform: 'translateX(-16px)'},
        {transform: 'translateX(0)'},
      ],
    },
  ],
  Demo: TestAResponsiveComponentDemo,
};
