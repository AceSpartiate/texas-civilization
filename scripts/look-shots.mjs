// Pictures of the game as a student and the Host see it, for looking at the drawing (docs/LIGHT.md): one family on one seed, at the
// hours asked for, at a Chromebook's 1366 x 768. Writes to a folder given, never into docs/evidence by itself. Proves nothing alone.
//   node scripts/look-shots.mjs --out <dir> [--hours 7,12,18,22] [--views home,town,far] [--ticks 40] [--seed look-1] [--bare]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { pickSite } from '../sim/neighbours.mjs';
import { meetFamily } from './support/meet-family.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback; };
const OUT = arg('out', 'look'), HOURS = arg('hours', '7,12,18,22').split(',').map(Number), VIEWS = arg('views', 'home').split(','), SEED = arg('seed', 'look-1');
const BARE = process.argv.includes('--bare'), DAYS = Number(arg('days', 0));
mkdirSync(OUT, { recursive: true });
const app = createClassroom({ seed: SEED, playerCount: 5, solo: true, tickMs: 60, worldFactory: (seed, n) => createGonzalesWorld(SEED, n, { map: 'colonies', neighbours: true }) });
const port = await app.listen(0, '127.0.0.1'), url = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
try {
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text()); }); page.on('requestfailed', r => console.log('FAILED', r.url())); page.on('response', r => { if (r.status() >= 400) console.log(r.status(), r.url()); });
  page.on('pageerror', error => console.log('PAGE ERROR', error.message));
  await page.goto(url + app.newSoloGame('Look').path);
  await page.waitForFunction(() => window.__snapshot?.world?.householdId, null, { timeout: 20000 });
  await meetFamily(page);
  const close = async () => { for (const id of ['#journal-close', '#wagon-done', '#tutorial-skip', '#house-close', '#plot-close', '#selection-close', '#tip-close']) if (await page.locator(id).isVisible().catch(() => false)) await page.locator(id).click({ timeout: 2000 }).catch(() => {}); };
  for (let i = 0; i < 40 && !(await page.evaluate(() => window.__snapshot?.world?.status === 'running')); i++) { await close(); await page.waitForTimeout(300); }
  for (const until = Date.now() + 60000; Date.now() < until; await page.waitForTimeout(250)) {
    const land = await page.evaluate(() => window.__snapshot.world.land);
    if (!land?.choosingSite) break;
    if (!land.choosingSite.can) continue;
    for (const point of pickSite(land.grant.bounds, land.choosingSite.mark)) if (await page.evaluate(async point => (await fetch('/api/command', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: `site-${Date.now()}`, action: 'choose-site', ...point }) })).status, point) === 200) break;
  }
  const minute = () => page.evaluate(() => window.__snapshot.world.minute), from = await minute();
  for (const hour of HOURS) {
    app.setPace(60);
    for (const until = Date.now() + 60000; Date.now() < until; await page.waitForTimeout(20)) { const m = await minute(); if (m - from >= DAYS * 1440 && Math.abs(((m + 360) % 1440) / 60 - hour) < .4) break; }
    app.setPace(9500);
    await close();
    // The map alone: what the canvas holds, without the page over it.
    for (const view of VIEWS) {
      await page.evaluate(v => document.querySelector(`#map-nav [data-view="${v}"]`)?.click(), { home: 'home', town: 'gonzales', far: 'home', bexar: 'bexar', near: 'home' }[view]);
      for (let i = 0; i < { far: 3, near: 0 }[view]; i++) await page.evaluate(() => document.querySelector('#map-nav [data-view="out"]')?.click());
      if (view === 'near') for (let i = 0; i < 2; i++) await page.evaluate(() => document.querySelector('#map-nav [data-view="in"]')?.click());
      // The light eases to the hour: until two looks a second apart agree.
      for (let was = null, i = 0; i < 8; i++) { await page.waitForTimeout(1000); const now = await page.evaluate(() => String(window.__light?.colour)); if (i > 1 && now === was) break; was = now; }
      if (BARE) writeFileSync(`${OUT}/${view}-${hour}.png`, Buffer.from((await page.evaluate(() => document.querySelector('#world-map').toDataURL('image/png'))).split(',')[1], 'base64'));
      else await page.screenshot({ path: `${OUT}/${view}-${hour}.png` });
      console.log(view, hour, JSON.stringify(await page.evaluate(() => ({ minute: window.__snapshot.world.minute, light: window.__light, draw: window.__animation?.drawMs, figure: window.__camera?.figure }))));
    }
  }
} finally { await browser.close(); await app.close(); }
