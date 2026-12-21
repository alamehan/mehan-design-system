import React from 'react';
import {Heading, Badge, ClickableCard, Text, StatusDot, Button} from '@astryxdesign/core';
import {Flag} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function FindTheBlockerDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const tasks = id
    ? ['Riset', 'Desain', 'Naskah', 'Uji', 'Rilis']
    : ['Research', 'Design', 'Copy', 'Test', 'Launch'];
  const [s, set] = useDemoState(() => ({task: 2, cut: -1}));
  const d = [2, 5, 4, 2, 2].map((v, i) => v - Number(s.cut === i));
  const branch = d[1] === d[2] ? tasks[1] + ' + ' + tasks[2] : tasks[1],
    total = d[0] + Math.max(d[1], d[2]) + d[3] + d[4];
  const pos = [
    [0, 35],
    [99, 0],
    [99, 70],
    [196, 35],
    [291, 35],
  ];
  const days = (v: number) => v + (id ? ' hari' : v === 1 ? ' day' : ' days');

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-fork-card">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Jalur kritis' : 'Critical path'}
          </Heading>
          <Badge variant={total < 11 ? 'success' : 'neutral'} label={days(total)} />
        </div>
        <div className="mh-demo-fork-network">
          <svg viewBox="0 0 376 124" aria-hidden="true">
            <path
              fill="none"
              stroke={d[1] === d[2] ? 'var(--route)' : 'var(--color-border)'}
              strokeWidth="2"
              d="M52 62H68L95 97H180L205 62H230"
            />
            <path
              fill="none"
              stroke="var(--route)"
              strokeWidth="2.5"
              d="M52 62H68L95 27H180L205 62H315"
            />
          </svg>
          <i data-gallery-loop="runner" className="mh-demo-fork-runner" />
          {tasks.map((t, i) => (
            <div key={t} className="mh-demo-fork-node" style={{left: pos[i][0], top: pos[i][1]}}>
              <ClickableCard
                className="mh-demo-fork-tile"
                variant="transparent"
                padding={0}
                label={t}
                onClick={() => set({task: i, cut: -1})}
              >
                <div
                  className="mh-demo-fork-box"
                  data-picked={s.task === i}
                  data-main={i !== 2 || d[1] === d[2]}
                >
                  <div className="mh-demo-row">
                    {i === 4 && <Flag size={12} />}
                    <Text size="sm" weight="semibold">
                      {t}
                    </Text>
                  </div>
                  <Text size="xsm" color="secondary">
                    {days(d[i])}
                  </Text>
                </div>
              </ClickableCard>
            </div>
          ))}
        </div>
        <div aria-live="polite">
          <div className="mh-demo-row">
            <StatusDot variant={total < 11 ? 'success' : 'neutral'} label={id ? 'Jadwal' : 'Schedule'} />
            <Text size="sm">
              {s.cut < 0
                ? id
                  ? 'Pilih tugas untuk simulasi.'
                  : 'Select a task to test.'
                : total < 11
                  ? id
                    ? 'Maju 1 hari.'
                    : 'One day earlier.'
                  : id
                    ? 'Tanggal selesai tetap.'
                    : 'Finish date unchanged.'}{' '}
              {id ? 'Penentu' : 'Driver'} · {branch}
            </Text>
          </div>
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Text size="sm" weight="semibold">
            {tasks[s.task]} · {days(d[s.task])}
          </Text>
          <Button
            size="sm"
            variant={s.cut < 0 ? 'primary' : 'secondary'}
            label={s.cut < 0 ? (id ? 'Pangkas 1 hari' : 'Cut 1 day') : id ? 'Urungkan' : 'Undo'}
            onClick={() => set({...s, cut: s.cut < 0 ? s.task : -1})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const findTheBlocker: GalleryDemoDefinition = {
  id: 'find-the-blocker',
  collection: 'work',
  title: {id: 'Cari penghambat proyek', en: 'Find the blocker'},
  subtitle: {id: 'Pangkas satu hari dan lihat dampaknya', en: 'Cut a day and see what changes'},
  idea: {
    id: 'Buat diagram ketergantungan lima tugas yang menghitung ulang jalur kritis saat durasi satu tugas dipangkas.',
    en: 'Build a five task dependency graph that recalculates the critical path after shortening a task by one day.',
  },
  components: ['card', 'heading', 'badge', 'clickable-card', 'text', 'status-dot', 'button'],
  loops: [
    {
      target: 'runner',
      duration: 5200,
      keyframes: [
        {transform: 'translate(0,0)', opacity: 0},
        {transform: 'translate(24px,0)', opacity: 1},
        {transform: 'translate(51px,-35px)', opacity: 1},
        {transform: 'translate(131px,-35px)', opacity: 1},
        {transform: 'translate(158px,0)', opacity: 1},
        {transform: 'translate(257px,0)', opacity: 1},
        {transform: 'translate(260px,0)', opacity: 0, offset: 0.94},
        {transform: 'translate(0,0)', opacity: 0},
      ],
    },
  ],
  Demo: FindTheBlockerDemo,
};
