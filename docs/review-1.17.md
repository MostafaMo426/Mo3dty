# Gate review — Task 1.17 width sweep

What Mostafa checks before signing off Phase 1 front end. The sweep
script (`scripts/sweep/widths.mjs`, results in `docs/sweep-1.17.md`)
mechanically verified horizontal overflow, elements crossing the
viewport edge, console errors, failed resources and document status at
every route × width × locale × theme. Everything else on this list —
skeletons, empty-state copy, focus order, reduced motion, tour
behaviour — was checked by eye and probe, and is what this human pass
re-checks: look, tick, note.

**How to review:** open the preview deploy
(`https://moadty-git-devin-phase-1-task-1-17-safy2.vercel.app` — no
sign-in required), or `npm run build && npm start` locally. Arabic lives at `/` (RTL), English at `/en`. Toggle theme with
the header control; the choice persists. Check each screen at the widths
in its row — the extremes matter most: **320** (smallest phone),
**568×320 / 667×375** (phone landscape), **768/834** (tablets),
**1024–1440** (laptop/desktop), **1920/3840** (TV — content must use the
width, not a narrow strip).

**Honest scope:** the app has no records yet — tables are empty, listing
and booking detail routes return 404, and the booking flow cannot be
reached. Those rows are marked *empty-state only* and must be re-checked
after the backend phase lands real data.

| # | Screen | Widths to check | States to check | Expected | ar | en | Notes |
|---|--------|-----------------|-----------------|----------|----|----|-------|
| 1 | Landing `/` | 320, 568×320, 390, 768, 1440, 3840 | first-visit tour open, owner strip empty line, reduced motion | explainer + CTAs visible, tour card never covers its target, no sideways scroll | ☐ | ☐ | |
| 2 | Listings `/listings` | 320, 390, 768, 1440, 3840 | empty grid («No results»), filters, skeleton on client nav | filters wrap, empty state centred, no sideways scroll | ☐ | ☐ | populated grid: *empty-state only* |
| 3 | Listing detail `/listings/[id]` | — | — | 404 surface until records exist | ☐ | ☐ | *empty-state only* |
| 4 | Booking flow `/listings/[id]/book` | — | — | unreachable without a listing | ☐ | ☐ | *empty-state only* — re-check after backend |
| 5 | Booking detail `/bookings/[id]` + confirmation | — | — | 404 surface until records exist | ☐ | ☐ | *empty-state only* |
| 6 | Signup `/signup` | 320, 390, 768, 1440 | individual vs company account-type choice | choice cards readable, form fields full width | ☐ | ☐ | |
| 7 | Verify `/verify` | 320, 390, 768, 1440 | empty «No verification on file», missing-docs summary | document rows wrap, states legible | ☐ | ☐ | populated rows: *empty-state only* |
| 8 | Owner dashboard `/owner` | 320, 390, 768, 1440, 3840 | earnings/listings/bookings/registry empty states, owner tour | stat cards stack on phone, tour highlights real anchors | ☐ | ☐ | populated tables: *empty-state only* |
| 9 | Owner listing form `/owner/listings/new` | 320, 390, 768, 1440 | empty form, photo picker | inputs full width, no clipped labels | ☐ | ☐ | |
| 10 | Owner vehicles `/owner/vehicles` | 320, 390, 768, 1440 | empty registry | table→cards collapse on phone | ☐ | ☐ | *empty-state only* |
| 11 | Owner drivers `/owner/drivers` | 320, 390, 768, 1440 | empty registry | same as vehicles | ☐ | ☐ | *empty-state only* |
| 12 | Owner booking detail `/owner/bookings/[id]` | — | — | 404 surface until records exist | ☐ | ☐ | *empty-state only* |
| 13 | Admin overview `/admin` | 320, 568×320, 390, 768, 1440, 3840 | stat cards, admin tour step 1 = Online-now card only | one card spotlighted, 0 overlap at landscape heights | ☐ | ☐ | |
| 14 | Admin users `/admin/users` | 320, 390, 768, 1440 | empty table + filters | table scrolls inside its container, never the page | ☐ | ☐ | *empty-state only* |
| 15 | Admin listings `/admin/listings` | 320, 390, 768, 1440 | empty table | same | ☐ | ☐ | *empty-state only* |
| 16 | Admin bookings `/admin/bookings` | 320, 390, 768, 1440 | empty table | same | ☐ | ☐ | *empty-state only* |
| 17 | Admin money `/admin/money` | 320, 390, 768, 1440 | zero totals, empty rows | EGP formatting both locales | ☐ | ☐ | |
| 18 | Admin contracts `/admin/contracts` | 320, 390, 768, 1440 | empty table | same table behaviour | ☐ | ☐ | *empty-state only* |
| 19 | Admin audit `/admin/audit` | 320, 390, 768, 1440 | empty log | append-only copy honest | ☐ | ☐ | *empty-state only* |
| 20 | Admin demand `/admin/demand` | 320, 390, 768, 1440 | empty analysis | empty state, no invented charts | ☐ | ☐ | *empty-state only* |
| 21 | Admin settings `/admin/settings` | 320, 390, 768, 1440 | read-only fields | no edit affordances | ☐ | ☐ | |
| 22 | Admin verification `/admin/verification` | 320, 390, 768, 1440 | empty queue | queue empty state | ☐ | ☐ | *empty-state only* |
| 23 | Design system `/design-system` | 320, 390, 768, 1440 | all shared components, both themes | catalog complete, demo direction toggle works | ☐ | ☐ | |
| 24 | Breakpoints `/design-system/breakpoints` | 320, 390, 768, 1440 | scaled 960px frames | **accepted quirk:** frames are deliberately clipped inside a fixed shell — clipping is the point, not a defect | ☐ | ☐ | |
| 25 | Sample `/design-system/sample` | 320, 390, 768, 1440 | compact component slice | renders inside scaled iframes | ☐ | ☐ | |
| 26 | 404 surfaces (`/listings/abc`, `/bookings/x`, `/owner/bookings/x`, unknown paths) | 320, 390, 768, 1440 | not-found page | localized 404, link home works | ☐ | ☐ | |
| 27 | Header/nav/footer on every screen | 320, 390, 768, 1440 | menu open, language toggle, theme toggle, account menu | controls wrap, never overflow, choices persist | ☐ | ☐ | |
| 28 | Guided tours (first visit, owner, admin, renter replay) | 320, 568×320, 667×375, 390, 844×390, 1440 | open/step/skip/done/Escape, `?tour=` replays | card never covers target (0px overlap verified), counter reads correctly in RTL, Escape does not silence | ☐ | ☐ | |
| 29 | Focus order & focus ring | 320, 1440 | Tab through landing + one form | visible token ring on every stop, logical order | ☐ | ☐ | |
| 30 | Reduced motion | 320, 1440 | `prefers-reduced-motion` emulated | pages fully static, layout unchanged | ☐ | ☐ | |
| 31 | Brand band / marquee | 1440, 3840 | **accepted quirk:** band clips horizontally by design (marquee) — not a defect | ☐ | ☐ | |

## Reproduce the machine sweep

```bash
npm ci
TZ=UTC npm run build
TZ=UTC npx next start -p 3100
# in another shell, headless Chrome once:
chrome --headless=new --remote-debugging-port=9333 about:blank
node scripts/sweep/widths.mjs   # exits non-zero on any overflow/stray/console error
```

Results land in `.sweep-out/` (gitignored): `results.json` + screenshots.
