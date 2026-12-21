import React, {useId} from 'react';
import {Badge, Heading, InfoTip, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const layouts = {
  book: [5, 4, 3, 2, 6, 7, 8, 1],
  fan: [1, 2, 3, 4, 8, 7, 6, 5],
};

function FoldAFieldGuideDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [fold, setFold] = useDemoState<keyof typeof layouts>(() => 'book');
  const book = fold === 'book';
  const spread = book ? [4, 5] : [1, 2, 3, 4];
  const paper = `url(#${u}-paper)`;
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-folio-card" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-row">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {id ? 'Buku saku' : 'Field guide'}
            </Heading>
            <InfoTip
              size="xsm"
              label={id ? 'Cara melipat' : 'Folding tips'}
              content={
                book
                  ? id
                    ? 'Lipat kertas menjadi delapan. Gunting garis tengah, lalu dorong kedua ujung ke dalam.'
                    : 'Fold into eighths. Cut the center slit, then push both ends together.'
                  : id
                    ? 'Lipat memanjang, lalu lipat tiap panel secara zigzag.'
                    : 'Fold lengthwise, then alternate the direction of each fold.'
              }
            />
          </div>
          <SegmentedControl
            size="sm"
            label={id ? 'Lipatan' : 'Fold'}
            value={fold}
            onChange={(v) => setFold(v as keyof typeof layouts)}
          >
            <SegmentedControlItem value="book" label={id ? 'Buklet' : 'Booklet'} />
            <SegmentedControlItem value="fan" label={id ? 'Akordeon' : 'Accordion'} />
          </SegmentedControl>
        </div>
        <div className="mh-demo-folio-desk">
          <svg
            viewBox="0 0 352 132"
            role="img"
            aria-label={`${id ? 'Urutan cetak' : 'Print order'} ${layouts[fold].join(', ')}`}
          >
            <defs>
              <linearGradient id={u + '-paper'} x2="0.4" y2="1">
                <stop stopColor="var(--butter)" />
                <stop offset="1" stopColor="var(--ochre)" />
              </linearGradient>
              <linearGradient id={u + '-ridge'}>
                <stop stopColor="#9a5919" stopOpacity=".32" />
                <stop offset=".19" stopColor="#fff" stopOpacity=".1" />
                <stop offset=".93" stopColor="#fff" stopOpacity=".35" />
                <stop offset="1" stopColor="#88581e" stopOpacity=".13" />
              </linearGradient>
              <pattern id={u + '-grid'} width="11" height="11" patternUnits="userSpaceOnUse">
                <path d="M11 0H0V11" stroke="var(--rule)" strokeWidth=".7" fill="none" />
              </pattern>
              <g id={u + '-fern'} fill="#31655a">
                <path d="M0 1Q2-13 12-22Q9-9 0 1M0 0Q-8-13-5-18Q0-14 0 0M-2 6Q1-4 13-6Q10 1-2 6M-2 7Q-11 4-12-5Q-6-3-2 7" />
                <path d="M-5 12L5-13" stroke="#285648" strokeWidth="1.2" />
              </g>
            </defs>
            <rect width="352" height="132" fill="var(--mat)" />
            <rect width="352" height="132" fill={`url(#${u}-grid)`} />
            <g transform="translate(14 11)">
              <rect x="1" y="4" width="176" height="110" rx="2" fill="#213f3b" opacity=".25" />
              <rect width="176" height="110" fill={paper} />
              {layouts[fold].map((p, i) => (
                <g
                  key={i}
                  transform={`translate(${(i % 4) * 44 + 22} ${i < 4 ? 27.5 : 82.5}) rotate(${(book ? i < 4 : i >= 4) ? 180 : 0})`}
                >
                  <rect x="-22" y="-27.5" width="44" height="55" fill={`url(#${u}-ridge)`} />
                  <use
                    href={'#' + u + '-fern'}
                    transform={`translate(8 9) rotate(${p * 13 - 56}) scale(.72)`}
                  />
                  <text x="-16" y="-6" fontSize="17" fontWeight="800" fill="#234339">
                    {p}
                  </text>
                  <path d="M-16 0h9m-9 4h7m-7 4h5" stroke="#876137" opacity=".72" />
                </g>
              ))}
              <path
                d="M44 0V110M88 0V110M132 0V110M0 55H176"
                stroke="#1c6893"
                strokeDasharray="3 2"
                strokeWidth="1.4"
              />
              {book && <path d="M44 55H132" stroke="#233e49" strokeWidth="2.3" />}
            </g>
            <path
              d="M201 65h17m-6-6 6 6-6 6"
              stroke="var(--arrow)"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <g transform="translate(231 33)">
              <ellipse cx="55" cy="72" rx="56" ry="6" fill="#213e4a" opacity=".22" />
              {spread.map((p, i) => {
                const w = book ? 52 : 26;
                const tilt = i % 2 === 0 ? 1 : -1;
                return (
                  <g
                    key={p}
                    transform={`translate(${i * w} ${(i % 2) * 8}) skewY(${((Math.atan(8 / w) * 180) / Math.PI) * tilt})`}
                  >
                    <rect width={w} height="62" y="5" fill="#235c56" />
                    <rect width={w} height="62" y="3" fill="#ce9d58" />
                    <rect width={w} height="62" fill={paper} />
                    <rect width={w} height="62" fill={`url(#${u}-ridge)`} />
                    <use
                      href={'#' + u + '-fern'}
                      transform={`translate(${w / 2} 30) scale(${book ? 1.1 : 0.73}) rotate(${tilt * 12})`}
                    />
                    <text
                      x={w / 2}
                      y="57"
                      fill="#304841"
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {p}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          <i className="mh-demo-folio-curl" data-gallery-loop="corner" aria-hidden="true" />
        </div>
        <div className="mh-demo-row mh-demo-between" aria-live="polite">
          <Text size="sm" weight="semibold">
            {id ? 'Halaman berdampingan' : 'Side by side'} · {spread.join(' · ')}
          </Text>
          <Badge variant="neutral" label={id ? '8 halaman' : '8 pages'} />
        </div>
      </DemoCard>
    </div>
  );
}

export const foldAFieldGuide: GalleryDemoDefinition = {
  id: 'fold-a-field-guide',
  collection: 'forms',
  title: {id: 'Lipat buku saku', en: 'Fold a field guide'},
  subtitle: {id: 'Lihat urutan cetak dan pasangan halaman', en: 'Preview page order and facing pages'},
  idea: {
    id: 'Buat panduan cetak delapan halaman dengan pratinjau lipatan buklet dan akordeon.',
    en: 'Make an eight-page print planner that previews booklet and accordion folds.',
  },
  components: ['card', 'heading', 'segmented-control', 'info-tip', 'badge', 'text'],
  loops: [
    {
      target: 'corner',
      duration: 4100,
      keyframes: [
        {transform: 'scale(1)'},
        {transform: 'scale(1.55)', offset: 0.42},
        {transform: 'scale(1)'},
      ],
    },
  ],
  Demo: FoldAFieldGuideDemo,
};
