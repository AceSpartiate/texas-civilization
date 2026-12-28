// A question put to a family at home, on the page (sim/home-asks.mjs, docs/HOME_QUESTIONS.md, 2026-12-28): the message, the "!", the
// card's title and its answers with their prices on a Chromebook's screen, an answer pressed and gone, and the winter's land offer. The
// rules behind them are tests/home-asks.test.mjs. Same computer only: headless Chrome at 1366x633. Run: npm run test:home-asks
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { directorProjection } from '../sim/directors.mjs';
import { chooseSite } from '../sim/homesite.mjs';
import { beginSecondPeriod } from '../sim/periods.mjs';
import { applyAction, projectWorld, rollFamily, stepWorld } from '../sim/world.mjs';
import { feed } from '../tests/support/fed.mjs';
import { settle } from '../tests/support/settled.mjs';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const pass = [], errors = [], shots = [];
const ok = label => { pass.push(label); console.log('PASS', label); };
mkdirSync('docs/evidence/home-asks', { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'texas-asks-'));
const NO = ['ask-none', 'stay-put', 'stay', 'stay-home', 'supply-none'];
/** The class stepped in process until every family is shown `askId`, every other request turned down on the way. */
function until(world, askId) {
  const shown = id => directorProjection(world, id, 'student').request?.askId === askId;
  for (let t = 0; t < 9000 && !Object.keys(world.households).some(shown); t++) {
    if (t % 10 === 0) feed(world);
    stepWorld(world);
    for (const id of Object.keys(world.households)) {
      const request = directorProjection(world, id, 'student').request;
      if (request?.status !== 'open' || request.askId === askId) continue;
      for (const [who, options] of Object.entries(projectWorld(world, id, 'student', { includeMap: false }).request?.answerers || {})) { const no = options.find(one => NO.includes(one.id) && one.can); if (no) { applyAction(world, id, { action: no.id, entityId: who }); break; } }
    }
  }
  const id = Object.keys(world.households).find(shown);
  assert.ok(id, `nobody was shown ${askId}`);
  return id;
}
const start = () => { const world = createGonzalesWorld('home-asks', 5, { map: 'colonies' }); for (const household of Object.values(world.households)) { rollFamily(world, household); household.played = true; } settle(world); world.status = 'running'; return world; };
const autumn = start(); until(autumn, 'road-volunteers');
// The house placed at the family's mark, as it would have been by then: nobody chose in process, and its card would stand over the map.
for (const household of Object.values(autumn.households)) if (household.choosingSite) { const mark = autumn.map.sites[household.homeSiteId]; chooseSite(autumn, household, { x: mark.x, y: mark.y }); }
const winter = structuredClone(autumn);
for (let t = 0; t < 9000 && !winter.director.complete; t++) { if (t % 10 === 0) feed(winter); stepWorld(winter); }
beginSecondPeriod(winter); winter.status = 'running'; until(winter, 'land-offer');

const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const CASES = [
  { world: autumn, askId: 'road-volunteers', name: 'volunteers', title: 'Volunteers at the gate', answers: 3, press: 'Give them supper' },
  { world: winter, askId: 'land-offer', name: 'land', title: 'Land for soldiers', answers: 3, press: 'Nobody goes' },
];
try {
  for (const one of CASES) {
    const id = Object.keys(one.world.households).find(home => directorProjection(one.world, home, 'student').request?.askId === one.askId);
    // The one family a student joining is given: the others are somebody's already.
    delete one.world.households[id].played; one.world.status = 'lobby';
    const app = createClassroom({ savePath: join(dir, `${one.name}.json`), seed: `asks-${one.name}`, playerCount: 5, tickMs: 9500, worldFactory: () => one.world });
    const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
    const host = await browser.newContext(), page = await (await browser.newContext({ viewport: { width: 1366, height: 633 } })).newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url); await page.locator('[name=name]').fill('Asker'); await page.locator('[name=code]').fill(app.state.sessionCode);
    await page.getByRole('button', { name: 'Join', exact: true }).click(); await page.waitForFunction(() => window.__snapshot?.world.householdId, null, { timeout: 20000 });
    assert.equal(await page.evaluate(() => window.__snapshot.world.householdId), id);
    await meetFamily(page);
    const hosting = await host.newPage(); await hosting.goto(`${url}/host#${app.state.hostKey}`); await hosting.waitForFunction(() => window.__snapshot?.world.role === 'host');
    await hosting.evaluate(() => fetch('/api/command', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: 'asks-start-01', action: 'start', anyway: true }) }));
    await page.waitForFunction(ask => window.__snapshot?.world.request?.askId === ask, one.askId, { timeout: 30000 });
    // A sheet that opens by itself at the start of a day is put away, as a student would.
    for (let i = 0; i < 4; i++) { const close = page.locator('#sheet').getByRole('button', { name: 'Close', exact: true }); if (await close.isVisible().catch(() => false)) await close.click(); await page.waitForTimeout(400); }
    await page.waitForFunction(title => !document.querySelector('#military-notice')?.hidden && document.querySelector('#military-notice').textContent.includes(title), one.title, { timeout: 20000 });
    const note = await page.locator('#military-notice').boundingBox();
    assert.ok(note.x >= 0 && note.y >= 0 && note.x + note.width <= 1366 && note.y + note.height <= 633, `the message is off the screen: ${JSON.stringify(note)}`);
    await page.screenshot({ path: `docs/evidence/home-asks/${one.name}-message.png` }); shots.push(`docs/evidence/home-asks/${one.name}-message.png`);
    ok(`"${one.title}" comes up as a message, whole on a Chromebook's screen`);
    // The card may stand open already, and then the message has folded itself away (`cardCrowding`, public/app.js).
    const answer = page.getByRole('button', { name: new RegExp(one.press) }).first(), go = page.locator('#military-go');
    if (await go.isVisible()) await go.click({ timeout: 5000 }).catch(() => {});
    assert.equal(await page.locator('#encounter').isVisible(), false, 'the question\'s button opened a rider\'s scene');
    const who = await page.evaluate(() => Object.values(window.__snapshot.world.request.answerers)[0].map(option => ({ label: option.label, note: option.note })));
    assert.equal(who.length, one.answers);
    await answer.waitFor({ state: 'visible', timeout: 15000 }); await page.waitForTimeout(500);
    const seen = await page.evaluate(labels => labels.map(({ label, note }) => { const button = [...document.querySelectorAll('button')].find(node => node.offsetParent && node.textContent.includes(label)); if (!button) return { label, missing: true }; const box = button.getBoundingClientRect(); return { label, inside: box.top >= 0 && box.bottom <= document.querySelector('#selection').getBoundingClientRect().bottom && box.left >= 0 && box.right <= innerWidth, note: document.body.innerText.includes(note) }; }), who);
    await page.screenshot({ path: `docs/evidence/home-asks/${one.name}-answers.png` }); shots.push(`docs/evidence/home-asks/${one.name}-answers.png`);
    const over = await page.evaluate(() => { const card = document.querySelector('#selection').getBoundingClientRect(), family = document.querySelector('#family-panel').getBoundingClientRect(); return { card: [card.left, card.width].map(Math.round), family: Math.round(family.right) }; });
    assert.ok(over.card[0] >= over.family && over.card[1] <= 262, `the card stands over the family's column: ${JSON.stringify(over)}`);
    assert.ok(seen.every(item => item.inside && item.note), `an answer or its price cannot be seen: ${JSON.stringify(seen)}`);
    ok(`its ${one.answers} answers stand on the screen with their prices`);
    await answer.click();
    await page.waitForFunction(ask => window.__snapshot.world.request?.askId !== ask, one.askId, { timeout: 15000 });
    ok(`"${one.press}" was taken, and the question is gone`);
    await page.context().close(); await host.close(); await app.close();
  }
  assert.deepEqual(errors, []);
  ok('no page errors');
} finally { await browser.close(); rmSync(dir, { recursive: true, force: true }); }
writeFileSync('docs/evidence/home-asks-browser.json', `${JSON.stringify({ proof: 'home-asks', date: new Date().toISOString().slice(0, 10), environment: 'same computer, headless Chrome 1366x633', pass, shots }, null, 2)}\n`);
console.log(`\n${pass.length} checks passed. Wrote docs/evidence/home-asks-browser.json`);
