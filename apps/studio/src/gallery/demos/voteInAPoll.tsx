import React from 'react';
import {Badge, Button, Heading, ProgressBar, RadioList, RadioListItem, Text} from '@astryxdesign/core';
import {Check, Undo2} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const ANSWERS = [
  {id: 'systems', label: {id: 'Design system', en: 'Design systems'}, votes: 18},
  {id: 'motion', label: {id: 'Desain gerak', en: 'Motion design'}, votes: 24},
  {id: 'access', label: {id: 'Aksesibilitas', en: 'Accessibility'}, votes: 7},
] as const;

const OTHER_VOTES = ANSWERS.reduce((sum, a) => sum + a.votes, 0);

interface PollState {
  choice: string | null;
  hasVoted: boolean;
}

function VoteInAPollDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<PollState>(() => ({choice: null, hasVoted: false}));
  const total = OTHER_VOTES + (state.hasVoted ? 1 : 0);

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-poll">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Workshop berikutnya' : 'Next workshop'}
          </Heading>
          <div className="mh-demo-row mh-demo-poll-count">
            <span className="mh-demo-poll-live" data-gallery-loop="live" aria-hidden="true" />
            <Badge variant="neutral" label={isId ? `${total} suara` : `${total} votes`} />
          </div>
        </div>
        {state.hasVoted ? (
          <div className="mh-demo-poll-results">
            {ANSWERS.map(answer => {
              const isMine = answer.id === state.choice;
              const percent = Math.round(((answer.votes + (isMine ? 1 : 0)) / total) * 100);
              return (
                <div key={answer.id} className="mh-demo-poll-result">
                  <div className="mh-demo-row mh-demo-between">
                    <Text size="sm" weight={isMine ? 'bold' : undefined}>
                      {isMine ? `${answer.label[lang]} · ${isId ? 'Kamu' : 'You'}` : answer.label[lang]}
                    </Text>
                    <Text size="sm" weight="bold" hasTabularNumbers>
                      {`${percent}%`}
                    </Text>
                  </div>
                  <ProgressBar label={answer.label[lang]} isLabelHidden value={percent} />
                </div>
              );
            })}
          </div>
        ) : (
          <RadioList
            label={isId ? 'Topik pilihanmu' : 'Your topic'}
            isLabelHidden
            value={state.choice ?? ''}
            onChange={choice => setState(s => ({...s, choice}))}
          >
            {ANSWERS.map(answer => (
              <RadioListItem key={answer.id} value={answer.id} label={answer.label[lang]} />
            ))}
          </RadioList>
        )}
        {state.hasVoted ? (
          <Button
            variant="secondary"
            size="sm"
            icon={<Undo2 size={14} />}
            label={isId ? 'Batalkan suara' : 'Undo vote'}
            onClick={() => setState(s => ({...s, hasVoted: false}))}
          />
        ) : (
          <Button
            variant="primary"
            size="sm"
            icon={<Check size={14} />}
            label={isId ? 'Kirim suara' : 'Cast vote'}
            isDisabled={!state.choice}
            onClick={() => setState(s => ({...s, hasVoted: true}))}
          />
        )}
      </DemoCard>
    </div>
  );
}

export const voteInAPoll: GalleryDemoDefinition = {
  id: 'vote-in-a-poll',
  collection: 'insights',
  title: {id: 'Polling tim', en: 'Team poll'},
  subtitle: {id: 'Pilih, lalu lihat hasilnya', en: 'Vote, then see the results'},
  idea: {
    id: 'Polling singkat untuk tim yang menampilkan persentase setiap pilihan setelah suara dikirim',
    en: 'A short team poll that shows the share of every answer once a vote is cast',
  },
  components: ['radio-list', 'progress-bar', 'badge', 'button', 'card'],
  loops: [
    {
      target: 'live',
      duration: 2000,
      easing: 'ease-in-out',
      keyframes: [{opacity: 1, transform: 'scale(1)'}, {opacity: 0.35, transform: 'scale(0.75)'}, {opacity: 1, transform: 'scale(1)'}],
    },
  ],
  Demo: VoteInAPollDemo,
};
