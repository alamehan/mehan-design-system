import React, {useEffect, useRef, useState} from 'react';
import {Heading, IconButton, Slider, Text, ToggleButton} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {Dot, Pause, Play} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const STEPS = 8;

/** Each voice is a short synthesised hit; no sample files ship with the Studio. */
const VOICES = [
  {id: 'kick', label: {id: 'Kick', en: 'Kick'}, wave: 'sine', from: 145, to: 44, length: 0.24, level: 0.36},
  {id: 'snare', label: {id: 'Snare', en: 'Snare'}, wave: 'triangle', from: 380, to: 160, length: 0.12, level: 0.12},
  {id: 'hat', label: {id: 'Hat', en: 'Hat'}, wave: 'square', from: 4200, to: 2100, length: 0.05, level: 0.022},
] as const;

const START = '100010100010001010111011';

interface DrumState {
  cells: readonly boolean[];
  bpm: number;
  isPlaying: boolean;
}

function hit(context: AudioContext, voice: (typeof VOICES)[number]) {
  const t = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = voice.wave;
  osc.frequency.setValueAtTime(voice.from, t);
  osc.frequency.exponentialRampToValueAtTime(voice.to, t + voice.length);
  gain.gain.setValueAtTime(voice.level, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + voice.length);
  osc.connect(gain).connect(context.destination);
  osc.start(t);
  osc.stop(t + voice.length + 0.01);
}

function ProgramADrumLoopDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [state, setState] = useDemoState<DrumState>(
    () => ({cells: Array.from(START, c => c === '1'), bpm: 108, isPlaying: false}),
    remembered => ({...remembered, isPlaying: false}),
  );
  const [step, setStep] = useState<number | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const cellsRef = useRef(state.cells);
  cellsRef.current = state.cells;
  const isPlaying = mode === 'live' && state.isPlaying;

  // Sound runs only in the live dialog, only after Play, and stops when the dialog closes.
  useEffect(() => {
    if (!isPlaying) {
      setStep(null);
      return;
    }
    const Ctor = window.AudioContext ?? (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!Ctor) return;
    const context = (contextRef.current ??= new Ctor());
    void context.resume();
    let index = 0;
    const tick = () => {
      VOICES.forEach((voice, row) => {
        if (cellsRef.current[row * STEPS + index]) hit(context, voice);
      });
      setStep(index);
      index = (index + 1) % STEPS;
    };
    tick();
    const clock = window.setInterval(tick, 30000 / state.bpm);
    return () => {
      window.clearInterval(clock);
      void context.suspend();
    };
  }, [isPlaying, state.bpm]);

  useEffect(
    () => () => {
      void contextRef.current?.close();
      contextRef.current = null;
    },
    [],
  );

  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-beat">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Mesin drum' : 'Drum machine'}
            </Heading>
            <IconButton
              size="sm"
              variant="primary"
              label={state.isPlaying ? (isId ? 'Hentikan loop' : 'Stop loop') : isId ? 'Putar loop' : 'Play loop'}
              icon={state.isPlaying ? <Pause size={16} /> : <Play size={16} />}
              onClick={() => setState(s => ({...s, isPlaying: !s.isPlaying}))}
            />
          </div>
          <div className="mh-demo-seq">
            {/* The walking cursor is only the preview's loop; while playing, the current step lights up instead. */}
            {mode === 'preview' && <span className="mh-demo-seq-cursor" data-gallery-loop="cursor" aria-hidden="true" />}
            {VOICES.map((voice, row) => (
              <div key={voice.id} className="mh-demo-seq-row" role="group" aria-label={voice.label[lang]}>
                <Text size="sm" weight="bold">
                  {voice.label[lang]}
                </Text>
                {Array.from({length: STEPS}, (_, i) => {
                  const index = row * STEPS + i;
                  return (
                    <span key={i} className="mh-demo-seq-step" data-now={step === i ? 'true' : undefined}>
                      <ToggleButton
                        size="sm"
                        isIconOnly
                        label={isId ? `${voice.label.id}, ketukan ${i + 1}` : `${voice.label.en}, step ${i + 1}`}
                        icon={<Dot size={14} />}
                        isPressed={state.cells[index]}
                        onPressedChange={pressed => setState(s => ({...s, cells: s.cells.map((on, k) => (k === index ? pressed : on))}))}
                      />
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="mh-demo-row mh-demo-beat-tempo">
            <Text size="sm" color="secondary">
              Tempo
            </Text>
            <Slider
              label="Tempo"
              isLabelHidden
              min={64}
              max={168}
              valueDisplay="none"
              value={state.bpm}
              onChange={(bpm: number) => setState(s => ({...s, bpm}))}
            />
            <Text size="sm" weight="bold" hasTabularNumbers>
              {`${state.bpm} bpm`}
            </Text>
          </div>
        </DemoCard>
      </div>
    </Theme>
  );
}

/** The cursor holds on each of the eight steps, then jumps back to the first. */
const CURSOR_FRAMES: Keyframe[] = [
  ...Array.from({length: STEPS}, (_, i) => [
    {transform: `translateX(${i * 100}%)`, offset: i / STEPS},
    {transform: `translateX(${i * 100}%)`, offset: (i + 1) / STEPS - 0.001},
  ]).flat(),
  {transform: 'translateX(0%)', offset: 1},
];

export const programADrumLoop: GalleryDemoDefinition = {
  id: 'program-a-drum-loop',
  collection: 'creative',
  title: {id: 'Mesin drum', en: 'Drum machine'},
  subtitle: {id: 'Susun ketukan, putar loop', en: 'Build a beat and loop it'},
  idea: {
    id: 'Mesin drum delapan ketukan dengan kick, snare dan hat yang bisa diatur, tempo dan suara yang dibuat di perangkat',
    en: 'An eight-step drum machine with kick, snare and hat rows, a tempo control and sound made on the device',
  },
  components: ['toggle-button', 'slider', 'icon-button', 'card'],
  loops: [{target: 'cursor', duration: 4400, easing: 'linear', keyframes: CURSOR_FRAMES}],
  Demo: ProgramADrumLoopDemo,
};
