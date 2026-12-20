import React, {useId} from 'react';
import {
  Badge,
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Table,
  Text,
  Token,
  pixel,
} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Join = 'inner' | 'left';
type KeyColor = 'blue' | 'green' | 'orange';

/** Two small tables joined on the author id. Names and titles are fictional. */
const AUTHORS: ReadonlyArray<{id: string; name: string; color: KeyColor}> = [
  {id: 'A1', name: 'Sari', color: 'blue'},
  {id: 'A2', name: 'Tomas', color: 'green'},
  {id: 'A3', name: 'Wulan', color: 'orange'},
];

const BOOKS: ReadonlyArray<{author: string; title: {id: string; en: string}}> = [
  {author: 'A1', title: {id: 'Peta Laut', en: 'Sea Charts'}},
  {author: 'A2', title: {id: 'Kopi Subuh', en: 'Dawn Coffee'}},
  {author: 'A1', title: {id: 'Jalan Pulang', en: 'Way Home'}},
];

interface JoinedRow extends Record<string, unknown> {
  key: string;
  id: string;
  name: string;
  color: KeyColor;
  /** `null` when a left join keeps an author without a book. */
  title: {id: string; en: string} | null;
}

/** The rows a join returns: every author with each matching book, plus unmatched authors for a left join. */
export function joinRows(join: Join): JoinedRow[] {
  return AUTHORS.flatMap((author): JoinedRow[] => {
    const books = BOOKS.filter(book => book.author === author.id);
    if (books.length === 0) {
      return join === 'left' ? [{key: `${author.id}-none`, id: author.id, name: author.name, color: author.color, title: null}] : [];
    }
    return books.map((book, i) => ({key: `${author.id}-${i}`, id: author.id, name: author.name, color: author.color, title: book.title}));
  });
}

/** Authors with no book, the rows an inner join drops. */
export function unmatchedAuthors() {
  return AUTHORS.filter(author => !BOOKS.some(book => book.author === author.id));
}

const spineLeft = [17, 8, 13];

function ReadingNook({lang, reader}: {lang: GalleryDemoProps['lang']; reader: typeof AUTHORS[number] | null}) {
  const light = useId();
  const wall = useId();
  const fur = useId();
  const binding = useId();
  return (
    <div className="mh-demo-join-nook">
      <svg viewBox="0 0 164 300" aria-hidden="true">
        <defs>
          <linearGradient id={wall} x2="1" y2=".4">
            <stop stopColor="#ffe4bb" />
            <stop offset=".75" stopColor="#eaac75" />
            <stop offset="1" stopColor="#b86443" />
          </linearGradient>
          <linearGradient id={light} x2="0" y2="1">
            <stop stopColor="var(--window-sky)" />
            <stop offset="1" stopColor="var(--window-glow)" />
          </linearGradient>
          <radialGradient id={fur} cx=".35" cy=".2" r=".84">
            <stop stopColor="#ffbf5d" />
            <stop offset=".65" stopColor="#e87e33" />
            <stop offset="1" stopColor="#a04328" />
          </radialGradient>
          <linearGradient id={binding} x2="0" y2="1">
            <stop stopColor="#100e26" stopOpacity=".28" />
            <stop offset=".15" stopColor="#fff5be" stopOpacity=".25" />
            <stop offset=".4" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#110b20" stopOpacity=".56" />
          </linearGradient>
        </defs>
        <rect width="164" height="300" fill={`url(#${wall})`} />
        <path d="M0 188V62a60 60 0 0 1 120 0v126" fill="#b26643" />
        <path d="M4 184V62a55 55 0 0 1 110 0v122" fill={`url(#${light})`} stroke="#fff0ca" strokeWidth="4" />
        <circle cx="35" cy="44" r="16" fill="#fff9d6" />
        <path d="M84 23v10m-5-5h10M72 47v6m-3-3h6M98 40v5m-2-3h4" stroke="#fffbe6" opacity="var(--stars)" />
        <path d="M6 104l20-27 17 22 17-11 21 12 31-28v91H6" fill="var(--window-ridge)" />
        <path d="M6 123l28-19 27 12 51-20v74H6" fill="var(--window-near)" />
        <path d="M60 6v148M5 69h107" stroke="#fff4cc" strokeWidth="5" />
        <path d="M0 133 113 34v24L0 154M0 167 114 68v4L0 173" fill="#fff7d4" opacity=".25" />
        <path d="M164 2q-31 9-23 38t12 58M164 14q-44 4-49 31" stroke="#465f38" strokeWidth="2" fill="none" />
        {[[149, 6, 70], [133, 17, 50], [143, 27, -45], [141, 41, 46], [146, 54, -62], [151, 68, 55], [153, 83, -30], [119, 33, 55]].map(([x, y, angle], i) => (
          <g key={y} transform={`translate(${x} ${y}) rotate(${angle})`}>
            <path d="M0 0Q-13 6 0 24 14 6 0 0" fill={i % 2 ? '#224e42' : '#387253'} />
            <path d="M0 0Q-13 6 0 24" fill="#93a352" />
          </g>
        ))}
        <path d="M0 178h164v21H0" fill="#93472e" />
        <path d="M0 240h164v60H0" fill={`url(#${wall})`} />
        <path d="M0 253h164v47H0" fill="#89412f" />
        <path d="M0 257h164v43H0" fill="#5a302b" />
        <ellipse cx="85" cy="244" rx="77" ry="7" fill="#461d22" opacity=".58" />
        {BOOKS.map((book, i) => (
          <g key={book.title.en} transform={`translate(${spineLeft[i]} ${165 + i * 27})`}>
            <rect width="141" height="27" rx="6" fill={book.author === 'A1' ? '#285282' : '#166551'} />
            <rect width="141" height="27" rx="6" fill={`url(#${binding})`} />
            <path d="M8 1v24m4-24v24M129 1v24m4-24v24" stroke="#ffd590" opacity=".72" />
          </g>
        ))}
        <ellipse cx="86" cy="165" rx="61" ry="3" fill="#28181f" opacity=".52" />
        <path d="M52 163C51 96 142 81 146 148Q146 167 125 165Z" fill={`url(#${fur})`} />
        <path d="M96 109q0 15 9 21l-2-22m10 0q0 12 8 18l-1-16" fill="#ac4822" />
        <path d="M132 142q14 20-49 15" fill="none" stroke="#bc5226" strokeWidth="15" strokeLinecap="round" />
        <path d="M83 157q-10-1-12 1" fill="none" stroke="#fff1d1" strokeWidth="14" strokeLinecap="round" />
        <path d="M22 133l-2-28 23 12q8-3 17 0l22-14-3 32c9 39-65 39-57-2" fill={`url(#${fur})`} />
        <path d="M25 114l11 7-10 6m50-15-11 9 9 5" fill="#aa422c" />
        <path d="M41 117l4 10 2-11m3 0 2 14 4-14m2 1 1 10 5-12" fill="#a03e23" />
        <path d="M25 145q11 3 25-6 13 9 27 6-10 27-43 13" fill="#ffe7ba" />
        <path d="M30 136q6 6 12 0m16 0q6 6 12 0m-20 9q-3 5-6 1m6-1q3 5 6 1" stroke="#452823" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M46 141h8l-4 5z" fill="#703535" />
        <path d="M34 145l-21-2m21 5-18 4m50-7 19-3m-19 6 18 3" stroke="#fff5d7" />
        <ellipse cx="38" cy="162" rx="12" ry="5" fill="#ffedcf" />
      </svg>
      <span className="mh-demo-join-dust" data-gallery-loop="dust" aria-hidden="true" />
      {BOOKS.map((book, i) => (
        <div key={book.title.en} className="mh-demo-join-spine" style={{top: 165 + i * 27, left: spineLeft[i] + 17}}>
          <Text size="xsm" weight="bold">{book.author}</Text>
          <Text size="xsm">{book.title[lang]}</Text>
        </div>
      ))}
      {reader && <div className="mh-demo-join-slip"><Token label={`${reader.id} · ${reader.name}`} size="sm" color={reader.color} /></div>}
    </div>
  );
}

function SeeATableJoinDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [join, setJoin] = useDemoState<Join>(() => 'inner');
  const rows = joinRows(join);
  const missing = unmatchedAuthors();
  const reader = missing[0];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-join" padding={0}>
        <ReadingNook lang={lang} reader={join === 'left' ? reader : null} />
        <div className="mh-demo-join-output">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Pustaka' : 'Library'}
            </Heading>
            <Badge variant="neutral" label={isId ? `${rows.length} baris` : `${rows.length} rows`} />
          </div>
          <SegmentedControl label={isId ? 'Jenis join' : 'Join type'} size="sm" value={join} onChange={value => setJoin(value as Join)}>
            <SegmentedControlItem value="inner" label="Inner join" />
            <SegmentedControlItem value="left" label="Left join" />
          </SegmentedControl>
          <Table
            aria-label={isId ? 'Hasil gabungan' : 'Joined rows'}
            density="compact"
            dividers="rows"
            data={rows}
            columns={[
              {key: 'id', header: 'ID', width: pixel(44), renderCell: row => <Text size="sm" weight="bold">{row.id}</Text>},
              {key: 'name', header: isId ? 'Penulis' : 'Author', width: pixel(70), renderCell: row => <Text size="sm">{row.name}</Text>},
              {
                key: 'title',
                header: isId ? 'Buku' : 'Book',
                width: pixel(116),
                renderCell: row =>
                  row.title ? (
                    <Text size="sm">{row.title[lang]}</Text>
                  ) : (
                    <Text size="sm" color="secondary">
                      null
                    </Text>
                  ),
              },
            ]}
          />
          {join === 'inner' && (
            <Text size="sm" color="secondary">
              {isId ? `${reader.id} · ${reader.name} tanpa buku` : `${reader.id} · ${reader.name} has no book`}
            </Text>
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const seeATableJoin: GalleryDemoDefinition = {
  id: 'see-a-table-join',
  collection: 'dev',
  title: {id: 'Gabung tabel', en: 'Join tables'},
  subtitle: {id: 'Bandingkan inner dan left join', en: 'Compare an inner and a left join'},
  idea: {
    id: 'Kueri perpustakaan yang membandingkan data penulis dan buku dengan inner join dan left join',
    en: 'A library query that compares authors and books using an inner join and a left join',
  },
  components: ['table', 'segmented-control', 'token', 'badge', 'card'],
  loops: [
    {
      target: 'dust',
      duration: 6800,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'translate(0,0)', opacity: 0.35},
        {transform: 'translate(-5px,-9px)', opacity: 0.85},
        {transform: 'translate(0,0)', opacity: 0.35},
      ],
    },
  ],
  Demo: SeeATableJoinDemo,
};
