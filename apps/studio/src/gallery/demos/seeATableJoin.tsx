import React from 'react';
import {
  Badge,
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Table,
  Text,
  Token,
  pixel,
  proportional,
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

function SeeATableJoinDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [join, setJoin] = useDemoState<Join>(() => 'inner');
  const rows = joinRows(join);
  const missing = unmatchedAuthors();
  const colorOf = (id: string) => AUTHORS.find(a => a.id === id)!.color;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-join">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Gabung tabel' : 'Join tables'}
          </Heading>
          <SegmentedControl label={isId ? 'Jenis join' : 'Join type'} size="sm" value={join} onChange={value => setJoin(value as Join)}>
            <SegmentedControlItem value="inner" label="Inner join" />
            <SegmentedControlItem value="left" label="Left join" />
          </SegmentedControl>
        </div>
        <div className="mh-demo-join-body">
          <div className="mh-demo-join-sources">
            <div className="mh-demo-join-source">
              <Text size="xsm" weight="bold" color="secondary">
                {isId ? 'PENULIS' : 'AUTHORS'}
              </Text>
              {AUTHORS.map(author => {
                const isDropped = join === 'inner' && missing.includes(author);
                return (
                  <div key={author.id} className={isDropped ? 'mh-demo-join-line is-dropped' : 'mh-demo-join-line'}>
                    <Token label={author.id} size="sm" color={author.color} />
                    <Text size="sm">{author.name}</Text>
                  </div>
                );
              })}
            </div>
            <div className="mh-demo-join-source">
              <Text size="xsm" weight="bold" color="secondary">
                {isId ? 'BUKU' : 'BOOKS'}
              </Text>
              {BOOKS.map(book => (
                <div key={book.title.en} className="mh-demo-join-line">
                  <Token label={book.author} size="sm" color={colorOf(book.author)} />
                  <Text size="sm">{book.title[lang]}</Text>
                </div>
              ))}
            </div>
          </div>
          <span className="mh-demo-join-gutter" aria-hidden="true">
            <span className="mh-demo-join-key" data-gallery-loop="key" />
          </span>
          <div className="mh-demo-join-output">
            <Table
              aria-label={isId ? 'Hasil gabungan' : 'Joined rows'}
              density="compact"
              dividers="rows"
              data={rows}
              columns={[
                {key: 'id', header: 'ID', width: pixel(64), renderCell: row => <Token label={row.id} size="sm" color={row.color} />},
                {key: 'name', header: isId ? 'Penulis' : 'Author', width: pixel(70), renderCell: row => <Text size="sm">{row.name}</Text>},
                {
                  key: 'title',
                  header: isId ? 'Buku' : 'Book',
                  width: proportional(1),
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
            <div className="mh-demo-row">
              <Badge variant="neutral" label={isId ? `${rows.length} baris` : `${rows.length} rows`} />
              {join === 'inner' ? (
                <Badge variant="warning" label={isId ? `${missing[0].name} tidak ikut` : `${missing[0].name} left out`} />
              ) : (
                <Badge variant="neutral" label={isId ? `${missing[0].name} tanpa buku` : `${missing[0].name} has no book`} />
              )}
            </div>
          </div>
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
    id: 'Alat belajar SQL yang memperlihatkan baris hasil inner join dan left join dari dua tabel kecil',
    en: 'A SQL learning tool that shows the rows an inner join and a left join return from two small tables',
  },
  components: ['table', 'segmented-control', 'token', 'badge', 'card'],
  loops: [
    {
      target: 'key',
      duration: 2600,
      easing: 'linear',
      keyframes: [{transform: 'translateX(-8px)'}, {transform: 'translateX(26px)'}],
    },
  ],
  Demo: SeeATableJoinDemo,
};
