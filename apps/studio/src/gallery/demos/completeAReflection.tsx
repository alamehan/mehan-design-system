import React, {useId} from 'react';
import {Badge, Button, ClickableCard, Heading, Text} from '@astryxdesign/core';
import {ColorSwatch} from '@mehan/astryx';
import {Lightbulb, Check} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const tiles = [
  {d: 'M10 74Q8 49 22 35L53 14 47 63Z', x: 30, y: 46, color: 0},
  {d: 'M53 14Q102 -4 99 18L93 58 47 63Z', x: 73, y: 33, color: 1},
  {d: 'M10 74L47 63 54 101 12 95Z', x: 30, y: 82, color: 2},
  {d: 'M47 63L93 58Q88 92 62 96L78 108 54 101Z', x: 65, y: 77, color: 0},
  {d: 'M12 95L54 101 44 156Q18 163 12 95Z', x: 33, y: 125, color: 1},
  {d: 'M54 101L78 108Q97 154 44 156Z', x: 65, y: 129, color: 2},
];
const paints = ['#e56742', '#e6a024', '#228b94'];

function CompleteAReflectionDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const names = id ? ['Koral', 'Madu', 'Toska'] : ['Coral', 'Honey', 'Teal'];
  const [s, set] = useDemoState(() => ({
    cells: [-1, 1, -1, -1, 1, -1],
    paint: 0,
    hint: false,
    checked: false,
  }));
  const wrong = tiles.map((tile, i) => s.cells[i] !== tile.color);
  const errors = wrong.filter(Boolean).length;
  const done = errors === 0;
  const paint = (at: number) =>
    set({
      ...s,
      hint: false,
      cells: s.cells.map((v, i) => (i === at ? (v === s.paint ? -1 : s.paint) : v)),
    });
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-wings-card" padding={0}>
        <div className="mh-demo-wings-art">
          <svg viewBox="0 0 216 200" aria-hidden="true">
            <defs>
              <radialGradient id={u}>
                <stop stopColor="var(--halo)" />
                <stop offset="1" stopColor="var(--sky)" />
              </radialGradient>
              <linearGradient id={u + '-facet'} x2=".35" y2="1">
                <stop stopColor="white" stopOpacity=".55" />
                <stop offset=".48" stopColor="white" stopOpacity=".03" />
                <stop offset="1" stopColor="#431e45" stopOpacity=".3" />
              </linearGradient>
            </defs>
            <rect width="216" height="200" rx="12" fill={`url(#${u})`} />
            <path d="M108 4V196" stroke="var(--vein)" strokeDasharray="3 4" />
            <g transform="translate(108 15)" strokeLinejoin="round">
              {[-1, 1].map((side) => (
                <g key={side} transform={`scale(${side} 1)`}>
                  {tiles.map(({x, y, d, color}, i) => {
                    const v = side === 1 ? s.cells[i] : color;
                    const mismatch = side === 1 && s.checked && wrong[i];
                    const hint = side === 1 && s.hint && i === wrong.indexOf(true);
                    return (
                      <g key={i}>
                        <path
                          d={d}
                          stroke={mismatch ? 'var(--miss)' : 'var(--vein)'}
                          strokeWidth={mismatch ? 4 : 2.4}
                          fill={v < 0 ? 'var(--empty)' : paints[v]}
                        />
                        <path d={d} fill={`url(#${u}-facet)`} />
                        <path
                          d={d}
                          transform={`translate(${x * 0.19} ${y * 0.19}) scale(.81)`}
                          fill="none"
                          stroke="white"
                          opacity=".44"
                        />
                        {v >= 0 &&
                          Array.from({length: v + 1}, (_, p) => (
                            <circle
                              key={p}
                              cx={x + 7 * (p - v / 2)}
                              cy={y}
                              r="2.4"
                              fill="#fff7db"
                              stroke="#59412f"
                              strokeWidth=".6"
                            />
                          ))}
                        {mismatch && (
                          <path
                            d={`M${x - 4} ${y - 3}l8 8m0-8-8 8`}
                            stroke="var(--miss)"
                            strokeWidth="2.7"
                          />
                        )}
                        {hint && (
                          <circle
                            cx={x}
                            cy={y}
                            r="10"
                            fill={paints[color]}
                            stroke="#fff9ec"
                            strokeWidth="2"
                          />
                        )}
                      </g>
                    );
                  })}
                  <path d="M0 58Q1 29 14 24" stroke="var(--vein)" strokeWidth="2" fill="none" />
                  <circle cx="14" cy="24" r="3" fill="var(--vein)" />
                </g>
              ))}
              <path d="M0 46C-13 48 -10 112 0 133C10 112 13 48 0 46Z" fill="var(--vein)" />
              {[60, 73, 86, 99, 112].map((y) => (
                <path key={y} d={`M-4 ${y}q4 4 8 0`} stroke="#eec37c" strokeWidth="2" fill="none" />
              ))}
            </g>
          </svg>
          <div className="mh-demo-wings-pads">
            {tiles.map((_, i) => (
              <ClickableCard
                padding={0}
                key={i}
                variant="transparent"
                className="mh-demo-wings-tile"
                label={`${id ? 'Warnai petak' : 'Paint tile'} ${i + 1}, ${names[s.cells[i]] ?? (id ? 'kosong' : 'empty')}`}
                onClick={() => paint(i)}
              >
                <span />
              </ClickableCard>
            ))}
          </div>
          <i className="mh-demo-wings-glint" data-gallery-loop="axis" aria-hidden="true" />
        </div>
        <div className="mh-demo-wings-controls">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Simetri' : 'Symmetry'}
          </Heading>
          <div aria-live="polite">
            <Badge
              variant={done ? 'success' : s.checked ? 'warning' : 'neutral'}
              label={
                done
                  ? id
                    ? 'Simetris'
                    : 'Matched'
                  : s.checked
                    ? `${errors} ${id ? 'berbeda' : 'mismatched'}`
                    : `${tiles.length - errors} / ${tiles.length} ${id ? 'cocok' : 'matched'}`
              }
            />
          </div>
          <div className="mh-demo-row">
            {paints.map((c, i) => (
              <ColorSwatch
                key={c}
                color={c}
                label={names[i]}
                isSelected={s.paint === i}
                onSelect={() => set({...s, paint: i})}
              />
            ))}
          </div>
          <div aria-live="polite">
            <Text size="xsm">
              {!done && s.hint
                ? `${id ? 'Petak' : 'Tile'} ${wrong.indexOf(true) + 1} · ${names[tiles[wrong.indexOf(true)].color]}`
                : done
                  ? id
                    ? 'Sayap kembar!'
                    : 'A perfect pair!'
                  : id
                    ? 'Warnai sisi kanan'
                    : 'Paint the right half'}
            </Text>
          </div>
          <Button
            size="sm"
            variant="secondary"
            width="100%"
            icon={<Lightbulb size={14} />}
            isDisabled={done}
            label={s.hint ? (id ? 'Tutup' : 'Hide hint') : id ? 'Petunjuk' : 'Hint'}
            onClick={() => set({...s, hint: !s.hint})}
          />
          <Button
            size="sm"
            variant="primary"
            width="100%"
            icon={<Check size={14} />}
            label={s.checked ? (id ? 'Tutup tanda' : 'Hide marks') : id ? 'Periksa' : 'Check'}
            isDisabled={done}
            onClick={() => set({...s, checked: !s.checked})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const completeAReflection: GalleryDemoDefinition = {
  id: 'complete-a-reflection',
  collection: 'play',
  title: {id: 'Lengkapi bayangan', en: 'Complete a reflection'},
  subtitle: {id: 'Cerminkan pola sayap kupu-kupu', en: 'Mirror the butterfly wing'},
  idea: {
    id: 'Buat permainan simetri dengan sayap mosaik, pemeriksaan pola, dan petunjuk yang bisa disembunyikan.',
    en: 'Make a symmetry puzzle with mosaic wings, pattern checks and a hint you can hide.',
  },
  components: ['card', 'heading', 'badge', 'button', 'clickable-card', 'color-swatch', 'text'],
  loops: [
    {
      target: 'axis',
      duration: 3500,
      keyframes: [
        {transform: 'translateY(0)', opacity: 0},
        {transform: 'translateY(82px)', opacity: 1},
        {transform: 'translateY(156px)', opacity: 0},
        {transform: 'translateY(0)', opacity: 0},
      ],
    },
  ],
  Demo: CompleteAReflectionDemo,
};
