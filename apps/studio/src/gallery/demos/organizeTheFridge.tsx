import React, {useId} from 'react';
import {
  Heading,
  Selector,
  SegmentedControl,
  SegmentedControlItem,
  Stack,
  Text,
  Button,
} from '@astryxdesign/core';
import {Check} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const initial = () => ({shelf: [0, 1, 2], item: 1});

function OrganizeTheFridgeDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId(),
    names = id ? ['Susu', 'Stroberi', 'Wortel'] : ['Milk', 'Berries', 'Carrots'],
    dates = [16, 13, 19];
  const [s, set] = useDemoState(initial);
  const queue = [0, 1, 2].filter((i) => s.shelf[i] >= 0).sort((a, b) => dates[a] - dates[b]);
  const date = (i: number) => (id ? dates[i] + ' Jan' : 'Jan ' + dates[i]);
  const change = (v: number) => {
    const shelf = s.shelf.map((l, i) => (i === s.item ? v : l));
    set({shelf, item: v < 0 ? (queue.find((i) => i !== s.item) ?? 0) : s.item});
  };

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-chill-card">
        <div className="mh-demo-chill-art">
          <svg viewBox="0 0 174 208" aria-hidden="true">
            <defs>
              <linearGradient id={u} x2=".1" y2="1">
                <stop stopColor="var(--ice)" />
                <stop offset="1" stopColor="var(--pool)" />
              </linearGradient>
            </defs>
            <rect x="5" y="2" width="164" height="204" rx="18" fill="#668d9b" />
            <rect x="6" y="2" width="162" height="200" rx="16" fill="var(--trim)" />
            <rect
              x="14"
              y="9"
              width="146"
              height="184"
              rx="11"
              fill={`url(#${u})`}
              stroke="#598995"
              strokeWidth="2"
            />
            <path d="M66 13H108" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            {[0, 1, 2].map((l) => (
              <g key={l} transform={`translate(0 ${l * 59})`}>
                <path d="M15 68H159L149 61H25Z" fill="#2b798b" opacity=".42" />
                {queue
                  .filter((i) => s.shelf[i] === l)
                  .map((i) => (
                    <g key={i} transform={`translate(${39 + 48 * i} 47)`}>
                      <ellipse rx="19" ry="4" cy="15" fill="#264257" opacity=".23" />
                      {i === 0 ? (
                        <>
                          <path d="M-13-11L-7-20H8L13-11V16H-13Z" fill="#fffae7" />
                          <path d="M-13-10L-6-19 2-10V15H-13Z" fill="#5b91cd" />
                          <path d="M-5-20H10" stroke="#265689" strokeWidth="4" />
                        </>
                      ) : i === 1 ? (
                        <>
                          {[-10, 7, -2].map((x, k) => (
                            <g key={k} transform={`translate(${x} ${k === 2 ? -9 : 0})`}>
                              <path
                                d="M0 9Q-20-7 0-10Q20-7 0 9"
                                fill={k === 2 ? '#dc3951' : '#a3213a'}
                              />
                              <path d="M-7-12L0-8 7-12 3-5H-5Z" fill="#408349" />
                              <path d="M-3-3h2m3 3h2" stroke="#ffe28e" />
                            </g>
                          ))}
                          <path d="M-20 1H20L16 16H-16Z" fill="#e8a462" />
                          <path d="M-15 6H15M-14 11H14" stroke="#945029" />
                        </>
                      ) : (
                        <>
                          {[-12, 0, 10].map((r, k) => (
                            <g key={k} transform={`translate(${r} 0) rotate(${10 - k * 8})`}>
                              <path d="M0-7L-5-22 1-18 6-22Z" fill="#36784e" />
                              <path
                                d="M0 16Q-13-11 0-11Q12-11 0 16"
                                fill={k === 1 ? '#fc9731' : '#df661e'}
                              />
                            </g>
                          ))}
                        </>
                      )}
                      <rect
                        x="-19"
                        y="-27"
                        width="38"
                        height="14"
                        rx="4"
                        fill={i === s.item ? '#225987' : '#fffae7'}
                      />
                      <text
                        textAnchor="middle"
                        fontSize="10"
                        y="-17"
                        fontWeight="750"
                        fill={i === s.item ? 'white' : '#334a61'}
                      >
                        {date(i)}
                      </text>
                    </g>
                  ))}
                <path d="M14 67H160" stroke="#649ead" strokeWidth="6" />
                <path d="M14 65H160" stroke="#dbfffb" strokeWidth="2" />
              </g>
            ))}
          </svg>
          <span className="mh-demo-chill-light" data-gallery-loop="frost" />
        </div>
        <div className="mh-demo-chill-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Isi kulkas' : 'Fridge'}
          </Heading>
          {queue.length ? (
            <>
              <Selector
                placement="below"
                size="sm"
                isLabelHidden
                label={id ? 'Bahan' : 'Grocery'}
                options={queue.map((i) => ({value: String(i), label: names[i] + ' · ' + date(i)}))}
                value={String(s.item)}
                onChange={(v) => set({...s, item: Number(v)})}
              />
              <SegmentedControl
                size="sm"
                label={id ? 'Rak' : 'Shelf'}
                value={String(s.shelf[s.item])}
                onChange={(v) => change(Number(v))}
              >
                {(id ? ['Atas', 'Tengah', 'Bawah'] : ['Top', 'Middle', 'Bottom']).map((label, i) => (
                  <SegmentedControlItem key={i} value={String(i)} label={label} />
                ))}
              </SegmentedControl>
              <div aria-live="polite">
                <Stack gap={1}>
                  <Text size="xsm" color="secondary">
                    {id ? 'Pakai lebih dulu' : 'Use first'}
                  </Text>
                  <Text size="sm" weight="semibold">
                    {queue.map((i) => names[i]).join(' → ')}
                  </Text>
                </Stack>
              </div>
              <Button
                size="sm"
                variant="primary"
                label={id ? 'Sudah dipakai' : 'Mark used'}
                icon={<Check size={15} />}
                onClick={() => change(-1)}
              />
            </>
          ) : (
            <>
              <Text size="sm">{id ? 'Semua bahan sudah dipakai.' : 'All groceries used.'}</Text>
              <Button
                size="sm"
                variant="secondary"
                label={id ? 'Isi lagi' : 'Restock'}
                onClick={() => set(initial())}
              />
            </>
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const organizeTheFridge: GalleryDemoDefinition = {
  id: 'organize-the-fridge',
  collection: 'home',
  title: {id: 'Atur isi kulkas', en: 'Organize the fridge'},
  subtitle: {
    id: 'Pindahkan bahan dan cek urutan pemakaian',
    en: 'Move groceries and check what to use first',
  },
  idea: {
    id: 'Atur tiga rak kulkas dan perbarui urutan pemakaian berdasarkan tanggal pada label bahan yang tersisa.',
    en: 'Organize three shelves and rank the remaining groceries by the dates on their labels.',
  },
  components: ['card', 'heading', 'selector', 'segmented-control', 'stack', 'text', 'button'],
  loops: [
    {
      target: 'frost',
      duration: 4700,
      keyframes: [
        {transform: 'translateX(0) skewX(-25deg)', opacity: 0},
        {transform: 'translateX(90px) skewX(-25deg)', opacity: 0.8},
        {transform: 'translateX(186px) skewX(-25deg)', opacity: 0, offset: 0.85},
        {transform: 'translateX(0) skewX(-25deg)', opacity: 0},
      ],
    },
  ],
  Demo: OrganizeTheFridgeDemo,
};
