import React, {useId} from 'react';
import {Badge, Button, Heading, Slider, Text} from '@astryxdesign/core';
import {InlineMessage} from '@mehan/astryx';
import {ArrowRight, Check} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

/** The lesson runs from three o'clock to four; the slider counts minutes past three. */
const HOUR = 3;

/** Times to show, written the way a teacher would say them. */
const TARGETS: ReadonlyArray<{minute: number; words: {id: string; en: string}}> = [
  {minute: 15, words: {id: 'Pukul tiga lewat seperempat', en: 'Quarter past three'}},
  {minute: 30, words: {id: 'Pukul setengah empat', en: 'Half past three'}},
  {minute: 40, words: {id: 'Pukul empat kurang dua puluh', en: 'Twenty to four'}},
];

type Result = 'idle' | 'right' | 'wrong';

interface ClockState {
  target: number;
  minute: number;
  result: Result;
}

/** The time a minute past three shows, written the way each language writes it. */
export function clockTime(minute: number, isId: boolean) {
  const hour = HOUR + Math.floor(minute / 60);
  return `${hour}${isId ? '.' : ':'}${String(minute % 60).padStart(2, '0')}`;
}

/** The hour hand moves half a degree for every minute. */
export function handAngles(minute: number) {
  return {hour: (HOUR * 60 + minute) * 0.5, minute: minute * 6};
}

const CENTER = 70;

function ClockFace({minute}: {minute: number}) {
  const k = useId().replace(/:/g, '');
  const rim = `clock-rim-${k}`;
  const face = `clock-face-${k}`;
  const shadow = `clock-shadow-${k}`;
  const angles = handAngles(minute);
  const hand = (angle: number) => ({transform: `rotate(${angle}deg)`, transformOrigin: `${CENTER}px ${CENTER}px`});
  return (
    <svg className="mh-demo-clock-art" viewBox="0 0 140 150" aria-hidden="true">
      <defs>
        <linearGradient id={rim} x1="0" x2="1" y1="0" y2="1">
          <stop className="mh-demo-clock-rim-1" />
          <stop offset="1" className="mh-demo-clock-rim-2" />
        </linearGradient>
        <radialGradient id={face} cx=".42" cy=".38" r=".75">
          <stop className="mh-demo-clock-face-1" />
          <stop offset="1" className="mh-demo-clock-face-2" />
        </radialGradient>
        <radialGradient id={shadow}>
          <stop offset=".78" className="mh-demo-clock-shadow" stopOpacity=".3" />
          <stop offset="1" className="mh-demo-clock-shadow" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* The soft shadow the clock throws on the wall. */}
      <circle cx={CENTER + 5} cy={CENTER + 7} r="66" fill={`url(#${shadow})`} />
      <circle cx={CENTER} cy={CENTER} r="60" fill={`url(#${rim})`} />
      <circle cx={CENTER} cy={CENTER} r="60" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1" />
      <circle cx={CENTER} cy={CENTER} r="52" className="mh-demo-clock-bezel" />
      <circle cx={CENTER} cy={CENTER} r="49" fill={`url(#${face})`} />
      {Array.from({length: 60}, (_, i) => {
        const isHour = i % 5 === 0;
        return (
          <line
            key={i}
            x1={CENTER}
            y1={CENTER - 46}
            x2={CENTER}
            y2={CENTER - (isHour ? 40 : 43.5)}
            className="mh-demo-clock-tick"
            strokeWidth={isHour ? 2.2 : 0.9}
            transform={`rotate(${i * 6} ${CENTER} ${CENTER})`}
          />
        );
      })}
      {Array.from({length: 12}, (_, i) => {
        const n = i + 1;
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text
            key={n}
            x={CENTER + Math.sin(a) * 32}
            y={CENTER - Math.cos(a) * 32 + 4}
            textAnchor="middle"
            className="mh-demo-clock-number"
          >
            {n}
          </text>
        );
      })}
      {/* Light on the glass, kept to the rim so the numbers stay clear. */}
      <path d={`M${CENTER - 41} ${CENTER - 20}A46 46 0 0 1 ${CENTER - 16} ${CENTER - 43}`} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2.4" strokeLinecap="round" />
      <g className="mh-demo-clock-hand" style={hand(angles.hour)}>
        <path d={`M${CENTER - 3.2} ${CENTER + 6}L${CENTER - 2.4} ${CENTER - 22}Q${CENTER} ${CENTER - 27} ${CENTER + 2.4} ${CENTER - 22}L${CENTER + 3.2} ${CENTER + 6}Z`} />
      </g>
      <g className="mh-demo-clock-hand" style={hand(angles.minute)}>
        <path d={`M${CENTER - 2.2} ${CENTER + 9}L${CENTER - 1.4} ${CENTER - 38}Q${CENTER} ${CENTER - 42} ${CENTER + 1.4} ${CENTER - 38}L${CENTER + 2.2} ${CENTER + 9}Z`} />
      </g>
      <g style={hand(222)}>
        <line x1={CENTER} y1={CENTER + 12} x2={CENTER} y2={CENTER - 44} stroke="#e0483e" strokeWidth="1" strokeLinecap="round" />
        <circle cx={CENTER} cy={CENTER + 9} r="2.4" fill="#e0483e" />
      </g>
      <circle cx={CENTER} cy={CENTER} r="4.4" className="mh-demo-clock-cap" />
      <circle cx={CENTER} cy={CENTER} r="1.7" fill="#f1c45b" />
    </svg>
  );
}

function ReadAnAnalogClockDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<ClockState>(() => ({target: 0, minute: 0, result: 'idle'}));
  const target = TARGETS[state.target];
  const time = clockTime(state.minute, isId);
  const message =
    state.result === 'right'
      ? isId
        ? `Tepat, itu pukul ${time}.`
        : `Right, that is ${time}.`
      : state.result === 'wrong'
        ? isId
          ? `Itu pukul ${time}. Coba lagi.`
          : `That shows ${time}. Try again.`
        : isId
          ? 'Jarum jam ikut bergeser.'
          : 'The hour hand follows along.';

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-clock">
        <div className="mh-demo-clock-wall">
          <ClockFace minute={state.minute} />
          <span className="mh-demo-clock-pendulum" data-gallery-loop="pendulum" aria-hidden="true">
            <i />
          </span>
        </div>
        <div className="mh-demo-clock-side">
          <div className="mh-demo-row mh-demo-between">
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {isId ? 'Baca jam' : 'Read the clock'}
            </Heading>
            <Badge variant="neutral" label={`${state.target + 1}/${TARGETS.length}`} />
          </div>
          <Text weight="bold" className="mh-demo-clock-words">
            {target.words[lang]}
          </Text>
          <Slider
            label={isId ? 'Jarum menit' : 'Minute hand'}
            min={0}
            max={60}
            step={5}
            valueDisplay="text"
            formatValue={value => (isId ? `${value} mnt` : `${value} min`)}
            value={state.minute}
            onChange={(value: number) => setState(s => ({...s, minute: value, result: 'idle'}))}
          />
          <InlineMessage
            status={state.result === 'right' ? 'success' : state.result === 'wrong' ? 'warning' : 'info'}
            message={message}
          />
          {state.result === 'right' ? (
            <Button
              variant="secondary"
              size="sm"
              width="100%"
              label={isId ? 'Soal berikutnya' : 'Next question'}
              icon={<ArrowRight size={14} />}
              onClick={() => setState(s => ({target: (s.target + 1) % TARGETS.length, minute: 0, result: 'idle'}))}
            />
          ) : (
            <Button
              variant="primary"
              size="sm"
              width="100%"
              label={isId ? 'Periksa' : 'Check'}
              icon={<Check size={14} />}
              onClick={() => setState(s => ({...s, result: s.minute === TARGETS[s.target].minute ? 'right' : 'wrong'}))}
            />
          )}
        </div>
      </DemoCard>
    </div>
  );
}

export const readAnAnalogClock: GalleryDemoDefinition = {
  id: 'read-an-analog-clock',
  collection: 'play',
  title: {id: 'Baca jam', en: 'Read the clock'},
  subtitle: {id: 'Atur jarum menit, jarum jam mengikuti', en: 'Set the minutes, the hour hand follows'},
  idea: {
    id: 'Permainan belajar membaca jam analog dengan jarum yang bisa digeser dan soal waktu dalam kata-kata',
    en: 'A learning game for reading an analog clock with movable hands and times written in words',
  },
  components: ['slider', 'inline-message', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'pendulum',
      duration: 2400,
      easing: 'ease-in-out',
      keyframes: [{transform: 'rotate(-9deg)'}, {transform: 'rotate(9deg)'}, {transform: 'rotate(-9deg)'}],
    },
  ],
  Demo: ReadAnAnalogClockDemo,
};
