// What a student's Chromebook has to download to begin (2026-12-28, the game review; docs/PERFORMANCE_LOAD.md): the join page, and
// the first minute of play on the family's road in, each held to a budget, with never more than `SHEETS_AT_ONCE` sheets on their way
// at once and no town or battle ground the student cannot see. The first load had grown from 12 MB to 28 and nothing had said so.
// And the Host's Rename and Remove (public/student-panel.js), pressed as a teacher presses them. Same computer only. About a minute.
// Run: npm run test:first-load (needs the WebPs: npm run build:webp)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createClassroom, PACES } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');

const MB = 1e6, BUDGET = { join: 2 * MB, play: 16 * MB };
const NOT_YET = /alamo-|shop-|bexar-(san|gov)|town-(fort|harrisburg|nacog)|fortifications|people-family-/;
const app = createClassroom({ seed: 'first-load-1', playerCount: 22, tickMs: PACES.study, worldFactory: (seed, n) => createGonzalesWorld(seed, n, { map: 'colonies', neighbours: true, starts: true }) });
const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const result = { result: 'FAIL', date: new Date().toISOString() };
try {
  const student = await (await browser.newContext({ viewport: { width: 1366, height: 633 } })).newPage(), errors = [];
  student.on('pageerror', error => errors.push(error.message));
  const cdp = await student.context().newCDPSession(student), pictures = new Map();
  await cdp.send('Network.enable');
  const flying = new Set(); let most = 0;
  cdp.on('Network.requestWillBeSent', event => { if (/\/assets\/webp\/.*\/atlases?\/|\/assets\/webp\/claude/.test(event.request.url)) { pictures.set(event.requestId, { name: event.request.url.replace(/.*\/|\.webp.*/g, ''), bytes: 0 }); flying.add(event.requestId); most = Math.max(most, flying.size); } });
  const over = event => { flying.delete(event.requestId); if (event.encodedDataLength && pictures.has(event.requestId)) pictures.get(event.requestId).bytes = event.encodedDataLength; };
  cdp.on('Network.loadingFinished', over); cdp.on('Network.loadingFailed', over);
  const loaded = () => ({ sheets: pictures.size, bytes: [...pictures.values()].reduce((sum, one) => sum + one.bytes, 0) });

  await student.goto(url); await student.waitForTimeout(4000);
  result.join = loaded();
  assert.ok(result.join.sheets, 'no picture was asked for: the proof is not watching the right addresses');
  assert.ok(result.join.bytes <= BUDGET.join, `the join page fetched ${(result.join.bytes / MB).toFixed(1)} MB of pictures`);
  await student.evaluate(code => fetch('/api/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, name: 'Rude Word' }) }), app.state.sessionCode);
  await student.reload(); await student.waitForFunction(() => window.__snapshot?.world?.role === 'student');

  const host = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  host.on('pageerror', error => errors.push(error.message));
  await host.goto(`${url}/host#${app.state.hostKey}`); await host.waitForFunction(() => window.__snapshot?.world?.role === 'host');
  const panel = host.locator('#student-row');
  await panel.locator('summary').click();
  mkdirSync('test-results', { recursive: true });
  await host.locator('#student-name').fill('Ben T'); await host.locator('#student-rename').click();
  await host.waitForFunction(() => document.querySelector('#host-families')?.textContent.includes('Ben T'));
  await host.screenshot({ path: 'test-results/student-panel.png' });
  assert.ok(await panel.evaluate(node => { const box = node.getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth && box.top >= 0; }), 'the panel is off the screen');
  result.renamed = true;

  for (let i = 0; i < 2; i++) { await host.locator('button[data-action=start]').click(); await host.waitForTimeout(700); }
  assert.equal(app.state.world.status, 'running');
  await student.waitForTimeout(40000);
  result.play = loaded(); result.mostAtOnce = most;
  const unseen = [...pictures.values()].map(one => one.name).filter(name => NOT_YET.test(name));
  assert.deepEqual(unseen, [], 'pictures of places the student cannot see were fetched');
  assert.ok(result.play.bytes <= BUDGET.play, `the first minute fetched ${(result.play.bytes / MB).toFixed(1)} MB of pictures`);
  assert.ok(most <= 2, `${most} pictures were on their way at once`);

  await host.locator('#student-remove').click();
  assert.match(await host.locator('#student-note').textContent(), /Press again to remove Ben T/);
  assert.equal(Object.keys(app.state.clients).length, 1, 'one press removed the student');
  await host.locator('#student-remove').click();
  await student.waitForSelector('#join input[name=code]', { state: 'visible', timeout: 15000 });
  assert.equal(Object.keys(app.state.clients).length, 0);
  result.removed = true;
  assert.deepEqual(errors, []);
  Object.assign(result, { result: 'PASS', budget: BUDGET });
  console.log(`PASS: join page ${(result.join.bytes / MB).toFixed(1)} MB in ${result.join.sheets} sheets; first minute ${(result.play.bytes / MB).toFixed(1)} MB in ${result.play.sheets}; at most ${most} at once; rename and remove.`);
} finally {
  writeFileSync('docs/evidence/first-load-browser.json', JSON.stringify(result, null, 2));
  await browser.close(); await app.close();
}
