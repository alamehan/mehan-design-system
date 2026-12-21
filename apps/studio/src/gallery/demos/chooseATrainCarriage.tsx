import React, {useId} from 'react';
import {Heading, SegmentedControl, SegmentedControlItem, Text, StatusDot} from '@astryxdesign/core';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

function ChooseATrainCarriageDemo({lang}: GalleryDemoProps) {
  const id = lang === 'id';
  const u = useId();
  const [s, set] = useDemoState(() => ({priority: 'quiet', stairs: 'west'}));
  const east = s.stairs === 'east';
  const choice = s.priority === 'quiet' ? 0 : east ? 3 : 1;
  const door = 88 + choice * 101,
    stairs = east ? 363 : 62;
  const distance = Math.round(Math.abs(door - stairs) * 0.2);
  const labels = id ? ['Tenang', 'Koper', 'Kafe', 'Koper'] : ['Quiet', 'Bags', 'Café', 'Bags'];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard padding={0} className="mh-demo-sheet mh-demo-boarding-card">
        <div className="mh-demo-boarding-scene">
          <svg viewBox="0 0 440 156" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={u + 'sky'} x2="0" y2="1">
                <stop stopColor="var(--sky)" />
                <stop offset="1" stopColor="var(--dawn)" />
              </linearGradient>
              <linearGradient id={u + 'paint'} x2="0" y2="1">
                <stop stopColor="#fffff2" />
                <stop offset="1" stopColor="#c6d2d9" />
              </linearGradient>
            </defs>
            <rect width="440" height="156" fill={`url(#${u}sky)`} />
            <circle cx="321" cy="31" r="21" fill="#ffdf93" />
            {Array.from({length: 15}, (_, i) => (
              <rect
                key={i}
                x={i * 31}
                y={22 + ((i * 13) % 22)}
                width={23 + (i % 8)}
                height="50"
                fill="var(--town)"
                opacity={i % 2 ? 0.7 : 0.45}
              />
            ))}
            <path
              d="M0 18Q219 43 440 18M12 50V13H84M425 50V13H368"
              stroke="#3c515d"
              strokeWidth="2"
              fill="none"
            />
            <path d="M0 94H440V156H0Z" fill="var(--base)" />
            <path d="M0 105H440" stroke="#314554" strokeWidth="11" />
            <path d="M0 106H440" stroke="#8697a3" strokeWidth="3" />
            {labels.map((label, i) => (
              <g key={i} transform={`translate(${18 + i * 101} 48)`}>
                {choice === i && (
                  <rect
                    x="-3"
                    y="-6"
                    width="104"
                    height="65"
                    rx="13"
                    fill="#ffca57"
                    stroke="#865013"
                    strokeWidth="1.5"
                  />
                )}
                {[19, 81].map((x) => (
                  <circle key={x} cx={x} cy="52" r="7" fill="#223440" stroke="#8294a2" strokeWidth="2" />
                ))}
                <rect width="98" height="51" rx="9" fill={`url(#${u}paint)`} stroke="#4a6273" />
                <rect x="5" y="7" width="51" height="24" rx="4" fill="#23435b" />
                {i === 0 ? (
                  <path d="M12 26V13H22V24H28V26ZM33 26V13H43V24H49V26Z" fill="#94cdc7" />
                ) : i === 2 ? (
                  <path
                    d="M18 13H38V24H18ZM36 15H43V21H36M13 27H44"
                    fill="#ffddad"
                    stroke="#ffddad"
                    strokeWidth="2"
                  />
                ) : (
                  <>
                    <rect x="12" y="14" width="16" height="13" rx="2" fill="#feae50" />
                    <rect x="32" y="11" width="16" height="16" rx="3" fill="#f08360" />
                    <path d="M20 14V27M40 11V27" stroke="#703f3d" strokeWidth="2" />
                  </>
                )}
                <path d="M1 37H97" stroke="#207880" strokeWidth="6" />
                <rect
                  x="60"
                  y="5"
                  width="20"
                  height="44"
                  rx="3"
                  fill={choice === i ? '#ffbd50' : '#88a4ae'}
                />
                <rect x="63" y="9" width="14" height="19" rx="2" fill="#304757" />
                <text x="89" y="22" fontSize="12" fontWeight="800" textAnchor="middle" fill="#22384a">
                  {i + 1}
                </text>
                <text x="32" y="49" textAnchor="middle" fontSize="10" fontWeight="800" fill="#153144">
                  {label}
                </text>
              </g>
            ))}
            <path d="M0 116H440" stroke="#ffcf6a" strokeWidth="4" strokeDasharray="8 2" />
            <path
              d={`M${stairs} 143V127H${door}V117`}
              stroke="var(--way)"
              strokeWidth="3"
              fill="none"
              strokeDasharray="5 2"
            />
            <path d={`M${door - 7} 124l7-12 7 12Z`} fill="var(--way)" />
            {[62, 363].map((x, i) => (
              <g key={x} transform={`translate(${x - 14} 131)`}>
                <rect width="28" height="23" rx="4" fill={x === stairs ? 'var(--way)' : '#536675'} />
                <path d="M3 18H10V13H15V8H20V4H25" fill="none" stroke="#fff" strokeWidth="2" />
                <text x="35" y="16" fontSize="11" fill="var(--label)" fontWeight="700">
                  {i ? (id ? 'Timur' : 'East') : id ? 'Barat' : 'West'}
                </text>
              </g>
            ))}
          </svg>
          <i className="mh-demo-boarding-light" data-gallery-loop="signal" />
        </div>
        <div className="mh-demo-boarding-foot">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {id ? 'Gerbong' : 'Carriage'} {choice + 1}
            </Heading>
            <SegmentedControl
              size="sm"
              label={id ? 'Prioritas' : 'Priority'}
              value={s.priority}
              onChange={(priority) => set({...s, priority})}
            >
              <SegmentedControlItem value="quiet" label={id ? 'Tenang' : 'Quiet'} />
              <SegmentedControlItem value="bags" label={id ? 'Koper' : 'Luggage'} />
            </SegmentedControl>
          </div>
          <div className="mh-demo-row mh-demo-between">
            <Text size="sm">{id ? 'Tangga peron' : 'Platform stairs'}</Text>
            <SegmentedControl
              size="sm"
              label={id ? 'Tangga' : 'Stairs'}
              value={s.stairs}
              onChange={(stairs) => set({...s, stairs})}
            >
              <SegmentedControlItem value="west" label={id ? 'Barat' : 'West'} />
              <SegmentedControlItem value="east" label={id ? 'Timur' : 'East'} />
            </SegmentedControl>
          </div>
          <div className="mh-demo-row" aria-live="polite">
            <StatusDot variant="success" label={id ? 'Posisi naik' : 'Board here'} />
            <Text size="sm">
              {distance} m {door > stairs ? (id ? 'ke kanan' : 'right') : id ? 'ke kiri' : 'left'} ·{' '}
              {choice === 0
                ? id
                  ? 'Zona tenang'
                  : 'Quiet zone'
                : id
                  ? 'Dekat rak koper'
                  : 'By the luggage rack'}
            </Text>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const chooseATrainCarriage: GalleryDemoDefinition = {
  id: 'choose-a-train-carriage',
  collection: 'travel',
  title: {id: 'Pilih gerbong kereta', en: 'Choose a train carriage'},
  subtitle: {
    id: 'Cari tempat tenang atau rak koper terdekat',
    en: 'Find a quiet seat or the nearest luggage rack',
  },
  idea: {
    id: 'Sorot gerbong dan posisi naik sesuai letak tangga serta prioritas penumpang.',
    en: 'Highlight a carriage and boarding point based on the platform stairs and a preference for quiet or luggage space.',
  },
  components: ['card', 'heading', 'segmented-control', 'text', 'status-dot'],
  loops: [{target: 'signal', duration: 2800, keyframes: [{opacity: 1}, {opacity: 0.46}, {opacity: 1}]}],
  Demo: ChooseATrainCarriageDemo,
};
