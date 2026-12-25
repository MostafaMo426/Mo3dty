# Mo3dty

Equipment rental in Egypt: owners list their machines, clients book the
free dates and pay online, and the site takes a commission on every
booking — the rate is set at launch.

## Stack

Next.js (App Router) · TypeScript (strict) · Prisma on Postgres (backend
phase) · Vitest.

## Run it

Requires Node.js 20.9+.

```bash
npm install
cp .env.example .env.local   # no variables are required yet — see the file
npm run dev                  # http://localhost:3000 — Arabic at /, English at /en
npm run typecheck            # next typegen && tsc --noEmit
npm run lint                 # eslint
npm test                     # vitest run
npm run build                # production build
npm start                    # serve the production build
```

There is no database command yet: Prisma and Postgres arrive with the
backend phase. Until then the app starts empty by design — every screen
has a real empty state and no records exist.

## Environment variables

None are required to run the front end today. `.env.example` lists every
variable the project uses or will use, each with its purpose; copy it to
`.env.local` when the backend phase adds the first real one.

## Folder map

- `src/app/` — routes and screens only (App Router); locale routes live under `[locale]`.
- `src/features/` — one folder per feature (`market`, `owner`, `booking`, `admin`, `verification`): screens, server actions, private components.
- `src/domain/` — types and business rules (money, commission, cancellation, dates); imports nothing outward.
- `src/data/` — the only layer that talks to Prisma, storage, Paymob or mail.
- `src/lib/` — small framework-free helpers (formatting, dates, ids, constants).
- `src/components/` — UI shared by two or more features.
- `src/messages/` — typed translation files, Arabic and English.
- `src/styles/` — the one token file (`tokens.css`).
- `src/brand/` — brand components (mark, lockup, wordmark, scroll piece).
- `src/proxy.ts` — locale routing: unprefixed paths render Arabic, `/en` renders English.
- `public/brand/` — standalone brand SVG assets.
- `assets/` — the Plex font files the brand uses.
- `eslint-rules/` — the `layer-boundaries` rule that enforces the import direction.
- `scripts/` — repo tooling (`brand/` wordmark generator, `sweep/` width sweep).
- `docs/` — phase documents (sweep results, gate review lists).
- `.agents/skills/` — vendored project skills; do not edit.

The layer rules and allowed imports live in `ARCHITECTURE.md`; the
contract every task obeys is `AGENTS.md`; the brand rules are in
`BRAND.md`.

## Phase status

| Phase | Name | State | Pull request |
|---|---|---|---|
| 1 | The front end: the whole design | in progress | #1–#31 |
| 2 | The backend foundation | not started | — |
| 3 | Accounts, roles and the four admins | not started | — |
| 4 | Bilingual content, end to end | not started | — |
| 5 | The catalog, type requests and demand analysis | not started | — |
| 6 | Listings and photos | not started | — |
| 7 | Search, filters and the market query | not started | — |
| 8 | Availability and instant booking | not started | — |
| 9 | Payment, the ledger and refunds | not started | — |
| 10 | The owner's money, in two parts | not started | — |
| 11 | The contract and the archive | not started | — |
| 12 | The dashboard, the audit log and safety | not started | — |
| 13 | Verification: documents, vehicles and drivers | not started | — |
| 14 | Docker, last | not started | — |
| 15 | Launch | not started | — |

States: `not started` → `in progress` → `done` → `approved`.

## Notes

- The working name «مُعدتي» is temporary. It lives in one constant,
  `src/lib/app-name.ts`; every visible appearance reads that constant, so
  renaming is one edit plus a redraw of one SVG.
- Bilingual from the first commit: Arabic at `/` (RTL), English at `/en`.
  The `mo3dty-locale` cookie remembers the choice; the theme follows the
  system on first visit and is kept the same way.
- No mock data and no seed script: the only records are the ones a real
  user creates.
