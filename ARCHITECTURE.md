# ARCHITECTURE.md — where code lives and which way imports may flow

One direction only: `app → features → domain`, with `data` underneath.
Features may call `data`; `app` never imports `data` directly. The direction
is enforced by the `layer-boundaries/boundaries` ESLint rule — a violating
import fails `npm run lint` and the message names the rule it broke.

## The layers

- **`src/app/`** — routes and screens only: `page.tsx`, `layout.tsx`,
  `loading.tsx`, `error.tsx` and route handlers. It composes features and
  shared components; it holds no business rules and never imports `data`.
- **`src/features/<name>/`** — one feature per folder (e.g. `market`,
  `owner`, `booking`, `admin`, `verification`). It owns that feature's
  screens, its server actions and its own components. A feature may import
  `domain`, `data`, `lib`, `components` and itself — never `app`, never
  another feature's internals.
- **`src/domain/`** — types and business rules (money, commission,
  cancellation, dates, booking) as plain functions under
  `src/domain/types/` and `src/domain/rules/`. It imports nothing from
  React, Next.js, Prisma, `fetch` or any client library, and is testable
  with no framework and no database.
- **`src/data/`** — the only layer that talks to Prisma, file storage,
  Paymob or mail. It exposes functions with plain arguments and plain
  results, never a Prisma object. It may import `domain` and `lib`, plus
  the Next.js server primitives `server-only` and `next/cache` (the seam
  phase-2 server actions will use); UI and framework code stays out.
- **`src/lib/`** — small framework-free helpers: formatting, dates, ids,
  constants such as the app name. It may import `domain` only.
- **`src/components/`** — UI shared by two or more features. It may import
  `lib`, `domain` and itself; it never imports `app`, `features` or `data`.
- **`src/messages/`** — typed translation files, Arabic and English. No
  screen or feature imports them directly; the i18n helper in `lib` is the
  only reader, and every string reaches a component through it.

## Allowed imports, in one table

| Importer ↓ / may import → | app | features | domain | data | lib | components | messages |
|---|---|---|---|---|---|---|---|
| `app`        | ✓ | ✓ | ✓ | — | ✓ | ✓ | — |
| `features/*` | — | self only | ✓ | ✓ | ✓ | ✓ | — |
| `domain`     | — | — | ✓ | — | — | — | — |
| `data`       | — | — | ✓ | ✓ | ✓ | — | — |
| `lib`        | — | — | ✓ | — | ✓ | — | ✓ |
| `components` | — | — | ✓ | — | ✓ | ✓ | — |

## Where a new thing goes

```
src/
├── app/[locale]/...            ← every route; locale is ar|en (proxy.ts
│   └── design-system/          ← the component gallery route
│                                precedence: explicit /ar and /en prefixes
│                                set the remembered locale; unprefixed paths
│                                follow the mo3dty-locale cookie; Arabic
│                                is the default when neither is present)
├── features/
│   ├── market/                 ← landing, browse, listing screens
│   │   ├── screens/            ← the feature's pages/sections
│   │   ├── actions/            ← its server actions
│   │   └── components/         ← components only this feature uses
│   ├── owner/                  ← owner dashboard, listing form
│   ├── booking/                ← client booking flow
│   ├── admin/                  ← admin dashboard sections
│   └── verification/           ← document step, review queue, wall
├── domain/
│   ├── types/                  ← user, listing, booking, payment, ...
│   └── rules/                  ← money, commission, cancellation, dates
├── data/                       ← prisma queries, storage, paymob, mail
├── lib/                        ← formatting, dates, ids, app-name
├── components/                 ← shared UI (button, card, dialog, ...)
└── messages/                   ← ar.json, en.json
```

- **A new screen** → `src/app/<route>/page.tsx` for the route, with its UI
  in `src/features/<name>/screens/` (or `components/` when two features
  share it → `src/components/`).
- **A new business rule** (a calculation, a validation, a state
  transition) → `src/domain/rules/<rule-name>.ts` with a test beside it.
  If it is only a shape, it is a type in `src/domain/types/`.
- **A new query or external call** → `src/features/<name>/actions/` for
  the server action, which calls a plain function in `src/data/`.
- **A new shared component** → `src/components/<component-name>.tsx`;
  feature-private components stay inside their feature folder.
- **A new string** → both `src/messages/ar.json` and `en.json`; never in a
  component.
