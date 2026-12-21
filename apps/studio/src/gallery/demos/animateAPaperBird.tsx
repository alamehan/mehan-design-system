import React, {useEffect} from 'react';
import {
  Stack,
  Heading,
  Text,
  SegmentedControl,
  SegmentedControlItem,
  Switch,
  Divider,
  Button,
} from '@astryxdesign/core';
import {Pause, Play} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const poses = ['up', 'level', 'down'];
function Wing({pose}: {pose: string}) {
  const y = pose === 'up' ? 19 : pose === 'level' ? 73 : 132;
  return (
    <g strokeLinejoin="round">
      <path d={`M87 86L42 ${y + 6}L81 ${y}L111 85Z`} fill="#9e5474" />
      <path d={`M112 88L27 ${y}L76 ${y + 10}Z`} fill="#ff8749" />
      <path d={`M27 ${y}L82 99L112 88Z`} fill="#de5038" />
      <path d={`M27 ${y}L105 90L66 ${y + 21}Z`} fill="#ffb865" />
    </g>
  );
}

function AnimateAPaperBirdDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const [s, set] = useDemoState(
    () => ({frames: [...poses], index: 0, ghost: true, playing: false}),
    (v) => ({...v, playing: false}),
  );
  useEffect(() => {
    if (!s.playing) return;
    const timer = setInterval(() => set((v) => ({...v, index: (v.index + 1) % 3})), 530);
    return () => clearInterval(timer);
  }, [s.playing, set]);
  const pose = s.frames[s.index],
    prev = s.frames[(s.index + 2) % 3];
  const bird = (
    <g>
      <path d="M9 71L85 87 131 59 149 62 168 76 145 72 104 110 64 101Z" fill="#f6ecd2" />
      <path d="M9 71L79 95 49 97Z" fill="#526e9a" />
      <path d="M49 97L105 88 147 65 104 110Z" fill="#366592" />
      <path d="M104 110L109 85 148 63 126 91Z" fill="#76abd0" />
      <path d="M149 62L176 74 145 72Z" fill="#e7972c" />
      <circle cx="139" cy="65" r="2" fill="#172f4e" />
    </g>
  );

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-flick-card">
        <div className="mh-demo-flick-art">
          <svg viewBox="0 0 190 206" aria-hidden="true">
            <circle cx="135" cy="46" r="27" fill="var(--sun)" />
            <path
              d="M0 47Q12 22 26 41Q46 39 48 47M136 112Q157 88 166 101Q177 92 190 105V112Z"
              fill="white"
              opacity=".54"
            />
            <path d="M0 121L39 103 89 129 151 116 190 127V158H0" fill="#587ab2" opacity=".38" />
            <path d="M0 134L78 120 123 138 166 128 190 137V155H0" fill="#385481" opacity=".68" />
            {s.ghost && (
              <g opacity=".29" transform="translate(-8 3)">
                {bird}
                <Wing pose={prev} />
              </g>
            )}
            {bird}
          </svg>
          <span data-gallery-loop="wings" className="mh-demo-flick-wings">
            <svg viewBox="0 0 190 206" aria-hidden="true">
              <Wing pose={pose} />
            </svg>
          </span>
          <div className="mh-demo-flick-strip" aria-hidden="true">
            {s.frames.map((p, i) => (
              <div key={i} className="mh-demo-flick-still" data-active={i === s.index}>
                <svg viewBox="0 0 190 151">
                  {bird}
                  <Wing pose={p} />
                </svg>
              </div>
            ))}
          </div>
        </div>
        <div className="mh-demo-flick-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Burung kertas' : 'Paper bird'}
          </Heading>
          <Stack gap={1}>
            <div className="mh-demo-row mh-demo-between">
              <Text size="xsm" color="secondary">
                {id ? 'Bingkai' : 'Frame'}
              </Text>
              <Text size="xsm" color="secondary">
                {s.index + 1} / 3
              </Text>
            </div>
            <SegmentedControl
              size="sm"
              label={id ? 'Bingkai' : 'Frame'}
              value={String(s.index)}
              onChange={(n) => set({...s, index: Number(n), playing: false})}
            >
              {[0, 1, 2].map((i) => (
                <SegmentedControlItem label={String(i + 1)} key={i} value={String(i)} />
              ))}
            </SegmentedControl>
          </Stack>
          <Text size="xsm" color="secondary">
            {id ? 'Posisi sayap' : 'Wing pose'}
          </Text>
          <SegmentedControl
            size="sm"
            label={id ? 'Sayap' : 'Wings'}
            value={pose}
            onChange={(v) =>
              set({...s, frames: s.frames.map((p, i) => (i === s.index ? v : p)), playing: false})
            }
          >
            {poses.map((p, i) => (
              <SegmentedControlItem
                label={(id ? ['Naik', 'Datar', 'Turun'] : ['Up', 'Flat', 'Down'])[i]}
                key={p}
                value={p}
              />
            ))}
          </SegmentedControl>
          <Switch
            size="sm"
            label={id ? 'Bayangan' : 'Ghost'}
            value={s.ghost}
            onChange={(ghost) => set({...s, ghost})}
          />
          <Divider variant="subtle" />
          <Button
            size="sm"
            variant={s.playing ? 'secondary' : 'primary'}
            icon={s.playing ? <Pause size={15} /> : <Play size={15} />}
            label={s.playing ? (id ? 'Jeda' : 'Pause') : id ? 'Putar' : 'Play'}
            onClick={() => set({...s, playing: !s.playing})}
          />
        </div>
      </DemoCard>
    </div>
  );
}

export const animateAPaperBird: GalleryDemoDefinition = {
  id: 'animate-a-paper-bird',
  collection: 'creative',
  title: {id: 'Gerakkan burung kertas', en: 'Animate a paper bird'},
  subtitle: {id: 'Atur posisi sayap dalam tiga bingkai', en: 'Pose the wings across three frames'},
  idea: {
    id: 'Buat animasi burung kertas tiga bingkai dengan bayangan posisi sebelumnya dan pemutaran lokal.',
    en: 'Animate a paper bird in three frames with a ghost of the preceding pose and local playback.',
  },
  components: ['stack', 'card', 'heading', 'text', 'segmented-control', 'switch', 'divider', 'button'],
  loops: [
    {
      target: 'wings',
      duration: 3200,
      keyframes: [{transform: 'scaleY(1)'}, {transform: 'scaleY(.35)'}, {transform: 'scaleY(1)'}],
    },
  ],
  Demo: AnimateAPaperBirdDemo,
};
