import React from 'react';
import {Button, Heading, IconButton, Text} from '@astryxdesign/core';
import {InlineMessage} from '@mehan/astryx';
import {RotateCw, Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** The case holds a 6 × 4 grid of cells. */
const COLS = 6;
const ROWS = 4;
const CELL = 26;

type Movable = 'jacket' | 'camera';

interface Item {
  id: string;
  name: {id: string; en: string};
  x: number;
  y: number;
  w: number;
  h: number;
  /** Illustration colors of the packed object. */
  fill: string;
  edge: string;
}

const FIXED: readonly Item[] = [
  {id: 'sweater', name: {id: 'Sweter', en: 'Sweater'}, x: 0, y: 0, w: 2, h: 2, fill: '#9fb7d6', edge: '#6d89b0'},
  {id: 'shoes', name: {id: 'Sepatu', en: 'Shoes'}, x: 4, y: 0, w: 2, h: 2, fill: '#c9a27c', edge: '#9a7550'},
  {id: 'kit', name: {id: 'Tas mandi', en: 'Wash bag'}, x: 4, y: 2, w: 2, h: 2, fill: '#9ccfb9', edge: '#5f9f86'},
  {id: 'book', name: {id: 'Buku', en: 'Book'}, x: 0, y: 3, w: 2, h: 1, fill: '#e3b8c8', edge: '#b9809a'},
];

/** Each movable item, lying flat (`w` × `h`) or turned (`h` × `w`) from the same corner. */
const MOVABLE: Record<Movable, Omit<Item, 'id'>> = {
  jacket: {name: {id: 'Jaket', en: 'Jacket'}, x: 2, y: 0, w: 3, h: 2, fill: '#e7a25c', edge: '#b9732f'},
  camera: {name: {id: 'Tas kamera', en: 'Camera case'}, x: 0, y: 2, w: 2, h: 1, fill: '#8f8aa8', edge: '#635e80'},
};

interface PackState {
  turned: Readonly<Record<Movable, boolean>>;
  /** The arrangement before the last turn, for a one-step undo. */
  previous: Readonly<Record<Movable, boolean>> | null;
}

function placed(id: Movable, turned: boolean): Item {
  const m = MOVABLE[id];
  return {...m, id, w: turned ? m.h : m.w, h: turned ? m.w : m.h};
}

function overlaps(a: Item, b: Item) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** The packed case, and which pairs of items share a cell or stick out. */
export function packCase(turned: Readonly<Record<Movable, boolean>>) {
  const items = [...FIXED, placed('jacket', turned.jacket), placed('camera', turned.camera)];
  const clashes: Array<[Item, Item]> = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) if (overlaps(items[i], items[j])) clashes.push([items[i], items[j]]);
  }
  const outside = items.filter(it => it.x + it.w > COLS || it.y + it.h > ROWS);
  const used = items.reduce((sum, it) => sum + it.w * it.h, 0);
  return {items, clashes, outside, free: COLS * ROWS - used};
}

function Suitcase({items, clashing}: {items: readonly Item[]; clashing: ReadonlySet<string>}) {
  const w = COLS * CELL;
  const h = ROWS * CELL;
  return (
    <svg viewBox={`-14 -14 ${w + 28} ${h + 28}`} aria-hidden="true">
      <rect x="-14" y="-14" width={w + 28} height={h + 28} rx="16" className="mh-demo-case-shell" />
      <rect x="-5" y="-5" width={w + 10} height={h + 10} rx="9" className="mh-demo-case-lining" />
      {items.map(it => (
        <g key={it.id} opacity={clashing.has(it.id) ? 0.82 : 1}>
          <rect
            x={it.x * CELL + 2}
            y={it.y * CELL + 2}
            width={it.w * CELL - 4}
            height={it.h * CELL - 4}
            rx="6"
            fill={it.fill}
            stroke={clashing.has(it.id) ? '#d23c3c' : it.edge}
            strokeWidth={clashing.has(it.id) ? 2.4 : 1.4}
            strokeDasharray={clashing.has(it.id) ? '4 3' : undefined}
          />
          <path
            d={`M${it.x * CELL + 8} ${it.y * CELL + 9}h${Math.max(6, it.w * CELL - 22)}`}
            stroke={it.edge}
            strokeWidth="2"
            strokeLinecap="round"
            opacity=".55"
          />
        </g>
      ))}
      <path d={`M${w * 0.33} -5V${h + 5}M${w * 0.67} -5V${h + 5}`} className="mh-demo-case-strap" />
    </svg>
  );
}

function CarryOnPackerDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PackState>(() => ({turned: {jacket: false, camera: false}, previous: null}));
  const {items, clashes, outside, free} = packCase(state.turned);
  const clashing = new Set([...clashes.flat(), ...outside].map(it => it.id));
  const [first] = clashes;

  const turn = (id: Movable) =>
    setState(s => ({turned: {...s.turned, [id]: !s.turned[id]}, previous: s.turned}));
  const undo = () => setState(s => (s.previous ? {turned: s.previous, previous: null} : s));

  const message = first
    ? isId
      ? `${first[1].name.id} menimpa ${first[0].name.id.toLowerCase()}`
      : `${first[1].name.en} overlaps the ${first[0].name.en.toLowerCase()}`
    : isId
      ? `Semua muat, ${free} petak kosong`
      : `Everything fits, ${free} cells free`;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-pack">
        <div className="mh-demo-pack-body">
          <div className="mh-demo-pack-art" role="img" aria-label={isId ? 'Koper kabin yang terbuka' : 'An open carry-on case'}>
            <Suitcase items={items} clashing={clashing} />
            <span className="mh-demo-pack-strap" data-gallery-loop="strap" aria-hidden="true" />
          </div>
          <div className="mh-demo-pack-side">
            <div className="mh-demo-stack-tight">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Koper kabin' : 'Carry-on'}
              </Heading>
              <Text size="sm" color="secondary">
                {isId ? 'Putar barang agar muat' : 'Turn items to fit'}
              </Text>
            </div>
            {(['jacket', 'camera'] as const).map(id => (
              <div key={id} className="mh-demo-row mh-demo-between">
                <Text size="sm">{MOVABLE[id].name[lang]}</Text>
                <IconButton
                  size="sm"
                  variant="secondary"
                  label={isId ? `Putar ${MOVABLE[id].name.id.toLowerCase()}` : `Rotate ${MOVABLE[id].name.en.toLowerCase()}`}
                  icon={<RotateCw size={16} />}
                  onClick={() => turn(id)}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="mh-demo-row mh-demo-between mh-demo-pack-footer">
          <InlineMessage status={first ? 'warning' : 'success'} message={message} />
          <Button
            variant="secondary"
            size="sm"
            label={isId ? 'Urungkan' : 'Undo'}
            icon={<Undo2 size={14} />}
            isDisabled={!state.previous}
            onClick={undo}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const carryOnPacker: GalleryDemoDefinition = {
  id: 'carry-on-packer',
  collection: 'travel',
  title: {id: 'Kemas koper', en: 'Pack a carry-on'},
  subtitle: {id: 'Putar barang sampai semua muat', en: 'Turn items until everything fits'},
  idea: {
    id: 'Aplikasi pengemasan koper yang menandai barang bertumpuk dan membantu semuanya muat',
    en: 'A packing app that flags overlapping items and helps everything fit in a carry-on',
  },
  components: ['icon-button', 'inline-message', 'button', 'card'],
  loops: [
    {
      target: 'strap',
      duration: 5200,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(0deg)'}, {transform: 'rotate(-5deg)'}, {transform: 'rotate(0deg)'}],
    },
  ],
  Demo: CarryOnPackerDemo,
};
