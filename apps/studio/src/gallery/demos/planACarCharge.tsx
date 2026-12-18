import React, {useEffect} from 'react';
import {Badge, Button, Heading, Slider, Switch, Text} from '@astryxdesign/core';
import {CalendarClock, Pause, Zap} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

interface ChargeState {
  /** Battery level in percent. */
  level: number;
  /** Where the session stops, in percent. */
  limit: number;
  isCharging: boolean;
  /** Wait for the cheaper night rate instead of charging now. */
  isNightRate: boolean;
  isScheduled: boolean;
}

const START_LEVEL = 56;
/** Simulated charge speed: minutes per percent, and how often a percent arrives in the live dialog. */
const MINUTES_PER_PERCENT = 2.5;
const TICK_MS = 700;
/** Kilometres per percent of battery, for the range line. */
const KM_PER_PERCENT = 4;
/** The night rate starts at 22.00, in minutes after midnight. */
const NIGHT_START = 22 * 60;

function formatClock(minutes: number, isId: boolean) {
  const h = Math.floor(minutes / 60) % 24;
  const m = String(minutes % 60).padStart(2, '0');
  return isId ? `${String(h).padStart(2, '0')}.${m}` : `${h}:${m}`;
}

function formatDuration(minutes: number, isId: boolean) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hours = h ? `${h} ${isId ? 'jam' : 'h'}` : '';
  const mins = m ? `${m} ${isId ? 'mnt' : 'min'}` : '';
  return [hours, mins].filter(Boolean).join(' ');
}

function PlanACarChargeDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<ChargeState>(
    () => ({level: START_LEVEL, limit: 80, isCharging: false, isNightRate: false, isScheduled: false}),
    remembered => ({...remembered, isCharging: false}),
  );
  const isCharging = mode === 'live' && state.isCharging;
  const isFull = state.level >= state.limit;
  const minutes = Math.ceil(Math.max(0, state.limit - state.level) * MINUTES_PER_PERCENT);

  // The simulated session adds one percent per tick until it reaches the limit.
  useEffect(() => {
    if (!isCharging) return undefined;
    const timer = window.setInterval(() => {
      setState(s => {
        const level = Math.min(s.limit, s.level + 1);
        return {...s, level, isCharging: level < s.limit};
      });
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [isCharging, setState]);

  const hint = isFull
    ? isId
      ? 'Target tercapai'
      : 'Target reached'
    : isCharging
      ? isId
        ? `Mengisi · sisa ${formatDuration(minutes, true)}`
        : `Charging · ${formatDuration(minutes, false)} left`
      : state.isNightRate
        ? isId
          ? `Mulai ${formatClock(NIGHT_START, true)} · selesai ${formatClock(NIGHT_START + minutes, true)}`
          : `Starts ${formatClock(NIGHT_START, false)} · done ${formatClock(NIGHT_START + minutes, false)}`
        : isId
        ? `Perkiraan · ${formatDuration(minutes, true)}`
        : `Estimated · ${formatDuration(minutes, false)}`;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-charge">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Garasi' : 'Garage'}
          </Heading>
          {state.isScheduled ? (
            <Badge
              variant="info"
              icon={<CalendarClock size={12} />}
              label={isId ? `Terjadwal ${formatClock(NIGHT_START, true)}` : `Scheduled ${formatClock(NIGHT_START, false)}`}
            />
          ) : (
            <Badge
              variant="success"
              icon={isCharging ? <Zap size={12} /> : undefined}
              label={isCharging ? (isId ? 'Mengisi' : 'Charging') : isId ? 'Terhubung' : 'Connected'}
            />
          )}
        </div>
        <div className="mh-demo-row mh-demo-between mh-demo-charge-pack">
          <div className="mh-demo-stack-tight">
            <Text size="3xl" weight="bold" hasTabularNumbers>
              {`${state.level}%`}
            </Text>
            <Text size="sm" color="secondary">
              {isId
                ? `Jangkauan ${state.level * KM_PER_PERCENT} km`
                : `${state.level * KM_PER_PERCENT} km range`}
            </Text>
          </div>
          <div className="mh-demo-battery" aria-hidden="true">
            <span className="mh-demo-battery-fill" style={{width: `${state.level}%`}}>
              <i data-gallery-loop="sweep" />
            </span>
            <b className="mh-demo-battery-limit" style={{left: `${state.limit}%`}} />
          </div>
        </div>
        <div className="mh-demo-row mh-demo-charge-limit">
          <Text size="sm" weight="semibold">
            {isId ? 'Batas isi' : 'Charge limit'}
          </Text>
          <Slider
            label={isId ? 'Batas isi daya' : 'Charge limit'}
            isLabelHidden
            min={50}
            max={100}
            step={5}
            valueDisplay="text"
            formatValue={(v: number) => `${v}%`}
            value={state.limit}
            onChange={(limit: number) =>
              setState(s => ({...s, limit, isCharging: s.isCharging && s.level < limit}))
            }
          />
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Text size="sm" weight="semibold">
            {isId ? 'Tunggu tarif malam' : 'Wait for night rate'}
          </Text>
          <Switch
            label={isId ? 'Tunggu tarif malam' : 'Wait for night rate'}
            isLabelHidden
            value={state.isNightRate}
            onChange={isNightRate => setState(s => ({...s, isNightRate, isCharging: false, isScheduled: false}))}
          />
        </div>
        <div className="mh-demo-row mh-demo-between">
          <Text size="sm" color="secondary" aria-live="polite">
            {hint}
          </Text>
          {state.isNightRate ? (
            <Button
              variant={state.isScheduled ? 'secondary' : 'primary'}
              size="sm"
              icon={<CalendarClock size={14} />}
              label={
                state.isScheduled ? (isId ? 'Batalkan' : 'Cancel') : isId ? 'Jadwalkan' : 'Schedule'
              }
              isDisabled={isFull}
              onClick={() => setState(s => ({...s, isScheduled: !s.isScheduled}))}
            />
          ) : (
            <Button
              variant="primary"
              size="sm"
              icon={isCharging ? <Pause size={14} /> : <Zap size={14} />}
              label={isCharging ? (isId ? 'Jeda' : 'Pause charge') : isId ? 'Mulai isi' : 'Start charge'}
              isDisabled={isFull}
              onClick={() => setState(s => ({...s, isCharging: !isCharging}))}
            />
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const planACarCharge: GalleryDemoDefinition = {
  id: 'plan-a-car-charge',
  collection: 'home',
  title: {id: 'Isi daya mobil', en: 'Car charging'},
  subtitle: {id: 'Perencana pengisian', en: 'Charging planner'},
  idea: {
    id: 'Aplikasi pengisi daya mobil listrik di rumah untuk mengatur batas isi dan memulai pengisian',
    en: 'A home EV charger app for setting a charge limit and starting a session',
  },
  components: ['slider', 'switch', 'button', 'badge', 'card'],
  loops: [
    {
      target: 'sweep',
      duration: 3600,
      easing: 'linear',
      keyframes: [{transform: 'translateX(-100%)'}, {transform: 'translateX(320%)'}],
    },
  ],
  Demo: PlanACarChargeDemo,
};
