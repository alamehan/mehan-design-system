import React, {useId} from 'react';
import {Badge, Heading, SelectableCard, Text} from '@astryxdesign/core';
import {Check, Minus} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const rooms = [
  {
    id: 'Ruang tamu',
    en: 'Lounge',
    mins: 16,
    zone: [5, 5, 190, 82],
    path: 'M98 98V79H16V16H51V58H149V16H184V79H98',
  },
  {
    id: 'Dapur',
    en: 'Kitchen',
    mins: 9,
    zone: [5, 113, 91, 82],
    path: 'M98 98H73V124H39V182H84V136H73V124',
  },
  {
    id: 'Kamar',
    en: 'Bedroom',
    mins: 12,
    zone: [104, 113, 91, 82],
    path: 'M98 98H120V126H114V184H185V176H127V126H120',
  },
];
function SetACleaningZoneDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [on, set] = useDemoState(() => [true, true, true]);
  const count = on.filter(Boolean).length;
  const duration = rooms.reduce((sum, r, i) => sum + (on[i] ? r.mins : 0), 0);
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-sweep-card">
        <div className="mh-demo-sweep-art">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <linearGradient id={u + 'floor'} x2="1" y2="1">
                <stop stopColor="var(--oak)" />
                <stop offset="1" stopColor="var(--pine)" />
              </linearGradient>
              <linearGradient id={u + 'sofa'} x2=".15" y2="1">
                <stop stopColor="#a8d6c9" />
                <stop offset="1" stopColor="#468b8c" />
              </linearGradient>
              <pattern id={u + 'boards'} width="36" height="22" patternUnits="userSpaceOnUse">
                <path
                  d="M0 0H36M0 11H36M12 0V11M30 11V22"
                  stroke="#946135"
                  strokeWidth=".65"
                  opacity=".35"
                />
              </pattern>
              <g id={u + 'plant'}>
                <circle r="11" fill="#936348" />
                <circle r="9" fill="#674f3d" />
                {[0, 72, 144, 216, 288].map((a) => (
                  <ellipse
                    key={a}
                    cy="-5"
                    rx="4"
                    ry="8"
                    transform={`rotate(${a})`}
                    fill={a % 3 ? '#589659' : '#3c8062'}
                    stroke="#adc984"
                  />
                ))}
              </g>
            </defs>
            <rect width="200" height="200" rx="9" fill={`url(#${u}floor)`} />
            <rect width="200" height="200" fill={`url(#${u}boards)`} />
            <rect x="50" y="25" width="100" height="58" rx="5" fill="#bd6855" />
            <rect
              x="54"
              y="29"
              width="92"
              height="50"
              rx="4"
              stroke="#ffcf8b"
              strokeWidth="2"
              strokeDasharray="2 2"
              fill="none"
            />
            <rect x="58" y="12" width="84" height="37" rx="7" fill="#305960" />
            {[60, 87, 114].map((x) => (
              <rect
                key={x}
                x={x}
                y="19"
                width="26"
                height="26"
                rx="4"
                fill={`url(#${u}sofa)`}
                stroke="#376666"
              />
            ))}
            <rect x="59" y="10" width="82" height="12" rx="5" fill="#78b6ad" />
            <path d="M62 24V43M138 24V43" stroke="#5b9994" strokeWidth="9" strokeLinecap="round" />
            <rect
              x="68"
              y="21"
              width="15"
              height="15"
              rx="4"
              transform="rotate(15 75 28)"
              fill="#f9d970"
            />
            <use href={'#' + u + 'plant'} x="33" y="39" />
            <use href={'#' + u + 'plant'} x="169" y="39" />
            <rect x="9" y="116" width="22" height="75" rx="3" fill="#5b6b74" />
            <rect x="12" y="122" width="16" height="23" rx="4" fill="#b9d1de" stroke="#d6ebee" />
            <circle cx="20" cy="134" r="2" fill="#687984" />
            {[160, 178].map((y) => (
              <circle key={y} cx="20" cy={y} r="7" stroke="#ecdfc5" fill="#263346" />
            ))}
            <rect x="139" y="114" width="47" height="54" rx="4" fill="#8d614c" />
            <rect x="141" y="116" width="43" height="48" rx="4" fill="#f6ebdc" />
            {[144, 164].map((x) => (
              <rect
                x={x}
                y="118"
                key={x}
                width="17"
                height="12"
                rx="4"
                fill="#fffcf7"
                stroke="#ccb9ae"
              />
            ))}
            <path d="M141 133H184V164H141Z" fill="#7388bb" />
            <path d="M141 137H184M141 160H184" stroke="#b5cde7" strokeWidth="3" />
            <rect
              x="3"
              y="3"
              width="194"
              height="194"
              rx="7"
              stroke="var(--wall)"
              strokeWidth="6"
              fill="none"
            />
            <path
              d="M3 86H82M114 86H197M3 111H59M86 111H107M134 111H197M100 111V197"
              stroke="var(--wall)"
              strokeWidth="6"
            />
            {rooms.map(({zone: [x, y, width, height]}, i) =>
              on[i] ? null : (
                <g key={i}>
                  <rect x={x} y={y} width={width} height={height} fill="#293341" opacity=".72" />
                  <g transform={`translate(${x + width / 2} ${y + height / 2})`}>
                    <circle r="12" fill="#fff3df" />
                    <path d="M-6 0H6" stroke="#92313b" strokeWidth="3" />
                  </g>
                </g>
              ),
            )}
            {rooms.map(
              (r, i) =>
                on[i] && (
                  <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <path d={r.path} stroke="#fff4d6" strokeWidth="4" opacity=".8" />
                    <path d={r.path} stroke="#095e6a" strokeDasharray="1 5" strokeWidth="2.7" />
                  </g>
                ),
            )}
          </svg>
          <span
            className="mh-demo-sweep-bot"
            style={{left: on[0] ? 3 : 85, top: on[0] ? 3 : 85}}
            data-gallery-loop="bot"
            aria-hidden="true"
          >
            <i />
          </span>
        </div>
        <div className="mh-demo-sweep-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Zona robot' : 'Clean zones'}
          </Heading>
          {rooms.map((r, i) => (
            <SelectableCard
              className="mh-demo-sweep-option"
              key={r.en}
              padding={0}
              label={r[lang]}
              isSelected={on[i]}
              onChange={(value) => set((prev) => prev.map((v, k) => (i === k ? value : v)))}
            >
              <div className="mh-demo-row mh-demo-sweep-item">
                {on[i] ? <Check size={15} /> : <Minus size={15} />}
                <Text size="sm" weight="semibold">
                  {r[lang]}
                </Text>
              </div>
            </SelectableCard>
          ))}
          <div className="mh-demo-row mh-demo-between" aria-live="polite">
            <Text size="sm" hasTabularNumbers>
              {count} {id ? 'ruang' : count === 1 ? 'room' : 'rooms'}
            </Text>
            <Badge
              label={count ? `${duration} ${id ? 'menit' : 'min'}` : id ? 'Siaga' : 'Idle'}
              variant={count ? 'info' : 'neutral'}
            />
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const setACleaningZone: GalleryDemoDefinition = {
  id: 'set-a-cleaning-zone',
  collection: 'home',
  title: {id: 'Atur zona pembersihan', en: 'Set a cleaning zone'},
  subtitle: {id: 'Pilih ruangan dan periksa rute robot', en: 'Choose rooms and check the vacuum route'},
  idea: {
    id: 'Buat pengatur zona robot pembersih dengan rute dan estimasi waktu yang mengikuti pilihan ruangan.',
    en: 'Build a vacuum planner that updates the route and estimated duration for selected rooms.',
  },
  components: ['card', 'heading', 'selectable-card', 'text', 'badge'],
  loops: [
    {
      target: 'bot',
      duration: 5500,
      keyframes: [
        {transform: 'translate(0,0)'},
        {transform: 'translate(35px,0)'},
        {transform: 'translate(35px,63px)'},
        {transform: 'translate(0,63px)'},
        {transform: 'translate(0,0)'},
      ],
    },
  ],
  Demo: SetACleaningZoneDemo,
};
