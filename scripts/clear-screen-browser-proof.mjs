// More room on a small screen, in a browser at a Chromebook's sizes (docs/FAMILY_PANEL.md, amendment 2026-12-30 "clear space";
// `npm run test:clear-screen`): the whole of a family of eight in sight with the list open and folded, nobody under the ability
// bar, six works at most before "More", the house's card readable and clear of the bar, and a light behind the family's own people.
// Writes docs/evidence/clear-screen.json and its pictures. A same-computer check: not a Chromebook, and not a classroom.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { rollFamily } from '../sim/world.mjs';
import { SHOWN_AT_MOST } from '../public/short-bar.js';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
const OUT = 'docs/evidence', pass = [], observed = {}, errors = [];
const ok = words => { pass.push(words); console.log(`PASS ${words}`); };
const SEATS = 5;
// A family of eight or more by seed, found and not made: the world is an ordinary class.
const seat = (seed) => { const world = createGonzalesWorld(seed, SEATS, { map: 'colonies' }); for (const household of Object.values(world.households)) rollFamily(world, household); return world; };
const seed = Array.from({ length: 60 }, (_, i) => `clear-${i}`).find(one => seat(one).households['hh-1'].members.length === 8);
const app = createClassroom({ seed, playerCount: SEATS, tickMs: 4000, worldFactory: seat });
const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
try {
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 633 } })).newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await page.locator('[name=name]').fill('Clear'); await page.locator('[name=code]').fill(app.state.sessionCode); await page.getByRole('button', { name: 'Join', exact: true }).click();
  await page.waitForFunction(() => window.__snapshot?.world.householdId === 'hh-1'); await meetFamily(page);
  for (let i = 2; i <= SEATS; i++) await fetch(`${url}/api/join`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `R ${i}`, code: app.state.sessionCode }) });
  const host = await (await browser.newContext()).newPage();
  await host.goto(`${url}/host#${app.state.hostKey}`); await host.waitForFunction(() => window.__snapshot?.world.role === 'host'); await host.getByRole('button', { name: 'Start' }).click();
  await page.waitForFunction(() => window.__snapshot?.world.status === 'running');
  await host.context().close();
  await page.waitForFunction(() => window.__snapshot.world.entities.filter(e => window.__snapshot.world.household.members.includes(e.id)).every(e => !e.travel), null, { timeout: 120000 });
  const people = await page.evaluate(() => window.__familyPanel.length);
  assert.equal(people, 8);

  const measure = () => page.evaluate(() => {
    const plain = box => box && { left: Math.round(box.left), right: Math.round(box.right), top: Math.round(box.top), bottom: Math.round(box.bottom) };
    const panel = document.querySelector('#family-panel'), view = panel.getBoundingClientRect(), bar = document.querySelector('.panel-row[data-focused=true] .panel-icons')?.getBoundingClientRect();
    const faces = [...document.querySelectorAll('.panel-row .panel-portrait')].map(one => { const box = one.getBoundingClientRect(), top = document.elementFromPoint((box.left + box.right) / 2, (box.top + box.bottom) / 2);
      return box.top >= view.top - 1 && box.bottom <= view.bottom + 1 && box.bottom <= innerHeight && one.closest('.panel-row').contains(top); });
    const card = ['#site-choose', '#survey-choose'].map(one => document.querySelector(one)).find(one => one && !one.hidden)?.getBoundingClientRect();
    return { seen: faces.filter(Boolean).length, of: faces.length, faces: panel.dataset.faces, list: plain(document.querySelector('#family-rows').getBoundingClientRect()), bar: bar?.width ? plain(bar) : null, card: card ? plain(card) : null, works: window.__familyPanel.map(row => row.shown).find(Boolean) || [] };
  });
  const meets = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  observed.sizes = {};
  for (const open of [true, false]) for (const [width, height] of [[1366, 633], [1366, 768], [1024, 600]]) {
    await page.setViewportSize({ width, height });
    const fold = page.locator('#family-collapse');
    if (/show/i.test(await fold.innerText()) === open) await fold.click();
    await page.waitForTimeout(700);
    const at = `${width}x${height}, names ${open ? 'shown' : 'hidden'}`, seen = observed.sizes[at] = await measure();
    assert.equal(seen.seen, people, `${at}: ${seen.seen} of ${people} faces are in sight: ${JSON.stringify(seen)}`);
    assert.ok(seen.bar && !meets(seen.list, seen.bar), `${at}: the family runs under the ability bar: ${JSON.stringify(seen)}`);
    if (seen.card) {
      assert.ok(seen.card.right - seen.card.left >= 215 && !meets(seen.card, seen.list) && !meets(seen.card, seen.bar) && seen.card.bottom <= height, `${at}: the house's card is a sliver, or stands over the family or the bar: ${JSON.stringify(seen)}`);
    }
    await page.screenshot({ path: `${OUT}/clear-screen-${width}x${height}-${open ? 'names' : 'faces'}.png` });
  }
  ok(`all ${people} of the family are in sight at 1366x633, 1366x768 and 1024x600, names shown or hidden, clear of the bar`);
  assert.ok(Object.values(observed.sizes).some(one => one.card), 'no card stood on the screen, so none was measured');
  ok('the house\'s card stands clear of the family and the bar, and is wide enough to read, at every size');

  // Everybody's bar in turn.
  await page.setViewportSize({ width: 1366, height: 633 });
  observed.works = {};
  for (const id of await page.evaluate(() => window.__familyPanel.map(row => row.id))) {
    await page.locator(`.panel-row[data-entity-id="${id}"] .panel-portrait`).click({ force: true });
    await page.waitForFunction(one => document.querySelector('.panel-row[data-focused=true]')?.dataset.entityId === one, id);
    await page.waitForTimeout(150);
    const works = observed.works[id] = await page.evaluate(one => window.__familyPanel.find(row => row.id === one)?.shown || [], id);
    assert.ok(works.length <= SHOWN_AT_MOST, `${id}'s bar has ${works.length} works before "More": ${works}`);
    const seen = await measure();
    assert.equal(seen.seen, people, `with ${id} chosen, ${seen.seen} of ${people} faces are in sight`);
    assert.ok(!seen.bar || !meets(seen.list, seen.bar), `with ${id} chosen the family runs under their bar`);
  }
  ok(`no bar has more than ${SHOWN_AT_MOST} works before "More", whoever is chosen, and nobody's face is lost by it`);

  // The light behind the family's own: only theirs, and one of a crowd's is enough.
  observed.lit = await page.evaluate(() => window.__standOuts);
  assert.ok(observed.lit?.length >= 1, 'nobody of the family stands out from the ground');
  assert.ok(observed.lit.every(id => app.state.world.households['hh-1'].members.includes(id)), `somebody who is not the family's is lit: ${observed.lit}`);
  ok(`a pale light stands behind the family's own people on the map (${observed.lit.length})`);
  assert.deepEqual(errors, []);
} finally {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/clear-screen.json`, JSON.stringify({ record: 'clear-screen', date: new Date().toISOString().slice(0, 10), seed, pass, observed, errors }, null, 1));
  await browser.close(); await app.close();
}
console.log(`\n${pass.length} checks passed.`);
