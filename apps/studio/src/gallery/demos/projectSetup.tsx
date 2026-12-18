import React from 'react';
import {Avatar, Badge, Button, Text, TextInput} from '@astryxdesign/core';
import {ChoiceTiles, VisualTile} from '@mehan/astryx';
import {Check, Plus} from 'lucide-react';
import {useDemoState} from '../runtime';
import type {GalleryDemo, GalleryDemoProps} from '../types';

const TEAM = ['Nadia Rahma', 'Ben Ortega', 'Sari Lestari'] as const;

interface ProjectSetupState {
  /** `null` until the visitor types, so the default follows the Studio language. */
  name: string | null;
  layout: string;
  created: boolean;
}

function ProjectSetupDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<ProjectSetupState>(() => ({
    name: null,
    layout: 'split',
    created: false,
  }));
  const name = state.name ?? (isId ? 'Peluncuran musim hujan' : 'Rainy season launch');

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-project-panel">
        <div className="mh-demo-row mh-demo-between">
          <Text size="lg" weight="semibold">
            {isId ? 'Proyek baru' : 'New project'}
          </Text>
          <Badge
            variant={state.created ? 'success' : 'neutral'}
            label={state.created ? (isId ? 'Dibuat' : 'Created') : isId ? 'Draf' : 'Draft'}
          />
        </div>
        <TextInput
          label={isId ? 'Nama proyek' : 'Project name'}
          size="sm"
          value={name}
          onChange={next => setState(s => ({...s, name: next, created: false}))}
        />
        <ChoiceTiles
          label={isId ? 'Tata letak awal' : 'Starting layout'}
          columns={2}
          density="compact"
          value={state.layout}
          onChange={layout => setState(s => ({...s, layout, created: false}))}
          options={[
            {value: 'split', label: isId ? 'Dua kolom' : 'Split', visual: <VisualTile preset="split" />},
            {value: 'grid', label: isId ? 'Kisi kartu' : 'Card grid', visual: <VisualTile preset="grid" />},
          ]}
        />
        <div className="mh-demo-row mh-demo-between">
          <div className="mh-demo-avatars" aria-label={isId ? 'Tim' : 'Team'}>
            {TEAM.map(name => (
              <Avatar key={name} name={name} size={24} />
            ))}
          </div>
          <Button
            variant="primary"
            size="sm"
            label={state.created ? (isId ? 'Proyek dibuat' : 'Project created') : isId ? 'Buat proyek' : 'Create project'}
            icon={state.created ? <Check size={14} /> : <Plus size={14} />}
            isDisabled={name.trim() === ''}
            onClick={() => setState(s => ({...s, created: true}))}
          />
        </div>
      </div>
      <span className="mh-demo-float-chip" data-gallery-loop="chip" aria-hidden="true">
        {isId ? '3 rekan diundang' : '3 teammates invited'}
      </span>
    </div>
  );
}

export const projectSetup: GalleryDemo = {
  id: 'project-setup',
  collection: 'forms',
  title: {id: 'Atur proyek', en: 'Project setup'},
  subtitle: {id: 'Form pembuatan proyek', en: 'Project creation form'},
  idea: {
    id: 'Aplikasi manajemen proyek tim kecil dengan form pembuatan proyek dan pilihan tata letak',
    en: 'A small-team project manager with a project creation form and layout picker',
  },
  components: ['card', 'text-input', 'choice-tiles', 'avatar', 'badge', 'button'],
  scenery: {
    light:
      'radial-gradient(120% 90% at 0% 0%, color-mix(in oklab, var(--color-accent) 26%, transparent), transparent 60%), var(--color-background-body)',
    dark:
      'radial-gradient(120% 90% at 0% 0%, color-mix(in oklab, var(--color-accent) 30%, transparent), transparent 60%), var(--color-background-body)',
  },
  loops: [
    {
      target: 'chip',
      duration: 4800,
      keyframes: [
        {transform: 'translate3d(0, 0, 0)'},
        {transform: 'translate3d(0, -6px, 0)'},
        {transform: 'translate3d(0, 0, 0)'},
      ],
    },
  ],
  Demo: ProjectSetupDemo,
};
