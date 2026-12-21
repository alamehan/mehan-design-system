import React, {useId} from 'react';
import {Badge, Button, ClickableCard, Heading, Text, Center} from '@astryxdesign/core';
import {Lightbulb, Undo2, RotateCcw} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const words = [
  {id: 'Mira', en: 'Mira', fill: '#f7bd67', edge: '#b36423'},
  {id: 'melukis', en: 'paints', fill: '#fe9286', edge: '#ab5047'},
  {id: 'biru', en: 'blue', fill: '#89c3ff', edge: '#3e78b0'},
  {id: 'perahu', en: 'boats', fill: '#80dac3', edge: '#287970'},
];
const bank = [3, 0, 2, 1];
const clues = {
  id: [
    'Siapa yang melukis?',
    'Apa yang dilakukan Mira?',
    'Apa yang dilukis Mira?',
    'Warna mengikuti nama benda.',
  ],
  en: [
    'Who is painting?',
    'What does Mira do?',
    'The color comes before the noun.',
    'What does Mira paint?',
  ],
};
const empty = [-1, -1, -1, -1];
type Board = {history: number[][]; hint: boolean};

function BuildASentenceDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState<Board>(() => ({history: [empty], hint: false}));
  const slots = s.history[s.history.length - 1];
  const order = id ? [0, 1, 3, 2] : [0, 1, 2, 3];
  const wrong = slots.findIndex((v, i) => v !== -1 && v !== order[i]);
  const open = slots.indexOf(-1);
  const next = wrong >= 0 ? wrong : open;
  const done = next < 0;
  const move = (word: number) => {
    const index = slots.indexOf(word);
    const updated = slots.slice();
    if (index === -1) updated[open] = word;
    else updated[index] = -1;
    set({history: [...s.history.slice(-31), updated], hint: false});
  };
  const status = done
    ? id
      ? 'Tepat!'
      : 'Correct!'
    : wrong >= 0
      ? `${id ? 'Cek kata' : 'Check word'} ${wrong + 1}`
      : `${slots.filter((x) => x >= 0).length} / ${slots.length}`;

  const tile = (word: number, index: number, loose: boolean) => {
    if (word === -1)
      return (
        <div className="mh-demo-magnet-space" key={index} data-bank={loose} aria-hidden="true">
          {!loose && index + 1}
        </div>
      );
    const w = words[word];
    const error = !loose && index === wrong;
    const magnet = (
      <span
        className="mh-demo-magnet-face"
        style={{
          backgroundColor: w.fill,
          boxShadow: `0 3px 0 ${w.edge},0 6px 5px #2f344b3d,inset 0 2px 1px #ffffff9c`,
        }}
      >
        {w[lang]}
        {!loose && index === 3 ? '.' : ''}
      </span>
    );
    return (
      <ClickableCard
        key={index}
        label={loose ? w[lang] : `${id ? 'Kembalikan' : 'Return'} ${w[lang]}`}
        padding={0}
        variant="transparent"
        className="mh-demo-magnet-tile"
        onClick={() => move(word)}
      >
        <span className="mh-demo-magnet-piece" data-error={error} aria-hidden="true">
          {loose && word === 2 ? <span data-gallery-loop="tilt">{magnet}</span> : magnet}
        </span>
      </ClickableCard>
    );
  };
  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-magnet-card" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Magnet kata' : 'Word magnets'}
          </Heading>
          <span aria-live="polite">
            <Badge variant={done ? 'success' : wrong >= 0 ? 'warning' : 'neutral'} label={status} />
          </span>
        </div>
        <div className="mh-demo-magnet-board">
          <svg viewBox="0 0 360 116" aria-hidden="true">
            <defs>
              <pattern id={u + '-lines'} width="360" height="14.5" patternUnits="userSpaceOnUse">
                <path d="M0 14H360" stroke="var(--line)" />
              </pattern>
              <linearGradient id={u + '-page'} x2=".24" y2="1">
                <stop stopColor="var(--page)" />
                <stop offset="1" stopColor="var(--edge)" />
              </linearGradient>
            </defs>
            <rect width="360" height="116" rx="9" fill={`url(#${u}-page)`} />
            <rect width="360" height="116" fill={`url(#${u}-lines)`} />
            <path d="M10 0V116M13 0V116" stroke="#dc7868" opacity=".65" />
            {[9, 107].map((y) => (
              <circle key={y} cx="350" cy={y} r="3.2" fill="#678597" stroke="#e2ecec" />
            ))}
          </svg>
          <div className="mh-demo-magnet-row" role="group" aria-label={id ? 'Kalimat' : 'Sentence'}>
            {slots.map((word, i) => tile(word, i, false))}
          </div>
          {done ? (
            <Center height={46}>
              <Text weight="semibold" size="sm">
                {slots.map((i) => words[i][lang]).join(' ')}.
              </Text>
            </Center>
          ) : (
            <div
              className="mh-demo-magnet-row"
              role="group"
              aria-label={id ? 'Pilihan kata' : 'Word bank'}
            >
              {bank.map((word, i) => tile(slots.includes(word) ? -1 : word, i, true))}
            </div>
          )}
        </div>
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-magnet-message" aria-live="polite">
            <Text size="sm">
              {done
                ? id
                  ? 'Kalimat lengkap.'
                  : 'Sentence complete.'
                : s.hint
                  ? clues[lang][next]
                  : wrong >= 0
                    ? id
                      ? 'Ketuk kata bertanda untuk melepasnya.'
                      : 'Tap the marked word to return it.'
                    : id
                      ? 'Ketuk kata untuk memindahkannya.'
                      : 'Tap a word to move it.'}
            </Text>
          </div>
          <Button
            size="sm"
            variant="ghost"
            label={done ? (id ? 'Ulangi' : 'Again') : id ? 'Urung' : 'Undo'}
            icon={done ? <RotateCcw size={14} /> : <Undo2 size={14} />}
            isDisabled={s.history.length === 1}
            onClick={() => set({history: done ? [empty] : s.history.slice(0, -1), hint: false})}
          />
          {!done && (
            <Button
              size="sm"
              variant="secondary"
              label={s.hint ? (id ? 'Tutup' : 'Hide') : id ? 'Petunjuk' : 'Clue'}
              icon={<Lightbulb size={14} />}
              onClick={() => set({...s, hint: !s.hint})}
            />
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const buildASentence: GalleryDemoDefinition = {
  id: 'build-a-sentence',
  collection: 'play',
  title: {id: 'Susun kalimat', en: 'Build a sentence'},
  subtitle: {id: 'Susun magnet kata sesuai petunjuk', en: 'Put the word magnets in order'},
  idea: {
    id: 'Buat permainan susun kata yang menandai kesalahan pertama dan memberi petunjuk sesuai bahasa pemain.',
    en: 'Build a magnetic word game with clues about word order and feedback on the first misplaced word.',
  },
  components: ['card', 'heading', 'button', 'clickable-card', 'center', 'text', 'badge'],
  loops: [
    {
      target: 'tilt',
      duration: 3400,
      keyframes: [
        {transform: 'rotate(0deg)'},
        {transform: 'rotate(-5deg)'},
        {transform: 'rotate(0deg)'},
      ],
    },
  ],
  Demo: BuildASentenceDemo,
};
