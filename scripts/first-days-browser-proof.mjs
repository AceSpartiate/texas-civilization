// "First days", the new student's checklist, in a real browser (owner, 2026-12-30: "Yes, as the new tutorial"; docs/FIRST_DAYS.md).
//
// The rules are tests/first-days.test.mjs's. What only a browser shows is here: the card is at the top right from the road in, names the next
// thing and ticks as the world does it; "Show me" opens the house chooser, and brings a job's button up with a ring on it; it steps
// aside for every panel the student opens; it opens to the whole list, folds to one line and is found the same after a reload; it stands
// on nothing the family needs, at every size a Chromebook gives; and none of it sends an order.
//
// Same computer only: headless Chrome. Run: npm run test:first-days
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { stepWorld } from '../sim/world.mjs';
import { chooseSite } from '../sim/homesite.mjs';
import { FIRST_DAY_IDS } from '../sim/first-days.mjs';
import { settle } from '../tests/support/settled.mjs';
import { houseSettled } from '../sim/houses.mjs';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const SIZES = [{ width: 1366, height: 768 }, { width: 1366, height: 633 }, { width: 1280, height: 600 }, { width: 1024, height: 600 }];
const observed = {}, shots = [], errors = [], pass = [];
const ok = label => { pass.push(label); console.log('PASS', label); };
mkdirSync('docs/evidence', { recursive: true });
let world = null;
const app = createClassroom({ seed: 'tips-first', playerCount: 5, tickMs: 2500, worldFactory: seed => (world = createGonzalesWorld(seed, 5, { map: 'colonies' })) });
const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const household = () => world.households['hh-1'];
const shot = async (page, name) => { const path = `docs/evidence/first-days-${name}.png`; await page.screenshot({ path }); shots.push(path); };
const card = page => page.evaluate(() => {
  const panel = document.querySelector('#first-days');
  const box = one => { if (!one || one.hidden || getComputedStyle(one).display === 'none') return null; const r = one.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) } : null; };
  const over = (a, b) => Boolean(a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom);
  const at = box(panel);
  const needed = { column: '#family-panel', bar: '.panel-row[data-focused=true] .panel-icons', 'person card': '#selection', tip: '#tip', 'map buttons': '#map-nav', goods: '#hud-supplies', connection: '#connection', clock: '#clock', journal: '#journal-toggle', 'site chooser': '#site-choose', messages: '#military-notice' };
  return { shown: Boolean(at), box: at, view: panel.dataset.view, count: document.querySelector('#first-days-count').textContent,
    next: box(document.querySelector('#first-days-next')) ? document.querySelector('#first-days-next strong').textContent : null, how: document.querySelector('#first-days-next p').textContent,
    list: box(document.querySelector('#first-days-list')) ? [...document.querySelectorAll('#first-days-list li')].map(li => `${li.dataset.done === 'true' ? 'x' : '-'} ${li.dataset.id}`) : null,
    showMe: Boolean(box(document.querySelector('#first-days-show'))),
    covers: Object.entries(needed).filter(([, selector]) => over(at, box(document.querySelector(selector)))).map(([name]) => name),
    inView: Boolean(at && at.left >= 0 && at.top >= 0 && at.right <= innerWidth && at.bottom <= innerHeight), pointed: [...document.querySelectorAll('.panel-icon[data-pointed=true]')].map(one => one.dataset.key) };
});
const putAwayTips = async page => { for (let i = 0; i < 4; i++) { const tip = page.locator('#tip:not([hidden]) .tip-close'); if (!(await tip.count())) return; await tip.first().click().catch(() => {}); await page.waitForTimeout(150); } };
const until = async (page, message, fn, arg) => { try { await page.waitForFunction(fn, arg, { timeout: 25000 }); } catch { throw new assert.AssertionError({ message: `${message}: ${JSON.stringify(await card(page))}` }); } };

try {
  const context = await browser.newContext({ viewport: SIZES[0] }), page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.locator('[name=name]').fill('New student');
  await page.locator('[name=code]').fill(app.state.sessionCode);
  await page.getByRole('button', { name: 'Join', exact: true }).click();
  await page.waitForFunction(() => window.__snapshot?.world.householdId === 'hh-1');
  await meetFamily(page);
  if (await page.locator('#wagon-done').isVisible()) await page.locator('#wagon-done').click();
  assert.equal((await card(page)).shown, false, 'the list is up before the class has begun');
  for (let i = 2; i <= 5; i++) await fetch(`${url}/api/join`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `Reader ${i}`, code: app.state.sessionCode }) });
  const host = await (await browser.newContext()).newPage();
  await host.goto(`${url}/host#${app.state.hostKey}`);
  await host.waitForFunction(() => window.__snapshot?.world.role === 'host');
  await host.getByRole('button', { name: 'Start' }).click();

  // ----------------------------------------------------------------------------------------------- the road in, and the site
  await until(page, 'the list never came up once the class began', () => !document.querySelector('#first-days').hidden);
  await putAwayTips(page);
  observed.road = await card(page); await shot(page, 'road');
  assert.deepEqual([observed.road.next, observed.road.showMe, observed.road.view], ['Choose where your house stands', false, 'next']);
  assert.match(observed.road.how, /on the road in/);
  assert.equal(await host.locator('#first-days').isVisible(), false, 'the projector shows a student\'s list');
  ok('on the road in: the list is at the top right, says what comes first, and the projector has none');
  for (let t = 0; t < 4000 && household().arriving; t++) stepWorld(world);
  await until(page, 'on the land, the list does not say how to choose the site', () => /Set the house here/.test(document.querySelector('#first-days-next p').textContent));
  const beside = await card(page);
  assert.ok(beside.shown && /Set the house here/.test(beside.how), `choosing the site, the list says "${beside.how}"`);
  const mark = world.map.sites[household().homeSiteId]; chooseSite(world, household(), { x: mark.x, y: mark.y });
  for (let t = 0; t < 400 && household().arriving; t++) stepWorld(world);
  await until(page, 'the site chosen did not tick, or the next thing is not a job', () => window.__snapshot.world.firstDays?.done.includes('site') && document.querySelector('#first-days-next strong').textContent === 'Give someone a job');
  ok('the site chosen ticks itself, and a job is next');

  // ------------------------------------------------------------------------------------------------- "Show me", the house and a job
  await page.waitForTimeout(600); await putAwayTips(page);
  // Nothing in this part may send an order: the presses are on the list, and the list only points.
  const sent = [];
  page.on('request', request => { if (request.url().includes('/api/command')) sent.push(JSON.parse(request.postData()).action); });
  await page.locator('#first-days-show').click();
  await until(page, '"Show me" ringed no button', () => document.querySelectorAll('.panel-icon[data-pointed=true]').length === 1);
  await page.waitForTimeout(700);
  observed.ringed = await card(page); await shot(page, 'ringed');
  assert.ok(await page.evaluate(() => { const r = document.querySelector('.panel-icon[data-pointed=true]').getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.panel-icon')?.dataset.pointed === 'true'; }), 'the button "Show me" points at is covered or off the bar');
  ok(`"Show me" for a job rings one button, "${observed.ringed.pointed[0]}", where it can be pressed`);
  assert.deepEqual(sent.filter(action => !['seen-tip', 'main-person', 'set-main', 'choose-main'].includes(action)), [], `the list sent an order: ${sent.join(', ')}`);

  // ------------------------------------------------------------------------------------------------- the list, folded, reloaded, sizes
  await page.locator('#first-days-toggle').click();
  await until(page, 'the whole list did not open', () => document.querySelector('#first-days').dataset.view === 'all');
  for (const size of SIZES) {
    await page.setViewportSize(size); await page.waitForTimeout(500); await putAwayTips(page);
    for (const view of ['all', 'next']) {
      if ((await card(page)).view !== view) { await page.locator('#first-days-toggle').click(); await page.waitForTimeout(250); }
      const now = await card(page), at = `${size.width}x${size.height}, ${view}`;
      observed[at] = now; await shot(page, `${size.width}x${size.height}-${view}`);
      assert.ok(now.shown && now.inView, `${at}: the list hangs off the screen at ${JSON.stringify(now.box)}`);
      assert.deepEqual(now.covers, [], `${at}: the list stands on the ${now.covers.join(', ')}`);
      if (view === 'all') assert.ok(now.list.length >= 8 && now.list.includes('x site') && now.list.includes('- house'), `${at}: the whole list reads ${now.list}`);
    }
  }
  ok(`the whole list and the next thing both clear of everything the family needs at ${SIZES.map(size => `${size.width}x${size.height}`).join(', ')}`);
  await page.setViewportSize(SIZES[0]);
  await page.locator('#first-days-fold').click();
  await page.reload(); await page.waitForFunction(() => window.__snapshot?.world.householdId === 'hh-1');
  await until(page, 'the list is not back after a reload', () => !document.querySelector('#first-days').hidden);
  const folded = await card(page); await shot(page, 'folded');
  assert.deepEqual([folded.view, folded.next, folded.list], ['folded', null, null], 'the fold was forgotten by a reload');
  assert.ok(folded.box.bottom - folded.box.top <= 44, `folded, it is ${folded.box.bottom - folded.box.top}px tall`);
  await page.locator('#first-days-toggle').click();
  await until(page, 'one press does not bring the list back', () => document.querySelector('#first-days').dataset.view !== 'folded');
  ok('folded to one line, still folded after a reload, and one press brings it back');

  // ------------------------------------------------------------------------------------------------- a job given, and the house
  for (const id of household().members) { const one = world.entities[id]; if (one.kind === 'person' && (one.age ?? 30) >= 16 && !one.chore) { one.auto = false; } }
  const first = await page.evaluate(() => document.querySelector('.panel-row[data-focused=true] .panel-icon:not([aria-disabled=true])[data-action=chore]:not([data-key=visit-shop])')?.dataset.key);
  await putAwayTips(page);
  await page.locator(`.panel-row[data-focused=true] .panel-icon[data-key="${first}"]`).click();
  await until(page, `a job given ("${first}") did not tick`, () => window.__snapshot.world.firstDays.done.includes('job') && document.querySelector('#first-days-next strong').textContent === 'Get a house up');
  await putAwayTips(page);
  await page.locator('#first-days-show').click();
  await until(page, '"Show me" did not open the houses', () => !document.querySelector('#house-plan').hidden || !document.querySelector('#house-plot').hidden);
  assert.equal((await card(page)).shown, false, 'the list stands over the house chooser');
  await shot(page, 'house-open');
  ok('a job given ticks at once; "Show me" for the house opens the houses, and the list steps aside');
  assert.equal(houseSettled(household()), false);

  // -------------------------------------------------------------------------------------------------------------- finished
  // A class of its own: this one's world has been replaced under us if the server ever refused an order (it goes back to its last good one).
  let late = null;
  const lateApp = createClassroom({ seed: 'first-days-late', playerCount: 5, tickMs: 1500, worldFactory: seed => (late = settle(createGonzalesWorld(seed, 5))) });
  try {
    const lateUrl = `http://127.0.0.1:${await lateApp.listen(0, '127.0.0.1')}`, last = await (await browser.newContext({ viewport: SIZES[0] })).newPage();
    last.on('pageerror', error => errors.push(error.message));
    await last.goto(lateUrl);
    await last.locator('[name=name]').fill('Old hand');
    await last.locator('[name=code]').fill(lateApp.state.sessionCode);
    await last.getByRole('button', { name: 'Join', exact: true }).click();
    await last.waitForFunction(() => window.__snapshot?.world.householdId === 'hh-1');
    await meetFamily(last);
    if (await last.locator('#wagon-done').isVisible()) await last.locator('#wagon-done').click();
    late.status = 'running'; late.households['hh-1'].firstDays = { done: [...FIRST_DAY_IDS] };
    await until(last, 'the finished list does not say so', () => document.querySelector('#first-days-count').textContent === 'All done');
    await putAwayTips(last); await last.waitForTimeout(300); await shot(last, 'finished');
    assert.deepEqual([(await card(last)).showMe, (await card(last)).next], [false, 'Your farm is up and running']);
    late.minute += 400;
    await until(last, 'the finished list never goes', () => document.querySelector('#first-days').hidden);
  } finally { await lateApp.close?.(); }
  ok('finished, it says so, and then it goes');
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
  writeFileSync('docs/evidence/first-days-browser-proof.json', `${JSON.stringify({ proof: 'first-days', date: new Date().toISOString().slice(0, 10), pass, observed, shots, environment: 'Same computer only, headless Chrome' }, null, 1)}\n`);
} finally { await browser.close(); await app.close?.(); }
