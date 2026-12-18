import React from 'react';
import {Badge, Button, Text, TextInput} from '@astryxdesign/core';
import {ChoiceTiles, VisualTile} from '@mehan/astryx';
import {Check, MousePointer2, Plus} from 'lucide-react';
import {useDemoState} from '../runtime';
import {pastelScenery} from '../scenery';
import type {GalleryDemo, GalleryDemoProps} from '../types';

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
    layout: 'board',
    created: false,
  }));
  const name = state.name ?? (isId ? 'Peluncuran musim hujan' : 'Rainy season launch');

  return (
    <div className="mh-demo">
      <div className="mh-demo-panel mh-demo-project">
        <div className="mh-demo-row mh-demo-between">
          <Text size="xl" weight="bold">
            {isId ? 'Proyek baru' : 'New project'}
          </Text>
          <Badge
            variant={state.created ? 'success' : 'neutral'}
            label={state.created ? (isId ? 'Dibuat' : 'Created') : isId ? 'Draf' : 'Draft'}
          />
        </div>
        <TextInput
          label={isId ? 'Nama proyek' : 'Project name'}
          isLabelHidden
          size="sm"
          value={name}
          onChange={next => setState(s => ({...s, name: next, created: false}))}
        />
        <ChoiceTiles
          label={isId ? 'Tampilan awal' : 'Starting view'}
          isLabelHidden
          columns={2}
          density="compact"
          value={state.layout}
          onChange={layout => setState(s => ({...s, layout, created: false}))}
          options={[
            {value: 'board', label: isId ? 'Papan' : 'Board', visual: <VisualTile preset="split" />},
            {value: 'cards', label: isId ? 'Kartu' : 'Cards', visual: <VisualTile preset="grid" />},
          ]}
        />
        <Button
          variant="primary"
          size="sm"
          width="100%"
          label={state.created ? (isId ? 'Proyek dibuat' : 'Project created') : isId ? 'Buat proyek' : 'Create project'}
          icon={state.created ? <Check size={14} /> : <Plus size={14} />}
          isDisabled={name.trim() === ''}
          onClick={() => setState(s => ({...s, created: true}))}
        />
      </div>
      <span className="mh-demo-cursor" data-gallery-loop="cursor" aria-hidden="true">
        <MousePointer2 size={18} />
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
    id: 'Aplikasi manajemen proyek tim kecil dengan form pembuatan proyek dan pilihan tampilan awal',
    en: 'A small-team project manager with a project creation form and a starting view picker',
  },
  components: ['card', 'text-input', 'choice-tiles', 'badge', 'button'],
  scenery: pastelScenery(-20),
  loops: [
    {
      target: 'cursor',
      duration: 5200,
      keyframes: [
        {transform: 'translate3d(0, 0, 0)'},
        {transform: 'translate3d(-14px, -10px, 0)'},
        {transform: 'translate3d(0, 0, 0)'},
      ],
    },
  ],
  Demo: ProjectSetupDemo,
};
