<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md — rules for every task in this repo

This file is the contract every task obeys. When another document or tool
disagrees with it on the points listed under "Precedence" below, this file wins.

## Stack

- TypeScript in strict mode, Next.js with the App Router. Nothing else: no
  other framework, ORM or state library.
- Prisma on Postgres for data (introduced in the backend phase).
- Vitest for tests. Tests keep their own fixtures, separate from the app
  database.

## File rules

- Many small files: about 200 lines each, never more than 500.
- Every file opens with a comment saying what it is for.
- File names say what the file does. No `utils`, `helpers` or `misc` files.
- No mock data and no seed script anywhere. The app starts empty and every
  screen has a real empty state; the only records are the ones a real user
  creates.
- The file-size and file-naming rules do not apply to vendored code under
  `.agents/skills/`, which must stay unchanged.

## The four layers — one direction only

One direction only: `app → features → domain`, with `data` underneath.
Features may call `data`; `app` never imports `data` directly.

- `src/app/` — routes and screens.
- `src/features/<name>/` — one feature's screens, its server actions and its
  own components. A feature never imports another feature's internals.
- `src/domain/` — types and business rules (money, commission, cancellation,
  dates) as plain functions. It imports nothing from React, Next.js, Prisma,
  `fetch` or any client library, and is testable with no framework and no
  database.
- `src/data/` — the only layer that talks to Prisma, file storage, Paymob or
  mail. It exposes functions with plain arguments and plain results, never a
  Prisma object.
- `src/lib/` — small framework-free helpers only (formatting, dates, ids,
  constants).
- `src/components/` — UI that two or more features share.
- `src/messages/` — typed translation files, Arabic and English.

The direction is enforced by lint, not just documented: the
`layer-boundaries/boundaries` ESLint rule fails the build when `domain/`
imports outward, when a feature imports another feature's internals, or
when `app/` imports `data/` directly. See ARCHITECTURE.md for the allowed
imports of each layer.

## Product rules every task inherits

- Bilingual from the first commit: Arabic at `/` right-to-left, English at
  `/en`. Every visible string comes from the translation files; no text
  hardcoded in a component.
- Light and dark from one token file. One yellow, `#FFC53D`, on white in
  light mode and on black in dark mode, dark text on the yellow in both —
  never white on yellow. No colour literal anywhere outside the token file.
- The server computes every total, commission and share. The browser never
  sends a price it calculated.
- Verification is a wall, not a badge: every route that lists, books, pays
  out or releases money calls the one verification check; no screen keeps
  its own copy of that rule.
- Every change writes one entry to the append-only audit log: who, what,
  when, before and after. No code path can edit or delete an entry.
- The working name «مُعدتي» is temporary and lives in one constant,
  `src/lib/app-name.ts`. Every appearance of it reads that constant, so
  renaming is one edit plus a redraw of one SVG — never a search and replace.
- Every screen works from 320px to 3840px, in Arabic and English: no
  sideways scroll, nothing clipped, nothing that only fits on a laptop.
- The README is part of done: every phase updates its own row in the phase
  table and its own section, and any task that changes how the project runs
  updates the run steps in the same pull request.
- Keyboard focus stays visible and comes from the tokens;
  `prefers-reduced-motion` drops movement and keeps the layout.
- No new dependency without a line in the pull request saying why it is
  needed and what it costs.

## Shared development machine

The development machine is shared: other projects keep their Docker
containers, volumes and images on it. Never run `docker compose down
-v`, `docker volume prune`, `docker system prune` or `docker system
prune -a`; never delete a container, volume or image you did not create.
Clean up with `docker compose down` on this project's compose file
only.

## Branch and commit rule

- Work only on the task's own branch, named `devin/phase-<n>-task-<x>-<y>`,
  cut from `main`. Never push to `main`.
- When a task is done: run typecheck, lint, tests and `npm run build`;
  commit with a message that says what changed and why; push the branch;
  open a pull request into `main`. The build is part of done — a route
  that fails prerendering must never reach a pull request.

## Tokens

- Colours, shadows, radii, borders, breakpoints and the type scale live in
  one token file and are exposed as CSS variables. Components never contain
  a raw pixel media query or a colour literal.

## Skills

- Project skills live in `.agents/skills/`.
- `backend-diagrams` (`.agents/skills/backend-diagrams/`) checks schema and
  flow diagrams against the real schema. Before any diagram is committed,
  run `node .agents/skills/backend-diagrams/verify-diagrams.mjs` against the
  real schema and paste its output into the pull request. Any task that
  draws a schema or flow diagram runs that check; no diagram is committed
  without it.

## Superpowers skills

- Source: github.com/obra/superpowers (MIT licensed, maintained). Its skills
  are vendored unchanged in `.agents/skills/` — each `SKILL.md` is copied
  verbatim and never edited. The upstream install command is
  `devin plugins install obra/superpowers`; this repo vendors the skills
  directly instead of using the plugin system.
- Superpowers supplies the plan, build and review discipline for the work.
- **Precedence:** where Superpowers' own rules disagree with this AGENTS.md
  on the file rules, the four layers, the phase gates, no mock data, or the
  branch and push rules, **AGENTS.md wins**. Superpowers supplies the
  process, not this project's conventions.
- Superpowers is token-heavy: reach for it on planning and review steps,
  not on every small edit, and keep task-sized changes on the plain rules
  above.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
