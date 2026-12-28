// A student's view stands close on their family and stays with them (public/app.js `familyFrame`, 2026-12-28, the game review).
//
//   node scripts/family-view-browser-proof.mjs
//
// One student in a real-land class in headless Chrome at a Chromebook's visible size (same computer only). On the road in: the
// people are at least 40 pixels tall and one of the family is in the middle half of the screen, at every moment looked at. A zoom
// keeps the view following and keeps its new distance. A pan stops it, and Follow puts it back at its own distance. Asking where the
// house will stand shows the whole of the family's land.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const app = createClassroom({ seed: 'family-view-1', playerCount: 22, tickMs: 2500, worldFactory: (seed, n) => createGonzalesWorld(seed, n, { map: 'colonies', neighbours: true, starts: true }) });
const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const checks = [], errors = [];
const ok = (value, words) => { assert.ok(value, words); checks.push(words); console.log('PASS', words); };
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 633 } });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.evaluate(code => fetch('/api/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, name: 'Ana G' }) }), app.state.sessionCode);
  await page.reload();
  await page.waitForFunction(() => window.__snapshot?.world?.role === 'student');
  await page.locator('#creation-begin-button').click(); await page.locator('#roll-family').click();
  await page.waitForFunction(() => document.querySelector('#roll-family')?.textContent === 'Meet your family', null, { timeout: 15000 });
  await page.locator('#roll-family').click(); await meetFamily(page);
  if (await page.locator('#wagon-done').isVisible()) await page.locator('#wagon-done').click();
  for (const n of [1, 2]) await fetch(`${url}/api/command`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: `tr_host_${app.state.sessionId}=${app.state.hostKey}` }, body: JSON.stringify({ id: `host-start-${n}`, action: 'start', anyway: true, confirm: true }) });
  await page.waitForFunction(() => window.__snapshot?.world?.status === 'running');

  // The camera, and how far from the middle the nearest of the family is drawn, in parts of the screen.
  const look = () => page.evaluate(() => {
    const camera = window.__camera, canvas = document.querySelector('#world-map'), world = window.__snapshot.world;
    const own = new Set(world.entities.filter(one => one.kind === 'person' && one.householdId === world.householdId).map(one => one.id));
    const drawn = Object.entries(window.__drawnAt || {}).filter(([id]) => own.has(id)).map(([, spot]) => Math.max(Math.abs(spot.x / canvas.width - .5), Math.abs(spot.y / canvas.height - .5)));
    return { scale: camera.scale, following: camera.following, person: camera.scale * .019, off: drawn.length ? Math.min(...drawn) : null, arrived: !world.entities.some(one => own.has(one.id) && one.travel), across: canvas.width / camera.scale };
  });
  let seen = 0;
  const looks = [];
  for (let n = 0; n < 6; n++) {
    await page.waitForTimeout(700);
    const now = await look(); looks.push(now);
    if (now.arrived) break;
    if (now.off !== null) seen++;
  }
  const road = looks.filter(one => !one.arrived && one.off !== null);
  ok(seen >= 3, `the family was seen on the road (${seen} looks)`);
  // In the middle: a person coming in or going out of sight is drawn a moment before the camera has them, so all looks but one.
  ok(road.filter(one => one.person >= 40).length >= road.length - 1, `people stand at least 40 px tall on the road (${road.map(one => Math.round(one.person)).join(', ')})`);
  ok(road.filter(one => one.off <= .25).length >= road.length - 1, `one of the family is in the middle half of the screen (${road.map(one => one.off.toFixed(2)).join(', ')} from the middle)`);

  const before = await look();
  await page.mouse.move(683, 300); await page.mouse.wheel(0, 240); await page.waitForTimeout(400);
  const wider = await look();
  ok(wider.following && wider.scale < before.scale, `a zoom stands farther off and still follows (${Math.round(before.scale)} to ${Math.round(wider.scale)} pixels a mile)`);
  await page.waitForTimeout(1500);
  const later = await look();
  ok(later.following && Math.abs(later.scale - wider.scale) < 1, 'and keeps that distance as the class goes on');
  await page.mouse.move(683, 300); await page.mouse.down(); await page.mouse.move(520, 240, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(300);
  ok(!(await look()).following, 'a pan is the student\'s own view');
  await page.locator('[data-view="follow"]').first().click(); await page.waitForTimeout(400);
  const back = await look();
  ok(back.following && back.scale > wider.scale, 'Follow puts the view back on the family, at its own distance');
  // To the land's edge and in: close until home is on the screen too, and then the family's own land while they choose.
  for (let n = 0; n < 40 && !(await look()).arrived; n++) await page.waitForTimeout(700);
  await page.waitForTimeout(1500);
  const land = await page.evaluate(() => { const bounds = window.__snapshot.world.land.grant.bounds; const { cx, cy, scale } = window.__camera, on = (x, y) => ({ x: 683 + (x - cx) * scale, y: 316.5 + (y - cy) * scale }); const at = on(bounds.minX, bounds.minY), to = on(bounds.maxX, bounds.maxY); return { chooser: !document.querySelector('#site-choose').hidden, top: at.y, bottom: to.y, left: at.x, right: to.x }; });
  ok(land.chooser && land.top >= 0 && land.bottom <= 633 && land.left >= 0 && land.right <= 1366, `choosing where the house stands shows the whole of the family's land (${JSON.stringify(land)})`);
  assert.deepEqual(errors, [], 'the page threw');
  mkdirSync('docs/evidence', { recursive: true });
  writeFileSync('docs/evidence/family-view-browser.json', JSON.stringify({ evidenceClass: 'same-computer browser', checks }, null, 2) + '\n');
  console.log('family view browser proof passed', checks.length);
} finally { await browser.close(); await app.close?.(); }
process.exit(0);
