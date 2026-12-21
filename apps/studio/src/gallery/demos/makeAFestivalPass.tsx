import React, {useId} from 'react';
import {
  Button,
  Heading,
  SegmentedControl,
  SegmentedControlItem,
  Stack,
  TextInput,
} from '@astryxdesign/core';
import {FlipHorizontal2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

// Prefer intact names. For a single long word, divide it evenly across the available lines.
function nameLines(name: string) {
  const chars = Array.from(name);
  const width = Math.max(13, Math.ceil(chars.length / 3));
  for (let limit = width; limit <= width + 5; limit++) {
    const rows: string[] = [];
    for (const word of name.split(' ')) {
      const last = rows.length - 1;
      if (last >= 0 && Array.from(rows[last] + ' ' + word).length <= limit) {
        rows[last] += ' ' + word;
      } else {
        rows.push(word);
      }
    }
    if (rows.length <= 3 && rows.every((row) => Array.from(row).length <= limit)) return rows;
  }
  const size = Math.ceil(chars.length / (chars.length > 26 ? 3 : 2));
  const rows: string[] = [];
  for (let i = 0; i < chars.length; i += size)
    rows.push(
      chars
        .slice(i, i + size)
        .join('')
        .trim(),
    );
  return rows.filter(Boolean);
}

function MakeAFestivalPassDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({name: 'Laras Wangi', shape: 'round', back: false}));
  const name = s.name.trim().replace(/\s+/g, ' ') || (id ? 'Tamu' : 'Guest');
  const words = name.split(' ');
  const initials = [words[0], ...(words.length > 1 ? [words[words.length - 1]] : [])]
    .map((w) => Array.from(w)[0])
    .join('')
    .toLocaleUpperCase();
  const lines = nameLines(name);
  const ticket = s.shape === 'ticket';
  const shape = ticket
    ? 'M25 45H133L141 53V118a9 9 0 0 0 0 18v61l-8 8H25l-8-8v-61a9 9 0 0 0 0-18V53Z'
    : 'M17 93Q17 45 79 45T141 93V190Q141 205 126 205H32Q17 205 17 190Z';
  const side = s.back ? (id ? 'Belakang' : 'Back') : id ? 'Depan' : 'Front';
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-lanyard-card" padding={0}>
        <div
          className="mh-demo-lanyard-scene"
          role="img"
          aria-label={`${name} · ${side} · ${s.back ? 'B-14' : initials}`}
        >
          <svg viewBox="0 0 158 216" aria-hidden="true">
            <defs>
              <linearGradient id={u + '-bg'} x2="1" y2="1">
                <stop stopColor="var(--peach)" />
                <stop offset="1" stopColor="var(--plum)" />
              </linearGradient>
              <linearGradient id={u + '-glass'} x2=".5" y2="1">
                <stop stopColor="#ffedcc" stopOpacity=".95" />
                <stop offset=".6" stopColor="#ffad8c" stopOpacity=".85" />
                <stop offset="1" stopColor="#e97668" stopOpacity=".82" />
              </linearGradient>
              <linearGradient id={u + '-steel'}>
                <stop stopColor="#493846" />
                <stop offset=".3" stopColor="#e7e2cd" />
                <stop offset=".8" stopColor="#7e7776" />
                <stop offset="1" stopColor="#efe2cc" />
              </linearGradient>
              <pattern id={u + '-weave'} patternUnits="userSpaceOnUse" width="4" height="4">
                <path d="M0 0L4 4M4 0L0 4" stroke="#fff1da" opacity=".5" strokeWidth=".7" />
              </pattern>
              <clipPath id={u + '-clip'}>
                <path d={shape} />
              </clipPath>
            </defs>
            <rect width="158" height="216" rx="11" fill={`url(#${u}-bg)`} />
            <path d="M0 126L158 74V176L0 209Z" fill="#fff" opacity=".13" />
            <path d="M38 -7L77 43 116 -7" stroke="#a63943" strokeWidth="17" fill="none" />
            <path d="M38 -9L77 41 116 -9" stroke="#f26448" strokeWidth="15" fill="none" />
            <path d="M38 -9L77 41 116 -9" stroke={`url(#${u}-weave)`} strokeWidth="15" fill="none" />
            <path d={shape} fill="#462141" opacity=".32" transform="translate(3 5)" />
            <path d={shape} fill={`url(#${u}-glass)`} stroke="#ffe7c9" strokeWidth="2" />
            <g clipPath={`url(#${u}-clip)`} fill="#3f2031" textAnchor="middle" fontWeight="800">
              <path
                d="M-5 80Q30 50 57 98T158 100V118Q85 166 49 117T-5 109Z"
                fill="#e3493c"
                opacity=".8"
              />
              <path d="M-5 100Q30 69 57 117T158 119" stroke="#ffe385" fill="none" strokeWidth="7" />
              <text x="79" y="78" letterSpacing="2" fontSize="11">
                RONA ✷ 08
              </text>
              {s.back ? (
                <g>
                  <rect x="38" y="89" width="82" height="51" rx="6" fill="#fff3d4" />
                  {Array.from({length: 25}, (_, i) => (
                    <rect key={i} x={44 + i * 2.8} y="95" width={i % 3 === 0 ? 2 : 1} height="23" />
                  ))}
                  <text x="79" y="133" fontSize="11">
                    {id ? 'Gerbang' : 'Gate'} B-14
                  </text>
                </g>
              ) : (
                <g>
                  <circle cx="79" cy="115" r="30" fill="#4c2c43" stroke="#ffe3a7" strokeWidth="4" />
                  <circle cx="79" cy="115" r="25" fill="none" stroke="#ffb392" strokeDasharray="1 3" />
                  <text x="79" y="122" fontSize="20" fill="#ffedc1">
                    {initials}
                  </text>
                </g>
              )}
              {lines.map((line, i) => (
                <text
                  key={i}
                  x="79"
                  y={lines.length === 1 ? 170 : lines.length === 2 ? 160 + i * 14 : 155 + i * 11}
                  fontSize={lines.length === 1 ? 14 : lines.length === 2 ? 11 : 10}
                  textLength={
                    line.length > 11 || (line.length > 7 && /[MW]{3}/.test(line)) ? 104 : undefined
                  }
                  lengthAdjust="spacingAndGlyphs"
                >
                  {line}
                </text>
              ))}
              <path d="M28 182H130" stroke="#713344" strokeDasharray="2 2" />
              <text x="79" y="195" fontSize="9" letterSpacing="1.2">
                {id ? 'AKSES HARIAN' : 'DAY PASS'}
              </text>
            </g>
            <rect x="65" y="53" width="28" height="7" rx="3.5" fill="#573446" />
            <rect
              x="72"
              y="31"
              width="14"
              height="26"
              rx="6"
              stroke={`url(#${u}-steel)`}
              strokeWidth="4"
              fill="none"
            />
            <rect x="67" y="23" width="24" height="16" rx="4" fill={`url(#${u}-steel)`} />
          </svg>
          <span className="mh-demo-lanyard-shine" data-gallery-loop="reflection" />
        </div>
        <div className="mh-demo-lanyard-controls">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Tiket festival' : 'Festival pass'}
          </Heading>
          <Stack gap={2}>
            <TextInput
              size="sm"
              label={id ? 'Nama tampilan' : 'Display name'}
              value={s.name}
              placeholder={id ? 'mis. Dara Putri' : 'e.g. Dara Putri'}
              onChange={(name) => set({...s, name})}
            />
            <SegmentedControl
              size="sm"
              value={s.shape}
              label={id ? 'Bentuk' : 'Shape'}
              onChange={(shape) => set({...s, shape})}
            >
              <SegmentedControlItem value="round" label={id ? 'Lengkung' : 'Arch'} />
              <SegmentedControlItem value="ticket" label={id ? 'Tiket' : 'Ticket'} />
            </SegmentedControl>
          </Stack>
          <Button
            width="100%"
            size="sm"
            variant="secondary"
            icon={<FlipHorizontal2 size={15} />}
            label={s.back ? (id ? 'Lihat depan' : 'Show front') : id ? 'Balik tanda masuk' : 'Flip pass'}
            onClick={() => set({...s, back: !s.back})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const makeAFestivalPass: GalleryDemoDefinition = {
  id: 'make-a-festival-pass',
  collection: 'forms',
  title: {id: 'Buat tanda masuk', en: 'Make a festival pass'},
  subtitle: {id: 'Coba nama dan bentuk kartu di kedua sisi', en: 'Try a name and shape on both sides'},
  idea: {
    id: 'Buat editor tanda masuk festival dengan inisial otomatis, pilihan bentuk, dan pratinjau dua sisi.',
    en: 'Build a two-sided festival pass editor with automatic initials and a choice of shapes.',
  },
  components: ['card', 'heading', 'stack', 'text-input', 'segmented-control', 'button'],
  loops: [
    {
      target: 'reflection',
      duration: 4600,
      keyframes: [
        {transform: 'translateX(-40px) skewX(-19deg)', opacity: 0},
        {transform: 'translateX(50px) skewX(-19deg)', opacity: 0.72, offset: 0.32},
        {transform: 'translateX(170px) skewX(-19deg)', opacity: 0, offset: 0.66},
        {transform: 'translateX(-40px) skewX(-19deg)', opacity: 0},
      ],
    },
  ],
  Demo: MakeAFestivalPassDemo,
};
