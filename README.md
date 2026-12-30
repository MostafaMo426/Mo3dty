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
npm install                  # also runs `prisma generate` via postinstall
cp .env.example .env.local   # set DATABASE_URL — see below
npm run dev                  # http://localhost:3000 — Arabic at /, English at /en
npm run typecheck            # next typegen && tsc --noEmit
npm run lint                 # eslint
npm test                     # vitest run
npm run build                # production build
npm start                    # serve the production build
```

## Database

The API needs Postgres. Any Postgres 16+ works — for example:

```bash
docker run -d --name mo3dty-pg -e POSTGRES_USER=mo3dty \
  -e POSTGRES_PASSWORD=mo3dty -e POSTGRES_DB=mo3dty \
  -p 5432:5432 postgres:16-alpine
```

then set `DATABASE_URL="postgresql://mo3dty:mo3dty@localhost:5432/mo3dty"`
in `.env.local`. `GET /api/health` reports the app version and whether
the database answers — it returns 503 in the standard error shape when
`DATABASE_URL` is missing or Postgres is unreachable.

Migrations live in `prisma/migrations/`:

```bash
npx prisma migrate dev --name <change>   # create + apply a migration while developing
npx prisma migrate deploy                # apply pending migrations (deploys, fresh clones)
npx prisma migrate status                # what is applied vs pending
```

### Schema

Nineteen tables in `prisma/schema.prisma`, grouped:

- **People** — `User` (role `client`/`owner`/`admin`, `renterKind`,
  scrypt `passwordHash`, `emailVerifiedAt`, locale/theme prefs,
  onboarding + verification state), `Session`, `AuthToken`
  (single-use emailed links — only the sha256 is stored),
  `RateLimitBucket` (fixed-window counters shared by resend,
  sign-in and reset).
- **Catalog** — `Category`, `EquipmentType` (bilingual names,
  `specFields` JSON, approval status), `TypeRequest` (owner-proposed
  types awaiting admin review).
- **Listings** — `Listing` (`specs` JSON values keyed by the type's
  `specFields`, `pricePerDayMinor`, status, city/geo), `ListingPhoto`
  (ordered, max six), `BlockedDate` (owner-blocked windows).
- **Bookings and money** — `Booking` (inclusive date window, status,
  frozen `subtotalMinor`/`commissionPercent`/`commissionMinor`/
  `ownerShareMinor`, cancellation snapshot), `Payment` (Paymob ids,
  checkout url), `Refund`, `Payout` (two halves per booking),
  `LedgerEntry` (append-only money movements).
- **Contracts** — `Contract` (versioned template, party snapshots,
  content hash, signature).
- **Demand** — `DemandSnapshot` (one row per type per month).
- **Audit** — `AuditEvent` (append-only: actor, action, entity,
  before/after, request id).

Conventions: ids are cuid; mutable tables carry `updatedAt`, the two
logs do not. **Money is integer piastres** — fields end in `Minor`.
Rental windows are `@db.Date` calendar days, inclusive on both ends.
Status enums mirror the unions in `src/domain/types/`.

Two rules live in the database, not only in application code:

- **No overlapping bookings** — `Booking_no_date_overlap` is a GiST
  exclusion constraint on `(listingId, daterange(startDate, endDate,
  '[]'))` covering `pending_payment`/`confirmed`/`in_progress` rows.
  Cancelled, completed and expired bookings release their dates.
  It is hand-maintained raw SQL inside the init migration (Prisma
  cannot express exclusion constraints) — keep it if migrations are
  ever regenerated.
- **One payout per half per booking** — `Payout` has
  `@@unique([bookingId, half])`.

## API conventions

Every route handler under `src/app/api/` is a thin shell over
`apiRoute` (`src/features/api/api-route.ts`), which owns the
cross-cutting concerns:

- **Request context** — request id (inbound `x-request-id` honoured,
  else generated; echoed on the response), locale (the
  `mo3dty-locale` cookie, Arabic default), pathname and the
  session/role resolved from the `mo3dty-session` cookie through the
  data layer.
- **Validation** — JSON bodies parse through `parseJsonBody`
  (`src/features/api/validation.ts`, zod — the one schema library). A failure
  returns `400 validation_failed` with the field and an issues list of
  `{field, reason}`; a non-JSON body is `400 bad_request`.
- **Errors** — every failure exits through `apiErrorResponse`:
  `{error: {code, message, field?, issues?}}`, `message` an
  `apiErrors.*` catalog key, never a stack trace.
- **Logging** — exactly one JSON line per request on stdout
  (`event: "api.request"`) with request id, method, route, locale,
  role, outcome, status and duration. No personal data: no user id,
  email, IP, user agent or query string.

## Testing

- **Unit tests** (`npm test`) — domain rules, lib helpers, features
  with their data seams mocked, and data-layer functions with Prisma
  stubbed at its boundary. `npm test` starts a real Postgres first
  (see below), so database-backed tests like the `Listing.specs`
  round-trip run against the migrated schema instead of skipping;
  files match `src/**/*.test.ts(x)`.
- **Integration tests** (`npm run test:integration`) — the
  `*.integration.test.ts` files run routes and data functions against
  the same kind of database. Both commands share one runner,
  `scripts/test-with-db.mjs`: it starts a throwaway
  `postgres:16-alpine` container, runs `prisma migrate deploy` (the
  real migration chain, exactly like a deploy), executes vitest and
  always removes the container — on success, on test failure, on
  setup failure and on SIGINT/SIGTERM. Nothing is left behind. On
  machines without Docker, set `MO3DTY_TEST_DATABASE_URL` to a
  disposable Postgres instead (migrations are applied to it); with
  neither, the run fails loudly.
- **One test** — `npx vitest run src/path/to/file.test.ts` (add
  `-t "name"` to run a single case). Integration files need the
  integration config: `npx vitest run --config vitest.integration.config.mts src/path/file.integration.test.ts`.
- **CI** — `.github/workflows/ci.yml` runs typecheck, lint, unit
  tests, integration tests and the production build on every pull
  request; a red check must block the merge (mark the checks required
  in the repository settings).

## Environment variables

`DATABASE_URL` is required for the API routes (`/api/health` fails
loudly without it). `.env.example` lists every variable the project
uses or will use, each with its purpose; copy it to `.env.local`.

## Deploy (Vercel app + Railway Postgres)

The app deploys to **Vercel**; only the databases live on **Railway**.
Railway hosts two Postgres services — one for staging, one for
production — each with its own credentials. Nothing about Railway
builds or runs this repo: there is no `railway.toml`, so no second copy
of the app can be deployed from it.

Migrations run inside the Vercel build. `npm run build` invokes
`scripts/vercel-build.mjs`, which runs `npx prisma migrate deploy`
**only when `VERCEL_ENV=production`**, then `next build`. Preview
deployments (every pull request) skip the migration entirely — they
must never alter a database. The exact command the production build
runs is:

```
npx prisma migrate deploy && npx next build
```

The alternative — a CI release step running the same command against
the production `DATABASE_URL` before promoting a deployment — was not
chosen: it adds a second place that must hold the production secret
and can drift from the build; the guarded build step keeps one
deploy path.

What to run:

1. In Railway, create **two** Postgres services (staging and
   production). Each gets its own generated credentials; never share
   a database or a secret between them.
2. In Vercel, create **two projects** from this repo — one for staging,
   one for production. In each project's settings set `DATABASE_URL`
   on the **Production** environment scope to that environment's
   Railway URL: the staging project's Production scope gets the staging
   Railway URL, the production project's Production scope gets the
   production Railway URL. Staging is its own project (not the Preview
   scope of the production project) precisely so its deploys run with
   `VERCEL_ENV=production` and migrate the staging database — while
   Preview deployments in both projects stay migration-free. Nothing
   goes in the repo; `.env.example` documents the variable only.
3. Deploy: merge to `main` (production) or open a pull request
   (preview). The production build log shows the
   `vercel-build: VERCEL_ENV=production` line followed by the
   `prisma migrate deploy` output; preview logs show the skip line.

What to check on every production deploy:

- `curl https://<production-domain>/api/health` returns `200` with
  `"status":"ok"`, `"database":"up"`, `"commit"` equal to the deployed
  SHA, and `"schemaVersion"` equal to the latest folder under
  `prisma/migrations/` (for example `20261228021629_init`).
- The build log shows the migration output — a failed migration fails
  the build before any traffic switches.
- On a **staging** deployment, `curl https://<staging-domain>/api/health`
  must show `"schemaVersion"` equal to the latest folder under
  `prisma/migrations/` — that is the check that proves staging
  migrations actually run.

How to roll back: Vercel **Instant Rollback** (or promote a previous
deployment) returns the app to the older build immediately. The
database is **not** rolled back, so only roll back across commits whose
migrations are backward compatible — or ship a new migration that
restores the old shape. Verify with `/api/health`: `commit` must match
the older SHA and `schemaVersion` must still be a migration the rolled
-back code understands.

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
- `src/app/api/` — route handlers; each validates input, calls a feature, and returns the one error shape from `src/lib/api-error.ts`.
- `prisma/` — the Prisma schema; `prisma generate` runs on install, migrations land with the schema.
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
| 1 | The front end: the whole design | done | #1–#34 |
| 2 | The backend foundation | in progress | #35–#42 |
| 3 | Accounts, roles and the four admins | in progress | #43 |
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
