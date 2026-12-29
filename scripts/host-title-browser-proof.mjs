// The title painting, moving, on the Host's page before Start (public/host-title.js, 2026-12-28): it plays without a sound under the panels,
// goes when the Host turns to the map or presses Start, stands still on a screen set to reduce motion, and no student's page ever
// asks for it. Same computer only: headless Chrome at 1366x768. Run: npm run test:host-title
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const pass = [], errors = [], measured = {};
const ok = label => { pass.push(label); console.log('PASS', label); };
mkdirSync('docs/evidence/host-title', { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'texas-title-'));
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const app = createClassroom({ savePath: join(dir, 'save.json'), seed: 'title', playerCount: 5, tickMs: 9500 });
try {
  const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`, hostUrl = `${url}/host#${app.state.hostKey}`;
  const open = async (address, options = {}) => { const page = await (await browser.newContext({ viewport: { width: 1366, height: 768 }, ...options })).newPage(); page.asked = []; page.on('pageerror', error => errors.push(error.message)); page.on('request', request => page.asked.push(request.url())); await page.goto(address); return page; };
  const film = page => page.evaluate(() => { const one = document.querySelector('#host-title'); return { shown: !one.hidden, at: one.currentTime, seconds: one.duration, muted: one.muted, playing: !one.paused, size: [one.videoWidth, one.videoHeight] }; });

  const host = await open(hostUrl);
  await host.waitForFunction(() => document.querySelector('#host-title').currentTime > .4, null, { timeout: 15000 });
  const first = await film(host); await host.waitForTimeout(700); const later = await film(host);
  measured.film = later;
  // Past its end it goes round again by itself, and moves on.
  await host.waitForTimeout(8600); const round = await film(host); await host.waitForTimeout(500); const on = await film(host);
  assert.ok(round.playing && round.at < 8 && on.at !== round.at, `it stopped at its end: ${JSON.stringify({ round, on })}`);
  assert.ok(first.shown && later.playing && later.muted && later.at !== first.at, JSON.stringify({ first, later }));
  ok(`the painting moves behind the Host's panels, muted (${later.size.join('x')}, ${later.seconds.toFixed(1)} s, looping)`);
  const above = await host.evaluate(() => { const box = document.querySelector('#session').getBoundingClientRect(); return document.elementFromPoint(box.left + 9, box.top + 9)?.id; });
  assert.equal(above, 'session', 'the painting is over the panels');
  await host.screenshot({ path: 'docs/evidence/host-title/before-start.png' });
  await host.locator('#map-nav [data-view=gonzales]').click(); await host.waitForTimeout(1200);
  assert.equal((await film(host)).shown, false);
  ok('a view button turns the Host to the map, and the painting stays away');

  const second = await open(hostUrl);
  await second.waitForFunction(() => !document.querySelector('#host-title').hidden, null, { timeout: 15000 });
  await second.locator('#host-controls [data-action=start]').click(); await second.waitForTimeout(500);
  if ((await film(second)).shown) { await second.locator('#host-controls [data-action=start]').click(); }
  await second.waitForFunction(() => document.querySelector('#host-title').hidden, null, { timeout: 8000 });
  ok('Start puts it away');

  const student = await open(url);
  await student.locator('[name=name]').fill('Sam'); await student.locator('[name=code]').fill(app.state.sessionCode); await student.getByRole('button', { name: 'Join', exact: true }).click();
  await student.waitForFunction(() => window.__snapshot?.world.householdId, null, { timeout: 20000 }); await student.waitForTimeout(800);
  assert.equal((await film(student)).shown, false); assert.ok(!student.asked.some(one => one.includes('title-scene')), 'a student was sent the film');
  ok("no student's page shows it or asks for it");
  assert.deepEqual(errors, []); ok('no page errors');
} finally { await browser.close(); await app.close(); rmSync(dir, { recursive: true, force: true }); }
{ // A screen set to reduce motion.
  const still = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
  const room = mkdtempSync(join(tmpdir(), 'texas-title-')), other = createClassroom({ savePath: join(room, 'save.json'), seed: 'title', playerCount: 5, tickMs: 9500 });
  try {
    const page = await (await still.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' })).newPage(); const asked = []; page.on('request', request => asked.push(request.url()));
    await page.goto(`http://127.0.0.1:${await other.listen(0, '127.0.0.1')}/host#${other.state.hostKey}`);
    await page.waitForFunction(() => !document.querySelector('#host-title').hidden, null, { timeout: 15000 }); await page.waitForTimeout(800);
    assert.ok(!asked.some(one => one.includes('title-scene')) && asked.some(one => one.includes('creation-title-landscape')), 'the painting did not stand still');
    ok('a screen set to reduce motion is shown the painting, still');
  } finally { await still.close(); await other.close(); rmSync(room, { recursive: true, force: true }); }
}
writeFileSync('docs/evidence/host-title-browser.json', `${JSON.stringify({ proof: 'host-title', date: new Date().toISOString().slice(0, 10), environment: 'same computer, headless Chrome 1366x768', pass, measured }, null, 2)}\n`);
