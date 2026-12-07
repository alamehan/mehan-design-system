/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export default {
  type: 'component',
  name: 'StudioShell',
  displayName: 'Studio Shell & Panel Toggle',
  import: '@mehan/astryx',
  category: 'Layout',
  keywords: [
    'studio shell',
    '100dvh',
    'zero outer scroll',
    'ide layout',
    'canvas shell',
    'panel toggle',
  ],
  props: [
    {
      name: 'children',
      type: 'React.ReactNode',
      description: 'Center canvas or primary stage container.',
      required: true,
    },
    {
      name: 'topbar',
      type: 'React.ReactNode',
      description: 'Single-row studio topbar slot (`<= 52px` height).',
    },
    {
      name: 'startRail',
      type: 'StudioShellPaneConfig',
      description: 'Collapsible left explorer/layers rail (`Mod+\\`, morphs into `Drawer` on `<768px`).',
    },
    {
      name: 'endInspector',
      type: 'StudioShellPaneConfig',
      description: 'Collapsible right properties inspector (morphs into `Drawer` on `<768px`).',
    },
    {
      name: 'statusBar',
      type: 'React.ReactNode',
      description: 'Optional slim bottom status or transport bar.',
    },
    {
      name: 'height',
      type: 'number | string',
      description: "Desktop locked shell height (`'100dvh'` full-screen or pixel height for embedded previews).",
      default: "'100dvh'",
    },
    {
      name: 'stagePadding',
      type: "'padded' | 'flush'",
      description: "Center stage padding strategy (`'padded'` adds `16px` breathing room and auto-collapses for a single `<CanvasStage>`; `'flush'` forces `0px` bleed).",
      default: "'padded'",
    },
    {
      name: 'hasPanelToggles',
      type: 'boolean',
      description: 'Automatically render built-in start/end `<PanelToggleButton>` controls in the studio topbar (`false` only when mounting custom toggles in `topbar`).',
      default: 'true',
    },
    {
      name: 'enableShortcuts',
      type: 'boolean',
      description: 'Registers `Mod+\\` start-rail toggle and `Escape` inspector close.',
      default: 'true',
    },
    {
      name: 'label',
      type: 'string',
      description: 'Accessible landmark label for the studio workspace.',
      default: "'Studio workspace'",
    },
  ],
  components: [
    {
      name: 'StudioShell',
      description: 'Zero-outer-scroll `100dvh` flex-chain studio frame releasing automatically at `<768px` width, `<=559px` height (`200%` zoom), and print.',
      props: [
        {name: 'children', type: 'React.ReactNode', required: true, description: 'Center stage.'},
        {name: 'topbar', type: 'React.ReactNode', description: 'Topbar slot.'},
        {name: 'startRail', type: 'StudioShellPaneConfig', description: 'Left rail.'},
        {name: 'endInspector', type: 'StudioShellPaneConfig', description: 'Right inspector.'},
        {name: 'statusBar', type: 'React.ReactNode', description: 'Bottom status strip.'},
        {name: 'height', type: 'number | string', default: "'100dvh'", description: 'Desktop height (`100dvh` default).'},
        {name: 'stagePadding', type: "'padded' | 'flush'", default: "'padded'", description: 'Center stage padding mode.'},
        {name: 'hasPanelToggles', type: 'boolean', default: 'true', description: 'Render built-in start/end PanelToggleButtons in topbar.'},
        {name: 'enableShortcuts', type: 'boolean', default: 'true', description: 'Registers Mod+\\ and Escape shortcuts.'},
        {name: 'label', type: 'string', default: "'Studio workspace'", description: 'Accessible landmark label.'},
      ],
    },
    {
      name: 'PanelToggleButton',
      description: 'Strictly neutral `variant="ghost"` rail toggle button so chrome toggles never compete with primary task CTAs.',
      props: [
        {name: 'side', type: "'start' | 'end'", default: "'start'", description: 'Controlled panel edge.'},
        {name: 'isOpen', type: 'boolean', required: true, description: 'Open state.'},
        {name: 'label', type: 'string', required: true, description: 'Accessible button label.'},
        {name: 'onToggle', type: '() => void', required: true, description: 'Toggle callback.'},
        {name: 'size', type: "'sm' | 'md'", default: "'sm'", description: 'Button size.'},
      ],
    },
  ],
  usage: {
    description:
      'Full-viewport (`100dvh`) zero-outer-scroll creative/IDE shell (`StudioShell` + `PanelToggleButton`) built on pure flex `min-height: 0` chains — never brittle `calc(100dvh - 56px)` math — with automatic Law U2 scroll release on mobile and 200% browser zoom.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Use `StudioShell` for full-viewport editors, vector/3D canvases, and multi-rail IDEs where each rail scrolls independently while outer window scroll stays `0px`.',
      },
      {
        guidance: false,
        description:
          'Hardcode `height: calc(100dvh - 56px)` or `100vh` on panes; let `StudioShell` manage `flex: 1; min-height: 0` and release cleanly at `<= 559px` height.',
      },
    ],
  },
};
