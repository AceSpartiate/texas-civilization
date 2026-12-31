// A class cannot be lost, on the page (docs/RECOVERY.md, 2026-12-31): a paused class offers the times it can go back to, pressed twice; the
// Host's page and the student's start afresh on the class as it was; a hungry family is marked where the teacher looks first; and a fault
// that was set aside is said once, quietly. The rules behind them are tests/safe-class.test.mjs.
//
// Same computer only: headless Chrome at 1366x633 for the student and 1366x768 for the Host. Run: npm run test:safe-class
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { keepBackup } from '../server/storage.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const pass = [], errors = [];
const ok = label => { pass.push(label); console.log('PASS', label); };
mkdirSync('docs/evidence/safe-class', { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'texas-safe-')), savePath = join(dir, 'classroom.json');
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const open = async (who, height) => { const page = await (await browser.newContext({ viewport: { width: 1366, height } })).newPage(); page.on('pageerror', error => errors.push(`${who}: ${error.message}`)); return page; };
const app = createClassroom({ savePath, seed: 'safe-page', playerCount: 5, tickMs: 400, worldFactory: (seed, count) => {
  const world = createGonzalesWorld(seed, count);
  // A family nobody plays, with a road east that goes nowhere: its turn on the road throws, every tick.
  world.households['hh-4'].flight = { status: 'fled' };
  return world;
} });
const { error } = console; console.error = () => {};
try {
  const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
  const page = await open('student', 633); await page.goto(url);
  await page.locator('[name=name]').fill('Reader'); await page.locator('[name=code]').fill(app.state.sessionCode);
  await page.getByRole('button', { name: 'Join', exact: true }).click(); await page.waitForFunction(() => window.__snapshot?.world.householdId, null, { timeout: 20000 });
  const host = await open('host', 768); await host.goto(`${url}/host#${app.state.hostKey}`); await host.waitForFunction(() => window.__snapshot?.world.role === 'host');
  assert.equal(await host.locator('#host-go-back').isHidden(), true, 'a class in the lobby offers to go back');
  const start = host.locator('#host-controls [data-action=start]'); await start.click(); await host.waitForTimeout(400); if (await start.isVisible()) await start.click();
  await host.waitForFunction(() => window.__snapshot.world.status === 'running' && window.__snapshot.world.tick > 3, null, { timeout: 30000 });
  await host.locator('#host-steady').waitFor({ state: 'visible', timeout: 15000 });
  assert.match(await host.locator('#host-steady').textContent(), /set it aside, and the class goes on.*family/);
  ok('a fault in one family is set aside, the class goes on, and the Host is told whose');

  await host.locator('#host-controls [data-action=pause]').click(); await host.waitForFunction(() => window.__snapshot.world.status === 'paused');
  // Five minutes on, a copy is made; the page is told of it with the next change.
  keepBackup(savePath, readFileSync(savePath, 'utf8')); const then = app.state.world.minute;
  await host.locator('#host-go-back button').first().waitFor({ state: 'visible' });
  await host.locator('#host-controls [data-action=resume]').click(); await host.waitForFunction(at => window.__snapshot.world.minute > at + 60, then, { timeout: 60000 });
  assert.equal(await host.locator('#host-go-back').isHidden(), true, 'a running class offers to go back');
  await host.locator('#host-controls [data-action=pause]').click(); await host.waitForFunction(() => window.__snapshot.world.status === 'paused');
  const back = host.locator('#host-go-back button').first(); await back.click();
  assert.match(await back.textContent(), /Confirm/); assert.ok(app.state.world.minute > then, 'one press took the class back');
  await host.screenshot({ path: 'docs/evidence/safe-class/go-back.png' });
  const box = await host.locator('#host-go-back').boundingBox(); assert.ok(box.x >= 0 && box.x + box.width <= 1366 && box.y + box.height <= 768, 'the choices run off the screen');
  await page.evaluate(() => { window.__before = true; });
  await back.click();
  for (const [who, one] of [['host', host], ['student', page]]) await one.waitForFunction(at => window.__snapshot?.world.minute === at && window.__snapshot.wentBack === 1, then, { timeout: 30000 }).catch(() => { throw new Error(`the ${who}'s page does not show the class as it was`); });
  assert.equal(await page.evaluate(() => window.__before), undefined, 'the student\'s page kept what it remembered');
  assert.match(await host.locator('#host-paused').textContent(), /back to how it was at/);
  ok('a paused class goes back to a copy after a second press, and every page starts afresh on it');

  await host.locator('#host-controls [data-action=resume]').click(); await host.waitForFunction(at => window.__snapshot.world.minute > at, then, { timeout: 30000 });
  assert.equal(await host.locator('#host-paused').isHidden(), true);
  ok('Resume carries the class on from there');

  // A hungry family, drawn from the server's own words for it.
  await host.locator('#host-controls [data-action=pause]').click(); await host.waitForFunction(() => window.__snapshot.world.status === 'paused');
  await host.evaluate(() => { const next = structuredClone(window.__snapshot); next.revision += 1; next.world.live.families[0].hunger = 'starving'; next.world.live.families[1].hunger = 'hungry'; window.__render(next); });
  assert.match(await host.locator('#host-hunger').textContent(), /^Starving: .*food first\.$/);
  assert.equal(await host.locator('.host-hunger').count(), 2);
  await host.screenshot({ path: 'docs/evidence/safe-class/hungry.png' });
  ok('a starving family stands over the list and on its own row, before anybody dies');
  assert.deepEqual(errors, []);
  writeFileSync('docs/evidence/safe-class-browser.json', `${JSON.stringify({ record: 'safe-class-browser', date: new Date().toISOString().slice(0, 10), pass, errors, screens: ['1366x633', '1366x768'], limits: 'Same computer only: no Chromebook, projector or classroom network.' }, null, 2)}\n`);
  console.log(`\n${pass.length} checks passed.`);
} finally { console.error = error; await app.close(); await browser.close(); rmSync(dir, { recursive: true, force: true }); }
