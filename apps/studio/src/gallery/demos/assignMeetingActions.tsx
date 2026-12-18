import React from 'react';
import {Avatar, Badge, CheckboxInput, Heading, IconButton, SegmentedControl, SegmentedControlItem, Text} from '@astryxdesign/core';
import {UserRoundCog} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type NotesView = 'summary' | 'transcript';

/** Fictional teammates who can own the action item. */
const OWNERS = ['Nadia', 'Andi', 'Maya'];

/** Bar heights of the recording, in percent of the waveform height. */
const WAVE = Array.from({length: 44}, (_, i) => Math.round(18 + 70 * Math.abs(Math.cos(i * 3.4)) * (0.6 + 0.4 * Math.abs(Math.sin(i * 0.9)))));
/** How much of the recording has played. */
const PLAYED = 30;

interface RecapState {
  view: NotesView;
  isShared: boolean;
  owner: number;
}

function AssignMeetingActionsDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<RecapState>(() => ({view: 'summary', isShared: false, owner: 1}));
  const owner = OWNERS[state.owner];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-recap">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Tinjauan desain' : 'Design review'}
          </Heading>
          <Badge variant="neutral" label={isId ? '18 menit' : '18 min'} />
        </div>
        <div className="mh-demo-wave" aria-hidden="true">
          {WAVE.map((height, i) => (
            <i key={i} className={i < PLAYED ? 'mh-demo-wave-played' : undefined} style={{height: `${height}%`}} />
          ))}
          <span className="mh-demo-wave-head" data-gallery-loop="head" style={{left: `${(PLAYED / WAVE.length) * 100}%`}} />
        </div>
        <SegmentedControl
          label={isId ? 'Tampilan catatan' : 'Notes view'}
          size="sm"
          value={state.view}
          onChange={value => setState(s => ({...s, view: value as NotesView}))}
        >
          <SegmentedControlItem value="summary" label={isId ? 'Ringkasan' : 'Summary'} />
          <SegmentedControlItem value="transcript" label={isId ? 'Transkrip' : 'Transcript'} />
        </SegmentedControl>
        {state.view === 'summary' ? (
          <div className="mh-demo-recap-notes">
            <Text size="sm" color="secondary">
              {isId ? 'Tim akan menguji checkout baru hari Jumat.' : 'The team will test the new checkout on Friday.'}
            </Text>
            <div className="mh-demo-row mh-demo-between">
              <CheckboxInput
                label={isId ? 'Bagikan prototipe' : 'Share prototype'}
                value={state.isShared}
                onChange={isShared => setState(s => ({...s, isShared}))}
              />
              <div className="mh-demo-row mh-demo-recap-owner">
                <Avatar size="sm" name={owner} />
                <Text size="sm" weight="bold">
                  {owner}
                </Text>
                <IconButton
                  size="sm"
                  variant="ghost"
                  label={isId ? `Ganti pemilik, sekarang ${owner}` : `Change owner, now ${owner}`}
                  icon={<UserRoundCog size={16} />}
                  onClick={() => setState(s => ({...s, owner: (s.owner + 1) % OWNERS.length}))}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="mh-demo-recap-notes">
            <Text size="sm">
              <b>Nadia</b> {isId ? 'Kita uji checkout baru hari Jumat.' : 'Let’s test the new checkout on Friday.'}
            </Text>
            <Text size="sm">
              <b>Andi</b> {isId ? 'Aku kirim prototipenya dulu.' : 'I’ll send the prototype first.'}
            </Text>
          </div>
        )}
      </DemoCard>
    </div>
  );
}

export const assignMeetingActions: GalleryDemoDefinition = {
  id: 'assign-meeting-actions',
  collection: 'work',
  title: {id: 'Ringkasan rapat', en: 'Meeting recap'},
  subtitle: {id: 'Catatan dan pemilik tugas', en: 'Notes and action owners'},
  idea: {
    id: 'Ringkasan rekaman rapat yang bisa dibandingkan dengan transkripnya dan menunjuk pemilik setiap tugas',
    en: 'A recorded meeting recap that can be compared with its transcript and gives every action item an owner',
  },
  components: ['segmented-control', 'avatar', 'checkbox-input', 'badge', 'icon-button', 'card'],
  loops: [
    {
      target: 'head',
      duration: 2800,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateX(0)'}, {transform: 'translateX(6px)'}, {transform: 'translateX(0)'}],
    },
  ],
  Demo: AssignMeetingActionsDemo,
};
