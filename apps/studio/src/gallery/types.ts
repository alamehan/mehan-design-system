import type {ComponentType} from 'react';
import type {LucideIcon} from 'lucide-react';
import type {StudioLang} from '../studioState';

/** A short piece of copy in both Studio languages. */
export type Bilingual = Readonly<{id: string; en: string}>;

export type GalleryCollectionId =
  | 'forms'
  | 'work'
  | 'insights'
  | 'lifestyle'
  | 'creative'
  | 'home';

export interface GalleryCollection {
  id: GalleryCollectionId;
  label: Bilingual;
  icon: LucideIcon;
}

/**
 * One quiet, seamless preview loop. It runs only on visible preview cards,
 * only animates `transform` / `opacity`, and must start and end on the same
 * frame. `target` names elements marked `data-gallery-loop="<target>"`.
 */
export interface GalleryLoop {
  target: string;
  keyframes: Keyframe[];
  /** Milliseconds for one full cycle. */
  duration: number;
  /** Phase offset in milliseconds. */
  delay?: number;
  /** Extra phase offset per matched element, in milliseconds. */
  stagger?: number;
  easing?: string;
}

export interface GalleryDemoProps {
  /** `preview`: inert, scaled card thumbnail. `live`: interactive, 1:1 in the dialog. */
  mode: 'preview' | 'live';
  lang: StudioLang;
}

export interface GalleryDemo {
  /** Stable kebab-case id, also used as `data-demo-id`. */
  id: string;
  collection: GalleryCollectionId;
  /** Product name shown as the card and dialog title. */
  title: Bilingual;
  /** What the screen is for. */
  subtitle: Bilingual;
  /** One-line app idea pre-filled into the chat-AI prompt (no parentheses). */
  idea: Bilingual;
  /** Components-catalog specimen ids this demo is built from. */
  components: readonly string[];
  /** Card backdrop for each colour mode (any CSS `background` value). */
  scenery: Readonly<{light: string; dark: string}>;
  loops: readonly GalleryLoop[];
  Demo: ComponentType<GalleryDemoProps>;
}
