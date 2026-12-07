/** @type {import('@astryxdesign/cli/authoring').AstryxIntegration} */
export default {
  providerId: 'mehan',
  themes: './themes',
  components: './src/components',
  templates: './blocks',
  docs: './docs',
  logo: {
    light: './assets/logo-light.svg',
    dark: './assets/logo-dark.svg',
  },
  agentDocs: {
    append: [
      'Mehan (@mehan/astryx) extends Meta Astryx with 7-role OKLCH themes, ChoiceTiles, EmptyScene, ConfirmDialog, StudioShell, WorkspaceLayout, hooks, and @mehan/astryx/eslint.',
      'Read guides first: `astryx docs mehan-design-rules`, `mehan-ux-complexity`, `mehan-copy-and-states`, `mehan-ergonomics-and-motion`, `mehan-forms-and-i18n`, `mehan-page-archetypes`, `mehan-runtime-hooks`.',
      'Product Identity Lock: never embed the Studio 12-theme picker or "M" monogram in apps; build custom widgets strictly from Mehan 7-role surface tokens.',
    ],
  },
};
