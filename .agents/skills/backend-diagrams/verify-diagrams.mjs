#!/usr/bin/env node
/**
 * verify-diagrams.mjs
 * Checks ERD diagrams against the real Prisma schema.
 * Usage:
 *   node verify-diagrams.mjs --schema prisma/schema.prisma --diagram docs/diagrams/erd.mmd
 *   node verify-diagrams.mjs --schema prisma/schema.prisma --diagram docs/diagrams/erd.dbml
 * Exit code 1 when the diagram invents a model, or when the schema has a model the diagram omits.
 */
import { readFileSync } from 'node:fs';

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const schemaPath = arg('schema', 'prisma/schema.prisma');
const diagramPath = arg('diagram');

if (!diagramPath) {
  console.error('Missing --diagram <path>. Nothing was checked.');
  process.exit(2);
}

const schema = readFileSync(schemaPath, 'utf8');
const diagram = readFileSync(diagramPath, 'utf8');

// Models declared in the schema
const models = [...schema.matchAll(/^\s*model\s+(\w+)\s*\{/gm)].map((m) => m[1]);
if (models.length === 0) {
  console.error(`No models found in ${schemaPath}. Refusing to pass a check that proves nothing.`);
  process.exit(2);
}

// Names referenced in the diagram: Mermaid "MODEL {", DBML "Table MODEL {", or plain identifiers
const mermaid = [...diagram.matchAll(/^\s*(\w+)\s*\{/gm)].map((m) => m[1]);
const dbml = [...diagram.matchAll(/^\s*Table\s+(\w+)\s*\{/gm)].map((m) => m[1]);
const referenced = new Set([...mermaid, ...dbml].filter((n) => n !== 'erDiagram'));

const modelSet = new Set(models);
const invented = [...referenced].filter((n) => !modelSet.has(n));
const missing = models.filter((m) => !referenced.has(m));

console.log(`Schema models (${models.length}): ${models.join(', ')}`);
console.log(`Diagram entities (${referenced.size}): ${[...referenced].join(', ') || 'none'}`);

let failed = false;
if (invented.length) {
  failed = true;
  console.error(`\nINVENTED (in the diagram, not in the schema): ${invented.join(', ')}`);
  console.error('Remove these, or add the model to the schema first. A diagram must never show a table that does not exist.');
}
if (missing.length) {
  failed = true;
  console.error(`\nMISSING (in the schema, not in the diagram): ${missing.join(', ')}`);
  console.error('Every model belongs in the ERD, or the diagram is out of date.');
}

if (failed) {
  console.error('\nFAILED. The diagram does not match the schema.');
  process.exit(1);
}
console.log('\nOK. The diagram matches the schema.');
