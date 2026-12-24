# Width sweep — Task 1.17 results

Machine-run width sweep of the production build. The script is
`scripts/sweep/widths.mjs`; raw output (JSON + screenshots) lands in
`.sweep-out/`, which is gitignored.

## What it checks

Every route in the app × every review width × ar/en × light/dark, and it
exits non-zero on:

- document horizontal overflow (`scrollWidth > clientWidth`),
- any element crossing the viewport edge that is not inside a deliberate
  horizontal scroll container,
- any `console.error`, uncaught exception, or failed resource request
  (the platform-injected `/_vercel/insights` and `/_vercel/speed-insights`
  scripts are exempt — they only resolve on Vercel's edge and 404 under
  `next start` by design),
- a wrong document status: real routes must answer <400, the routes
  named `*-404` must answer exactly 404.

Routes swept: landing, listings, signup, verify, owner dashboard +
listing form + vehicles + drivers registries, admin overview + all nine
sections, the three design-system pages, and the three not-found
surfaces. Detail and booking routes resolve to the not-found surface —
no records exist on main, which is the honest state.

## Widths and shapes

320 · 360 · 390 · 430 · **568×320** · **667×375** (phone landscape) ·
768 · 834 · **844×390** (phone landscape) · 1024 · 1280 · 1440 ·
1920×1080 · 2560×1440 · 3840×2160.

## Results

Real run on the production build (`next start`, headless Chrome over
CDP), **1,560 page loads, 0 failures** — no horizontal overflow, no
element crossing the viewport edge outside a scroll container, no
console errors, no failed resources, and every document returned its
expected status (200 for real routes, 404 for the five not-found
surfaces).

| Route | Loads | Overflow | Strays | Console/resource errors | Doc status | Verdict |
|-------|-------|----------|--------|--------------------------|------------|---------|
| `/` landing | 60 | 0px | 0 | 0 | 200 | pass |
| `/listings` | 60 | 0px | 0 | 0 | 200 | pass |
| `/signup` | 60 | 0px | 0 | 0 | 200 | pass |
| `/verify` | 60 | 0px | 0 | 0 | 200 | pass |
| `/owner` | 60 | 0px | 0 | 0 | 200 | pass |
| `/owner/listings/new` | 60 | 0px | 0 | 0 | 200 | pass |
| `/owner/vehicles` | 60 | 0px | 0 | 0 | 200 | pass |
| `/owner/drivers` | 60 | 0px | 0 | 0 | 200 | pass |
| `/admin` (+ 9 sections: users, listings, bookings, money, contracts, audit, demand, settings, verification) | 600 | 0px | 0 | 0 | 200 | pass |
| `/design-system` (+ `/breakpoints`, `/sample`) | 180 | 0px | 0 | 0 | 200 | pass |
| `/listings/abc`, `/listings/abc/book`, `/bookings/x`, `/bookings/x/confirmation`, `/owner/bookings/x` (not-found surfaces) | 300 | 0px | 0 | 0 | 404 | pass |

Each row = route × {ar, en} × 15 viewport entries (12 portrait widths
320→3840 plus phone-landscape 568×320, 667×375, 844×390) × {light, dark}
= 60 loads per route, 26 routes total.

**Defect found and fixed by this sweep:** the booking detail, booking
confirmation, owner-booking and book-flow routes rendered the localized
not-found UI inside a streamed HTTP 200 — under `cacheComponents` a
page-level `notFound()` cannot set the status once the shell commits.
`src/proxy.ts` now decides existence for those paths before rendering
(new `clientBookingVisible` / `ownerBookingVisible` seams over
`src/data`), the same pattern `/listings/[id]` already used, and the
booking-flow path under `/listings/[id]/book` is covered too. All five
surfaces now answer a real 404.

## Reproduce

```bash
npm ci
TZ=UTC npm run build
TZ=UTC npx next start -p 3100
# one headless Chrome for CDP:
chrome --headless=new --remote-debugging-port=9333 about:blank
node scripts/sweep/widths.mjs
# optional: SWEEP_BASE / SWEEP_CDP / SWEEP_OUT env vars
```

Screenshots are written for the 320px and 3840px ends of every
route × locale × theme combination.
