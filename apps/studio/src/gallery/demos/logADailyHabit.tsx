import React from 'react';
import {Heading, SegmentedControl, SegmentedControlItem, Text, ToggleButton} from '@astryxdesign/core';
import {Check, Plus, Zap} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const HABITS = [
  {id: 'read', label: {id: 'Baca', en: 'Read'}, streak: 6},
  {id: 'walk', label: {id: 'Jalan', en: 'Walk'}, streak: 12},
  {id: 'write', label: {id: 'Tulis', en: 'Write'}, streak: 4},
] as const;

/** Days shown before today. With today the grid is 22 columns by 5 rows. */
const PAST_DAYS = 109;

/** A made-up but stable history: intensity 0–4 per day, ending in the current streak. */
function history(habit: number): number[] {
  const streak = HABITS[habit].streak;
  return Array.from({length: PAST_DAYS}, (_, i) => {
    if (i >= PAST_DAYS - streak) return 4;
    if (i === PAST_DAYS - streak - 1) return 0;
    const n = (i * 89 + Math.floor(i / 7) * 23 + habit * 113) % 29;
    return n < 9 ? 0 : n % 5;
  });
}

interface HabitState {
  habit: number;
  logged: readonly boolean[];
}

function LogADailyHabitDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<HabitState>(() => ({habit: 0, logged: [false, false, false]}));
  const habit = HABITS[state.habit];
  const isLogged = state.logged[state.habit];
  const days = history(state.habit);
  const streak = habit.streak + (isLogged ? 1 : 0);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-habit">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Kebiasaan harian' : 'Daily streak'}
          </Heading>
          <SegmentedControl
            label={isId ? 'Kebiasaan' : 'Habit'}
            size="sm"
            value={habit.id}
            onChange={value => setState(s => ({...s, habit: HABITS.findIndex(h => h.id === value)}))}
          >
            {HABITS.map(h => (
              <SegmentedControlItem key={h.id} value={h.id} label={h.label[lang]} />
            ))}
          </SegmentedControl>
        </div>
        <div
          className="mh-demo-heat"
          role="img"
          aria-label={isId ? `Riwayat ${PAST_DAYS + 1} hari terakhir` : `The last ${PAST_DAYS + 1} days`}
        >
          {days.map((level, i) => (
            <i key={i} data-level={level} />
          ))}
          <i className="mh-demo-heat-today" data-level={isLogged ? 4 : 0} data-gallery-loop="today" />
        </div>
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row mh-demo-habit-streak">
            <Zap size={18} aria-hidden="true" />
            <Text size="sm" weight="bold">
              {isId
                ? `${streak} hari${isLogged ? '' : ' sampai kemarin'}`
                : `${streak} days${isLogged ? '' : ' through yesterday'}`}
            </Text>
          </div>
          <ToggleButton
            size="sm"
            label={isLogged ? (isId ? 'Tercatat hari ini' : 'Logged today') : isId ? 'Catat hari ini' : 'Log today'}
            icon={<Plus size={14} />}
            pressedIcon={<Check size={14} />}
            isPressed={isLogged}
            onPressedChange={pressed =>
              setState(s => ({...s, logged: s.logged.map((value, i) => (i === s.habit ? pressed : value))}))
            }
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const logADailyHabit: GalleryDemoDefinition = {
  id: 'log-a-daily-habit',
  collection: 'insights',
  title: {id: 'Kebiasaan harian', en: 'Habit tracker'},
  subtitle: {id: 'Riwayat dan rangkaian hari', en: 'History and streak'},
  idea: {
    id: 'Pencatat kebiasaan harian dengan riwayat berupa kisi hari, hitungan rangkaian dan tombol catat hari ini',
    en: 'A daily habit tracker with a grid of past days, a streak count and a button to log today',
  },
  components: ['segmented-control', 'toggle-button', 'heading', 'card'],
  loops: [
    {
      target: 'today',
      duration: 2400,
      easing: 'ease-in-out',
      keyframes: [{transform: 'scale(1)', opacity: 1}, {transform: 'scale(1.25)', opacity: 0.7}, {transform: 'scale(1)', opacity: 1}],
    },
  ],
  Demo: LogADailyHabitDemo,
};
