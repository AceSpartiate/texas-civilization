// Pictures of the places where the map's rivers and creeks run into its bays, lakes and ponds, for looking at the drawing
// (docs/LIGHT.md): the same places, fair and in flood, at a Chromebook's 1366 x 768. Writes to a folder given. 
// With --check (npm run test:water-mouths) it looks at the pond below the San Jacinto itself: the river leaves no stripe
// across it, fair or in flood, and the river on the land is the same water as the pond; and at Lynch's ferry that the road stops at each
// bank (owner, 2026-12-30). Same computer only.
//   node scripts/water-look.mjs --out <dir> [--root <tree>] [--places field,bay] [--water 0,0.6,0.95] [--day 40]
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { meetFamily } from './support/meet-family.mjs';
import { holdWeather, installWeatherStub, stubWeather } from './support/weather-stub.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const root = pathToFileURL(`${resolve(arg('root', '.'))}/`).href, OUT = arg('out', 'water-look');
const { createClassroom } = await import(new URL('server/app.mjs', root).href), { createGonzalesWorld } = await import(new URL('sim/gonzales.mjs', root).href);
mkdirSync(OUT, { recursive: true });
const app = createClassroom({ seed: 'water-look', playerCount: 5, solo: true, tickMs: 200, worldFactory: (seed, n) => createGonzalesWorld('water-look', n, { map: 'colonies', neighbours: true, starts: true }) });
const site = app.state?.world?.map?.sites?.lynchburg;
const CHECK = process.argv.includes('--check'), failed = [];
const PLACES = { field: { dx: -.6, dy: .4, scale: 420 }, near: { dx: -.6, dy: .4, scale: 900 }, bay: { dx: 0, dy: 0, scale: 160 }, county: { dx: 0, dy: 0, scale: 50 }, pond: { dx: -1.35, dy: 1.15, scale: 520 }, coast: { dx: 0, dy: 15, scale: 14 } };
// And any place of the map's own by its id and a scale: `--places gonzales:300`.
const port = await app.listen(0, '127.0.0.1'), url = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } }); await installWeatherStub(context);
  const page = await context.newPage(); page.on('pageerror', error => console.log('PAGE ERROR', error.message));
  // The page as it is served, with a way to stand the camera where it is told: nothing in the game does this.
  await page.route('**/app.js*', async route => { const reply = await route.fetch(); await route.fulfill({ response: reply, body: (await reply.text()).replace('let manualView = null;', 'let manualView = null; window.__stand = view => { takeCamera(); manualView = view; requestMapDraw(); };') }); });
  await page.goto(url + app.newSoloGame('Water').path);
  await page.waitForFunction(() => window.__snapshot?.world?.householdId, null, { timeout: 60000 });
  await meetFamily(page); await page.locator('#wagon-done').click({ timeout: 20000 }).catch(() => {});
  await page.waitForFunction(() => window.__snapshot?.world?.status === 'running' && window.__snapshot.world.map?.province, null, { timeout: 60000 });
  const at = await page.evaluate(() => { const sites = window.__snapshot.world.map.sites; const s = Array.isArray(sites) ? sites.find(s => s.id === 'lynchburg') : sites.lynchburg; return s && { x: s.x, y: s.y }; }) || site;
  console.log('lynchburg', JSON.stringify(at));
  for (const water of arg('water', CHECK ? '0,0.6' : '0,0.6,0.95').split(',').map(Number)) {
    await holdWeather(page, stubWeather('fair', { water }), Number(arg('day', 40)) * 1440 + 360);
    for (const name of arg('places', CHECK ? 'pond' : 'pond,field,bay,county,coast').split(',')) {
      const [id, zoom] = name.split(':'), site = zoom && await page.evaluate(id => { const s = Object.values(window.__snapshot.world.map.sites).find(s => s.id === id || (s.name || '').toLowerCase().includes(id)); return s && { x: s.x, y: s.y }; }, id);
      if (zoom && !site) { console.log('no such place', id); continue; }
      const { dx, dy, scale } = zoom ? { dx: 0, dy: 0, scale: Number(zoom) } : PLACES[name], from = site || at;
      await page.evaluate(view => window.__stand(view), { cx: from.x + dx, cy: from.y + dy, scale });
      await page.waitForTimeout(1500);
      const url = await page.evaluate(() => document.querySelector('#world-map').toDataURL('image/png'));
      const { writeFileSync } = await import('node:fs'); writeFileSync(`${OUT}/${name.replace(':', '_')}-${water}.png`, Buffer.from(url.split(',')[1], 'base64'));
      if (CHECK) {
        // In the middle of the pond on the river's line, in the pond beside it, and on the river between the pond and the bay.
        const [on, beside, land] = await page.evaluate(points => { const c = document.querySelector('#world-map').getContext('2d'); return points.map(([x, y, w, h]) => { const d = c.getImageData(x - w, y - h, w * 2 + 1, h * 2 + 1).data, sum = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let n = 0; n < 3; n++) sum[n] += d[i + n] / (d.length / 4); return sum; }); }, [[555, 540, 12, 9], [503, 520, 12, 9], [700, 410, 4, 4]]);
        const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), stripe = apart(on, beside), river = apart(on, land), good = stripe < 15 && river < 35;
        console.log(`${good ? 'PASS' : 'FAIL'} the pond at water ${water}: the river's line across it is ${stripe.toFixed(1)} from the water beside it (under 15 wanted), and the river on the land ${river.toFixed(1)} from the pond (under 35)`);
        if (!good) failed.push(water);
      }
      console.log(name, water, JSON.stringify(await page.evaluate(() => ({ camera: window.__camera && { x: window.__camera.cx, y: window.__camera.cy, s: window.__camera.scale }, ground: window.__weatherGround?.flooded, draw: window.__animation?.drawMs }))));
    }
  }
  if (CHECK) {
    // Lynch's ferry: the road's own dirt on the land beyond each landing, and none of it over the water between them.
    const ferry = await page.evaluate(() => { const s = Object.values(window.__snapshot.world.map.sites).find(s => s.id === 'lynchs-ferry'); return { x: s.x, y: s.y }; });
    await page.evaluate(view => window.__stand(view), { cx: ferry.x, cy: ferry.y, scale: 900 }); await page.waitForTimeout(1500);
    const seen = await page.evaluate(() => {
      const banks = window.__ferryBanks?.['lynchs-ferry'], world = window.__snapshot.world; if (!banks) return null;
      const road = world.map.routes[banks.routeId].points, camera = window.__camera, canvas = document.querySelector('#world-map'), ctx = canvas.getContext('2d');
      const at = d => { for (let i = 1; i < road.length; i++) { const a = road[i - 1], b = road[i], l = Math.hypot(b.x - a.x, b.y - a.y); if (d <= l) return { x: a.x + (b.x - a.x) * d / l, y: a.y + (b.y - a.y) * d / l }; d -= l; } return road.at(-1); };
      const dirt = (from, to) => { let on = 0; for (let i = 0; i < 60; i++) { const p = at(from + (to - from) * i / 59), x = Math.round((p.x - camera.cx) * camera.scale + canvas.width / 2), y = Math.round((p.y - camera.cy) * camera.scale + canvas.height / 2), d = ctx.getImageData(x - 1, y - 1, 3, 3).data; let r = 0, b = 0; for (let k = 0; k < 36; k += 4) { r += d[k] / 9; b += d[k + 2] / 9; } if (r > 165 && r - b > 30) on++; } return on / 60; };
      const wide = banks.to - banks.from; return { over: dirt(banks.from + wide * .2, banks.to - wide * .2), before: dirt(banks.from - .12, banks.from - .05), after: dirt(banks.to + .05, banks.to + .12) };
    });
    const good = seen && seen.over < .1 && seen.before > .8 && seen.after > .8;
    console.log(`${good ? 'PASS' : 'FAIL'} Lynch's ferry: the road's dirt along its line ${seen ? `on the near bank ${seen.before.toFixed(2)}, over the water ${seen.over.toFixed(2)} (under 0.1 wanted), on the far bank ${seen.after.toFixed(2)}` : 'has no landings'}`);
    if (!good) failed.push('ferry');
    // A river through thick timber, not in flood: the crowns on its near bank stood over it and it was gone (2026-12-31; public/wood-edge.js `bankShare`).
    await holdWeather(page, stubWeather('fair', { water: 0 }), Number(arg('day', 40)) * 1440 + 720);
    await page.evaluate(view => window.__stand(view), { cx: 32.445, cy: 49.45, scale: 1059 }); await page.waitForFunction(() => window.__bankTrees >= 0, null, { timeout: 20000 }).catch(() => {}); await page.waitForTimeout(3000);
    const river = await page.evaluate(() => { const c = document.querySelector('#world-map'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let wet = 0, of = 0;
      for (let x = 640; x < 1340; x += 5) { of++; for (let y = 20, run = 0; y < c.height - 20; y++) { const i = (y * c.width + x) * 4; run = d[i + 2] > d[i] + 4 && d[i + 2] >= d[i + 1] - 6 ? run + 1 : 0; if (run >= 3) { wet++; break; } } }
      return { share: wet / of, trees: window.__bankTrees }; });
    await page.locator('#world-map').screenshot({ path: `${OUT}/river-in-timber.png` });
    console.log(`${river.share > .8 ? 'PASS' : 'FAIL'} a river through timber is seen along ${(river.share * 100).toFixed(0)}% of its way (over 80 wanted)`);
    if (!(river.share > .8)) failed.push('timber');
  }
} finally { await browser.close(); await app.close(); }
if (failed.length) process.exit(1);
