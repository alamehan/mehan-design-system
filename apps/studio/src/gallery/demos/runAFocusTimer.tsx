import React, {useEffect} from 'react';
import {Button, IconButton, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {ActivityRing} from '@mehan/astryx';
import {Pause, Play, RotateCcw} from 'lucide-react';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Session = 'focus' | 'short' | 'long';

const SESSIONS: ReadonlyArray<{id: Session; label: {id: string; en: string}; seconds: number}> = [
  {id: 'focus', label: {id: 'Fokus', en: 'Focus'}, seconds: 25 * 60},
  {id: 'short', label: {id: 'Rehat', en: 'Short break'}, seconds: 5 * 60},
  {id: 'long', label: {id: 'Rehat panjang', en: 'Long break'}, seconds: 15 * 60},
];

interface TimerState {
  session: Session;
  left: number;
  isRunning: boolean;
}

const clock = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

function RunAFocusTimerDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<TimerState>(
    () => ({session: 'focus', left: 17 * 60 + 42, isRunning: false}),
    remembered => ({...remembered, isRunning: false}),
  );
  const session = SESSIONS.find(s => s.id === state.session) ?? SESSIONS[0];
  const isRunning = mode === 'live' && state.isRunning;

  // The countdown ticks only in the live dialog, and stops when it is closed.
  useEffect(() => {
    if (!isRunning) return;
    const tick = window.setInterval(() => {
      setState(s => (s.left <= 1 ? {...s, left: 0, isRunning: false} : {...s, left: s.left - 1}));
    }, 1000);
    return () => window.clearInterval(tick);
  }, [isRunning, setState]);

  const status =
    state.left === 0
      ? isId
        ? 'Sesi selesai'
        : 'Session complete'
      : isRunning
        ? isId
          ? 'Sedang berjalan'
          : 'In progress'
        : isId
          ? 'Sisa waktu'
          : 'Time left';
  const action = state.isRunning
    ? isId
      ? 'Jeda'
      : 'Pause timer'
    : state.left === session.seconds
      ? isId
        ? 'Mulai'
        : 'Start timer'
      : isId
        ? 'Lanjutkan'
        : 'Resume timer';

  return (
    <div className="mh-demo mh-demo-timer">
      <SegmentedControl
        label={isId ? 'Jenis sesi' : 'Session'}
        size="sm"
        value={state.session}
        onChange={value => {
          const next = SESSIONS.find(s => s.id === value) ?? SESSIONS[0];
          setState(() => ({session: next.id, left: next.seconds, isRunning: false}));
        }}
      >
        {SESSIONS.map(s => (
          <SegmentedControlItem key={s.id} value={s.id} label={s.label[lang]} />
        ))}
      </SegmentedControl>
      <div className="mh-demo-timer-ring">
        <ActivityRing
          label={isId ? `${session.label.id}, sisa ${clock(state.left)}` : `${session.label.en}, ${clock(state.left)} left`}
          size={148}
          hasLegend={false}
          rings={[{id: 'left', label: status, value: state.left, max: session.seconds}]}
        />
        <div className="mh-demo-timer-face" aria-hidden="true">
          <Text size="sm" color="secondary">
            {status}
          </Text>
          <span className="mh-demo-timer-clock">{clock(state.left)}</span>
        </div>
        <span className="mh-demo-timer-glow" data-gallery-loop="glow" aria-hidden="true" />
      </div>
      <div className="mh-demo-row">
        <Button
          variant="primary"
          size="sm"
          label={action}
          icon={state.isRunning ? <Pause size={14} /> : <Play size={14} />}
          isDisabled={state.left === 0}
          onClick={() => setState(s => ({...s, isRunning: !s.isRunning}))}
        />
        <IconButton
          variant="secondary"
          size="sm"
          label={isId ? 'Ulang timer' : 'Reset timer'}
          icon={<RotateCcw size={15} />}
          onClick={() => setState(s => ({...s, left: session.seconds, isRunning: false}))}
        />
      </div>
    </div>
  );
}

export const runAFocusTimer: GalleryDemoDefinition = {
  id: 'run-a-focus-timer',
  collection: 'work',
  title: {id: 'Timer fokus', en: 'Focus timer'},
  subtitle: {id: 'Sesi kerja dan rehat', en: 'Work and break sessions'},
  idea: {
    id: 'Timer fokus dengan sesi kerja, rehat singkat, dan rehat panjang yang bisa dijeda dan diulang',
    en: 'A focus timer with work, short break and long break sessions that can be paused and reset',
  },
  components: ['activity-ring', 'segmented-control', 'button', 'icon-button'],
  loops: [
    {
      target: 'glow',
      duration: 4000,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.35, transform: 'scale(0.96)'}, {opacity: 0.8, transform: 'scale(1.03)'}, {opacity: 0.35, transform: 'scale(0.96)'}],
    },
  ],
  Demo: RunAFocusTimerDemo,
};
