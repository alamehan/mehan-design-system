import {
  ChartNoAxesCombined,
  Headphones,
  House,
  PanelsTopLeft,
  PenTool,
  SquareCheck,
} from 'lucide-react';
import {ambientMixer} from './demos/ambientMixer';
import {leaveApprovals} from './demos/leaveApprovals';
import {pendantLight} from './demos/pendantLight';
import {projectSetup} from './demos/projectSetup';
import {salesAnalytics} from './demos/salesAnalytics';
import {wallpaperStudio} from './demos/wallpaperStudio';
import type {GalleryCollection, GalleryDemo} from './types';

export const GALLERY_COLLECTIONS: readonly GalleryCollection[] = [
  {id: 'forms', label: {id: 'Bentuk visual', en: 'Visual forms'}, icon: PanelsTopLeft},
  {id: 'work', label: {id: 'Produktivitas', en: 'Productivity'}, icon: SquareCheck},
  {id: 'insights', label: {id: 'Wawasan', en: 'Insights'}, icon: ChartNoAxesCombined},
  {id: 'lifestyle', label: {id: 'Gaya hidup', en: 'Lifestyle'}, icon: Headphones},
  {id: 'creative', label: {id: 'Alat kreatif', en: 'Creative tools'}, icon: PenTool},
  {id: 'home', label: {id: 'Rumah pintar', en: 'Smart home'}, icon: House},
];

/**
 * Opening order of the gallery. Neighbouring pairs share a column (top / bottom
 * row), so alternate light and dark, dense and airy compositions.
 */
export const GALLERY_DEMOS: readonly GalleryDemo[] = [
  // Cells fill (2c + row), so even indexes form the top row and odd ones the bottom:
  // each row holds one night scene between two light ones.
  projectSetup,
  salesAnalytics,
  ambientMixer,
  wallpaperStudio,
  leaveApprovals,
  pendantLight,
];

/** Display names for catalog specimens whose id is not the component name. */
const SPECIMEN_LABELS: Readonly<Record<string, string>> = {
  'choice-tiles': 'ChoiceTiles',
  'empty-scene': 'MehanEmptyState',
};

/** Component name shown on a demo's specimen token. */
export function specimenLabel(id: string): string {
  return (
    SPECIMEN_LABELS[id] ??
    id
      .split('-')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join('')
  );
}
