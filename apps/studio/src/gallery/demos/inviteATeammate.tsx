import React from 'react';
import {Button, Heading, RadioList, RadioListItem, Text, TextInput} from '@astryxdesign/core';
import {Mail, PencilLine} from 'lucide-react';
import {Portrait} from '../art';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Access = 'editor' | 'viewer';

interface InviteState {
  email: string;
  access: Access;
  isPreviewing: boolean;
  hasTriedToSend: boolean;
}

/** A plain shape check only: the demo never sends anything. */
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const TEAM = [3, 1, 2] as const;

function InviteATeammateDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<InviteState>(() => ({
    email: 'alex@example.com',
    access: 'editor',
    isPreviewing: false,
    hasTriedToSend: false,
  }));
  const isValid = looksLikeEmail(state.email);
  const accessLabel =
    state.access === 'editor' ? (isId ? 'Editor' : 'Editor') : isId ? 'Pembaca' : 'Viewer';

  if (state.isPreviewing) {
    return (
      <div className="mh-demo mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-done">
          <Mail size={34} aria-hidden="true" />
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Pratinjau undangan' : 'Invitation preview'}
          </Heading>
          <Text color="secondary">{`${state.email.trim()} · ${accessLabel}`}</Text>
          <Text size="xsm" color="secondary">
            {isId ? 'Hanya contoh. Tidak ada undangan yang dikirim.' : 'Demo only. No invitation was sent.'}
          </Text>
          <Button
            variant="secondary"
            size="sm"
            label={isId ? 'Ubah undangan' : 'Edit invitation'}
            icon={<PencilLine size={14} />}
            onClick={() => setState(s => ({...s, isPreviewing: false}))}
          />
        </DemoCard>
      </div>
    );
  }

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-invite">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Undang rekan tim' : 'Invite a teammate'}
          </Heading>
          <span className="mh-demo-people" aria-hidden="true">
            {TEAM.map(v => (
              <span key={v} className="mh-demo-person" data-gallery-loop="wave">
                <Portrait variant={v} />
              </span>
            ))}
          </span>
        </div>
        <TextInput
          type="email"
          size="sm"
          label={isId ? 'Email kerja' : 'Work email'}
          placeholder="alex@example.com"
          value={state.email}
          status={
            state.hasTriedToSend && !isValid
              ? {
                  type: 'error',
                  message: isId ? 'Tulis alamat email yang lengkap.' : 'Enter a complete email address.',
                }
              : undefined
          }
          onChange={email => setState(s => ({...s, email}))}
        />
        <RadioList
          label={isId ? 'Hak akses' : 'Access level'}
          orientation="horizontal"
          size="sm"
          value={state.access}
          onChange={value => setState(s => ({...s, access: value as Access}))}
        >
          <RadioListItem value="editor" label="Editor" />
          <RadioListItem value="viewer" label={isId ? 'Pembaca' : 'Viewer'} />
        </RadioList>
        <Button
          variant="primary"
          size="sm"
          width="100%"
          label={isId ? 'Pratinjau undangan' : 'Preview invitation'}
          icon={<Mail size={14} />}
          onClick={() =>
            setState(s => (looksLikeEmail(s.email) ? {...s, isPreviewing: true} : {...s, hasTriedToSend: true}))
          }
        />
      </DemoCard>
    </div>
  );
}

export const inviteATeammate: GalleryDemoDefinition = {
  id: 'invite-a-teammate',
  collection: 'forms',
  title: {id: 'Undang tim', en: 'Team invite'},
  subtitle: {id: 'Email dan hak akses', en: 'Email and access level'},
  idea: {
    id: 'Formulir undangan tim dengan email kerja dan pilihan hak akses editor atau pembaca',
    en: 'A team invitation form with a work email and an editor or viewer access level',
  },
  components: ['text-input', 'radio-list', 'button', 'card'],
  loops: [
    {
      target: 'wave',
      duration: 4200,
      easing: 'ease-in-out',
      keyframes: [{transform: 'translateY(0)'}, {transform: 'translateY(-2px)'}, {transform: 'translateY(0)'}],
      stagger: 260,
    },
  ],
  Demo: InviteATeammateDemo,
};
