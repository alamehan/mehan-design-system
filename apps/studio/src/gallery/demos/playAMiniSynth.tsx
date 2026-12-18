import React, {useEffect, useRef, useState} from 'react';
import {Heading, IconButton, Kbd, SegmentedControl, SegmentedControlItem, Slider, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {AudioWaveform, Volume2, VolumeX} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Wave = 'sine' | 'triangle';

/** One octave from middle C. `step` counts semitones from C4. */
const WHITE_KEYS = [
  {note: 'C', key: 'a', step: 0},
  {note: 'D', key: 's', step: 2},
  {note: 'E', key: 'd', step: 4},
  {note: 'F', key: 'f', step: 5},
  {note: 'G', key: 'g', step: 7},
  {note: 'A', key: 'h', step: 9},
  {note: 'B', key: 'j', step: 11},
  {note: 'C', key: 'k', step: 12},
] as const;

/** Black keys sit after these white keys (C#, D#, F#, G#, A#). */
const BLACK_AFTER = [0, 1, 3, 4, 5];

/** The key that dips in the preview loop. */
const DIPPING_KEY = 2;

const MIDDLE_C = 261.63;

interface SynthState {
  wave: Wave;
  level: number;
  isMuted: boolean;
}

function AudioContextCtor(): typeof AudioContext | undefined {
  return window.AudioContext ?? (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
}

function PlayAMiniSynthDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const isLive = mode === 'live';
  const {theme} = useGalleryEnvironment();
  const [state, setState] = useDemoState<SynthState>(() => ({wave: 'triangle', level: 60, isMuted: false}));
  const [pressed, setPressed] = useState<number | null>(null);
  const contextRef = useRef<AudioContext | null>(null);

  // Tones are made on the device, only in the live dialog, and the sound stops when it closes.
  useEffect(
    () => () => {
      void contextRef.current?.close();
      contextRef.current = null;
    },
    [],
  );

  const play = (step: number) => {
    setPressed(step);
    if (!isLive || state.isMuted || state.level === 0) return;
    const Ctor = AudioContextCtor();
    if (!Ctor) return;
    const context = (contextRef.current ??= new Ctor());
    void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = state.wave;
    oscillator.frequency.value = MIDDLE_C * 2 ** (step / 12);
    const now = context.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime((state.level / 100) * 0.2, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.95);
  };

  const release = () => setPressed(null);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    const key = WHITE_KEYS.find(k => k.key === event.key.toLowerCase());
    if (!key) return;
    event.preventDefault();
    play(key.step);
  };

  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-synth">
          <div className="mh-demo-row mh-demo-between">
            <div className="mh-demo-row">
              <span className="mh-demo-synth-icon" aria-hidden="true">
                <AudioWaveform size={20} />
              </span>
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Oktaf' : 'Octave'}
              </Heading>
            </div>
            <SegmentedControl
              label={isId ? 'Bentuk gelombang' : 'Waveform'}
              size="sm"
              value={state.wave}
              onChange={value => setState(s => ({...s, wave: value as Wave}))}
            >
              <SegmentedControlItem value="sine" label={isId ? 'Sinus' : 'Sine'} />
              <SegmentedControlItem value="triangle" label={isId ? 'Segitiga' : 'Triangle'} />
            </SegmentedControl>
          </div>
          {/* The keys are an instrument drawing you can tap; the A to K keys play it from the keyboard. */}
          <div
            className="mh-demo-keyboard"
            role="group"
            aria-label={isId ? 'Piano satu oktaf. Tekan A sampai K untuk memainkan nada.' : 'One-octave piano. Press A to K to play a note.'}
            tabIndex={isLive ? 0 : -1}
            onKeyDown={onKeyDown}
            onKeyUp={release}
            onPointerUp={release}
            onPointerLeave={release}
          >
            {WHITE_KEYS.map((k, i) => (
              <div
                key={`${k.note}${k.step}`}
                className="mh-demo-key"
                data-pressed={pressed === k.step ? 'true' : undefined}
                data-gallery-loop={i === DIPPING_KEY ? 'dip' : undefined}
                onPointerDown={() => play(k.step)}
              >
                <Kbd keys={k.key.toUpperCase()} />
              </div>
            ))}
            {BLACK_AFTER.map(i => (
              <div
                key={`sharp-${i}`}
                className="mh-demo-key-sharp"
                data-pressed={pressed === WHITE_KEYS[i].step + 1 ? 'true' : undefined}
                style={{left: `${((i + 1) / WHITE_KEYS.length) * 100}%`}}
                onPointerDown={() => play(WHITE_KEYS[i].step + 1)}
              />
            ))}
          </div>
          <div className="mh-demo-row mh-demo-synth-volume">
            <IconButton
              size="sm"
              variant="ghost"
              label={state.isMuted ? (isId ? 'Nyalakan suara' : 'Unmute instrument') : isId ? 'Bisukan' : 'Mute instrument'}
              icon={state.isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              onClick={() => setState(s => ({...s, isMuted: !s.isMuted}))}
            />
            <Slider
              label="Volume"
              isLabelHidden
              min={0}
              max={100}
              valueDisplay="none"
              value={state.level}
              onChange={(level: number) => setState(s => ({...s, level, isMuted: false}))}
            />
            <Text size="sm" hasTabularNumbers>
              {state.isMuted ? (isId ? 'Bisu' : 'Muted') : `${state.level}%`}
            </Text>
          </div>
        </DemoCard>
      </div>
    </Theme>
  );
}

export const playAMiniSynth: GalleryDemoDefinition = {
  id: 'play-a-mini-synth',
  collection: 'lifestyle',
  title: {id: 'Piano mini', en: 'Mini synth'},
  subtitle: {id: 'Satu oktaf, tombol A sampai K', en: 'One octave, keys A to K'},
  idea: {
    id: 'Piano mini satu oktaf yang dimainkan dengan klik atau tombol A sampai K, dengan pilihan gelombang dan volume',
    en: 'A one-octave mini synth played by clicking or with the A to K keys, with a waveform choice and volume',
  },
  components: ['segmented-control', 'slider', 'kbd', 'icon-button', 'card'],
  loops: [
    {
      target: 'dip',
      duration: 2600,
      easing: 'ease-in-out',
      keyframes: [
        {transform: 'translateY(0)', offset: 0},
        {transform: 'translateY(0)', offset: 0.6},
        {transform: 'translateY(3px)', offset: 0.7},
        {transform: 'translateY(0)', offset: 0.85},
        {transform: 'translateY(0)', offset: 1},
      ],
    },
  ],
  Demo: PlayAMiniSynthDemo,
};
