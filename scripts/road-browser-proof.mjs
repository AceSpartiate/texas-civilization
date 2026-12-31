// The road east, in the browser: docs/ROAD_EAST.md (owner, 2026-09-16).
//
// tests/road.test.mjs proves the rules - the rain and the bog, the camp, the pursuit, who answers. This proves what a student
// and a teacher see: a wagon bogged on a rain day raises the "!" on the main person, which opens the card at the family's
// question with its three priced answers, and Unload and dig it out is pressed; Hunt from the camp is pressed on a row of the
// panel and the card says the family has halted while the Host's row says so in words; and later, camped at San Felipe as
// Santa Anna's column nears, the "!" opens the warning with Go on east to Lynchburg, which is pressed, and the family is on
// the road again (a warning of Sesma's division on the road before San Felipe, when one is put, is read off the card too and
// left to lapse). The class is a real one on the colonies map with rolled families, played in process through the first two
// periods and continued into the spring; the seed is the tests' own, chosen for rain on the family's first days on the road.
//
// Same computer only: headless Chrome. Run: npm run test:road
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { rollFamily, stepWorld } from '../sim/world.mjs';
import { beginSecondPeriod, beginThirdPeriod } from '../sim/periods.mjs';
import { chooseSite } from '../sim/homesite.mjs';
import { meetFamily } from './support/meet-family.mjs';
// docs/FAMILY_PANEL.md §12 (owner, 2026-09-21): a person's work is drawn only while they are the family's main person, so
// a proof that presses somebody's icon chooses them first, as a student does. Ten proofs were given this on 2026-09-21;
// this one presses "Hunt from the camp" on a row that is not the main person's and was not among them.
import { asMain } from './support/main-person.mjs';
import { openLeaving, choosePlace } from './support/leaving.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const pass = [];
const ok = label => { pass.push(label); console.log('PASS', label); };
const observed = {};
const shots = [];

function inTheSpring(seed, playerCount) {
  const world = createGonzalesWorld(seed, playerCount, { map: 'colonies' });
  for (const household of Object.values(world.households)) rollFamily(world, household);
  world.status = 'running';
  for (let i = 0; i < 9000 && !world.director.complete; i++) stepWorld(world);
  beginSecondPeriod(world); world.status = 'running';
  for (let i = 0; i < 9000 && !world.director.complete; i++) stepWorld(world);
  beginThirdPeriod(world);
  const household = world.households['hh-1'];
  assert.equal(household.settlementId, 'gonzales', 'the seed no longer deals the first family to Gonzales');
  // The house site chosen where the family's mark already stands, as the family would have in the first period. Since the
  // arrival on the real land (sim/settling.mjs) a family that never chose is asked the moment its student joins; played in
  // process with nobody choosing for it, this family was still choosing in April, and the chooser folded the family column
  // to faces over the rest of this run - its second parent's star could not be pressed (2026-09-26). At the mark itself, so
  // the house, and the road east from it, are where they were.
  if (household.choosingSite) { const home = world.map.sites[household.homeSiteId]; chooseSite(world, household, { x: home.x, y: home.y }); }
  household.improvements = { ...(household.improvements || {}), cabin: 'sound' };
  household.resources = { ...household.resources, food: 60, seed: 4, cotton: 2, powder: 4, money: 2 };
  world.status = 'lobby';
  return world;
}

// A tick every second and a half. Since 2026-09-29 a student's road question waits ninety real seconds and a work question
// ninety (sim/decision-budget.mjs `QUESTION_BUDGETS`); this proof leaves several to lapse, so it shortens them to what they
// were at this pace - the road's twelve ticks (18 s) and the hunt's six (9 s) - through the server's own option. That the
// real budgets hold is tests/real-time-limits.test.mjs's to prove.
const app = createClassroom({ seed: 'road-1638', playerCount: 8, tickMs: 1500, worldFactory: inTheSpring, questionBudgets: { road: 18_000, work: 9_000 } });
assert.equal(app.state.world.period, 3, 'the class did not reach the spring');
const port = await app.listen(0, '127.0.0.1'), url = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const errors = [];
mkdirSync('docs/evidence', { recursive: true });
const world = () => app.state.world;
const household = () => world().households['hh-1'];
const shot = async (page, name) => { const path = `docs/evidence/road-${name}.png`; await page.screenshot({ path }); shots.push(path); };
const hostRow = host => host.evaluate(() => window.__hostLive?.families.find(f => f.id === 'hh-1'));

try {
  const student = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 950 } })).newPage();
  student.on('pageerror', error => errors.push(`student: ${error.message}`));
  await student.goto(url);
  await student.locator('[name=name]').fill('Road reader');
  await student.locator('[name=code]').fill(app.state.sessionCode);
  await student.getByRole('button', { name: 'Join', exact: true }).click();
  await student.waitForFunction(() => window.__snapshot?.world.householdId === 'hh-1');
  // The family's last name and how the parents look, asked for once the rolled family is the student's (owner, 2026-09-17).
  await meetFamily(student);
  for (let i = 2; i <= 8; i++) {
    const response = await fetch(`${url}/api/join`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: `Reader ${i}`, code: app.state.sessionCode }) });
    assert.equal(response.status, 200);
  }
  const host = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 950 } })).newPage();
  host.on('pageerror', error => errors.push(`host: ${error.message}`));
  await host.goto(`${url}/host#${app.state.hostKey}`);
  await host.waitForFunction(() => window.__snapshot?.world.role === 'host');
  await host.getByRole('button', { name: 'Start' }).click();
  await student.waitForFunction(() => window.__snapshot?.world.status === 'running');

  // ---------------------------------------------------------------------------------------------- told to leave: go
  await student.waitForFunction(() => window.__snapshot?.world.flight?.status === 'ordered', null, { timeout: 60000 });
  // **The flight leaves on the tick it was ordered** (2026-09-26). Which day the wagon bogs is rolled against the weather where
  // the family is each day, so it moved with how many ticks the form took to fill - and on some runs the family reached San
  // Felipe before the rain (the failure recorded since the Alamo merge). The class is held to a tick every ten seconds while
  // the student fills the form and presses Confirm, as a slow reader would have it, and set back once they have gone.
  app.setPace(10000);
  observed.ordered = { tick: await student.evaluate(() => window.__snapshot.world.tick), paced: world().tick };
  const main = household().mainId || household().principalId;
  await student.locator(`[data-attention="${main}"]`).waitFor({ state: 'visible', timeout: 30000 });
  await student.locator(`[data-attention="${main}"]`).click({ force: true });
  await openLeaving(student, 15000);
  // Fifty of the sixty: the family has eaten since the morning, and the house is asked for whole amounts it still has.
  await student.locator('#leaving .flight-amount[data-take="food"]').fill('50');
  await student.locator('#leaving .flight-amount[data-take="powder"]').fill('4');
  await choosePlace(student, 'san-felipe');
  await student.locator('#leaving [data-action="flee"]').click();
  await student.locator('#leaving [data-action="flee"]', { hasText: 'Confirm' }).click();
  await student.waitForFunction(() => window.__snapshot?.world.flight?.status === 'fled', null, { timeout: 15000 });
  observed.ordered.fledAt = world().tick;
  app.setPace(1500);
  assert.equal(observed.ordered.fledAt, observed.ordered.tick, `the family did not leave on the tick it was told to go: ${JSON.stringify(observed.ordered)}`);
  assert.equal(household().flight.mode, 'wagon');
  ok('told to leave, the family loaded the wagon and set out for San Felipe');

  // ---------------------------------------------------------------------------------------------- the bog, and digging out
  // This waited **sixty seconds**, and the road does not work that fast. Stepped in process the wagon sticks 35 ticks
  // after the family sets out - 52 seconds at a tick every second and a half - and served to a browser it took **154**,
  // because the bog is rolled once a day against the weather where the family actually is, and a student who spends a
  // few ticks filling in the flee form is a different number of days along the road when each rain day arrives. Which
  // day it sticks on therefore moves with how long a human (or a proof) takes to press Confirm, by whole days at a time.
  // Nothing in the simulation is wrong; the sixty seconds were never enough, and the failure read as a bare
  // `waitForFunction` timeout that said nothing about the road at all.
  //
  // So: the server's own world is watched instead of the page's copy of it, the ceiling is the ten minutes the pursuit
  // below already allows rather than a number cut close to one measurement, and the flight is in the message.
  // ceiling: this is generous rather than exact, because the exact answer wants the flee to happen on a known tick, and
  // that would mean the proof pressing Confirm for the student instead of filling the form as one does. The way out, if
  // this ever wants to be quick, is `app.setPace` up to the bog and back, as the pursuit does.
  const bogWait = Date.now();
  while (household().flight?.ask?.id !== 'bog') {
    assert.ok(household().flight?.status === 'fled', `the family left the road before the wagon ever bogged: ${JSON.stringify(household().flight)}`);
    assert.ok(Date.now() - bogWait < 600000, `no bog in ten minutes: ${JSON.stringify(household().flight)}`);
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  observed.bogAfter = { seconds: Math.round((Date.now() - bogWait) / 1000), tick: world().tick };
  await student.waitForFunction(() => window.__snapshot?.world.flight?.ask?.id === 'bog', null, { timeout: 20000 });
  assert.ok(household().flight.bog, 'the wagon is not in the mud');
  const attention = student.locator(`[data-attention="${main}"]`);
  await attention.waitFor({ state: 'visible', timeout: 15000 });
  observed.bogNeed = await attention.getAttribute('data-need');
  assert.equal(observed.bogNeed, 'road', `the "!" is for ${observed.bogNeed}, not the road`);
  await attention.click({ force: true });
  await student.locator('#selection-flight [data-action="road-answer"][data-option="dig"]').waitFor({ state: 'visible', timeout: 15000 });
  observed.bogCard = (await student.locator('#selection-flight').innerText()).replace(/\s+/g, ' ').trim();
  assert.match(observed.bogCard, /fast in the mud/);
  assert.match(observed.bogCard, /It is raining/);
  observed.bogAnswers = await student.locator('#selection-flight [data-action="road-answer"]').evaluateAll(buttons => buttons.map(b => ({ option: b.dataset.option, disabled: b.disabled, text: b.innerText.replace(/\s+/g, ' ').trim() })));
  assert.deepEqual(observed.bogAnswers.map(a => a.option), ['dig', 'wait', 'abandon']);
  assert.ok(observed.bogAnswers.every(a => /hours|Nothing spent|carries/.test(a.text)), 'an answer without its price');
  observed.hostBogged = (await hostRow(host))?.people?.map(p => p.where);
  assert.ok(observed.hostBogged?.some(where => /bogged in the mud on the road east to San Felipe/.test(where)), `the Host's row does not say bogged: ${observed.hostBogged}`);
  await shot(student, 'bogged');
  // On a Chromebook every answer is on the card as it opens, with nothing scrolled: they stood below its bottom edge, under the picture and the
  // words, while the seconds ran (found by playing, 2026-12-31).
  await student.setViewportSize({ width: 1366, height: 633 });
  await student.waitForTimeout(600);
  observed.answersSeen = await student.evaluate(() => { const card = document.querySelector('#selection'); card.scrollTop = 0; const box = card.getBoundingClientRect();
    return [...card.querySelectorAll('[data-action="road-answer"]')].map(one => { const at = one.getBoundingClientRect(); return at.top >= box.top && at.bottom <= Math.min(box.bottom, innerHeight); }); });
  await shot(student, 'bogged-chromebook');
  assert.deepEqual(observed.answersSeen, [true, true, true], 'an answer to the road is off the card on a Chromebook');
  await student.setViewportSize({ width: 1440, height: 950 });
  await student.locator('#selection-flight [data-action="road-answer"][data-option="dig"]').click();
  await student.waitForFunction(() => window.__snapshot?.world.flight?.bogged?.freeing === true, null, { timeout: 15000 });
  assert.ok(household().flight.bog?.freeing, 'digging was not begun');
  await student.waitForFunction(() => !window.__snapshot?.world.flight?.bogged, null, { timeout: 30000 });
  assert.ok(Number.isFinite(household().flight.oxSpentUntil), 'the ox was not spent');
  observed.dugOut = (await student.locator('#selection-flight').innerText()).replace(/\s+/g, ' ').trim();
  assert.match(observed.dugOut, /ox is spent/);
  // The spent ox draws the wagon at half its pace, one mile an hour: it read "at about 1 miles an hour" (2026-09-28).
  assert.doesNotMatch(observed.dugOut, /\b1 miles\b/, `the card says "1 miles": ${observed.dugOut}`);
  ok(`the wagon bogged on a rain day; the "!" opened the card at the question with three priced answers, and the Host's row read bogged; Unload and dig it out was pressed and the wagon came free with the ox spent`);

  // ---------------------------------------------------------------------------------------------- hunt from the camp
  // Looked up by id each time: the server's world object is replaced between ticks, so a person held from before is stale.
  const hunterId = (household().members.map(id => world().entities[id]).find(one => one.id !== main && one.kind === 'person' && (one.kin?.role === 'father' || one.kin?.role === 'mother' || one.age >= 16)) || world().entities[main]).id;
  const hunter = () => world().entities[hunterId];
  // The hunter is chosen before their work is pressed (§12): until they are the family's main person their icons are in
  // the page but drawn nowhere, and this read as a sixty-second timeout on a button Chrome could see and not press.
  await asMain(student, hunterId);
  await student.waitForFunction(id => { const icon = document.querySelector(`.panel-row[data-entity-id="${id}"] .panel-icon[data-key="hunt-road"]`); return icon && !icon.disabled; }, hunterId, { timeout: 60000 });
  await student.locator(`.panel-row[data-entity-id="${hunterId}"] .panel-icon[data-key="hunt-road"]`).click();
  await student.waitForFunction(id => window.__snapshot?.world.entities.find(e => e.id === id)?.chore?.id === 'hunt-road', hunterId, { timeout: 15000 });
  assert.equal(hunter().chore?.id, 'hunt-road');
  assert.ok(household().members.map(id => world().entities[id]).filter(one => one.travel).every(one => one.travel.halted), 'the family went on while the hunter was out');
  observed.huntGlow = await student.evaluate(id => document.querySelector(`.panel-row[data-entity-id="${id}"] .panel-icon[data-key="hunt-road"]`)?.dataset.active, hunterId);
  assert.equal(observed.huntGlow, 'true', 'the hunt icon does not glow');
  // The star goes back where the rest of this run expects it: the road's "!" is raised on the family's main person, and
  // the warning at San Felipe below is pressed on `main`.
  await asMain(student, main);
  await student.locator(`.panel-row[data-entity-id="${main}"] .panel-portrait`).click();
  await student.waitForFunction(() => /halted: hunt from the camp/i.test(document.querySelector('#selection-flight')?.innerText || ''), null, { timeout: 15000 });
  observed.hostCamped = (await hostRow(host))?.people?.map(p => p.where);
  assert.ok(observed.hostCamped?.some(where => /camped on the road east to San Felipe de Austin: hunt from the camp/.test(where)), `the Host's row does not say camped: ${observed.hostCamped}`);
  await shot(student, 'camp');
  ok(`Hunt from the camp pressed on ${hunter().name}'s row: the icon glows, the family is halted, the card says so and the Host's row reads camped: hunt from the camp`);
  await student.waitForFunction(id => !window.__snapshot?.world.entities.find(e => e.id === id)?.chore, hunterId, { timeout: 90000 });
  ok('the hunt ended and the family went on');

  // ---------------------------------------------------------------------------------------------- the pursuit, at San Felipe
  // The class is run on fast (`app.setPace`; `app.state` is a copy, so the live world cannot be stepped in process) to the
  // days the column nears San Felipe, the family answering nothing meanwhile (since 2026-09-27 a question nobody answers
  // lapses and nothing new is done, sim/lapse.mjs: a family on the move goes on); the moment the warning is put at San
  // Felipe, the pace is the class's again so the pages see it stand.
  //
  // **A warning on the road first is the road working** (2026-09-28). Since the Mexican advance (2026-09-26, sim/advance.mjs)
  // Sesma's division comes into Gonzales on March 14 and down this same road to the Colorado by the 20th, and a family that
  // left on the order, stuck in the mud, dug out and stopped to hunt is inside twenty miles of it: the card says "Sesma's
  // column is about 19 miles off" with Press on. Whether that is put before the hunt ends - and lapses unseen here - or
  // after, turned on a tick or two of how long the page took to press the hunt; this waited for the first warning of any
  // kind, and on a run where the hunt ended first it read Sesma's on the road as the one at San Felipe. It waits now for the
  // warning put to the family **camped at San Felipe**, which is the one this section proves; a warning on the road before
  // it is noted in the evidence with the words the card gave, and left to lapse as every other question here is.
  app.setPace(300);
  const started = Date.now();
  observed.roadWarnings = [];
  while (!(household().flight?.ask?.id === 'danger' && household().flight.status === 'refuged')) {
    const flight = household().flight;
    assert.ok(Date.now() - started < 600000, `no warning came at San Felipe in ten minutes: ${JSON.stringify(flight)}`);
    assert.ok(['fled', 'refuged'].includes(flight?.status) && !flight.overtaken, `the family was stopped on the road to San Felipe: ${JSON.stringify(flight)}`);
    if (flight.ask?.id === 'danger' && flight.danger && !observed.roadWarnings.some(one => one.id === flight.danger.id)) {
      // Read off the student's card at the class's pace (the question stands twelve ticks), then on fast again.
      app.setPace(1500);
      const seen = { id: flight.danger.id, tick: world().tick, status: flight.status };
      observed.roadWarnings.push(seen);
      await student.waitForFunction(id => window.__snapshot?.world.flight?.ask?.id === 'danger' && document.querySelector('#selection-flight [data-action="road-answer"][data-option="press-on"]'), seen.id, { timeout: 15000 });
      seen.card = (await student.locator('#selection-flight').innerText()).replace(/\s+/g, ' ').trim();
      assert.match(seen.card, /column is (about \d+ miles?|less than a mile) off/, `the warning on the road does not say how far off the column is: ${seen.card}`);
      assert.doesNotMatch(seen.card, /\b1 miles\b/);
      app.setPace(300);
    }
    await new Promise(resolve => setTimeout(resolve, 40));
  }
  app.setPace(1500);
  observed.pursuitReached = { tick: world().tick, danger: { ...household().flight.danger } };
  assert.equal(household().flight.refuge, 'san-felipe', `the family is not camped at San Felipe: ${household().flight.status} ${household().flight.refuge}`);
  assert.ok(household().flight.danger, 'no warning stands at San Felipe');
  const warned = student.locator(`[data-attention="${main}"]`);
  await warned.waitFor({ state: 'visible', timeout: 15000 });
  await warned.click({ force: true });
  await student.locator('#selection-flight [data-action="road-answer"][data-option="press-on"]').waitFor({ state: 'visible', timeout: 15000 });
  observed.dangerCard = (await student.locator('#selection-flight').innerText()).replace(/\s+/g, ' ').trim();
  assert.match(observed.dangerCard, /Santa Anna.s column is about \d+ miles off/);
  assert.match(observed.dangerCard, /Go on east to Lynchburg/);
  assert.doesNotMatch(observed.dangerCard, /\b1 miles\b/);
  observed.hostWaiting = (await hostRow(host))?.waiting;
  assert.ok(observed.hostWaiting >= 1, 'the Host does not count the warning as waiting on the family');
  await shot(student, 'warned');
  await student.locator('#selection-flight [data-action="road-answer"][data-option="press-on"]').click();
  await student.waitForFunction(() => window.__snapshot?.world.flight?.status === 'fled' && window.__snapshot?.world.flight?.refuge === 'lynchburg', null, { timeout: 15000 });
  assert.equal(household().flight.refuge, 'lynchburg');
  assert.equal(household().flight.overtaken, undefined);
  ok(`camped at San Felipe as Santa Anna's column neared, the "!" opened the warning (${observed.dangerCard.match(/about \d+ miles off/)?.[0]}); Go on east to Lynchburg was pressed and the family is on the road again${observed.roadWarnings.length ? ` (warned on the road before it, and read on the card: ${observed.roadWarnings.map(one => one.card.match(/\S+[’']s column is [^,]* off/)?.[0]).join('; ')})` : ''}`);

  await student.setViewportSize({ width: 400, height: 860 });
  await student.waitForTimeout(600);
  const overflow = await student.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(overflow <= 1, `the page scrolls sideways at phone width by ${overflow}px`);
  ok('at phone width the page does not scroll sideways');

  assert.deepEqual(errors, [], `a page threw: ${errors.join(' | ')}`);
  ok('no page errors');
  writeFileSync('docs/evidence/road-browser.json', `${JSON.stringify({
    record: 'The road east, in a browser: docs/ROAD_EAST.md',
    date: new Date().toISOString().slice(0, 10), verdict: 'PASS',
    note: 'Same computer only. A real class on the colonies map with rolled families, played in process through two periods and continued into the spring, the seed chosen for rain on the first family\'s first days on the road; served live at a tick every second and a half. The pursuit was reached by running the paused class on in process to the days Santa Anna\'s column nears San Felipe. No LAN or district claim.',
    checks: pass, observed, screenshots: shots,
  }, null, 2)}\n`);
  console.log(`\n${pass.length} checks passed.`);
} finally {
  await browser.close();
  await app.close();
}
