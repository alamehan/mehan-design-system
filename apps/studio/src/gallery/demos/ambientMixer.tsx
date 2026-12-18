import React, {useEffect, useRef} from 'react';
import {IconButton, Slider, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {Pause, Play} from 'lucide-react';
import {CitySkyline, RainLayer} from '../art';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemo, GalleryDemoProps} from '../types';

type Channel = 'rain' | 'wind' | 'cafe';

interface MixerState {
  playing: boolean;
  levels: Record<Channel, number>;
}

/** Each channel is filtered noise; no audio files ship with the Studio. */
const CHANNELS: ReadonlyArray<{
  id: Channel;
  label: {id: string; en: string};
  filter: BiquadFilterType;
  frequency: number;
}> = [
  {id: 'rain', label: {id: 'Hujan', en: 'Rain'}, filter: 'highpass', frequency: 1200},
  {id: 'wind', label: {id: 'Angin', en: 'Wind'}, filter: 'lowpass', frequency: 420},
  {id: 'cafe', label: {id: 'Kafe', en: 'Café'}, filter: 'bandpass', frequency: 700},
];

interface MixerGraph {
  context: AudioContext;
  gains: Record<Channel, GainNode>;
}

function createGraph(): MixerGraph | null {
  const Ctor =
    window.AudioContext ??
    (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
  if (!Ctor) return null;
  const context = new Ctor();
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const gains = {} as Record<Channel, GainNode>;
  for (const channel of CHANNELS) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = channel.filter;
    filter.frequency.value = channel.frequency;
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(context.destination);
    source.start(0, Math.random() * 2);
    gains[channel.id] = gain;
  }
  return {context, gains};
}

function AmbientMixerDemo({mode, lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const {theme} = useGalleryEnvironment();
  const [state, setState] = useDemoState<MixerState>(
    () => ({playing: false, levels: {rain: 70, wind: 35, cafe: 20}}),
    remembered => ({...remembered, playing: false}),
  );
  const graphRef = useRef<MixerGraph | null>(null);
  const isLive = mode === 'live';
  const playing = isLive && state.playing;

  // Audio exists only in the live dialog, only after Play, and stops on close.
  useEffect(() => {
    if (!playing) return;
    if (!graphRef.current) graphRef.current = createGraph();
    void graphRef.current?.context.resume();
    return () => {
      void graphRef.current?.context.suspend();
    };
  }, [playing]);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;
    for (const channel of CHANNELS) {
      const target = playing ? (state.levels[channel.id] / 100) * 0.12 : 0;
      graph.gains[channel.id].gain.setTargetAtTime(target, graph.context.currentTime, 0.08);
    }
  }, [playing, state.levels]);

  useEffect(
    () => () => {
      void graphRef.current?.context.close();
      graphRef.current = null;
    },
    [],
  );

  return (
    <Theme theme={theme} mode="dark">
      <div className="mh-demo mh-demo-night">
        <div className="mh-demo-layer">
          <CitySkyline className="mh-demo-art" />
        </div>
        <div className="mh-demo-layer" style={{opacity: state.levels.rain / 100}}>
          <RainLayer />
        </div>
        <div className="mh-demo-panel mh-demo-mixer">
          <div className="mh-demo-row mh-demo-between">
            <div className="mh-demo-stack-tight">
              <Text weight="semibold">{isId ? 'Gerimis malam' : 'Night drizzle'}</Text>
              <Text size="xsm" color="secondary">
                {isId ? 'Suara latar untuk fokus' : 'Background sound for focus'}
              </Text>
            </div>
            <IconButton
              variant="primary"
              label={state.playing ? (isId ? 'Jeda' : 'Pause') : isId ? 'Putar' : 'Play'}
              icon={state.playing ? <Pause size={16} /> : <Play size={16} />}
              onClick={() => setState(s => ({...s, playing: !s.playing}))}
            />
          </div>
          {CHANNELS.map(channel => (
            <Slider
              key={channel.id}
              label={channel.label[lang]}
              min={0}
              max={100}
              valueDisplay="none"
              value={state.levels[channel.id]}
              onChange={(value: number) =>
                setState(s => ({...s, levels: {...s.levels, [channel.id]: value}}))
              }
            />
          ))}
        </div>
      </div>
    </Theme>
  );
}

export const ambientMixer: GalleryDemo = {
  id: 'ambient-mixer',
  collection: 'lifestyle',
  title: {id: 'Mixer suasana', en: 'Ambient mixer'},
  subtitle: {id: 'Suara latar untuk fokus', en: 'Focus soundscape'},
  idea: {
    id: 'Aplikasi suara latar untuk fokus dengan pengatur volume hujan, angin, dan suasana kafe',
    en: 'A focus soundscape app with volume mixers for rain, wind and café ambience',
  },
  components: ['icon-button', 'slider', 'card'],
  scenery: {light: 'oklch(0.2 0.03 260)', dark: 'oklch(0.2 0.03 260)'},
  loops: [
    {
      target: 'rain',
      duration: 900,
      easing: 'linear',
      keyframes: [{transform: 'translate3d(0, 0, 0)'}, {transform: 'translate3d(0, 60px, 0)'}],
    },
  ],
  Demo: AmbientMixerDemo,
};
