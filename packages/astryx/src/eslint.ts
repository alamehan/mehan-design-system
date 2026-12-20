/**
 * Zero-dependency ESLint v9 Flat-Config Compliance Plugin (`@mehan/astryx/eslint`).
 *
 * Prevents common AI & developer regressions in downstream React/JSX repositories:
 * 1. `no-raw-controls`: zero-tolerance component governance flagging raw HTML interactive
 *    elements (`button`, `input`, `select`, `textarea`, `details`, `dialog`, `progress`,
 *    `meter`, bare `table`) and native-popup `<TextInput type="date|color|range|number">`,
 *    with prescriptive 1:1 component routing and explicit `data-mehan-custom="..."` support
 *    for genuinely new token-composed domain anatomy.
 * 2. `no-calc-viewport-offset`: flags brittle `calc(100dvh - ...)` / `100vh` strings in favor
 *    of `StudioShell` / `WorkspaceLayout` flex `min-height: 0` chains.
 * 3. `no-dashed-empty-state`: flags `1px dashed` / `borderStyle: 'dashed'` on non-dropzone
 *    empty states.
 * 4. `ux-copy-governance`: enforces Mehan's Practical UX & Interface Writing rules
 *    (bans vague button labels like `Submit`/`OK`/`Yes`/`No`, requires accessible field
 *    labels, bans lazy/echo placeholders like `Enter text`/`Type here`, and requires
 *    concrete example placeholders on blank free-text `<TextInput>` / `<TextArea>`).
 */

export interface EslintAstNode {
  readonly type: string;
  readonly [key: string]: unknown;
}

export interface EslintRuleContext {
  report: (descriptor: {
    node: EslintAstNode;
    messageId: string;
    data?: Record<string, string>;
  }) => void;
}

export interface EslintRuleModule {
  meta: {
    type: 'problem' | 'suggestion';
    docs: {
      description: string;
    };
    messages: Record<string, string>;
    schema: readonly unknown[];
  };
  create: (context: EslintRuleContext) => Record<string, (node: EslintAstNode) => void>;
}

const RAW_HTML_CONTROLS = new Set([
  'button',
  'input',
  'select',
  'textarea',
  'details',
  'dialog',
  'progress',
  'meter',
  'table',
]);

const NATIVE_POPUP_TEXTINPUT_TYPES: Record<string, string> = {
  date: '<DateInput>',
  'datetime-local': '<DateTimeInput>',
  time: '<TimeInput>',
  color: '<ColorPicker> or <ColorWell>',
  range: '<PrecisionSlider> or <Slider>',
  number: '<NumberInput>',
};

const TAG_ROUTING_HINT: Record<string, string> = {
  button:
    'Use <Button>, <IconButton>, <ToggleButton>, <SplitButton>, <Switch>, <ChoiceTiles>, or <SegmentedControl> (or declare data-mehan-custom="<reason>" for bespoke token-derived widgets).',
  input:
    'Use <TextInput>, <NumberInput>, <CheckboxInput>, <RadioList>, <PrecisionSlider>, <DateInput>, <ColorPicker>, or <FileInput> (or an official .mh-*/.mehan-* class).',
  select:
    'Raw <select> opens a stiff native OS dropdown. Use <SegmentedControl> (2-4 short text modes), <ChoiceTiles> (2-6 spatial/visual options), or <Selector placement="below"> (5+ or conceptual options).',
  textarea:
    'Use <TextArea>, <CodeEditor>, or <MarkdownEditor> from @astryxdesign/core / @mehan/astryx.',
  details:
    'Use <Collapsible> from @astryxdesign/core (or <details className="mh-disclosure"> in Portable mode).',
  dialog:
    'Use <Dialog>, <Drawer>, or <ConfirmDialog> from @astryxdesign/core / @mehan/astryx.',
  progress:
    'Use <ProgressBar> from @astryxdesign/core instead of a raw browser <progress> element.',
  meter:
    'Use <ProgressBar>, <Gauge>, or <ActivityRing> instead of a raw browser <meter> element.',
  table:
    'Use <Table> from @astryxdesign/core wrapped in .mehan-table-scroll (or <table className="mh-table|mehan-sr-only">).',
};

function collectExprStrings(node: EslintAstNode | null | undefined, out: string[]): void {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'Literal' && typeof node.value === 'string') {
    out.push(node.value);
    return;
  }
  if (node.type === 'TemplateLiteral') {
    const quasis = Array.isArray(node.quasis) ? (node.quasis as EslintAstNode[]) : [];
    for (const q of quasis) {
      const val = q.value as {cooked?: string; raw?: string} | undefined;
      if (typeof val?.cooked === 'string') out.push(val.cooked);
      else if (typeof val?.raw === 'string') out.push(val.raw);
    }
    const exprs = Array.isArray(node.expressions) ? (node.expressions as EslintAstNode[]) : [];
    for (const ex of exprs) collectExprStrings(ex, out);
    return;
  }
  if (node.type === 'ConditionalExpression') {
    collectExprStrings(node.consequent as EslintAstNode, out);
    collectExprStrings(node.alternate as EslintAstNode, out);
    return;
  }
  if (node.type === 'LogicalExpression' || node.type === 'BinaryExpression') {
    collectExprStrings(node.left as EslintAstNode, out);
    collectExprStrings(node.right as EslintAstNode, out);
    return;
  }
  if (node.type === 'CallExpression' && Array.isArray(node.arguments)) {
    for (const arg of node.arguments as EslintAstNode[]) {
      collectExprStrings(arg, out);
    }
    return;
  }
  if (node.type === 'ArrayExpression' && Array.isArray(node.elements)) {
    for (const el of node.elements as EslintAstNode[]) {
      collectExprStrings(el, out);
    }
    return;
  }
  if (node.type === 'ObjectExpression' && Array.isArray(node.properties)) {
    for (const prop of node.properties as EslintAstNode[]) {
      const key = prop.key as EslintAstNode | undefined;
      if (key?.type === 'Literal' && typeof key.value === 'string') out.push(key.value);
      else if (key?.type === 'Identifier' && typeof key.name === 'string') out.push(key.name);
    }
  }
}

function readJsxAttrMap(openingNode: EslintAstNode): Map<string, string | true> {
  const attrs = Array.isArray(openingNode.attributes)
    ? (openingNode.attributes as EslintAstNode[])
    : [];
  const map = new Map<string, string | true>();
  for (const attr of attrs) {
    if (attr?.type !== 'JSXAttribute') continue;
    const nameNode = attr.name as EslintAstNode | undefined;
    const attrName = typeof nameNode?.name === 'string' ? nameNode.name : '';
    if (!attrName) continue;
    const valNode = attr.value as EslintAstNode | null | undefined;
    if (!valNode) {
      map.set(attrName, true);
    } else if (valNode.type === 'Literal' && typeof valNode.value === 'string') {
      map.set(attrName, valNode.value);
    } else if (valNode.type === 'JSXExpressionContainer') {
      const parts: string[] = [];
      collectExprStrings(valNode.expression as EslintAstNode | undefined, parts);
      map.set(attrName, parts.length > 0 ? parts.join(' ') : '__expr__');
    } else {
      map.set(attrName, '__expr__');
    }
  }
  return map;
}

export const noRawControlsRule: EslintRuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce zero-tolerance component governance: require official @astryxdesign/core / @mehan/astryx primitives (or explicit token-derived data-mehan-custom primitives) instead of raw HTML controls or native-popup TextInput types.',
    },
    messages: {
      rawControl:
        'Raw <{{tag}}> violates Strict Component Governance. {{hint}}',
      nativeTextInputType:
        '<TextInput type="{{inputType}}"> falls back to stiff native browser UI. Use {{replacement}} instead.',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const nameNode = node.name as EslintAstNode | undefined;
        if (nameNode?.type !== 'JSXIdentifier') return;
        const tag = String(nameNode.name ?? '');

        if (tag === 'TextInput') {
          const attrs = readJsxAttrMap(node);
          const rawType = attrs.get('type');
          if (typeof rawType === 'string') {
            const norm = rawType.trim().toLowerCase();
            const replacement = NATIVE_POPUP_TEXTINPUT_TYPES[norm];
            if (replacement) {
              context.report({
                node,
                messageId: 'nativeTextInputType',
                data: {inputType: norm, replacement},
              });
            }
          }
          return;
        }

        if (!RAW_HTML_CONTROLS.has(tag)) return;

        const attrs = readJsxAttrMap(node);
        if (attrs.has('hidden')) return;

        // React/JSX strictly forbids native <select> unconditionally (use <Selector placement="below">)
        if (tag === 'select') {
          context.report({
            node,
            messageId: 'rawControl',
            data: {tag, hint: TAG_ROUTING_HINT.select},
          });
          return;
        }

        // Explicit foundation-sealed custom domain primitive exemption (requires non-empty reason)
        const customAttr = attrs.get('data-mehan-custom') ?? attrs.get('data-mh-custom');
        if (typeof customAttr === 'string' && customAttr !== '__expr__' && customAttr.trim().length > 0) {
          return;
        }

        if (tag === 'input' && (attrs.get('type') === 'hidden' || attrs.get('type') === 'file')) {
          if (attrs.get('type') === 'hidden') return;
          const fileCls = attrs.get('className') ?? attrs.get('class');
          if (
            attrs.has('style') ||
            attrs.has('ref') ||
            (typeof fileCls === 'string' && /\b(?:sr-only|mehan-sr-only|mh-sr-only)\b/.test(fileCls))
          ) {
            return;
          }
        }

        const cls = attrs.get('className') ?? attrs.get('class');
        const clsStr = typeof cls === 'string' && cls !== '__expr__' ? cls : '';

        if (tag === 'table') {
          if (/\b(?:mh-table|mehan-sr-only|mh-sr-only|astryx-table)\b/.test(clsStr)) {
            return;
          }
          context.report({
            node,
            messageId: 'rawControl',
            data: {tag, hint: TAG_ROUTING_HINT.table},
          });
          return;
        }

        if (tag === 'details') {
          if (/\bmh-disclosure\b/.test(clsStr)) return;
          context.report({
            node,
            messageId: 'rawControl',
            data: {tag, hint: TAG_ROUTING_HINT.details},
          });
          return;
        }

        if (tag === 'dialog') {
          if (/\b(?:mh-modal|mh-drawer|mh-cmd-palette|mehan-|astryx-)\b/.test(clsStr)) return;
          context.report({
            node,
            messageId: 'rawControl',
            data: {tag, hint: TAG_ROUTING_HINT.dialog},
          });
          return;
        }

        if (tag === 'progress' || tag === 'meter') {
          context.report({
            node,
            messageId: 'rawControl',
            data: {tag, hint: TAG_ROUTING_HINT[tag]},
          });
          return;
        }

        if (/\b(?:mh-|mehan-|astryx-)/.test(clsStr)) {
          return;
        }

        context.report({
          node,
          messageId: 'rawControl',
          data: {
            tag,
            hint: TAG_ROUTING_HINT[tag] ?? 'Use an official @astryxdesign/core or @mehan/astryx component.',
          },
        });
      },
    };
  },
};

const CALC_VIEWPORT_RE = /\bcalc\(\s*100d?vh\s*-\s*\d+/i;
const RAW_100VH_RE = /(?:^|[\s:;])100vh(?=$|[\s;!])/;

export const noCalcViewportOffsetRule: EslintRuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Forbid brittle calc(100dvh - Npx) and raw 100vh offsets; use StudioShell or WorkspaceLayout flex min-height: 0 chains.',
    },
    messages: {
      calcViewport:
        'Avoid "{{text}}". Use <StudioShell /> or <WorkspaceLayout /> with flex: 1 and min-height: 0 so mobile toolbars and 200% browser zoom never clip content.',
    },
    schema: [],
  },
  create(context) {
    const checkText = (node: EslintAstNode, raw: string) => {
      if (CALC_VIEWPORT_RE.test(raw) || RAW_100VH_RE.test(raw)) {
        context.report({
          node,
          messageId: 'calcViewport',
          data: {text: raw.trim().slice(0, 48)},
        });
      }
    };
    return {
      Literal(node) {
        if (typeof node.value === 'string') {
          checkText(node, node.value);
        }
      },
      TemplateElement(node) {
        const val = node.value as {raw?: string} | undefined;
        if (typeof val?.raw === 'string') {
          checkText(node, val.raw);
        }
      },
    };
  },
};

const DASHED_BORDER_RE = /\b\d+(?:\.\d+)?px\s+dashed\b/i;
const DROPZONE_EXEMPT_RE = /\b(?:drop[-_]?zone|file[-_]?drop|upload[-_]?zone|divider)\b/i;

function isDropzoneContext(node: EslintAstNode, rawText = ''): boolean {
  if (DROPZONE_EXEMPT_RE.test(rawText)) return true;
  const seen = new Set<EslintAstNode>();
  let cur: EslintAstNode | undefined = node;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    if (cur.type === 'JSXOpeningElement') {
      const attrs = readJsxAttrMap(cur);
      const cls = `${attrs.get('className') ?? ''} ${attrs.get('class') ?? ''} ${attrs.get('id') ?? ''} ${attrs.get('data-testid') ?? ''}`;
      if (DROPZONE_EXEMPT_RE.test(cls)) return true;
    } else if (cur.type === 'JSXElement') {
      const opening = cur.openingElement as EslintAstNode | undefined;
      if (opening) {
        const attrs = readJsxAttrMap(opening);
        const cls = `${attrs.get('className') ?? ''} ${attrs.get('class') ?? ''} ${attrs.get('id') ?? ''}`;
        if (DROPZONE_EXEMPT_RE.test(cls)) return true;
      }
    } else if (cur.type === 'VariableDeclarator' || cur.type === 'Property') {
      const idNode = (cur.id ?? cur.key) as EslintAstNode | undefined;
      const ident =
        typeof idNode?.name === 'string'
          ? idNode.name
          : typeof idNode?.value === 'string'
            ? idNode.value
            : '';
      if (DROPZONE_EXEMPT_RE.test(ident)) return true;
    }
    cur = cur.parent as EslintAstNode | undefined;
  }
  return false;
}

export const noDashedEmptyStateRule: EslintRuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'Reserve dashed borders strictly for file dropzones; use borderless MehanEmptyState / EmptyScene for empty states.',
    },
    messages: {
      dashedEmpty:
        'Do not style non-dropzone surfaces with dashed borders ("{{text}}"). Use <MehanEmptyState /> or <EmptyScene /> instead, reserving dashed perimeters strictly for active file dropzones.',
    },
    schema: [],
  },
  create(context) {
    const checkText = (node: EslintAstNode, raw: string) => {
      if (DASHED_BORDER_RE.test(raw) && !isDropzoneContext(node, raw)) {
        context.report({
          node,
          messageId: 'dashedEmpty',
          data: {text: raw.trim().slice(0, 48)},
        });
      }
    };
    return {
      Literal(node) {
        if (typeof node.value === 'string') {
          checkText(node, node.value);
        }
      },
      TemplateElement(node) {
        const val = node.value as {raw?: string} | undefined;
        if (typeof val?.raw === 'string') {
          checkText(node, val.raw);
        }
      },
      Property(node) {
        const keyNode = node.key as EslintAstNode | undefined;
        const valNode = node.value as EslintAstNode | undefined;
        const keyName =
          keyNode?.type === 'Identifier'
            ? String(keyNode.name ?? '')
            : keyNode?.type === 'Literal'
              ? String(keyNode.value ?? '')
              : '';
        if (
          keyName === 'borderStyle' &&
          valNode?.type === 'Literal' &&
          valNode.value === 'dashed' &&
          !isDropzoneContext(node)
        ) {
          context.report({
            node,
            messageId: 'dashedEmpty',
            data: {text: "borderStyle: 'dashed'"},
          });
        }
      },
    };
  },
};

const BANNED_VAGUE_BUTTON_LABEL_RE =
  /^(?:submit|ok|okay|yes|no|proceed|process|oke|ya|tidak)$/i;
const LAZY_PLACEHOLDER_RE =
  /^(?:enter\s+(?:text|value|here|name|email|title)|type\s+(?:here|something|text)|input\s+(?:here|text|value)|write\s+here|masukkan\s+(?:teks|nilai|data|nama|email|di\s+sini)|ketik\s+(?:di\s+sini|sesuatu)|isi\s+di\s+sini|\.{2,}|-+)$/i;

function hasJsxSpreadAttribute(openingNode: EslintAstNode): boolean {
  const attrs = Array.isArray(openingNode.attributes)
    ? (openingNode.attributes as EslintAstNode[])
    : [];
  return attrs.some(attr => attr?.type === 'JSXSpreadAttribute');
}

function getLiteralJsxAttr(
  openingNode: EslintAstNode,
  attrName: string,
): string | null {
  const attrs = Array.isArray(openingNode.attributes)
    ? (openingNode.attributes as EslintAstNode[])
    : [];
  for (const attr of attrs) {
    if (attr?.type !== 'JSXAttribute') continue;
    const nameNode = attr.name as EslintAstNode | undefined;
    if (nameNode?.name !== attrName) continue;
    const valNode = attr.value as EslintAstNode | null | undefined;
    if (valNode?.type === 'Literal' && typeof valNode.value === 'string') {
      return valNode.value;
    }
    if (
      valNode?.type === 'JSXExpressionContainer' &&
      (valNode.expression as EslintAstNode | undefined)?.type === 'Literal' &&
      typeof (valNode.expression as EslintAstNode).value === 'string'
    ) {
      return String((valNode.expression as EslintAstNode).value);
    }
  }
  return null;
}

function isSpecimenContext(node: EslintAstNode): boolean {
  const seen = new Set<EslintAstNode>();
  let cur: EslintAstNode | undefined = node;
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const opening =
      cur.type === 'JSXOpeningElement'
        ? cur
        : cur.type === 'JSXElement'
          ? (cur.openingElement as EslintAstNode | undefined)
          : undefined;
    if (opening) {
      const attrs = readJsxAttrMap(opening);
      if (attrs.has('data-mehan-specimen') || attrs.has('data-mh-specimen')) {
        return true;
      }
    }
    cur = cur.parent as EslintAstNode | undefined;
  }
  return false;
}

function isTruthyJsxBoolAttr(openingNode: EslintAstNode, attrName: string): boolean {
  const attrs = Array.isArray(openingNode.attributes)
    ? (openingNode.attributes as EslintAstNode[])
    : [];
  for (const attr of attrs) {
    if (attr?.type !== 'JSXAttribute') continue;
    const nameNode = attr.name as EslintAstNode | undefined;
    if (nameNode?.name !== attrName) continue;
    const valNode = attr.value as EslintAstNode | null | undefined;
    if (!valNode) return true;
    if (valNode.type === 'JSXExpressionContainer') {
      const expr = valNode.expression as EslintAstNode | undefined;
      if (expr?.type === 'Literal' && expr.value === false) return false;
    }
    return true;
  }
  return false;
}

export const uxCopyGovernanceRule: EslintRuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce Mehan Practical UX & Interface Writing rules on Button, TextInput, and TextArea (accessible labels, concrete non-echo placeholders on blank free-text fields, and specific Verb + Noun button labels).',
    },
    messages: {
      vagueButtonLabel:
        'Vague button label "{{label}}" violates Mehan UX Writing. Use a specific Verb + Noun label in Sentence case (e.g., "Add employee", "Save changes").',
      missingFieldLabel:
        '<{{tag}}> is missing an accessible label ("label", "aria-label", or "aria-labelledby").',
      lazyPlaceholder:
        'Unhelpful placeholder "{{placeholder}}" on <{{tag}}>. Provide a concrete example (e.g., "e.g., Nadia Putri" or "mis. nadia@perusahaan.id") instead of an empty or label-echoing prompt.',
      missingExamplePlaceholder:
        'Blank free-text <{{tag}}> is missing a helpful example placeholder (e.g., "e.g., Nadia Putri").',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const nameNode = node.name as EslintAstNode | undefined;
        if (nameNode?.type !== 'JSXIdentifier') return;
        const tag = String(nameNode.name ?? '');
        if (isSpecimenContext(node)) return;

        if (tag === 'Button') {
          const litLabel = getLiteralJsxAttr(node, 'label');
          if (litLabel && BANNED_VAGUE_BUTTON_LABEL_RE.test(litLabel.trim())) {
            context.report({
              node,
              messageId: 'vagueButtonLabel',
              data: {label: litLabel.trim()},
            });
          }
          return;
        }

        if (tag !== 'TextInput' && tag !== 'TextArea') return;
        if (hasJsxSpreadAttribute(node)) return;

        const attrs = readJsxAttrMap(node);
        if (
          isTruthyJsxBoolAttr(node, 'isReadOnly') ||
          isTruthyJsxBoolAttr(node, 'readOnly') ||
          isTruthyJsxBoolAttr(node, 'isDisabled') ||
          isTruthyJsxBoolAttr(node, 'disabled')
        ) {
          return;
        }

        const hasAccessibleLabel =
          attrs.has('label') ||
          attrs.has('aria-label') ||
          attrs.has('aria-labelledby');
        if (!hasAccessibleLabel) {
          context.report({
            node,
            messageId: 'missingFieldLabel',
            data: {tag},
          });
        }

        const rawType = getLiteralJsxAttr(node, 'type')?.trim().toLowerCase();
        if (rawType === 'password') return;

        const litPlaceholder = getLiteralJsxAttr(node, 'placeholder');
        const litLabel = getLiteralJsxAttr(node, 'label')?.trim() ?? '';
        if (litPlaceholder !== null) {
          const ph = litPlaceholder.trim();
          const escapedLbl = litLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const isEcho =
            Boolean(ph && escapedLbl) &&
            new RegExp(
              `^(?:enter|type|input|fill|write|masukkan|ketik|isi)\\s+(?:your\\s+|the\\s+)?${escapedLbl}\\.?$`,
              'i',
            ).test(ph);
          if (!ph || LAZY_PLACEHOLDER_RE.test(ph) || isEcho) {
            context.report({
              node,
              messageId: 'lazyPlaceholder',
              data: {tag, placeholder: ph || '(empty)'},
            });
          }
          return;
        }

        if (attrs.has('placeholder')) return;

        const litValue = getLiteralJsxAttr(node, 'value');
        const startsBlank =
          litValue === '' || (!attrs.has('value') && !attrs.has('defaultValue'));
        if (startsBlank) {
          context.report({
            node,
            messageId: 'missingExamplePlaceholder',
            data: {tag},
          });
        }
      },
    };
  },
};

export const mehanEslintRules: Record<string, EslintRuleModule> = {
  'no-raw-controls': noRawControlsRule,
  'no-calc-viewport-offset': noCalcViewportOffsetRule,
  'no-dashed-empty-state': noDashedEmptyStateRule,
  'ux-copy-governance': uxCopyGovernanceRule,
};

export const mehanEslintPlugin = {
  meta: {
    name: '@mehan/astryx/eslint',
    version: '1.7.0',
  },
  rules: mehanEslintRules,
  configs: {
    recommended: {
      plugins: {} as Record<string, unknown>,
      rules: {
        '@mehan/no-raw-controls': 'error',
        '@mehan/no-calc-viewport-offset': 'error',
        '@mehan/no-dashed-empty-state': 'warn',
        '@mehan/ux-copy-governance': 'error',
      } as const,
    },
  },
};

mehanEslintPlugin.configs.recommended.plugins['@mehan'] = mehanEslintPlugin;

export default mehanEslintPlugin;
