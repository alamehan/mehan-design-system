/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export default {
  type: 'component',
  name: 'EmptyScene',
  displayName: 'Empty Scene & Two-Tier Empty State',
  import: '@mehan/astryx',
  category: 'Content',
  keywords: [
    'empty state',
    'empty scene',
    '2.5d vignette',
    'blank slate',
    'no results',
    'onboarding empty',
  ],
  props: [
    {
      name: 'preset',
      type: "'workbench' | 'canvas' | 'document' | 'atlas' | 'media' | 'vault'",
      description: 'Built-in token-pure floating 2.5D vignette preset.',
      default: "'workbench'",
    },
    {
      name: 'svg',
      type: 'string',
      description: 'Optional custom `<svg viewBox="0 0 480 240">` validated against `SG1–SG7`.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      description: 'Rendered scene width (`168px`, `224px`, or `268px`).',
      default: "'md'",
    },
  ],
  components: [
    {
      name: 'EmptyScene',
      description: 'Pure floating 2.5D empty-state vignette (`viewBox="0 0 480 240"`) driven by `--mehan-scene-*` tokens.',
      props: [
        {name: 'preset', type: "'workbench' | 'canvas' | 'document' | 'atlas' | 'media' | 'vault'", description: 'Scene preset.'},
        {name: 'svg', type: 'string', description: 'Custom SG1-SG7 validated SVG markup.'},
        {name: 'size', type: "'sm' | 'md' | 'lg'", description: 'Vignette width.'},
      ],
    },
    {
      name: 'MehanEmptyState',
      description: 'Two-tier (`hero` | `compact`) borderless empty state enforcing the `<= 2`-control `SplitButton` action bar law.',
      props: [
        {name: 'title', type: 'string', required: true, description: 'Sentence-case headline (2-6 words).'},
        {name: 'description', type: 'string', description: 'Single calm explanatory sentence.'},
        {name: 'tier', type: "'hero' | 'compact'", default: "'hero'", description: 'Hero 2.5D vignette or compact inline tray.'},
        {name: 'scene', type: "'workbench' | 'canvas' | 'document' | 'atlas' | 'media' | 'vault'", default: "'workbench'", description: 'Hero 2.5D preset.'},
        {name: 'customSceneSvg', type: 'string', description: 'Optional custom SG1-SG7 validated 2.5D SVG string.'},
        {name: 'icon', type: 'React.ReactNode', description: 'Optional compact icon when tier is compact.'},
        {name: 'primaryAction', type: 'EmptyStatePrimaryAction', description: 'Primary verb-first CTA.'},
        {name: 'secondaryAction', type: 'EmptyStateSecondaryAction', description: 'Optional second control or SplitButton overflow.'},
        {name: 'actions', type: 'React.ReactNode', description: 'Optional custom action cluster (keep to <= 2 controls).'},
      ],
    },
  ],
  usage: {
    description:
      'Pure floating 2.5D empty-state vignettes (`EmptyScene`) and two-tier empty states (`MehanEmptyState`) with zero stage baseplate rectangles, zero non-dropzone dashed borders, and at most 2 top-level action controls.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Keep empty-state actions to at most 2 top-level controls; group multiple sample or import presets inside `secondaryAction.items` (`SplitButton variant="secondary"`).',
      },
      {
        guidance: false,
        description:
          'Wrap read-only empty states in `1px dashed` boxes (reserve dashed borders strictly for file dropzones) or place wide wallpaper baseplate `<rect>` backdrops behind the 2.5D scene.',
      },
    ],
  },
};
