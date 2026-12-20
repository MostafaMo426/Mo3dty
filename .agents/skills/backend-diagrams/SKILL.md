---
name: backend-diagrams
description: Draw and verify database diagrams (ERD) for a repo from its real schema. Use whenever an ERD, schema diagram, relationship diagram or database map is asked for.
---

# Backend diagrams, checked against the real schema

A diagram that invents a table is worse than no diagram. This skill produces an ERD from the repository's own schema and then proves it with a script before it is committed.

## Rules

1. The schema file is the only source of truth. For this project it is `prisma/schema.prisma`. Read it; never draw from memory, from an older diagram, or from what the app "probably" has.
2. Every model in the schema appears in the diagram, and nothing else appears.
3. Every relation comes from a relation field in the schema. If you cannot point at the line, do not draw the edge.
4. Anything you are unsure about goes into a short `UNRESOLVED` list under the diagram instead of being guessed into it.
5. The diagram is written to `docs/diagrams/erd.mmd` (Mermaid) and, when asked, `docs/diagrams/erd.dbml` (DBML). Both must be committed with the verification output.

## Steps

1. Read `prisma/schema.prisma`. List every `model` block with its line number, and for each one list its relation fields (`@relation`, fields ending in `Id`, and list fields typed with another model).
2. Write the Mermaid ERD to `docs/diagrams/erd.mmd` using `erDiagram`, one block per model with its scalar fields, and one edge per relation with its cardinality taken from the field (`?` optional, `[]` many).
3. Write the DBML version to `docs/diagrams/erd.dbml` using `Table <Model> { ... }` and `Ref:` lines for relations, when a DBML file is requested.
4. Run the verifier and fix whatever it reports:

   node .agents/skills/backend-diagrams/verify-diagrams.mjs --schema prisma/schema.prisma --diagram docs/diagrams/erd.mmd

   It exits non-zero when the diagram invents a model or omits one. A non-zero exit is a failure, not a warning.
5. Paste the verifier output into the pull request description, along with the model count it printed.

## What this skill does not do

It does not judge naming, indexes, normalisation or whether the schema is good. It answers one question: does the diagram match the database as it actually is.
