/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export default {
  type: 'component',
  name: 'ChoiceTiles',
  displayName: 'Choice Tiles',
  import: '@mehan/astryx',
  category: 'Form Controls',
  keywords: [
    'choice tiles',
    'visual radio',
    'card radio',
    'visual form',
    'visual tile',
    'material gem',
    'mode selector',
  ],
  props: [
    {
      name: 'label',
      type: 'string',
      description: 'Accessible label for the radio tile group.',
      required: true,
    },
    {
      name: 'isLabelHidden',
      type: 'boolean',
      description: 'Hides the visible group heading while retaining `aria-label` on `role="radiogroup"`.',
      default: 'false',
    },
    {
      name: 'value',
      type: 'string',
      description: 'Controlled selected option value.',
      required: true,
    },
    {
      name: 'onChange',
      type: '(nextValue: string) => void',
      description: 'Called when the user selects a tile via pointer or roving arrow keys.',
      required: true,
    },
    {
      name: 'options',
      type: 'readonly ChoiceTileOption[]',
      description: 'Tile definitions (`{ value, label, description?, badge?, visual?, isDisabled? }`).',
      required: true,
    },
    {
      name: 'columns',
      type: "1 | 2 | 3 | 4 | 'auto'",
      description: 'Desktop grid column count (automatically adapts on narrow mobile viewports).',
      default: '2',
    },
    {
      name: 'density',
      type: "'standard' | 'compact'",
      description: 'Tile padding rhythm.',
      default: "'standard'",
    },
    {
      name: 'isDisabled',
      type: 'boolean',
      description: 'Disables all tiles in the group.',
      default: 'false',
    },
  ],
  components: [
    {
      name: 'ChoiceTiles',
      description: 'Calm monochrome-to-primary radio tile group (`role="radiogroup"`) with roving arrow keys.',
      props: [
        {name: 'label', type: 'string', required: true, description: 'Accessible group label.'},
        {name: 'isLabelHidden', type: 'boolean', default: 'false', description: 'Hide visible heading.'},
        {name: 'value', type: 'string', required: true, description: 'Selected option value.'},
        {name: 'onChange', type: '(nextValue: string) => void', required: true, description: 'Selection handler.'},
        {name: 'options', type: 'readonly ChoiceTileOption[]', required: true, description: 'Tile items.'},
        {name: 'columns', type: "1 | 2 | 3 | 4 | 'auto'", default: '2', description: 'Grid columns.'},
        {name: 'density', type: "'standard' | 'compact'", default: "'standard'", description: 'Tile padding rhythm.'},
        {name: 'isDisabled', type: 'boolean', default: 'false', description: 'Disables all tiles.'},
      ],
    },
    {
      name: 'VisualTile',
      description: 'Calm 88x44 `currentColor` schematic preview SVG that lights up in brand accent only when selected.',
      props: [
        {name: 'preset', type: "'split' | 'grid' | 'stack' | 'canvas' | 'cards'", description: 'Built-in schematic.'},
        {name: 'children', type: 'React.ReactNode', description: 'Custom SVG nodes inside viewBox 0 0 88 44.'},
      ],
    },
    {
      name: 'MaterialGem',
      description: '22px 3D specular material sphere (`gloss | matte | metallic`) for finish or mood tiles.',
      props: [
        {name: 'color', type: 'string', required: true, description: 'CSS color value.'},
        {name: 'finish', type: "'gloss' | 'matte' | 'metallic'", description: 'Specular finish.'},
        {name: 'size', type: "'sm' | 'md' | 'lg'", description: 'Sphere size.'},
      ],
    },
  ],
  usage: {
    description:
      'Calm monochrome-to-primary visual radio tiles (`ChoiceTiles`, `VisualTile`, `MaterialGem`) keeping unselected options quietly neutral while illuminating only the active choice in brand accent.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Pair `ChoiceTiles` with `VisualTile` (`currentColor`) or `MaterialGem` for 2-6 spatial, layout, or material options so users recognize choices visually in under a second.',
      },
      {
        guidance: false,
        description:
          'Paint every unselected tile in saturated multi-hue colors; reserve brand accent exclusively for the active `aria-checked="true"` tile.',
      },
    ],
  },
};
