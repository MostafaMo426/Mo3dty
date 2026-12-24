// Width sweep: drives a production build through every route at every
// review width, in both locales and both themes, and fails on any
// horizontal overflow, any element crossing the viewport edge outside
// a deliberate scroll container, or any console error.
//
// Zero dependencies: it speaks CDP to an already-running headless
// Chrome, so `npm ci` stays clean. Reproduce with:
//
//   chrome --headless=new --remote-debugging-port=9333 about:blank
//   npm ci && TZ=UTC npm run build && TZ=UTC npx next start -p 3100
//   node scripts/sweep/widths.mjs
//
// Env: SWEEP_BASE (default http://localhost:3100),
//      SWEEP_CDP (default http://127.0.0.1:9333),
//      SWEEP_OUT (screenshot/JSON folder, default .sweep-out — gitignored).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.SWEEP_BASE ?? 'http://localhost:3100';
const CDP = process.env.SWEEP_CDP ?? 'http://127.0.0.1:9333';
const OUT = process.env.SWEEP_OUT ?? '.sweep-out';
mkdirSync(OUT, { recursive: true });

// Every route the app serves. Detail and booking routes resolve to the
// not-found surface without records — that is the honest state on main.
const ROUTES = [
  ['', 'landing'],
  ['/listings', 'listings'],
  ['/signup', 'signup'],
  ['/verify', 'verify'],
  ['/owner', 'owner'],
  ['/owner/listings/new', 'owner-listing-new'],
  ['/owner/vehicles', 'owner-vehicles'],
  ['/owner/drivers', 'owner-drivers'],
  ['/admin', 'admin'],
  ['/admin/users', 'admin-users'],
  ['/admin/listings', 'admin-listings'],
  ['/admin/bookings', 'admin-bookings'],
  ['/admin/money', 'admin-money'],
  ['/admin/contracts', 'admin-contracts'],
  ['/admin/audit', 'admin-audit'],
  ['/admin/demand', 'admin-demand'],
  ['/admin/settings', 'admin-settings'],
  ['/admin/verification', 'admin-verification'],
  ['/design-system', 'design-system'],
  ['/design-system/breakpoints', 'design-system-breakpoints'],
  ['/design-system/sample', 'design-system-sample'],
  ['/listings/abc', 'listing-detail-404'],
  ['/listings/abc/book', 'book-flow-404'],
  ['/bookings/x', 'booking-detail-404'],
  ['/bookings/x/confirmation', 'booking-confirmation-404'],
  ['/owner/bookings/x', 'owner-booking-404'],
];

// Portrait widths at 800px tall, plus the phone-landscape shapes.
const VIEWPORTS = [
  [320, 800], [360, 800], [390, 800], [430, 800],
  [568, 320], [667, 375], [768, 800], [834, 800], [844, 390],
  [1024, 800], [1280, 800], [1440, 800], [1920, 1080],
  [2560, 1440], [3840, 2160],
];
const LOCALES = [['', 'ar'], ['/en', 'en']];
const THEMES = ['light', 'dark'];
const SETTLE_MS = 1100;
// Comma-separated route names to limit a run (used for partial re-checks).
const ONLY = (process.env.SWEEP_ONLY ?? '').split(',').filter(Boolean);
const SWEEP_ROUTES = ONLY.length
  ? ROUTES.filter(([, n]) => ONLY.includes(n))
  : ROUTES;

const targets = await fetch(`${CDP}/json/list`).then(r => r.json());
let page = targets.find(t => t.type === 'page');
if (!page) {
  page = await fetch(`${CDP}/json/new?about:blank`, { method: 'PUT' }).then(r => r.json());
}
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(r => (ws.onopen = r));
let msgId = 0;
const pending = new Map();
const consoleErrors = [];
const badResources = [];
let docStatus = null;
ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  } else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
    consoleErrors.push(m.params.args?.map(a => a.value ?? a.description ?? '').join(' ').slice(0, 200));
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleErrors.push((m.params.exceptionDetails?.exception?.description ?? 'exception').slice(0, 200));
  } else if (m.method === 'Network.responseReceived') {
    const r = m.params.response;
    if (m.params.type === 'Document') {
      docStatus = r.status;
      return;
    }
    // The Vercel analytics scripts are injected by the platform and only
    // resolve on Vercel's edge — they 404 under `next start` by design.
    const platform = /\/_vercel\/(insights|speed-insights)/.test(r.url);
    if (r.status >= 400 && !platform) {
      badResources.push(`${r.status} ${r.url}`.slice(0, 200));
    }
  }
};
const send = (method, params = {}) =>
  new Promise(res => {
    const id = ++msgId;
    pending.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });
const ev = async expression => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return null;
  return r.result?.result?.value;
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Horizontal overflow plus any element sticking out of the viewport
// that is not inside a deliberate horizontal scroll container.
const MEASURE = `(() => {
  const de = document.documentElement;
  const vw = de.clientWidth;
  const docOverflow = de.scrollWidth - vw;
  const strays = [];
  if (docOverflow > 1 || de.scrollWidth > vw + 1) {
    for (const el of document.querySelectorAll('body *')) {
      const b = el.getBoundingClientRect();
      if (b.width === 0) continue;
      if (b.right <= vw + 1 && b.left >= -1) continue;
      let p = el.parentElement, scrollable = false;
      while (p) {
        const ox = getComputedStyle(p).overflowX;
        if (ox === 'auto' || ox === 'scroll') { scrollable = true; break; }
        p = p.parentElement;
      }
      if (!scrollable) {
        strays.push(el.tagName + '.' + String(el.className?.baseVal ?? el.className).slice(0, 50));
        if (strays.length >= 5) break;
      }
    }
  }
  return JSON.stringify({ docOverflow, strays });
})()`;

await send('Runtime.enable');
await send('Network.enable');
await send('Page.enable');
await ev('localStorage.clear()');

const results = [];
let failures = 0;
let done = 0;
const total = SWEEP_ROUTES.length * LOCALES.length * VIEWPORTS.length * THEMES.length;

for (const [path, name] of SWEEP_ROUTES) {
  for (const [locale, loc] of LOCALES) {
    for (const [w, h] of VIEWPORTS) {
      for (const theme of THEMES) {
        consoleErrors.length = 0;
        badResources.length = 0;
        docStatus = null;
        await send('Emulation.setDeviceMetricsOverride', {
          width: w, height: h, deviceScaleFactor: 1, mobile: w < 500,
        });
        await send('Emulation.setEmulatedMedia', {
          features: [{ name: 'prefers-color-scheme', value: theme }],
        });
        await send('Page.navigate', { url: `${BASE}${locale}${path}` });
        await sleep(SETTLE_MS);
        const m = JSON.parse((await ev(MEASURE)) ?? '{}');
        const shot =
          (w === 320 && h === 800) || w === 3840
            ? await send('Page.captureScreenshot', { format: 'jpeg', quality: 55 })
            : null;
        if (shot?.result?.data) {
          writeFileSync(
            join(OUT, `${name}-${loc}-${w}x${h}-${theme}.jpg`),
            Buffer.from(shot.result.data, 'base64'),
          );
        }
        // Routes named *-404 exist to serve the not-found surface: a 404
        // document is the pass condition there, a 200 anywhere else.
        const expect404 = name.endsWith('-404');
        const docBad = expect404 ? docStatus !== 404 : (docStatus ?? 0) >= 400;
        const bad =
          docBad ||
          (m.docOverflow ?? 0) > 1 ||
          (m.strays ?? []).length > 0 ||
          consoleErrors.length > 0 ||
          badResources.length > 0;
        if (bad) failures++;
        results.push({
          route: name, path: `${locale}${path}`, locale: loc, width: w, height: h,
          theme, docStatus, overflowPx: m.docOverflow ?? null, strays: m.strays ?? [],
          consoleErrors: [...consoleErrors], badResources: [...badResources],
          verdict: bad ? 'FAIL' : 'pass',
        });
        done++;
        if (bad) {
          console.log(
            `FAIL ${name} ${loc} ${w}x${h} ${theme}: doc=${docStatus} overflow=${m.docOverflow} strays=${JSON.stringify(m.strays)} errors=${JSON.stringify(consoleErrors.slice(0, 2))} resources=${JSON.stringify(badResources.slice(0, 2))}`,
          );
        }
      }
    }
    console.log(`done ${name} ${loc} — ${done}/${total}`);
  }
}

writeFileSync(join(OUT, 'results.json'), JSON.stringify(results, null, 1));
console.log(`sweep complete: ${results.length} loads, ${failures} failures -> ${OUT}`);
ws.close();
process.exit(failures > 0 ? 1 : 0);
