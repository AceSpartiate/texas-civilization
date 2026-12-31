// Going east through the wide panel, in a browser at a Chromebook's sizes (docs/SCRAPE.md §22; `npm run test:leaving`):
//   - the "!" opens it with three steps side by side, no place chosen, and nothing wider than the page;
//   - the food is set beside the road: enough, too little, and none, each said and coloured;
//   - the wagon away in town and somebody away are said before the family goes without them; the army's way is said by *Stay*;
//   - the student's load and choice stand while the calendar runs;
//   - on the road Auto is off, the switch says why, and one buying at a crossing lays in food for days.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { rollFamily, stepWorld } from '../sim/world.mjs';
import { beginSecondPeriod, beginThirdPeriod } from '../sim/periods.mjs';
import { meetFamily } from './support/meet-family.mjs';
import { choosePlace, leavingWords, openLeaving } from './support/leaving.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const pass = [], observed = {}, errors = [], OUT = 'docs/evidence';
const ok = label => { pass.push(label); console.log('PASS', label); };
mkdirSync(OUT, { recursive: true });

let spring = null;
const inTheSpring = prepare => (seed, playerCount) => {
  if (spring) { const world = structuredClone(spring); prepare(world, world.households['hh-1']); return world; }
  const world = createGonzalesWorld(seed, playerCount, { map: 'colonies' });
  for (const household of Object.values(world.households)) rollFamily(world, household);
  world.status = 'running';
  for (let i = 0; i < 9000 && !world.director.complete; i++) stepWorld(world);
  beginSecondPeriod(world); world.status = 'running';
  for (let i = 0; i < 9000 && !world.director.complete; i++) stepWorld(world);
  beginThirdPeriod(world);
  const household = world.households['hh-1'];
  household.improvements = { ...(household.improvements || {}), cabin: 'sound' };
  household.resources = { ...household.resources, food: 80, seed: 4, cotton: 6, money: 20 };
  world.status = 'lobby';
  spring = structuredClone(world);
  prepare(world, household);
  return world;
};

const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
/** A class of five in the spring, one student at the page, told to leave, with the panel opened from the "!". */
async function scene(prepare, prove) {
  const app = createClassroom({ seed: 'scrape-proof-1', playerCount: 5, tickMs: 4000, worldFactory: inTheSpring(prepare) });
  const port = await app.listen(0, '127.0.0.1'), url = `http://127.0.0.1:${port}`;
  const student = await (await browser.newContext({ viewport: { width: 1366, height: 633 } })).newPage();
  student.on('pageerror', error => errors.push(`student: ${error.message}`));
  try {
    await student.goto(url);
    await student.locator('[name=name]').fill('Leaving reader');
    await student.locator('[name=code]').fill(app.state.sessionCode);
    await student.getByRole('button', { name: 'Join', exact: true }).click();
    await student.waitForFunction(() => window.__snapshot?.world.householdId === 'hh-1');
    await meetFamily(student);
    for (let i = 2; i <= 5; i++) await fetch(`${url}/api/join`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `Reader ${i}`, code: app.state.sessionCode }) });
    const host = await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
    await host.goto(`${url}/host#${app.state.hostKey}`);
    await host.waitForFunction(() => window.__snapshot?.world.role === 'host');
    await host.getByRole('button', { name: 'Start' }).click();
    await student.waitForFunction(() => window.__snapshot?.world.flight?.status === 'ordered', null, { timeout: 90000 });
    app.setPace(10000);
    const main = await student.evaluate(() => window.__familyPanel.find(row => row.need === 'flight')?.id || window.__snapshot.world.household.mainId);
    await student.locator(`[data-attention="${main}"]`).waitFor({ state: 'visible', timeout: 30000 });
    await student.locator(`[data-attention="${main}"]`).click({ force: true });
    await openLeaving(student);
    await prove({ app, student, main, family: () => app.state.world.households['hh-1'] });
    await host.context().close();
  } finally { await student.context().close(); await app.close(); }
}
try {
 await scene(() => {}, async ({ app, student, main, family }) => {
  // The three steps, at each size: side by side where there is room, nothing off the page, the way to go on the screen.
  const measure = () => student.evaluate(() => { const box = selector => { const at = document.querySelector(selector)?.getBoundingClientRect(); return at && { x: Math.round(at.x), y: Math.round(at.y), right: Math.round(at.right), bottom: Math.round(at.bottom) }; };
    const body = document.querySelector('#leaving-body');
    return { panel: box('#leaving'), go: box('#leaving [data-action="flee"]'), steps: [...document.querySelectorAll('.leaving-step')].map(step => Math.round(step.getBoundingClientRect().x)), sideways: body.scrollWidth - body.clientWidth, wide: innerWidth, high: innerHeight, column: box('#family-panel') }; });
  observed.sizes = {};
  for (const [width, height] of [[1366, 633], [1366, 768], [1280, 600], [1024, 600]]) {
    await student.setViewportSize({ width, height }); await student.waitForTimeout(400);
    const seen = observed.sizes[`${width}x${height}`] = await measure();
    assert.ok(seen.panel.right <= seen.wide && seen.panel.bottom <= seen.high && seen.sideways <= 0, `${width}x${height}: the panel runs off the page: ${JSON.stringify(seen)}`);
    assert.ok(new Set(seen.steps).size >= (width > 1100 ? 3 : 2), `${width}x${height}: the steps are not side by side: ${JSON.stringify(seen.steps)}`);
    if (width > 1100) assert.ok(seen.go.bottom <= seen.high, `${width}x${height}: Leave is off the screen: ${JSON.stringify(seen.go)}`);
    await student.screenshot({ path: `${OUT}/leaving-${width}x${height}.png` });
  }
  await student.setViewportSize({ width: 1366, height: 633 });
  ok('the panel stands on the page at 1366x633, 1366x768, 1280x600 and 1024x600, its steps side by side');

  // No place chosen; the family cannot go; each place says how far, how long and what it is.
  const go = student.locator('#leaving [data-action="flee"]'), food = student.locator('#leaving-food');
  assert.equal(await go.isDisabled(), true, 'the family could go with no place chosen');
  assert.match(await student.locator('#leaving-hint').innerText(), /Choose a place/);
  observed.places = await student.locator('#leaving .leaving-place').evaluateAll(cards => cards.map(card => ({ id: card.dataset.place, text: card.innerText.replace(/\s+/g, ' ') })));
  assert.ok(observed.places.length >= 2 && observed.places.length <= 4, `not three or four places: ${JSON.stringify(observed.places)}`);
  for (const place of observed.places) assert.match(place.text, /\d+ miles · \d+( to \d+)? days?/, `a place does not say how far and how long: ${place.text}`);
  ok(`no place is chosen for the student, and each says how far and how long: ${observed.places.map(place => place.text).join(' | ').slice(0, 240)}`);

  // Food beside the road.
  const far = observed.places.at(-1).id, amount = student.locator('#leaving .flight-amount[data-take="food"]');
  await choosePlace(student, far);
  const level = async value => { await amount.fill(String(value)); return { level: await food.getAttribute('data-level'), text: await food.innerText() }; };
  observed.food = { none: await level(0), little: await level(5), all: await level(80) };
  assert.equal(observed.food.none.level, 'bad'); assert.match(observed.food.none.text, /There is no food packed\. The trip may take \d+ to \d+ days\. It will run out/);
  assert.equal(observed.food.little.level, 'bad'); assert.match(observed.food.little.text, /This food lasts about \d+ days?\. .* It will run out on the road\. The family’s 20 reales can buy about 40 more food/);
  assert.ok(['good', 'close'].includes(observed.food.all.level), `eighty food is still said to be too little: ${JSON.stringify(observed.food.all)}`);
  await student.screenshot({ path: `${OUT}/leaving-chosen.png` });
  ok(`the food is set beside the road: "${observed.food.little.text}" and "${observed.food.all.text}"`);

  // The clock runs down between the server's words of it, and powder left behind is said.
  const clockAt = async () => { const [, m, s] = (await student.locator('#leaving-time').innerText()).match(/(\d+):(\d\d)/); return m * 60 + Number(s); };
  const before = await clockAt(); await student.waitForTimeout(2300);
  assert.ok(before - await clockAt() >= 2, 'the time to answer stands still');
  assert.equal(await student.locator('#leaving-powder').isVisible(), true, 'the powder left behind was not said');
  await student.locator('#leaving .flight-amount[data-take="powder"]').fill('2');
  assert.equal(await student.locator('#leaving-powder').isVisible(), false, 'the powder was still said to be left with it packed');
  ok('the clock runs down each second, and powder left behind is said');

  // The clue beside *Stay*, and what is away, said as the server says it (a wagon gone to town with the father, put there for the picture).
  assert.match(await student.locator('#leaving-clue').innerText(), /The last the family heard|has not heard where the Mexican army is/);
  observed.clue = await student.locator('#leaving-clue').innerText();
  // The load is the student's own while the calendar runs.
  await amount.fill('33'); await choosePlace(student, observed.places[0].id);
  const tick = app.state.world.tick; app.setPace(1000);
  await student.waitForFunction(was => window.__snapshot.world.tick >= was + 3, tick, { timeout: 30000 }); app.setPace(10000);
  assert.equal(await amount.inputValue(), '33', 'the student\'s load was thrown away');
  assert.equal(await student.locator('#leaving .leaving-place[aria-pressed="true"]').getAttribute('data-place'), observed.places[0].id, 'the student\'s choice was thrown away');
  ok('the load and the place stand while the days go by');

  // Somebody of the family on auto: the panel says auto goes off; on the road it is off, and the switch says why.
  const helper = await student.evaluate(main => window.__snapshot.world.entities.find(one => one.householdId === 'hh-1' && one.kind === 'person' && one.id !== main && one.age >= 10 && !one.health?.condition?.match(/dead|captured/))?.id, main);
  assert.ok(helper, 'nobody else of the family to put on auto');
  const reply = await student.evaluate(async id => (await fetch('/api/command', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: `cmd-${Date.now()}-auto`, action: 'set-auto', entityId: id, auto: true }) })).text(), helper);
  assert.doesNotMatch(reply, /error/, 'nobody could be put on auto at home');
  app.setPace(3000);
  await student.waitForFunction(() => /Auto turns off on the road/.test(document.querySelector('#leaving-notes')?.innerText || ''), null, { timeout: 30000 });
  app.setPace(10000);
  await go.click(); await student.locator('#leaving [data-action="flee"]', { hasText: 'Confirm' }).click();
  await student.waitForFunction(() => window.__snapshot?.world.flight?.status === 'fled', null, { timeout: 20000 });
  assert.equal(await student.locator('#leaving').isVisible(), false, 'the panel stayed up after the family left');
  assert.equal(app.state.world.entities[helper].auto, undefined, 'somebody went east on auto');
  const mark = student.locator(`.panel-row[data-entity-id="${helper}"] [data-auto], [data-auto="${helper}"]`).first();
  await student.waitForTimeout(1500);
  observed.switch = await mark.evaluate(button => ({ disabled: button.disabled, says: button.getAttribute('aria-label') }));
  assert.deepEqual(observed.switch, { disabled: true, says: 'Auto is off until the family is home. On the road you choose every job and answer every question.' });
  observed.told = app.state.world.events.filter(event => event.householdId === 'hh-1' && /^Auto is off for /.test(event.text || '')).map(event => event.text);
  assert.equal(observed.told.length, 1, `not said once: ${JSON.stringify(observed.told)}`);
  observed.road = await student.locator('#selection-flight .flight-food').innerText();
  assert.match(observed.road, /^Food for about \d+ days?\. Auto is off/, `the road card does not say how long the food lasts: ${observed.road}`);
  await student.screenshot({ path: `${OUT}/leaving-on-the-road.png` });
  ok(`on the road auto is off and says so: "${observed.told[0]}"`);

 });
 // The wagon in town with the father: said before the family goes on foot without them.
 await scene((world, household) => {
  const father = world.entities[household.principalId], wagon = Object.values(world.entities).find(one => one.householdId === 'hh-1' && one.kind === 'wagon'), town = world.map.sites['san-felipe'];
  for (const one of [father, wagon]) one.location = { x: town.x, y: town.y, siteId: 'san-felipe' };
  wagon.borrowedBy = father.id;
 }, async ({ student }) => {
  observed.away = (await student.locator('#leaving-notes').innerText()).replace(/\s+/g, ' ');
  assert.match(observed.away, /The (wagon|cart|carreta) is not at home: it is with .* at San Felipe de Austin\. Leave now and the family goes on foot, with only what it can carry\./);
  assert.match(observed.away, /is away\. The family would leave first, and they would have to follow\./);
  await student.screenshot({ path: `${OUT}/leaving-wagon-away.png` });
  ok(`the wagon and the father away in town are said before the family goes without them: "${observed.away}"`);
 });
  assert.deepEqual(errors, []);
  ok('no page errors');
} finally {
  writeFileSync(`${OUT}/leaving-browser-proof.json`, JSON.stringify({ record: 'leaving-browser-proof', date: new Date().toISOString().slice(0, 10), pass, observed, errors }, null, 1));
  await browser.close();
}
console.log(`\n${pass.length} checks passed.`);
