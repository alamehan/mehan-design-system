import React, {useId} from 'react';
import {Badge, Button, ClickableCard, Heading, IconButton, Text, Tooltip} from '@astryxdesign/core';
import {Minus, Plus, RotateCw} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const clockwise = [6, 3, 0, 7, 4, 1, 8, 5, 2];
const cellName = (i: number) => 'ABC'[i % 3] + (1 + Math.floor(i / 3));
const tile = 'M0 -16L31 0 0 16 -31 0Z';

function BuildAnIsometricRoomDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, update] = useDemoState(() => ({blocks: [0, 3, 0, 2, 0, 0, 0, 1, 0], selected: 3, turns: 0}));
  const order = s.blocks.map((_, i) => {
    for (let t = 0; t < s.turns; t++) i = clockwise[i];
    return i;
  });
  const height = s.blocks[s.selected];
  const total = s.blocks.reduce((a, b) => a + b, 0);
  const move = (delta: number) =>
    update((old) => ({
      ...old,
      blocks: old.blocks.map((h, i) => (i === old.selected ? Math.max(0, Math.min(3, h + delta)) : h)),
    }));
  const position = (i: number) => ({
    x: 114 + 31 * ((i % 3) - Math.floor(i / 3)),
    y: 99 + 16 * ((i % 3) + Math.floor(i / 3)),
  });
  const focus = position(order.indexOf(s.selected));
  const rotate = id ? 'Putar 90°' : 'Rotate 90°';
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-loft-card" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Studio mini' : 'Mini studio'}
          </Heading>
          <Badge
            variant="neutral"
            label={`${total} ${id ? 'balok' : total === 1 ? 'block' : 'blocks'} · ${s.turns * 90}°`}
          />
        </div>
        <div className="mh-demo-loft-layout">
          <div className="mh-demo-loft-art">
            <svg viewBox="0 0 228 198" aria-hidden="true">
              <defs>
                <linearGradient id={u + '-wall'} x2=".6" y2="1">
                  <stop stopColor="var(--wall)" />
                  <stop offset="1" stopColor="var(--plaster)" />
                </linearGradient>
                <linearGradient id={u + '-clay'} x2=".2" y2="1">
                  <stop stopColor="#ffa979" />
                  <stop offset="1" stopColor="#cf623c" />
                </linearGradient>
                <radialGradient id={u + '-pool'}>
                  <stop stopColor="#4d3331" stopOpacity=".54" />
                  <stop offset="1" stopColor="#4d3331" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="114" cy="152" rx="114" ry="46" fill={`url(#${u}-pool)`} />
              <g strokeLinejoin="round">
                <path
                  d="M17 130V55L114 5l97 50v75l-97 50Z"
                  fill="var(--edge)"
                  stroke="var(--edge)"
                  strokeWidth="4"
                />
                <path d="M21 131V60L114 12l93 48v71l-93 48Z" fill={`url(#${u}-wall)`} />
                <path d="M114 12l93 48v71l-93-48Z" fill="#274446" opacity=".16" />
                <g transform="translate(34 67) skewY(-27)">
                  <rect width="55" height="44" rx="2" fill="#367b83" stroke="#99664e" strokeWidth="5" />
                  <path d="M0 34L24 9 32 21 43 13 55 28V44H0Z" fill="#80b9a8" />
                  <circle cx="42" cy="8" r="5" fill="#ffeac1" />
                  <path
                    d="M0 22H55M18 0V44M37 0V44M-4 45H59"
                    fill="none"
                    stroke="#ffebcc"
                    strokeWidth="3"
                  />
                </g>
                <g transform="translate(156 49) skewY(27)">
                  <rect width="29" height="32" fill="#ffdfb1" stroke="#635a48" strokeWidth="3" />
                  <circle cx="15" cy="12" r="8" fill="#cc6549" />
                  <path d="M4 27L16 13 25 27Z" fill="#347470" />
                </g>
                <path d="M21 131l93 48 93-48v8l-93 48-93-48Z" fill="#a86a4e" />
                {order.map((cell, i) => {
                  const {x, y} = position(i);
                  const selected = cell === s.selected;
                  const count = s.blocks[cell];
                  return (
                    <g key={cell} transform={`translate(${x} ${y})`}>
                      <path
                        d={tile}
                        fill={selected ? '#4fa79b' : 'var(--tile)'}
                        stroke="var(--grout)"
                        strokeWidth="1.2"
                      />
                      {count > 0 && (
                        <path
                          d="M-23 1L1 15 30 0 9 -11Z"
                          fill="#6f4637"
                          opacity=".25"
                          transform="translate(5 2)"
                        />
                      )}
                      {Array.from({length: count}, (_, z) => (
                        <g
                          key={z}
                          transform={`translate(0 ${-21 * (z + 1)})`}
                          strokeLinejoin="round"
                          stroke="#984531"
                          strokeWidth=".7"
                        >
                          <path d="M-28 0L0 14V35L-28 21Z" fill={`url(#${u}-clay)`} />
                          <path d="M28 0L0 14V35L28 21Z" fill="#ae5037" />
                          <path d="M-28 0L0 -14 28 0 0 14Z" fill="#ffbe87" />
                          <path
                            d="M-26 1L0 14 26 1M-26 4v14"
                            stroke="#ffe4ba"
                            fill="none"
                            opacity=".75"
                          />
                        </g>
                      ))}
                      {selected && (
                        <g transform={`translate(0 ${-count * 21})`}>
                          <path d={tile} stroke="#185a55" strokeWidth="3" fill="none" />
                          <path d={tile} stroke="#acfff1" strokeWidth="1.6" fill="none" />
                          <path d="M-6 -30h12L0 -22Z" fill="#145d58" stroke="#b6fff3" />
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            </svg>
            <span
              className="mh-demo-loft-shadow"
              aria-hidden="true"
              data-gallery-loop="shade"
              style={{left: focus.x - 19, top: focus.y - 21 * height - 5}}
            />
          </div>
          <div className="mh-demo-loft-controls">
            <div
              className="mh-demo-loft-map"
              role="group"
              aria-label={id ? 'Denah lantai' : 'Floor plan'}
            >
              {order.map((cell) => (
                <ClickableCard
                  key={cell}
                  className="mh-demo-loft-tile"
                  padding={0}
                  variant="transparent"
                  label={`${id ? 'Pilih' : 'Select'} ${cellName(cell)}, ${s.blocks[cell]} ${id ? 'balok' : s.blocks[cell] === 1 ? 'block' : 'blocks'}`}
                  onClick={() => update({...s, selected: cell})}
                >
                  <span className="mh-demo-loft-cell" data-on={cell === s.selected} aria-hidden="true">
                    {s.blocks[cell] || '·'}
                  </span>
                </ClickableCard>
              ))}
            </div>
            <div className="mh-demo-row mh-demo-between">
              <IconButton
                variant="secondary"
                size="sm"
                icon={<Minus size={15} />}
                isDisabled={!height}
                label={id ? 'Kurangi balok' : 'Remove block'}
                onClick={() => move(-1)}
              />
              <span aria-live="polite">
                <Text weight="bold" size="sm">
                  {cellName(s.selected)} · {height}
                </Text>
              </span>
              <IconButton
                variant="primary"
                size="sm"
                icon={<Plus size={15} />}
                isDisabled={height === 3}
                label={id ? 'Tambah balok' : 'Add block'}
                onClick={() => move(1)}
              />
            </div>
            <Tooltip content={id ? 'Putar ke kanan' : 'Turn clockwise'}>
              <Button
                width="100%"
                size="sm"
                label={rotate}
                icon={<RotateCw size={14} />}
                variant="secondary"
                onClick={() => update({...s, turns: (s.turns + 1) % 4})}
              />
            </Tooltip>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const buildAnIsometricRoom: GalleryDemoDefinition = {
  id: 'build-an-isometric-room',
  collection: 'creative',
  title: {id: 'Bangun ruang isometrik', en: 'Build an isometric room'},
  subtitle: {id: 'Susun balok lalu putar ruangan', en: 'Stack blocks and turn the room'},
  idea: {
    id: 'Buat perancang ruang isometrik dengan denah interaktif dan balok yang bisa ditumpuk.',
    en: 'Create an isometric room builder with stackable blocks and an interactive floor plan.',
  },
  components: ['card', 'heading', 'button', 'clickable-card', 'badge', 'text', 'icon-button', 'tooltip'],
  loops: [
    {
      target: 'shade',
      duration: 4200,
      keyframes: [
        {transform: 'translateX(0)', opacity: 0.28},
        {transform: 'translateX(5px)', opacity: 0.52},
        {transform: 'translateX(0)', opacity: 0.28},
      ],
    },
  ],
  Demo: BuildAnIsometricRoomDemo,
};
