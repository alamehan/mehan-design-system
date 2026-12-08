/**
 * Zero-dependency ESLint v9 Flat-Config Compliance Plugin (`@mehan/astryx/eslint`).
 *
 * Prevents common AI & developer regressions in downstream React/JSX repositories:
 * 1. `no-raw-controls`: flags unstyled raw `<button>`, `<input>`, `<select>`, `<textarea>`
 *    elements that lack an explicit Mehan class (`.mh-*` / `.mehan-*`) or hidden file input role.
 * 2. `no-calc-viewport-offset`: flags brittle `calc(100dvh - ...)` / `100vh` strings in favor
 *    of `StudioShell` / `WorkspaceLayout` flex `min-height: 0` chains.
 * 3. `no-dashed-empty-state`: flags `1px dashed` / `borderStyle: 'dashed'` on non-dropzone
 *    empty states.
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

const RAW_HTML_CONTROLS = new Set(['button', 'input', 'select', 'textarea']);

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
    } else if (
      valNode.type === 'JSXExpressionContainer' &&
      (valNode.expression as EslintAstNode | undefined)?.type === 'Literal' &&
      typeof (valNode.expression as EslintAstNode).value === 'string'
    ) {
      map.set(attrName, (valNode.expression as EslintAstNode).value as string);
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
        'Require official Meta Astryx / @mehan/astryx primitives or explicit .mh-*/.mehan-* classes instead of raw unstyled HTML form controls.',
    },
    messages: {
      rawControl:
        'Raw <{{tag}}> bypasses Mehan tactile surfaces, focus rings, and 44px touch targets. Use an @astryxdesign/core or @mehan/astryx component (or an explicit .mh-* class).',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const nameNode = node.name as EslintAstNode | undefined;
        if (nameNode?.type !== 'JSXIdentifier') return;
        const tag = String(nameNode.name ?? '');
        if (!RAW_HTML_CONTROLS.has(tag)) return;

        const attrs = readJsxAttrMap(node);
        if (attrs.has('hidden')) return;
        if (tag === 'input' && (attrs.get('type') === 'hidden' || attrs.get('type') === 'file')) {
          if (attrs.get('type') === 'hidden') return;
          if (attrs.get('style') === '__expr__' || attrs.has('ref')) return;
        }
        const cls = attrs.get('className') ?? attrs.get('class');
        if (typeof cls === 'string' && (cls === '__expr__' || /\b(?:mh-|mehan-|astryx-)/.test(cls))) {
          return;
        }

        context.report({
          node,
          messageId: 'rawControl',
          data: {tag},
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

export const mehanEslintRules: Record<string, EslintRuleModule> = {
  'no-raw-controls': noRawControlsRule,
  'no-calc-viewport-offset': noCalcViewportOffsetRule,
  'no-dashed-empty-state': noDashedEmptyStateRule,
};

export const mehanEslintPlugin = {
  meta: {
    name: '@mehan/astryx/eslint',
    version: '1.2.0',
  },
  rules: mehanEslintRules,
  configs: {
    recommended: {
      plugins: {} as Record<string, unknown>,
      rules: {
        '@mehan/no-raw-controls': 'error',
        '@mehan/no-calc-viewport-offset': 'error',
        '@mehan/no-dashed-empty-state': 'warn',
      } as const,
    },
  },
};

mehanEslintPlugin.configs.recommended.plugins['@mehan'] = mehanEslintPlugin;

export default mehanEslintPlugin;
