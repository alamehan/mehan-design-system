import React from 'react';
import {Avatar, Badge, Button, Heading, Text, TextInput} from '@astryxdesign/core';
import {ChoiceTiles} from '@mehan/astryx';
import {Check, PencilLine, Plus} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type Layout = 'board' | 'list' | 'calendar';

interface ProjectSetupState {
  /** `null` until the visitor types, so the default follows the Studio language. */
  name: string | null;
  layout: Layout;
  created: boolean;
}

/** Tiles per board column, as in the draft's miniature. */
const BOARD_TILES = [2, 1, 3] as const;

/** A miniature of each starting view, drawn in `currentColor` so the tile owns its color. */
function ViewDiagram({layout}: {layout: Layout}) {
  if (layout === 'board') {
    return (
      <span className="mh-demo-diagram mh-demo-diagram-board" aria-hidden="true">
        {BOARD_TILES.map((count, column) => (
          <i key={column}>
            {Array.from({length: count}, (_, tile) => (
              <em key={tile} data-gallery-loop={tile === count - 1 ? 'squeeze' : undefined} />
            ))}
          </i>
        ))}
      </span>
    );
  }
  const count = layout === 'list' ? 3 : 21;
  return (
    <span className={`mh-demo-diagram mh-demo-diagram-${layout}`} aria-hidden="true">
      {Array.from({length: count}, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}

const COLUMNS: Record<Layout, {id: string[]; en: string[]}> = {
  board: {id: ['Akan', 'Berjalan', 'Selesai'], en: ['To do', 'In progress', 'Done']},
  list: {id: ['01', '02', '03'], en: ['01', '02', '03']},
  calendar: {id: ['21 Des', '22 Des', '23 Des'], en: ['Dec 21', 'Dec 22', 'Dec 23']},
};

/** Fictional teammates who own the first three tasks. */
const TASKS = [
  {id: 'Riset', en: 'Research', owner: 'Rina Kusuma'},
  {id: 'Desain', en: 'Design', owner: 'Bayu Aditya'},
  {id: 'Bangun', en: 'Build', owner: 'Sari Wulan'},
] as const;

function ProjectSetupDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<ProjectSetupState>(() => ({
    name: null,
    layout: 'board',
    created: false,
  }));
  const name = state.name ?? (isId ? 'Peluncuran musim hujan' : 'Rainy season launch');

  if (state.created) {
    return (
      <div className="mh-demo mh-demo-center">
        <DemoCard className="mh-demo-sheet mh-demo-project">
          <div className="mh-demo-stack-tight">
            <span className="mh-demo-inline-block">
              <Badge variant="success" icon={<Check size={12} />} label={isId ? 'Proyek dibuat' : 'Project created'} />
            </span>
            <Heading level={2} accessibilityLevel={3} weight="bold">
              {name.trim()}
            </Heading>
          </div>
          <ol className="mh-demo-board" data-layout={state.layout}>
            {TASKS.map((task, i) => (
              <li key={task.en}>
                <Text size="xsm" color="secondary">
                  {COLUMNS[state.layout][lang][i]}
                </Text>
                <Text size="sm" weight="semibold">
                  {task[lang]}
                </Text>
                <Avatar name={task.owner} size={24} />
              </li>
            ))}
          </ol>
          <Button
            variant="secondary"
            size="sm"
            width="100%"
            label={isId ? 'Ubah proyek' : 'Edit project'}
            icon={<PencilLine size={14} />}
            onClick={() => setState(s => ({...s, created: false}))}
          />
        </DemoCard>
      </div>
    );
  }

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-project">
        <TextInput
          label={isId ? 'Nama proyek' : 'Project name'}
          size="sm"
          value={name}
          placeholder={isId ? 'mis. Peluncuran produk' : 'e.g. Product launch'}
          onChange={next => setState(s => ({...s, name: next}))}
        />
        <ChoiceTiles
          label={isId ? 'Tampilan awal' : 'Starting view'}
          columns={3}
          density="compact"
          value={state.layout}
          onChange={layout => setState(s => ({...s, layout: layout as Layout}))}
          options={[
            {value: 'board', label: isId ? 'Papan' : 'Board', visual: <ViewDiagram layout="board" />},
            {value: 'list', label: isId ? 'Daftar' : 'List', visual: <ViewDiagram layout="list" />},
            {value: 'calendar', label: isId ? 'Kalender' : 'Calendar', visual: <ViewDiagram layout="calendar" />},
          ]}
        />
        <Button
          variant="primary"
          size="sm"
          width="100%"
          label={isId ? 'Buat proyek' : 'Create project'}
          icon={<Plus size={14} />}
          isDisabled={name.trim() === ''}
          onClick={() => setState(s => ({...s, created: true}))}
        />
      </DemoCard>
    </div>
  );
}

export const projectSetup: GalleryDemoDefinition = {
  id: 'project-setup',
  collection: 'forms',
  title: {id: 'Atur proyek', en: 'Project setup'},
  subtitle: {id: 'Form pembuatan proyek', en: 'Project creation form'},
  idea: {
    id: 'Aplikasi manajemen proyek tim kecil dengan form pembuatan proyek dan pilihan tampilan awal',
    en: 'A small-team project manager with a project creation form and a starting view picker',
  },
  components: ['card', 'text-input', 'choice-tiles', 'button', 'badge', 'avatar'],
  loops: [
    {
      target: 'squeeze',
      duration: 4500,
      stagger: 360,
      keyframes: [
        {transform: 'scaleY(1)', opacity: 1},
        {transform: 'scaleY(0.48)', opacity: 0.68, offset: 0.27},
        {transform: 'scaleY(1)', opacity: 1, offset: 0.54},
        {transform: 'scaleY(1)', opacity: 1},
      ],
    },
  ],
  Demo: ProjectSetupDemo,
};
