import React, {useId} from 'react';
import {
  Stack,
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Text,
  Slider,
  StatusDot,
} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function SetAGuestAccessWindowDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({days: 'weekday', slot: 'am', hour: 10}));
  const start = s.slot === 'am' ? 8 : 13;
  const allowed = s.days === 'weekday' && s.hour >= start && s.hour < start + 4;
  const label =
    s.days !== 'weekday'
      ? id
        ? 'Rabu di luar jadwal'
        : 'Wednesday is off'
      : s.hour < start
        ? id
          ? 'Terlalu awal'
          : 'Too early'
        : !allowed
          ? id
            ? 'Akses berakhir'
            : 'Access ended'
          : id
            ? 'Akses diizinkan'
            : 'Access granted';
  const clock = (n: number) => String(n).padStart(2, '0') + (id ? '.00' : ':00');

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-latch-card">
        <div className="mh-demo-latch-art">
          <svg viewBox="0 0 177 206" aria-hidden="true">
            <defs>
              <linearGradient id={u + 'door'} x2=".4" y2="1">
                <stop stopColor="#317976" />
                <stop offset="1" stopColor="#10454a" />
              </linearGradient>
              <pattern id={u + 'tile'} width="42" height="16" patternUnits="userSpaceOnUse">
                <path d="M0 15H42M1 15V8M22 8V0M0 8H42" stroke="#86512a" opacity=".13" />
              </pattern>
            </defs>
            <rect width="177" height="182" fill={`url(#${u}tile)`} />
            <path d="M0 181H177V206H0Z" fill="#bc8869" />
            <path fill="#6b463c" d="M12 188H142L159 200H2Z" opacity=".42" />
            <path
              d="M19 184V68A50 50 0 0 1 119 68V184"
              fill="#fff0ce"
              stroke="#a57255"
              strokeWidth="3"
            />
            <path d="M26 182V68A43 43 0 0 1 112 68V182" fill={`url(#${u}door)`} />
            <path d="M35 66a34 34 0 0 1 68 0Z" fill={allowed ? '#ffda84' : '#85a2bc'} />
            <path d="M69 66V30M69 66L43 40M69 66L95 40" stroke="#195756" strokeWidth="4" />
            {[36, 73].map((x) => (
              <rect
                key={x}
                x={x}
                y="77"
                width="29"
                height="94"
                fill="none"
                stroke="#0f4243"
                strokeWidth="3"
              />
            ))}
            <rect x="50" y="88" width="38" height="7" rx="3" fill="#e7bc6e" />
            <rect x="93" y="103" width="12" height="20" rx="6" fill="#123937" />
            <circle cx="99" cy="110" r="4" fill={allowed ? '#8bffb1' : '#fe8b62'} />
            <path
              d="M139 164Q104 151 124 123Q139 127 139 164Q121 118 141 111Q156 114 139 164Q151 118 165 132Q179 151 139 164"
              fill="#527341"
            />
            <path d="M120 156H159L153 187H126Z" fill="#b14c31" />
            <rect x="117" y="154" width="45" height="9" rx="3" fill="#df8053" />
            <circle cx="145" cy="24" r="6" fill="#734e33" />
            <circle cx="145" cy="24" r="3" fill="#ffd47c" />
          </svg>
          <div className="mh-demo-latch-tag" data-gallery-loop="key" aria-hidden="true">
            <svg viewBox="0 0 50 85">
              <path d="M25 4L44 28V76L25 82 6 76V28Z" fill="#ffdd96" stroke="#905020" strokeWidth="2" />
              <circle cx="25" cy="14" r="5" fill="#81522e" />
              <path d="M25 14V0" stroke="#8b6338" strokeWidth="2" />
              <path d="M25 45V68H34M25 58H32" fill="none" stroke="#804a22" strokeWidth="5" />
              <circle r="10" cx="25" cy="36" stroke="#804a22" strokeWidth="5" fill="none" />
            </svg>
          </div>
        </div>
        <div className="mh-demo-latch-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Kunci tamu' : 'Guest key'}
          </Heading>
          <SegmentedControl
            size="sm"
            label={id ? 'Hari akses' : 'Access days'}
            value={s.days}
            onChange={(days) => set({...s, days})}
          >
            <SegmentedControlItem value="weekday" label={id ? 'Sen–Jum' : 'Mon–Fri'} />
            <SegmentedControlItem value="weekend" label={id ? 'Sab–Min' : 'Sat–Sun'} />
          </SegmentedControl>
          <Stack gap={1}>
            <SegmentedControl
              size="sm"
              label={id ? 'Jam akses' : 'Access hours'}
              value={s.slot}
              onChange={(slot) => set({...s, slot})}
            >
              <SegmentedControlItem value="am" label={id ? 'Pagi' : 'Morning'} />
              <SegmentedControlItem value="pm" label={id ? 'Siang' : 'Afternoon'} />
            </SegmentedControl>
            <Text size="xsm" color="secondary">
              {clock(start)} – {clock(start + 4)}
            </Text>
          </Stack>
          <Slider
            valueDisplay="text"
            label={id ? 'Tiba Rabu' : 'Arrive Wed'}
            min={6}
            max={19}
            value={s.hour}
            step={1}
            formatValue={clock}
            onChange={(hour: number) => set({...s, hour})}
          />
          <div aria-live="polite">
            <div className="mh-demo-row">
              <StatusDot variant={allowed ? 'success' : 'warning'} label={id ? 'Akses' : 'Access'} />
              <Text size="sm" weight="semibold">
                {label}
              </Text>
            </div>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const setAGuestAccessWindow: GalleryDemoDefinition = {
  id: 'set-a-guest-access-window',
  collection: 'home',
  title: {id: 'Atur akses tamu', en: 'Set a guest access window'},
  subtitle: {id: 'Uji waktu kedatangan tamu pada hari Rabu', en: 'Test a guest arrival on Wednesday'},
  idea: {
    id: 'Buat jadwal kunci tamu dengan pilihan hari, jam akses, dan simulasi kedatangan.',
    en: 'Create a guest key schedule and explain whether a simulated arrival fits the chosen days and hours.',
  },
  components: ['stack', 'card', 'heading', 'segmented-control', 'text', 'slider', 'status-dot'],
  loops: [
    {
      target: 'key',
      duration: 3900,
      keyframes: [
        {transform: 'rotate(-8deg)'},
        {transform: 'rotate(7deg)'},
        {transform: 'rotate(-8deg)'},
      ],
    },
  ],
  Demo: SetAGuestAccessWindowDemo,
};
