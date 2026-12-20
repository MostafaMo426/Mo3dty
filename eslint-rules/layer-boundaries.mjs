// ESLint plugin: enforces the one-direction layer rule.
// app → features → domain, with data underneath; features never import
// another feature's internals; domain imports nothing outward.
// Every violation message names the layer rule it broke.
import path from 'node:path';

const SRC_DIR = 'src';

// External packages each layer may never import, by prefix match.
const FORBIDDEN_EXTERNALS = {
  domain: ['react', 'react-dom', 'next', 'server-only', '@prisma', 'prisma', 'axios', 'node-fetch', 'undici', 'got', 'graphql-request'],
  data: ['react', 'react-dom', 'next', 'server-only'],
  lib: ['react', 'react-dom', 'next', '@prisma', 'prisma'],
};

// Which src/ layers each layer may import. 'self' means the importer's own
// folder; 'feature-self' means the same feature folder under src/features.
const ALLOWED_TARGETS = {
  app: ['app', 'features', 'components', 'lib', 'domain', 'messages'],
  feature: ['feature-self', 'domain', 'data', 'lib', 'components', 'messages'],
  domain: ['domain'],
  data: ['data', 'domain', 'lib'],
  components: ['components', 'lib', 'domain', 'messages'],
  lib: ['lib', 'domain'],
};

function layerOf(relativePath) {
  const first = relativePath.split(path.sep)[0] ?? '';
  if (first === 'features') return 'feature';
  if (first === 'app' || first === 'components' || first === 'domain' || first === 'data' || first === 'lib' || first === 'messages') {
    return first;
  }
  return null;
}

function featureName(relativePath) {
  return relativePath.split(path.sep)[1] ?? '';
}

function resolveSpecifier(source, importerFile, srcDir) {
  if (source.startsWith('@/')) {
    return { kind: 'internal', abs: path.join(srcDir, source.slice(2)) };
  }
  if (source.startsWith('./') || source.startsWith('../')) {
    return { kind: 'internal', abs: path.resolve(path.dirname(importerFile), source) };
  }
  return { kind: 'external', name: source };
}

function isForbiddenExternal(layer, name) {
  const banned = FORBIDDEN_EXTERNALS[layer];
  if (!banned) return false;
  return banned.some((prefix) => name === prefix || name.startsWith(`${prefix}/`));
}

function targetAllowed(importerLayer, importerRel, targetLayer, targetRel) {
  const allowed = ALLOWED_TARGETS[importerLayer];
  if (!allowed) return true;
  if (importerLayer === 'feature') {
    if (targetLayer === 'features' || targetLayer === 'feature') return false;
    if (targetRel && featureName(targetRel) === featureName(importerRel)) {
      return allowed.includes('feature-self');
    }
  }
  return allowed.includes(targetLayer);
}

/** @type {import('eslint').Rule.RuleModule} */
const boundariesRule = {
  meta: {
    type: 'problem',
    docs: { description: 'Enforce the one-direction layer imports' },
    schema: [],
    messages: {},
  },
  create(context) {
    const srcDir = path.join(context.cwd, SRC_DIR);
    const filename = context.filename ?? context.getFilename();

    function check(source, node) {
      if (typeof source !== 'string' || source.length === 0) return;
      const importerRel = path.relative(srcDir, filename);
      if (importerRel.startsWith('..') || path.isAbsolute(importerRel)) return;
      const importerLayer = layerOf(importerRel);
      if (!importerLayer) return;

      const resolved = resolveSpecifier(source, filename, srcDir);

      if (resolved.kind === 'external') {
        if (isForbiddenExternal(importerLayer === 'feature' ? 'feature' : importerLayer, resolved.name)) {
          context.report({
            node,
            message: `Layer rule "${importerLayer}-imports-nothing-framework": ${importerLayer} may not import "${resolved.name}".`,
          });
        }
        return;
      }

      const targetRel = path.relative(srcDir, resolved.abs);
      if (targetRel.startsWith('..') || path.isAbsolute(targetRel)) return;
      const targetLayer = layerOf(targetRel);
      if (!targetLayer) return;

      if (importerLayer === 'domain' && targetLayer !== 'domain') {
        context.report({
          node,
          message: `Layer rule "domain-imports-nothing-outward": domain may only import domain, got "${source}" (${targetLayer}).`,
        });
        return;
      }
      if (importerLayer === 'feature' && (targetLayer === 'features' || targetLayer === 'feature')) {
        if (featureName(targetRel) !== featureName(importerRel)) {
          context.report({
            node,
            message: `Layer rule "feature-imports-no-other-feature": feature "${featureName(importerRel)}" may not import "${source}" from feature "${featureName(targetRel)}".`,
          });
          return;
        }
      }
      if (!targetAllowed(importerLayer, importerRel, targetLayer, targetRel)) {
        context.report({
          node,
          message: `Layer rule "${importerLayer}-allowed-imports": ${importerLayer} may not import ${targetLayer} ("${source}").`,
        });
      }
    }

    return {
      ImportDeclaration(node) {
        check(node.source.value, node.source);
      },
      ExportNamedDeclaration(node) {
        if (node.source) check(node.source.value, node.source);
      },
      ExportAllDeclaration(node) {
        check(node.source.value, node.source);
      },
      ImportExpression(node) {
        if (node.source?.type === 'Literal') check(node.source.value, node.source);
      },
    };
  },
};

const layerBoundariesPlugin = {
  rules: {
    boundaries: boundariesRule,
  },
};

export default layerBoundariesPlugin;
