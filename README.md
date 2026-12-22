# Mo3dty

Equipment rental marketplace. Owners list their machines, clients book the free
dates and pay online; the site takes a commission on every booking.

## Stack

Next.js (App Router) · TypeScript (strict) · Prisma on Postgres · Vitest.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck  # next typegen && tsc --noEmit
npm run lint       # eslint
npm test           # vitest run
npm run build      # production build
```

Requires Node.js 22+. There are no environment variables yet; the backend phase
will add them together with `.env.example`.

## Folder map

- `src/app/` — routes and screens (App Router).
- `src/components/` — UI shared by two or more features.
- `src/features/` — one folder per feature: its screens, server actions, own components.
- `src/domain/` — types and business rules (money, commission, cancellation, dates); imports nothing outward.
- `src/data/` — the only layer that talks to Prisma, storage, Paymob or mail.
- `src/lib/` — small framework-free helpers (formatting, dates, ids, constants).
- `src/messages/` — typed translation files, Arabic and English.
- `src/proxy.ts` — locale routing: unprefixed paths render Arabic, `/en` renders English.
- `src/brand/` — brand components (mark, lockup, wordmark, scroll piece).
- `src/styles/` — the one token file (`tokens.css`).
- `public/brand/` — standalone brand SVG assets.
- `scripts/brand/` — the wordmark generator (`node scripts/brand/generate-brand-assets.mjs`).

The layer rules and the allowed imports live in `ARCHITECTURE.md`; the
contract every task obeys is `AGENTS.md`.

## Phase status

| Phase | Name | State | Pull request |
|---|---|---|---|
| 1 | The front end | in progress | #1–#11 |
| 2–15 | — | not started | — |

## Notes

- The working name «مُعدتي» is temporary and lives in one constant:
  `src/lib/app-name.ts`. Every visible appearance reads that constant.
- Bilingual from the first commit: Arabic at `/` (RTL), English at `/en`.
  The `mo3dty-locale` cookie remembers the choice: `en` redirects unprefixed
  paths to `/en`, anything else keeps the Arabic default. Dates, times and
  prices format through `src/lib/locale-format.ts` with the currency fixed
  to EGP. Catalog parity is enforced at compile time in `src/lib/i18n.ts`
  and at runtime by `i18n.test.ts`.
- No mock data and no seed script: the app starts empty and every screen has a
  real empty state.
