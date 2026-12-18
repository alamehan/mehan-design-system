import React, {useEffect, useRef} from 'react';
import {Heading, IconButton, Slider, Text} from '@astryxdesign/core';
import {Theme} from '@astryxdesign/core/theme';
import {AudioLines, CloudRain, Pause, Play, Waves, Wind, type LucideIcon} from 'lucide-react';
import {RainLayer} from '../art';
import jakartaNight from '../assets/jakarta-night.webp';
import {useDemoState, useGalleryEnvironment} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Channel = 'rain' | 'wind' | 'waves';

interface MixerState {
  playing: boolean;
  levels: Record<Channel, number>;
}

/** Each channel is filtered noise made on the device; no audio files ship with the Studio. */
const CHANNELS: ReadonlyArray<{
  id: Channel;
  icon: LucideIcon;
  label: {id: string; en: string};
  filter: BiquadFilterType;
  frequency: number;
}> = [
  {id: 'rain', icon: CloudRain, label: {id: 'Hujan', en: 'Rain'}, filter: 'highpass', frequency: 1200},
  {id: 'wind', icon: Wind, label: {id: 'Angin', en: 'Wind'}, filter: 'lowpass', frequency: 420},
  {id: 'waves', icon: Waves, label: {id: 'Ombak', en: 'Waves'}, filter: 'bandpass', frequency: 320},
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
    () => ({playing: false, levels: {rain: 70, wind: 28, waves: 45}}),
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
      <div className="mh-demo mh-demo-drizzle">
        <div className="mh-demo-drizzle-sky">
          <span
            className="mh-demo-drizzle-photo"
            style={{backgroundImage: `url(${jakartaNight})`}}
            aria-hidden="true"
          />
          <div className="mh-demo-drizzle-rain" style={{opacity: 0.4 + (state.levels.rain / 100) * 0.6}}>
            <RainLayer />
          </div>
          <span className="mh-demo-drizzle-brand">
            <AudioLines size={20} aria-hidden="true" />
            {isId ? 'Rintik' : 'Drizzle'}
          </span>
        </div>
        <div className="mh-demo-drizzle-mixer">
          <div className="mh-demo-row mh-demo-between">
            <div className="mh-demo-stack-tight">
              <Heading level={2} accessibilityLevel={3} weight="bold">
                {isId ? 'Hujan di Jakarta' : 'Rain in Jakarta'}
              </Heading>
              <Text size="sm" color="secondary">
                {playing ? (isId ? 'Sedang diputar' : 'Now playing') : isId ? 'Suara latar' : 'Ambient sounds'}
              </Text>
            </div>
            <IconButton
              variant="primary"
              label={state.playing ? (isId ? 'Jeda suara' : 'Pause audio') : isId ? 'Putar suara' : 'Play audio'}
              icon={state.playing ? <Pause size={18} /> : <Play size={18} />}
              onClick={() => setState(s => ({...s, playing: !s.playing}))}
            />
          </div>
          {CHANNELS.map(channel => {
            const Icon = channel.icon;
            return (
              <div key={channel.id} className="mh-demo-drizzle-channel">
                <Icon size={17} aria-hidden="true" />
                <Text size="sm">{channel.label[lang]}</Text>
                <Slider
                  label={isId ? `Volume ${channel.label.id.toLowerCase()}` : `${channel.label.en} volume`}
                  isLabelHidden
                  min={0}
                  max={100}
                  valueDisplay="none"
                  value={state.levels[channel.id]}
                  onChange={(value: number) =>
                    setState(s => ({...s, levels: {...s.levels, [channel.id]: value}}))
                  }
                />
                <Text size="sm" color="secondary" hasTabularNumbers>
                  {`${state.levels[channel.id]}%`}
                </Text>
              </div>
            );
          })}
        </div>
      </div>
    </Theme>
  );
}

export const ambientMixer: GalleryDemoDefinition = {
  id: 'ambient-mixer',
  collection: 'lifestyle',
  title: {id: 'Mixer suasana', en: 'Ambient mixer'},
  subtitle: {id: 'Suara hujan untuk fokus', en: 'Rain sounds for focus'},
  idea: {
    id: 'Aplikasi suara latar untuk fokus dengan pengatur volume hujan, angin, dan ombak',
    en: 'A focus soundscape app with volume mixers for rain, wind and waves',
  },
  components: ['icon-button', 'slider', 'heading', 'text'],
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
