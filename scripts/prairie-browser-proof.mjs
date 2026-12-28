// The painted grass under the map (public/ground-texture.js `layPrairie`, 2026-12-28): there close in, gone from far off, still where it
// lies when the map is dragged, and what it adds to drawing the kept ground. With and without, at the same three zooms, for the eye.
// Same computer only: headless Chrome at 1366x633. Run: npm run test:prairie
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { settle } from '../tests/support/settled.mjs';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const pass = [], errors = [], measured = {};
const ok = label => { pass.push(label); console.log('PASS', label); };
mkdirSync('docs/evidence/prairie', { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'texas-prairie-'));
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
try {
  for (const drawn of [false, true]) {
    // A class of its own from the same seed, so both pictures are of the same family on the same land.
    const app = createClassroom({ savePath: join(dir, `${drawn}.json`), seed: 'prairie', playerCount: 5, tickMs: 9500, worldFactory: () => { const world = createGonzalesWorld('prairie', 5, { map: 'colonies' }); settle(world); return world; } });
    const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
    const context = await browser.newContext({ viewport: { width: 1366, height: 633 } }), page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    // Without: the same page with the tile's laying taken out of the file it is sent.
    if (!drawn) await page.route('**/ground-texture.js*', async route => { const answer = await route.fetch(); await route.fulfill({ response: answer, body: (await answer.text()).replace('const pattern = shown > 0 ?', 'const pattern = false ?') }); });
    await page.goto(url); await page.locator('[name=name]').fill(drawn ? 'With' : 'Without'); await page.locator('[name=code]').fill(app.state.sessionCode);
    await page.getByRole('button', { name: 'Join', exact: true }).click(); await page.waitForFunction(() => window.__snapshot?.world.householdId, null, { timeout: 20000 });
    await meetFamily(page); if (await page.locator('#wagon-done').isVisible().catch(() => false)) await page.locator('#wagon-done').click();
    await page.locator('#sheet').getByRole('button', { name: 'Skip', exact: true }).click({ timeout: 8000 });
    await page.waitForTimeout(3000);
    const views = {};
    for (const [name, wheel] of [['opening', 0], ['wider', 500], ['far', 3000]]) {
      if (wheel) { await page.mouse.move(700, 300); for (let i = 0; i < wheel / 100; i++) await page.mouse.wheel(0, 100); }
      await page.waitForTimeout(2500);
      views[name] = await page.evaluate(() => ({ scale: Math.round(window.__camera?.scale || 0), laid: window.__prairieDrawn }));
      await page.screenshot({ path: `docs/evidence/prairie/${name}-${drawn ? 'with' : 'without'}.png` });
    }
    measured[drawn ? 'with' : 'without'] = views;
    if (drawn) {
      assert.equal(views.opening.laid, 1, `the grass is not whole where the view opens: ${JSON.stringify(views)}`);
      assert.equal(views.far.laid, 0, 'the grass is drawn from far off');
      ok(`the grass lies under the view a class opens on, and not from far off (${JSON.stringify(views)})`);
    }
    await context.close(); await app.close();
  }
  assert.deepEqual(errors, []);
  ok('no page errors');
} finally { await browser.close(); rmSync(dir, { recursive: true, force: true }); }
writeFileSync('docs/evidence/prairie-browser.json', `${JSON.stringify({ proof: 'prairie', date: new Date().toISOString().slice(0, 10), environment: 'same computer, headless Chrome 1366x633', pass, measured }, null, 2)}\n`);
