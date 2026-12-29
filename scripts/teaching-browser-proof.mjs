// What the game teaches, on the page (docs/TEACHING.md, 2026-12-28): the six cards after the wagon is packed, on a Chromebook's screen and
// from the Host; the question that ends a day, whose answers never reach the projector; the report; Travis's letter and a word tapped; the
// talking point; and "Previously" when the class is opened again. The rules behind them are tests/teaching.test.mjs.
//
// Same computer only: headless Chrome at 1366x633 for the student and 1366x768 for the Host. Run: npm run test:teaching
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { momentOf } from '../sim/directors.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { HOW_WE_GOT_HERE } from '../sim/how-we-got-here.mjs';
import { stepWorld } from '../sim/world.mjs';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const pass = [], errors = [], shots = [];
const ok = label => { pass.push(label); console.log('PASS', label); };
mkdirSync('docs/evidence/teaching', { recursive: true });
const shot = async (page, name) => { const path = `docs/evidence/teaching/${name}.png`; await page.screenshot({ path }); shots.push(path); };
const dir = mkdtempSync(join(tmpdir(), 'texas-teach-'));
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const watch = (page, who) => { page.on('pageerror', error => errors.push(`${who}: ${error.message}`)); return page; };
const student = async (url, code) => {
  const page = watch(await (await browser.newContext({ viewport: { width: 1366, height: 633 } })).newPage(), 'student');
  await page.goto(url); await page.locator('[name=name]').fill('Reader'); await page.locator('[name=code]').fill(code);
  await page.getByRole('button', { name: 'Join', exact: true }).click(); await page.waitForFunction(() => window.__snapshot?.world.householdId, null, { timeout: 20000 });
  await meetFamily(page, undefined, { cards: true }); return page;
};
const teacher = async (url, key) => {
  const page = watch(await (await browser.newContext({ viewport: { width: 1366, height: 768 } })).newPage(), 'host');
  await page.goto(`${url}/host#${key}`); await page.waitForFunction(() => window.__snapshot?.world.role === 'host'); return page;
};
const press = (page, name) => page.locator('#sheet').getByRole('button', { name, exact: true }).click();
const sheetIs = (page, kind) => page.waitForFunction(want => (document.querySelector('#sheet').hidden ? null : document.querySelector('#sheet').dataset.kind) === want, kind, { timeout: 15000 });
/** The sheet and its buttons stand whole on the screen; `still` when nothing on it may need scrolling. */
const fits = async (page, what, still = false) => {
  const measured = await page.evaluate(() => { const sheet = document.querySelector('#sheet > .sheet-page') || document.querySelector('#sheet'), body = document.querySelector('#sheet .sheet-body'), last = document.querySelector('#sheet footer').getBoundingClientRect(); return { bottom: last.bottom, high: innerHeight, more: body.scrollHeight - body.clientHeight, left: sheet.getBoundingClientRect().left }; });
  assert.ok(measured.bottom <= measured.high && measured.left >= 0, `${what} runs off the screen: ${JSON.stringify(measured)}`);
  if (still) assert.ok(measured.more <= 1, `${what} has to be scrolled: ${JSON.stringify(measured)}`);
};
let app, second;
try {
  app = createClassroom({ savePath: join(dir, 'one.json'), seed: 'teaching-page', playerCount: 5, tickMs: 9500, worldFactory: createGonzalesWorld });
  const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
  const host = await teacher(url, app.state.hostKey), page = await student(url, app.state.sessionCode);
  await page.locator('#wagon-done').waitFor({ state: 'visible', timeout: 15000 });
  assert.equal(await page.locator('#sheet').isHidden(), true, 'the cards stood over the wagon');
  await page.locator('#wagon-done').click(); await sheetIs(page, 'cards');
  for (const [index, card] of HOW_WE_GOT_HERE.entries()) {
    assert.equal(await page.locator('#sheet-title').textContent(), card.title); await fits(page, `the card "${card.title}"`, true);
    await page.waitForTimeout(900); await shot(page, `card-${index + 1}-${card.id}`);
    if (index < HOW_WE_GOT_HERE.length - 1) await press(page, 'Next');
  }
  await press(page, 'Close'); await page.reload(); await page.waitForFunction(() => window.__snapshot?.world.householdId); await page.waitForTimeout(1200);
  assert.equal(await page.locator('#sheet').isHidden(), true, 'the cards came again on a reload');
  ok('the six cards come once the wagon is packed, stand whole on a Chromebook\'s screen, and do not come twice');
  await host.locator('#host-cards').click(); await sheetIs(host, 'cards'); await fits(host, 'the Host\'s card', true); await host.waitForTimeout(2500); await shot(host, 'host-card'); await press(host, 'Skip');
  await page.locator('#journal-toggle').click(); await page.locator('#journal-learn [data-sheet=cards]').click(); await sheetIs(page, 'cards');
  await host.locator('#host-controls [data-action=start]').click(); await host.waitForTimeout(600);
  if (app.state.world.status === 'lobby') await host.locator('#host-controls [data-action=start]').click();
  await page.waitForFunction(() => document.querySelector('#sheet').hidden, null, { timeout: 15000 });
  ok('the Host has them too, the journal keeps them, and Start puts them away');

  await host.locator('#host-day-end').click(); await sheetIs(host, 'day-end'); await fits(host, 'the questions', true); await shot(host, 'host-questions');
  const asked = await host.locator('#sheet .choice').first().textContent(); await host.locator('#sheet .choice').first().click();
  await sheetIs(page, 'question'); assert.equal(await page.locator('#sheet-title').textContent(), asked);
  await fits(page, 'the question'); await page.locator('#answer').fill('We left Tennessee for the land.'); await page.waitForTimeout(1500);
  assert.equal(await page.locator('#answer').inputValue(), 'We left Tennessee for the land.', 'what was being written was lost');
  await shot(page, 'question'); await press(page, 'Send');
  await host.waitForFunction(() => document.querySelector('.sheet-count')?.textContent.startsWith('1 of 1'), null, { timeout: 15000 }); await shot(host, 'host-count');
  assert.ok(!(await host.evaluate(() => document.body.textContent + JSON.stringify(window.__snapshot))).includes('Tennessee'), 'an answer is on the projected page');
  ok('the question stops the class, an answer is kept while it is written, and the projected page is told only the count');
  await press(host, 'Class report'); await sheetIs(host, 'report');
  const [report] = await Promise.all([host.context().waitForEvent('page'), press(host, 'Open the report')]);
  await report.waitForLoadState(); const read = await report.locator('body').innerText();
  assert.ok(read.includes('Reader') && read.includes('We left Tennessee for the land.') && read.includes(asked)); await shot(report, 'report'); await report.close();
  ok('the report opens in a tab of its own, after a warning about the projector, with the student and the answer');
  await app.close(); app = null;

  // A class at the first shots, whose family has heard of the siege: the letter, a word tapped, the talking point, and the next day.
  const world = createGonzalesWorld('teaching-late', 5, { map: 'colonies' }); world.status = 'running';
  while (world.minute < momentOf(world, 'publicOutcome') + 5) stepWorld(world);
  for (const household of Object.values(world.households)) delete household.absent;
  world.truth['alamo-siege'] = structuredClone(world.truth['cannon-request']);
  const word = Object.values(world.knowledge.households).find(heard => heard['cannon-request'])['cannon-request'];
  for (const heard of Object.values(world.knowledge.households)) heard['alamo-siege'] = { ...word, topicId: 'alamo-siege', text: 'Travis writes from the Alamo. The garrison will not surrender.', status: 'confirmed', receivedMinute: world.minute };
  const options = { savePath: join(dir, 'two.json'), seed: 'x', playerCount: 5, tickMs: 9500, worldFactory: () => structuredClone(world) };
  second = createClassroom(options); const port = await second.listen(0, '127.0.0.1'), later = `http://127.0.0.1:${port}`;
  const board = await teacher(later, second.state.hostKey), reader = await student(later, second.state.sessionCode);
  await board.locator('#talk-chip').waitFor({ state: 'visible', timeout: 15000 }); await shot(board, 'host-talk-offer');
  assert.ok(await board.evaluate(() => { const box = id => document.querySelector(id).getBoundingClientRect(), chip = box('#talk-chip'), said = box('#host-spotlight'); return !said.width || said.right <= chip.left || said.bottom <= chip.top || said.top >= chip.bottom; }), 'the talking point covers the spotlight');
  await board.locator('#talk-chip').getByRole('button', { name: 'Pause and ask' }).click(); await sheetIs(board, 'talk'); await fits(board, 'the talking point', true);
  await board.waitForFunction(() => window.__snapshot.world.status === 'paused'); await shot(board, 'host-talk');
  assert.ok(!(await reader.evaluate(() => JSON.stringify(window.__snapshot))).includes('better claim'), 'a student was sent the talking point');
  await press(board, 'Done'); await board.waitForFunction(() => document.querySelector('#talk-chip').hidden && !window.__snapshot.teaching.talk, null, { timeout: 15000 });
  ok('the talking point is offered to the Host alone, stops the class only when pressed, and does not come back');
  if (await reader.locator('#journal-toggle').getAttribute('aria-expanded') !== 'true') await reader.locator('#journal-toggle').click();
  await reader.locator('.report-letter').first().click(); await sheetIs(reader, 'letter'); await fits(reader, 'the letter'); await shot(reader, 'letter');
  assert.match(await reader.locator('#sheet').textContent(), /I shall never surrender or retreat/);
  await reader.waitForFunction(() => [...CSS.highlights.get('glossary') || []].some(one => one.startContainer.parentElement?.closest('#sheet')), null, { timeout: 5000 });
  const tapped = await reader.evaluate(() => { const range = [...CSS.highlights.get('glossary')].find(one => one.startContainer.parentElement?.closest('#sheet')); const box = range?.getBoundingClientRect(); return box && { said: range.toString(), x: box.left + 5, y: box.top + box.height / 2 }; });
  assert.ok(tapped, 'no word of the letter is marked'); await reader.mouse.click(tapped.x, tapped.y); await reader.locator('#word-card').waitFor({ state: 'visible', timeout: 5000 }); await shot(reader, 'word');
  await press(reader, 'Close'); ok(`the letter opens from the journal, and "${tapped.said}" tells its meaning at a tap`);

  await second.close(); second = createClassroom(options); await second.listen(port, '127.0.0.1');
  await Promise.all([reader.reload(), board.reload()]); await sheetIs(board, 'previously'); await shot(reader, 'previously'); await sheetIs(reader, 'previously');
  await fits(reader, 'Previously', true); await fits(board, 'the Host\'s Previously', true); await shot(reader, 'previously'); await shot(board, 'host-previously');
  await press(board, 'Close'); await board.locator('#host-controls [data-action=resume]').click(); await reader.waitForFunction(() => document.querySelector('#sheet').hidden, null, { timeout: 15000 });
  ok('the class opened again tells the last day to the family and to the room, and Resume puts it away');
  assert.deepEqual(errors, []);
  writeFileSync('docs/evidence/teaching/proof.json', `${JSON.stringify({ record: 'teaching-browser-proof', where: 'headless Chrome on this computer', pass, shots }, null, 2)}\n`);
} finally { await browser.close(); await app?.close?.(); await second?.close?.(); rmSync(dir, { recursive: true, force: true }); }
