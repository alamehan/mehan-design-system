/** @type {import('@astryxdesign/cli/authoring').ComponentDoc} */
export default {
  type: 'component',
  name: 'ModalVignette',
  displayName: 'Modal Vignette & Confirm Dialog',
  import: '@mehan/astryx',
  category: 'Overlay',
  keywords: [
    'confirm dialog',
    'alert dialog',
    'modal vignette',
    'destructive confirmation',
    'reset confirmation',
    'consequence dialog',
  ],
  props: [
    {
      name: 'kind',
      type: "'reset' | 'replace' | 'restore' | 'delete'",
      description: 'Consequence vignette beat rendered at the top of the confirmation surface.',
      default: "'reset'",
    },
  ],
  components: [
    {
      name: 'ModalVignette',
      description: 'Floating 2.5D consequence vignette (`reset | replace | restore | delete`, `viewBox="0 0 480 168"`).',
      props: [
        {name: 'kind', type: "'reset' | 'replace' | 'restore' | 'delete'", description: 'Consequence beat.'},
      ],
    },
    {
      name: 'ConfirmDialog',
      description: 'Consequence `alertdialog` built on Meta Astryx `Dialog` (`purpose="form"`) with 2.5D vignette, no `X` button, and `Cancel` initial focus.',
      props: [
        {name: 'isOpen', type: 'boolean', required: true, description: 'Open state.'},
        {name: 'onOpenChange', type: '(isOpen: boolean) => void', required: true, description: 'Cancel / Escape handler.'},
        {name: 'title', type: 'string', required: true, description: 'Specific consequence question.'},
        {name: 'description', type: 'string', required: true, description: 'Clear consequence explanation.'},
        {name: 'actionLabel', type: 'string', required: true, description: 'Verb-first action label (never Yes/OK).'},
        {name: 'cancelLabel', type: 'string', default: "'Cancel'", description: 'Cancel label (auto-focused).'},
        {name: 'actionVariant', type: "'destructive' | 'primary'", default: "'destructive'", description: 'Action button variant.'},
        {name: 'kind', type: "'reset' | 'replace' | 'restore' | 'delete'", description: 'Optional explicit vignette kind.'},
        {name: 'isActionLoading', type: 'boolean', default: 'false', description: 'Show loading spinner on action button.'},
        {name: 'isInline', type: 'boolean', default: 'false', description: 'Render inline as role="group" for specimen previews.'},
        {name: 'width', type: 'number | string', default: '420', description: 'Preferred dialog width.'},
        {name: 'onAction', type: '() => void', required: true, description: 'Confirm callback.'},
      ],
    },
  ],
  usage: {
    description:
      'Role-based consequence confirmation (`ConfirmDialog` + `ModalVignette`) pairing a calm 2.5D visual cue (`reset`, `replace`, `restore`, `delete`) with `role="alertdialog"`, backdrop-click prevention, no header `X` button, and `Cancel` initial focus.',
    bestPractices: [
      {
        guidance: true,
        description:
          'Name the exact verb and resource in both `title` and `actionLabel` (e.g. `Delete production token?` -> `Delete token`), and omit header `X` buttons on `alertdialog` confirmations.',
      },
      {
        guidance: false,
        description:
          'Use vague `Yes / No` buttons or allow accidental backdrop clicks to dismiss an `alertdialog` confirmation.',
      },
    ],
  },
};
