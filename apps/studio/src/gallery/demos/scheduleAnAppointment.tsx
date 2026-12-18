import React from 'react';
import {Badge, Button, Heading, Text, ToggleButton} from '@astryxdesign/core';
import {ChoiceTiles} from '@mehan/astryx';
import {CalendarCheck, CalendarDays, Check} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const DAYS = [
  {date: 21, label: {id: 'Sen', en: 'Mon'}},
  {date: 22, label: {id: 'Sel', en: 'Tue'}},
  {date: 23, label: {id: 'Rab', en: 'Wed'}},
  {date: 24, label: {id: 'Kam', en: 'Thu'}},
] as const;

const SLOTS = [
  {id: 'nine', label: {id: '09.00', en: '09:00'}},
  {id: 'half-ten', label: {id: '10.30', en: '10:30'}},
  {id: 'one', label: {id: '13.00', en: '13:00'}},
  {id: 'half-three', label: {id: '15.30', en: '15:30'}},
] as const;

/** One slot a day is already taken. */
const isTaken = (day: number, slot: number) => slot === day % SLOTS.length;

interface ScheduleState {
  day: number;
  slot: number;
  isBooked: boolean;
}

function ScheduleAnAppointmentDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<ScheduleState>(() => ({day: 0, slot: 1, isBooked: false}));
  const day = DAYS[state.day];
  const slot = SLOTS[state.slot];
  const when = isId ? `${day.label.id}, ${day.date} Des · ${slot.label.id}` : `${day.label.en}, Dec ${day.date} · ${slot.label.en}`;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-week">
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row">
            <span className="mh-demo-week-icon" aria-hidden="true">
              <CalendarDays size={18} />
            </span>
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Desember 2026' : 'December 2026'}
            </Heading>
          </div>
          <Badge variant="neutral" label="GMT+7" />
        </div>
        {state.isBooked ? (
          <div className="mh-demo-week-done">
            <span className="mh-demo-week-done-icon" aria-hidden="true">
              <CalendarCheck size={28} />
            </span>
            <Text weight="bold">{isId ? 'Rapat dipesan' : 'Meeting booked'}</Text>
            <Text size="sm" color="secondary">
              {when}
            </Text>
            <Button
              variant="secondary"
              size="sm"
              label={isId ? 'Jadwalkan ulang' : 'Reschedule'}
              onClick={() => setState(s => ({...s, isBooked: false}))}
            />
          </div>
        ) : (
          <>
            <ChoiceTiles
              label={isId ? 'Hari' : 'Day'}
              isLabelHidden
              columns={4}
              density="compact"
              value={String(state.day)}
              onChange={value => {
                const next = Number(value);
                setState(s => ({
                  ...s,
                  day: next,
                  slot: isTaken(next, s.slot) ? SLOTS.findIndex((_, i) => !isTaken(next, i)) : s.slot,
                }));
              }}
              options={DAYS.map((d, i) => ({
                value: String(i),
                label: d.label[lang],
                visual: (
                  <span className="mh-demo-week-date" data-gallery-loop={i === state.day ? 'date' : undefined}>
                    {d.date}
                  </span>
                ),
              }))}
            />
            <div className="mh-demo-week-slots" role="group" aria-label={isId ? 'Jam tersedia' : 'Available times'}>
              {SLOTS.map((s, i) => (
                <ToggleButton
                  key={s.id}
                  size="sm"
                  label={s.label[lang]}
                  isDisabled={isTaken(state.day, i)}
                  isPressed={state.slot === i}
                  onPressedChange={() => setState(current => ({...current, slot: i}))}
                />
              ))}
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={<Check size={14} />}
              label={isId ? `Pesan ${slot.label.id}` : `Book ${slot.label.en}`}
              onClick={() => setState(s => ({...s, isBooked: true}))}
            />
          </>
        )}
      </DemoCard>
    </div>
  );
}

export const scheduleAnAppointment: GalleryDemoDefinition = {
  id: 'schedule-an-appointment',
  collection: 'lifestyle',
  title: {id: 'Jadwal rapat', en: 'Meeting booking'},
  subtitle: {id: 'Pilih hari dan jam', en: 'Pick a day and a time'},
  idea: {
    id: 'Pemesan jadwal rapat dengan pilihan hari dalam seminggu, jam yang tersedia dan konfirmasi pesanan',
    en: 'A meeting scheduler with weekday choices, the times still free and a booking confirmation',
  },
  components: ['choice-tiles', 'toggle-button', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'date',
      duration: 2800,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0)'}, {transform: 'translateY(-2px)'}, {transform: 'translateY(0)'}],
    },
  ],
  Demo: ScheduleAnAppointmentDemo,
};
