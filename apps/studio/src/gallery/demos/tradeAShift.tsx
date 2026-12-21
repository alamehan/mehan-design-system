import React from 'react';
import {
  Heading,
  Badge,
  Avatar,
  Text,
  SegmentedControl,
  SegmentedControlItem,
  Button,
} from '@astryxdesign/core';
import {ArrowLeftRight} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function TradeAShiftDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(() => ({person: 'Nia', done: false}));
  const conflict = s.person === 'Nia',
    you = id ? 'Kamu' : 'You';
  const hour = (n: number) => String(n).padStart(2, '0') + (id ? '.00' : ':00');
  const people = s.done ? [s.person, you] : [you, s.person];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-rota-card">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Tukar sif' : 'Shift swap'}
          </Heading>
          <Badge
            variant={s.done ? 'success' : conflict ? 'warning' : 'info'}
            label={
              s.done
                ? id
                  ? 'Ditukar'
                  : 'Swapped'
                : conflict
                  ? id
                    ? 'Bentrok'
                    : 'Conflict'
                  : id
                    ? 'Tersedia'
                    : 'Available'
            }
          />
        </div>
        <div className="mh-demo-rota-chart">
          <div className="mh-demo-rota-hours">
            {[8, 10, 12, 14].map((h) => (
              <Text size="xsm" color="secondary" key={h}>
                {hour(h)}
              </Text>
            ))}
          </div>
          {people.map((p, i) => (
            <div className="mh-demo-rota-row mh-demo-rota-line" key={i}>
              <div className="mh-demo-row">
                <Avatar name={p} size={24} />
                <Text size="sm" weight="semibold">
                  {p}
                </Text>
              </div>
              <div className="mh-demo-rota-track">
                <div className="mh-demo-rota-band" data-late={!!i}>
                  {hour(8 + 2 * i)} – {hour(12 + 2 * i)}
                </div>
                {i === 0 && conflict && (
                  <span className="mh-demo-rota-hatch">
                    <i data-gallery-loop="gap" />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        <div aria-live="polite">
          <Text size="sm">
            {s.done
              ? id
                ? 'Bima masuk pagi. Kamu mulai pukul 10.00.'
                : 'Bima covers the morning. You start at 10:00.'
              : conflict
                ? id
                  ? 'Nia baru bisa mulai pukul 09.00. Coba Bima.'
                  : 'Nia can only start at 09:00. Try Bima.'
                : id
                  ? 'Bima bisa menggantikanmu mulai 08.00.'
                  : 'Bima can cover your shift from 08:00.'}
          </Text>
        </div>
        <div className="mh-demo-row mh-demo-between">
          <SegmentedControl
            size="sm"
            label={id ? 'Rekan' : 'Teammate'}
            value={s.person}
            onChange={(person) => set({person, done: false})}
          >
            {['Nia', 'Bima'].map((p) => (
              <SegmentedControlItem label={p} value={p} key={p} />
            ))}
          </SegmentedControl>
          <Button
            size="sm"
            variant={s.done ? 'secondary' : 'primary'}
            label={s.done ? (id ? 'Urungkan' : 'Undo') : id ? 'Tukar sif' : 'Swap shifts'}
            isDisabled={conflict}
            onClick={() => set({...s, done: !s.done})}
            icon={<ArrowLeftRight size={15} />}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const tradeAShift: GalleryDemoDefinition = {
  id: 'trade-a-shift',
  collection: 'work',
  title: {id: 'Tukar jadwal kerja', en: 'Trade a shift'},
  subtitle: {
    id: 'Cek siapa yang bisa mengisi sif pagimu',
    en: 'Find a teammate who can cover the morning',
  },
  idea: {
    id: 'Buat simulasi tukar sif dengan pemeriksaan jam kosong dan pilihan rekan pengganti.',
    en: 'Build a shift exchange that checks gaps in coverage and suggests an available teammate.',
  },
  components: ['card', 'heading', 'badge', 'avatar', 'text', 'segmented-control', 'button'],
  loops: [
    {
      target: 'gap',
      duration: 3400,
      keyframes: [
        {transform: 'translateY(0)'},
        {transform: 'translateY(21px)'},
        {transform: 'translateY(0)'},
      ],
    },
  ],
  Demo: TradeAShiftDemo,
};
