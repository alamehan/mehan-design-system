import React from 'react';
import {Avatar, AvatarGroup, CheckboxList, CheckboxListItem, Heading, ProgressBar, Text} from '@astryxdesign/core';
import {Sparkle} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

const TASKS: ReadonlyArray<{id: string; label: {id: string; en: string}}> = [
  {id: 'interviews', label: {id: 'Wawancara pengguna', en: 'User interviews'}},
  {id: 'wireframes', label: {id: 'Wireframe', en: 'Wireframes'}},
  {id: 'prototype', label: {id: 'Uji prototipe', en: 'Test prototype'}},
  {id: 'review', label: {id: 'Tinjauan desain akhir', en: 'Final design review'}},
];

/** Fictional teammates; the avatars show their initials. */
const OWNERS = ['Nadia Putri', 'Andi Pratama', 'Maya Sari'];

function CompleteAChecklistDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [done, setDone] = useDemoState<readonly string[]>(() => ['interviews', 'wireframes']);
  const next = TASKS.find(task => !done.includes(task.id));

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-task">
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Peluncuran aplikasi' : 'App launch'}
          </Heading>
          <AvatarGroup size="sm">
            {OWNERS.map(name => (
              <Avatar key={name} name={name} />
            ))}
          </AvatarGroup>
        </div>
        <div className="mh-demo-task-progress">
          <div className="mh-demo-row mh-demo-between">
            <Text size="sm" color="secondary">
              {isId ? 'Kemajuan tugas' : 'Task progress'}
            </Text>
            <Text size="sm" weight="bold" hasTabularNumbers>
              {isId ? `${done.length} dari ${TASKS.length}` : `${done.length} of ${TASKS.length}`}
            </Text>
          </div>
          <ProgressBar
            label={isId ? 'Kemajuan tugas' : 'Task progress'}
            isLabelHidden
            value={done.length}
            max={TASKS.length}
            variant={done.length === TASKS.length ? 'success' : 'accent'}
          />
        </div>
        <CheckboxList
          label={isId ? 'Tugas peluncuran' : 'Launch tasks'}
          isLabelHidden
          density="compact"
          value={[...done]}
          onChange={values => setDone(TASKS.map(task => task.id).filter(id => values.includes(id)))}
        >
          {TASKS.map(task => (
            <CheckboxListItem
              key={task.id}
              value={task.id}
              label={task.label[lang]}
              endContent={
                task.id === next?.id ? (
                  <span className="mh-demo-task-next" data-gallery-loop="next" aria-hidden="true">
                    <Sparkle size={14} />
                  </span>
                ) : undefined
              }
            />
          ))}
        </CheckboxList>
      </DemoCard>
    </div>
  );
}

export const completeAChecklist: GalleryDemoDefinition = {
  id: 'complete-a-checklist',
  collection: 'work',
  title: {id: 'Daftar peluncuran', en: 'Launch checklist'},
  subtitle: {id: 'Centang tugas, lihat kemajuannya', en: 'Tick tasks and watch progress'},
  idea: {
    id: 'Daftar tugas tim untuk peluncuran produk dengan pemilik tugas dan bilah kemajuan yang ikut bertambah',
    en: 'A team checklist for a product launch with task owners and a progress bar that fills as tasks are done',
  },
  components: ['checkbox-list', 'progress-bar', 'avatar-group', 'card'],
  loops: [
    {
      target: 'next',
      duration: 2400,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.35, transform: 'scale(0.9)'}, {opacity: 1, transform: 'scale(1.1)'}, {opacity: 0.35, transform: 'scale(0.9)'}],
    },
  ],
  Demo: CompleteAChecklistDemo,
};
