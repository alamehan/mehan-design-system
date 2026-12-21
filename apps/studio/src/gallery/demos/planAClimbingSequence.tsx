import React, {useId, useEffect} from 'react';
import {ClickableCard, Heading, Badge, Text, IconButton, Button} from '@astryxdesign/core';
import {Undo2, Play} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const holds = [
  [61, 182],
  [128, 182],
  [32, 137],
  [95, 141],
  [160, 135],
  [63, 94],
  [132, 94],
  [43, 51],
  [155, 49],
  [97, 23],
];
const routes = [[2, 3, 4], [2, 3, 4], [5], [5, 6], [6], [7, 9], [8, 9], [9], [9], []];

function PlanAClimbingSequenceDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(
    () => ({path: [] as number[], frame: -1}),
    (v) => ({...v, frame: -1}),
  );
  const replay = s.frame >= 0;
  useEffect(() => {
    if (!replay) return;
    const h = setTimeout(
      () => set((v) => ({...v, frame: v.frame >= v.path.length ? -1 : v.frame + 1})),
      580,
    );
    return () => clearTimeout(h);
  }, [s.frame, replay, set]);
  const path = replay ? s.path.slice(0, s.frame) : s.path;
  const next = routes[path[path.length - 1] ?? 0];
  const done = !next.length;

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-crag-card">
        <div className="mh-demo-crag-art">
          <svg viewBox="0 0 192 208" aria-hidden="true">
            <defs>
              <pattern id={u + 'bolt'} width="17" height="17" patternUnits="userSpaceOnUse">
                <circle r="1.25" cx="8" cy="7" fill="var(--bolt)" opacity=".38" />
              </pattern>
              <pattern
                id={u + 'flag'}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(35)"
              >
                <path fill="#e9eff9" d="M0 0H8V8H0Z" />
                <path fill="#172637" d="M0 0H4V8H0Z" />
              </pattern>
            </defs>
            <path
              d="M0 36L69 106 0 169M192 5L148 119 192 151M10 208L96 162 161 208"
              fill="var(--bolt)"
              opacity=".14"
            />
            <path
              d="M0 36L69 106 0 169M192 5L148 119 192 151M10 208L96 162 161 208"
              stroke="var(--bolt)"
              opacity=".4"
              fill="none"
            />
            <rect width="192" height="208" fill={`url(#${u}bolt)`} />
            <path d="M9 15H50L39 47Z M120 164L154 199 182 173" fill="#7b67a1" opacity=".5" />
            <path
              d="M9 15L30 27 39 47M30 27L50 15M120 164L152 178 182 173 154 199 152 178"
              fill="#b69ad8"
            />
            <rect x="69" y="3" width="57" height="10" rx="3" fill={`url(#${u}flag)`} />
            {[0, 1].map((k) => (
              <polyline
                key={k}
                points={[k, ...path].map((i) => holds[i].join(',')).join(' ')}
                stroke="#206d60"
                strokeWidth="4"
                strokeLinejoin="round"
                fill="none"
              />
            ))}
            {holds.map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                {(next.includes(i) || i < 2) && (
                  <circle
                    r="19"
                    fill="none"
                    stroke="var(--ring)"
                    strokeWidth="2"
                    strokeDasharray={i < 2 ? '4 3' : undefined}
                  />
                )}
                <g transform={`rotate(${i % 2 ? 18 : -13})`}>
                  <path
                    d="M-16 4Q-17-8-5-11L10-10Q23 2 11 11L-8 14Z"
                    fill="#493657"
                    opacity=".68"
                    transform="translate(1 3)"
                  />
                  <path
                    d="M-16 4Q-17-8-5-11L10-10Q23 2 11 11L-8 14Z"
                    fill={
                      i < 2 || path.includes(i)
                        ? '#236758'
                        : next.includes(i)
                          ? '#b43d23'
                          : i === 9
                            ? '#35304d'
                            : '#72618a'
                    }
                  />
                  <path
                    d="M-12-2Q-5-12 9-7"
                    stroke="white"
                    strokeOpacity=".5"
                    strokeWidth="2.4"
                    fill="none"
                  />
                </g>
                <text fontSize="13" fontWeight="800" y="5" textAnchor="middle" fill="#fff">
                  {String.fromCharCode(65 + i)}
                </text>
              </g>
            ))}
          </svg>
          {next.length > 0 && (
            <i
              className="mh-demo-crag-halo"
              style={{left: holds[next[0]][0] - 20, top: holds[next[0]][1] - 20}}
              data-gallery-loop="chalk"
            />
          )}
          {!replay &&
            next.map((i) => (
              <div
                className="mh-demo-crag-hit"
                key={i}
                style={{left: holds[i][0] - 21, top: holds[i][1] - 21}}
              >
                <ClickableCard
                  className="mh-demo-crag-tile"
                  variant="transparent"
                  padding={0}
                  label={String.fromCharCode(65 + i)}
                  onClick={() => set({...s, path: [...path, i]})}
                >
                  <span className="mh-demo-crag-space" />
                </ClickableCard>
              </div>
            ))}
        </div>
        <div className="mh-demo-crag-panel">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {id ? 'Jalur panjat' : 'Climb'}
          </Heading>
          <div aria-live="polite">
            <Badge
              variant={done ? 'success' : 'info'}
              label={
                done
                  ? id
                    ? 'Puncak!'
                    : 'Summit!'
                  : replay
                    ? id
                      ? 'Memutar'
                      : 'Playing'
                    : (id ? 'Langkah ' : 'Move ') + (path.length + 1)
              }
            />
          </div>
          <Text size="sm">
            {done
              ? id
                ? 'Kamu sampai di J.'
                : 'You reached J.'
              : id
                ? 'Pilih pegangan merah.'
                : 'Pick a red hold.'}
          </Text>
          <Text weight="semibold" size="sm">
            A + B{path.map((i) => ' → ' + String.fromCharCode(65 + i))}
          </Text>
          <div className="mh-demo-row mh-demo-between">
            <IconButton
              size="sm"
              variant="secondary"
              label={id ? 'Urungkan' : 'Undo'}
              icon={<Undo2 size={15} />}
              isDisabled={!path.length || replay}
              onClick={() => set({...s, path: path.slice(0, -1)})}
            />
            <Button
              size="sm"
              variant="secondary"
              label={id ? 'Putar' : 'Replay'}
              icon={<Play size={14} />}
              isDisabled={!s.path.length || replay}
              onClick={() => set({...s, frame: 0})}
            />
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const planAClimbingSequence: GalleryDemoDefinition = {
  id: 'plan-a-climbing-sequence',
  collection: 'lifestyle',
  title: {id: 'Rancang rute panjat', en: 'Plan a climbing sequence'},
  subtitle: {id: 'Pilih pegangan hingga mencapai puncak', en: 'Follow the holds to the striped finish'},
  idea: {
    id: 'Susun rute di dinding panjat dengan pegangan yang bisa dipilih dan tayangan ulang setiap langkah.',
    en: 'Plan a route on a climbing wall with reachable holds, undo and step by step replay.',
  },
  components: ['card', 'clickable-card', 'heading', 'badge', 'text', 'icon-button', 'button'],
  loops: [
    {
      target: 'chalk',
      duration: 2300,
      keyframes: [{transform: 'scale(.88)'}, {transform: 'scale(1.25)'}, {transform: 'scale(.88)'}],
    },
  ],
  Demo: PlanAClimbingSequenceDemo,
};
