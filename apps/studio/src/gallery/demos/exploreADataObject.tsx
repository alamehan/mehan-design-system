import React from 'react';
import {
  Badge,
  BreadcrumbItem,
  Breadcrumbs,
  Code,
  Heading,
  Text,
  TreeList,
} from '@astryxdesign/core';
import type {TreeListItemData} from '@astryxdesign/core/TreeList';
import {CopyButton} from '@mehan/astryx';
import {Braces, Hash, ToggleLeft, Type} from 'lucide-react';
import {DemoCard} from '../DemoCard';
import {useDemoState} from '../runtime';
import type {GalleryDemoDefinition, GalleryDemoProps} from '../types';

type LeafKey = 'name' | 'locale' | 'accent' | 'radius' | 'offline' | 'shortcuts';

interface LeafMeta {
  path: readonly string[];
  type: 'string' | 'number' | 'boolean';
  value: string;
}

const LEAVES: Readonly<Record<LeafKey, LeafMeta>> = {
  name: {path: ['app', 'name'], type: 'string', value: '"Nusa Notes"'},
  locale: {path: ['app', 'locale'], type: 'string', value: '"id-ID"'},
  accent: {path: ['theme', 'accent'], type: 'string', value: '"#2d64f5"'},
  radius: {path: ['theme', 'radius'], type: 'number', value: '12'},
  offline: {path: ['flags', 'offline'], type: 'boolean', value: 'true'},
  shortcuts: {path: ['flags', 'shortcuts'], type: 'number', value: '14'},
};

interface ExplorerState {
  selected: LeafKey;
}

function typeIcon(type: LeafMeta['type']) {
  if (type === 'number') return <Hash size={13} aria-hidden="true" />;
  if (type === 'boolean') return <ToggleLeft size={13} aria-hidden="true" />;
  return <Type size={13} aria-hidden="true" />;
}

function ExploreADataObjectDemo({lang}: GalleryDemoProps) {
  const isId = lang === 'id';
  const [state, setState] = useDemoState<ExplorerState>(() => ({selected: 'accent'}));
  const active = LEAVES[state.selected];
  const fullPath = active.path.join('.');

  const leaf = (key: LeafKey, label: string): TreeListItemData => ({
    id: key,
    label,
    startContent: typeIcon(LEAVES[key].type),
    isSelected: state.selected === key,
    onClick: () => setState({selected: key}),
  });

  const items: TreeListItemData[] = [
    {
      id: 'app',
      label: 'app',
      isExpanded: false,
      startContent: <Braces size={13} aria-hidden="true" />,
      children: [leaf('name', 'name'), leaf('locale', 'locale')],
    },
    {
      id: 'theme',
      label: 'theme',
      isExpanded: true,
      startContent: <Braces size={13} aria-hidden="true" />,
      children: [leaf('accent', 'accent'), leaf('radius', 'radius')],
    },
    {
      id: 'flags',
      label: 'flags',
      isExpanded: false,
      startContent: <Braces size={13} aria-hidden="true" />,
      children: [leaf('offline', 'offline'), leaf('shortcuts', 'shortcuts')],
    },
  ];

  return (
    <div className="mh-demo mh-demo-center">
      <DemoCard className="mh-demo-sheet mh-demo-tree" padding={0}>
        <div className="mh-demo-row mh-demo-between">
          <Heading level={2} accessibilityLevel={3} weight="bold">
            {isId ? 'Objek data' : 'Data object'}
          </Heading>
          <Badge variant="neutral" label="JSON" />
        </div>
        <div className="mh-demo-row mh-demo-tree-crumb">
          <span className="mh-demo-tree-dot" data-gallery-loop="branch" aria-hidden="true" />
          <Breadcrumbs variant="supporting" label={isId ? 'Jalur properti' : 'Property path'}>
            {active.path.map((part, i) => (
              <BreadcrumbItem key={part} isCurrent={i === active.path.length - 1}>
                {part}
              </BreadcrumbItem>
            ))}
          </Breadcrumbs>
        </div>
        <div className="mh-demo-tree-body">
          <div className="mh-demo-tree-list">
            <TreeList
              density="compact"
              variant="lineGuides"
              aria-label={isId ? 'Struktur objek' : 'Object tree'}
              items={items}
            />
          </div>
          <div className="mh-demo-tree-detail">
            <div className="mh-demo-row mh-demo-between">
              <Text size="xsm" color="secondary">
                {isId ? 'Tipe' : 'Type'}
              </Text>
              <Badge variant={active.type === 'boolean' ? 'info' : 'neutral'} label={active.type} />
            </div>
            <div className="mh-demo-stack-tight">
              <Text size="xsm" color="secondary">
                {isId ? 'Nilai' : 'Value'}
              </Text>
              <Code>{active.value}</Code>
            </div>
            <div className="mh-demo-tree-copy">
              <CopyButton
                size="sm"
                value={fullPath}
                label={isId ? 'Salin path' : 'Copy path'}
                copiedLabel={isId ? 'Disalin' : 'Copied'}
              />
            </div>
          </div>
        </div>
      </DemoCard>
    </div>
  );
}

export const exploreADataObject: GalleryDemoDefinition = {
  id: 'explore-a-data-object',
  collection: 'dev',
  title: {id: 'Jelajahi objek', en: 'Explore an object'},
  subtitle: {id: 'Buka node lalu salin path', en: 'Expand nodes and copy paths'},
  idea: {
    id: 'Penjelajah objek data bersarang dengan pohon node, jejak breadcrumb dan tombol salin path',
    en: 'A nested data object explorer with a collapsible tree, path breadcrumbs and path copy button',
  },
  components: ['tree-list', 'breadcrumbs', 'copy-button', 'code', 'badge', 'card'],
  loops: [
    {
      target: 'branch',
      duration: 3000,
      easing: 'ease-in-out',
      keyframes: [{opacity: 0.35}, {opacity: 1}, {opacity: 0.35}],
    },
  ],
  Demo: ExploreADataObjectDemo,
};
