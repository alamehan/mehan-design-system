import React, {useId} from 'react';
import {
  Button,
  ClickableCard,
  Heading,
  Selector,
  SegmentedControl,
  SegmentedControlItem,
  Text,
} from '@astryxdesign/core';
import {Stamp, Eraser} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const stops = [
  {
    city: 'Solo',
    day: 3,
    ink: 'var(--red)',
    id: 'Belajar membatik di Laweyan.',
    en: 'A batik lesson in Laweyan.',
  },
  {
    city: 'Bogor',
    day: 8,
    ink: 'var(--green)',
    id: 'Kehujanan di kebun raya.',
    en: 'Rain in the botanic gardens.',
  },
  {
    city: 'Malang',
    day: 15,
    ink: 'var(--blue)',
    id: 'Berburu mural di Jodipan.',
    en: 'Mural hunting in Jodipan.',
  },
];
function CollectCityMemoriesDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({city: 2, order: 'date', stamps: [true, true, false]}));
  const selected = stops[s.city];
  const stamped = s.stamps[s.city];
  const date = (day: number) => (id ? day + ' Jan' : 'Jan ' + day);
  const order = stops
    .map((_, i) => i)
    .sort((a, b) =>
      s.order === 'date' ? stops[a].day - stops[b].day : stops[a].city.localeCompare(stops[b].city),
    );
  const choose = (city: number) => set({...s, city});
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-journal-card">
        <div className="mh-demo-journal-art">
          <svg viewBox="0 0 186 206" aria-hidden="true">
            <defs>
              <linearGradient id={u + 'paper'}>
                {[
                  [0, 0.12],
                  [0.07, 0],
                  [0.41, 0],
                  [0.5, 0.25],
                  [0.57, 0.04],
                  [0.88, 0],
                  [1, 0.08],
                ].map(([offset, opacity]) => (
                  <stop key={offset} offset={offset} stopColor="#592e1d" stopOpacity={opacity} />
                ))}
              </linearGradient>
              <pattern id={u + 'lines'} width="12" height="12" patternUnits="userSpaceOnUse">
                <path d="M0 11h12" stroke="var(--green)" opacity=".2" strokeWidth=".7" />
              </pattern>
              <path
                id={u + 'spread'}
                d="M10 16Q48 7 93 19Q133 7 176 15V167L158 186Q123 183 93 192Q51 181 10 188Z"
              />
            </defs>
            <rect x="6" y="20" width="176" height="179" rx="7" fill="#183e31" opacity=".32" />
            <rect x="4" y="14" width="177" height="181" rx="6" fill="#1f5d52" />
            <path d="M104 168v36l7-5 7 5v-36" fill="#cc5a3c" />
            <rect x="9" y="23" width="167" height="168" rx="4" fill="var(--edge)" />
            <use href={'#' + u + 'spread'} fill="var(--paper)" />
            <use href={'#' + u + 'spread'} fill={`url(#${u}lines)`} />
            <use href={'#' + u + 'spread'} fill={`url(#${u}paper)`} />
            <path d="M93 19V191" stroke="#955838" strokeOpacity=".55" strokeDasharray="7 5" />
            <g transform="rotate(9 143 57)">
              <path
                d="M108 23h68v64l-7-3-5 5-7-4-7 3-7-3-6 5-5-3-6 2-7-4-6 4-5-3Z"
                fill="#5e341e"
                opacity=".2"
                transform="translate(1 3)"
              />
              <path d="M108 23h68v64l-7-3-5 5-7-4-7 3-7-3-6 5-5-3-6 2-7-4-6 4-5-3Z" fill="#f0a864" />
              <path d="M108 66h68M114 45H170" stroke="#813623" strokeDasharray="3 2" fill="none" />
              <path
                d="M130 38h23l-9-7v5h-14zM123 39h35M125 41h31"
                fill="#76311d"
                stroke="#76311d"
                strokeWidth="1.6"
              />
              <text x="142" y="60" fill="#61281b" fontSize="12" textAnchor="middle" fontWeight="800">
                {date(selected.day)}
              </text>
              {Array.from({length: 18}, (_, i) => (
                <path
                  key={i}
                  d={`M${116 + i * 3} 70v10`}
                  stroke="#743525"
                  strokeWidth={i % 3 === 0 ? 2.5 : 1}
                />
              ))}
              <path d="M127 18l27 1v11l-29-1" fill="#ffe3ab" opacity=".78" />
            </g>
            <g transform="rotate(24 134 135)">
              <path
                d="M136 91Q102 132 137 162Q165 138 136 91Z"
                fill="#563e1b"
                opacity=".22"
                transform="translate(2 3)"
              />
              <path d="M136 91Q102 132 137 162" fill="#729049" />
              <path d="M136 91Q165 138 137 162" fill="#416c4d" />
              <path
                d="M136 98l1 78M136 125l-9-10m9 24-14-14m15 27-13-13m13-18 7-9m-7 24 11-12m-11 23 12-12"
                stroke="#cbcb79"
                fill="none"
                strokeWidth="1.1"
              />
            </g>
            <path d="M101 159l27 6-3 10-26-7Z" fill="#edc581" opacity=".68" />
          </svg>
          <span className="mh-demo-journal-corner" aria-hidden="true" data-gallery-loop="corner" />
          {order.map((index, row) => {
            const v = stops[index],
              mark = s.stamps[index];
            return (
              <div
                key={v.city}
                className="mh-demo-journal-seal"
                style={{top: 19 + row * 55, left: [18, 28, 20][row], color: v.ink}}
              >
                <ClickableCard
                  padding={0}
                  className="mh-demo-journal-tile"
                  variant="transparent"
                  label={
                    v.city +
                    (mark ? (id ? ', sudah dicap' : ', stamped') : id ? ', belum dicap' : ', unstamped')
                  }
                  onClick={() => choose(index)}
                >
                  <svg viewBox="0 0 56 56" aria-hidden="true">
                    <g
                      transform={`rotate(${[-9, 8, -5][index]} 28 28)`}
                      fill="currentColor"
                      textAnchor="middle"
                      fontWeight="800"
                    >
                      {s.city === index && <circle cx="28" cy="28" r="28" opacity=".13" />}
                      <circle
                        cx="28"
                        cy="28"
                        r="25"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={mark ? 2 : 1.6}
                        strokeDasharray={mark ? undefined : '3 3'}
                      />
                      {mark ? (
                        <>
                          <circle cx="28" cy="28" r="21.5" fill="none" stroke="currentColor" />
                          <path d="M8 20H48M8 34H48" stroke="currentColor" />
                          <path
                            d={
                              [
                                'M16 17l6-3 6-5 6 5 6 3Z',
                                'M28 18Q16 15 19 11Q26 10 28 18Q31 10 37 11Q38 16 28 18',
                                'M16 18l9-9 5 5 3-3 7 7Z',
                              ][index]
                            }
                          />
                          <text x="28" y="43" fontSize="8.7">
                            {date(v.day)}
                          </text>
                        </>
                      ) : (
                        <path d="M23 38H33M28 33V43" stroke="currentColor" strokeWidth="2" />
                      )}
                      <text x="28" y="30.5" fontSize="10.6">
                        {v.city}
                      </text>
                    </g>
                  </svg>
                </ClickableCard>
              </div>
            );
          })}
        </div>
        <div className="mh-demo-journal-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Jurnal kota' : 'City journal'}
          </Heading>
          <SegmentedControl
            size="sm"
            label={id ? 'Urutkan' : 'Sort by'}
            value={s.order}
            onChange={(order) => set({...s, order})}
          >
            <SegmentedControlItem label={id ? 'Tanggal' : 'Date'} value="date" />
            <SegmentedControlItem label={id ? 'Kota' : 'City'} value="city" />
          </SegmentedControl>
          <Selector
            placement="below"
            size="sm"
            isLabelHidden
            label={id ? 'Pilih kota' : 'Choose a city'}
            value={String(s.city)}
            options={order.map((i) => ({
              value: String(i),
              label: stops[i].city + ' · ' + date(stops[i].day),
            }))}
            onChange={(v) => choose(Number(v))}
          />
          <div aria-live="polite" className="mh-demo-journal-note">
            <Text size="sm" color={stamped ? 'primary' : 'secondary'}>
              {stamped
                ? selected[lang]
                : id
                  ? 'Beri cap untuk membaca catatan.'
                  : 'Add a stamp to read this entry.'}
            </Text>
          </div>
          <Button
            size="sm"
            variant={stamped ? 'secondary' : 'primary'}
            icon={stamped ? <Eraser size={14} /> : <Stamp size={14} />}
            label={stamped ? (id ? 'Hapus cap' : 'Remove stamp') : id ? 'Beri cap' : 'Add stamp'}
            onClick={() => set({...s, stamps: s.stamps.map((v, i) => (i === s.city ? !v : v))})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const collectCityMemories: GalleryDemoDefinition = {
  id: 'collect-city-memories',
  collection: 'travel',
  title: {id: 'Kumpulkan kenangan kota', en: 'Collect city memories'},
  subtitle: {
    id: 'Beri cap untuk membuka catatan perjalanan',
    en: 'Stamp each stop to read a travel note',
  },
  idea: {
    id: 'Susun jurnal perjalanan per tanggal atau kota dan bubuhkan cap untuk membaca kenangan setiap kunjungan.',
    en: 'Sort a travel journal by date or city and add a souvenir stamp to uncover each memory.',
  },
  components: ['card', 'heading', 'clickable-card', 'selector', 'segmented-control', 'button', 'text'],
  loops: [
    {
      target: 'corner',
      duration: 4200,
      keyframes: [{transform: 'scale(1)'}, {transform: 'scale(1.38)'}, {transform: 'scale(1)'}],
    },
  ],
  Demo: CollectCityMemoriesDemo,
};
