// ESLint plugin: enforces the one-direction layer rule.
// app → features → domain, with data underneath; features never import
// another feature's internals; domain imports nothing outward.
// Every violation message names the layer rule it broke.
import path from 'node:path';

const SRC_DIR = 'src';

// Layers that may only use node: builtins as external imports — no package,
// framework or client library may enter them. Test files are exempt so they
// can import the test runner.
const NODE_BUILTINS_ONLY = new Set(['domain', 'lib']);

// data/ is the only layer allowed to touch the outside world, but it still
// may not import UI or framework code. server-only and next/cache are the
// Next.js server primitives it will need in phase 2.
const DATA_ALLOWED_EXTERNALS = ['server-only', 'next/cache'];
const DATA_BANNED_EXTERNALS = ['react', 'react-dom', 'next'];

// Which src/ layers each layer may import. 'self' means the importer's own
// folder; 'feature-self' means the same feature folder under src/features.
const ALLOWED_TARGETS = {
  app: ['app', 'feature', 'components', 'lib', 'domain'],
  feature: ['feature-self', 'domain', 'data', 'lib', 'components'],
  domain: ['domain'],
  data: ['data', 'domain', 'lib'],
  components: ['components', 'lib', 'domain'],
  lib: ['lib', 'domain', 'messages'],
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

function isTestFile(filename) {
  return /\.(test|spec)\.[tj]sx?$/.test(filename);
}

function externalViolation(layer, name) {
  if (NODE_BUILTINS_ONLY.has(layer) && !name.startsWith('node:')) {
    return `Layer rule "${layer}-imports-node-builtins-only": ${layer} may not import the package "${name}"; only node: builtins are allowed.`;
  }
  if (layer === 'data') {
    const allowed = DATA_ALLOWED_EXTERNALS.some(
      (prefix) => name === prefix || name.startsWith(`${prefix}/`),
    );
    if (allowed) return null;
    const banned = DATA_BANNED_EXTERNALS.some(
      (prefix) => name === prefix || name.startsWith(`${prefix}/`),
    );
    if (banned) {
      return `Layer rule "data-imports-nothing-framework": data may not import "${name}".`;
    }
  }
  return null;
}

function targetAllowed(importerLayer, importerRel, targetLayer, targetRel) {
  const allowed = ALLOWED_TARGETS[importerLayer];
  if (!allowed) return true;
  if (importerLayer === 'feature' && targetLayer === 'feature') {
    return (
      featureName(targetRel) === featureName(importerRel) &&
      allowed.includes('feature-self')
    );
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
        const testExempt = isTestFile(filename) && NODE_BUILTINS_ONLY.has(importerLayer);
        if (!testExempt) {
          const violation = externalViolation(importerLayer, resolved.name);
          if (violation) {
            context.report({ node, message: violation });
          }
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
