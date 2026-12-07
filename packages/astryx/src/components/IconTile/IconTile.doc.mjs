/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export default {
  type: 'component',
  name: 'IconTile',
  displayName: '2.5D Icon Tile',
  import: '@mehan/astryx',
  category: 'Content',
  keywords: [
    'icon tile',
    'brand emblem',
    'app icon',
    'feature icon',
    '2.5d icon',
    'tactile badge',
  ],
  props: [
    {
      name: 'svg',
      type: 'string',
      description: 'Optional custom 2.5D `<svg>` markup with deterministically scoped gradient/keyframe IDs.',
    },
    {
      name: 'children',
      type: 'React.ReactNode',
      description: 'React icon or `<svg>` element rendered inside the tactile rounded tile.',
    },
    {
      name: 'label',
      type: 'string',
      description: 'Accessible `role="img"` label when standalone; omit when decorative beside text.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg' | 'xl'",
      description: 'Tile dimension (`32px`, `40px`, `52px`, or `64px`).',
      default: "'md'",
    },
    {
      name: 'tone',
      type: "'accent' | 'surface' | 'neutral' | 'success' | 'warning' | 'danger'",
      description: 'Tactile surface material and 3D lip tone.',
      default: "'accent'",
    },
    {
      name: 'motion',
      type: "'still' | 'hover' | 'loop'",
      description: 'Kinetic behavior (`sm` 32px topbar tiles default to `hover` so persistent chrome stays calm at rest).',
    },
  ],
  usage: {
    description:
      'Tactile 2.5D rounded emblem container (`32px..64px`) with 3D lip depth, deterministic SVG gradient scoping, and calm-at-rest topbar motion discipline.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Keep persistent `32px` (`size="sm"`) topbar emblems static at rest (`motion="hover"`), reserving ambient `motion="loop"` for `>= 40px` showcase or onboarding cards.',
      },
      {
        guidance: false,
        description:
          'Render single-letter `<text>` monograms (such as `"M"` or `"A"`) inside brand tiles; forge domain-recognizable geometric silhouettes or pair crisp vector icons instead.',
      },
    ],
  },
};
