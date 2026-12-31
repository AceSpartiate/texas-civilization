// Help in Spanish on the page (public/spanish.js, docs/SPANISH_HELP.md), and the windows it is read in: the shop window with Send always in it, and one
// question on the screen at a time. A 1366 by 633 page, as a Chromebook gives.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const app = createClassroom({ seed: 'spanish-proof', playerCount: 5, tickMs: 1500, worldFactory: (seed, n) => createGonzalesWorld(seed, n, { map: 'colonies', neighbours: true, starts: true }) });
const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const page = await (await browser.newContext({ viewport: { width: 1366, height: 633 } })).newPage(), errors = [], measured = {};
page.on('pageerror', error => errors.push(error.message));
const spanish = selector => page.evaluate(selector => document.querySelector(selector)?.dataset.es || '', selector);
const until = (what, test, arg) => page.waitForFunction(test, arg, { timeout: 30000 }).catch(() => assert.fail(`never: ${what}`));
try {
  await page.goto(url);
  await page.locator('#join').waitFor({ state: 'visible' });
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').filter(one => /spanish-words/.test(one.name)).length), 0, 'the words are fetched before anybody asked for them');
  assert.equal(await page.locator('[data-es]').count(), 0, 'Spanish before anybody asked for it');
  await page.locator('#join .spanish-switch').click();
  await until('the join page in Spanish', () => /código/i.test(document.querySelector('#join .join-code-box')?.dataset.es || ''));
  assert.equal((await page.locator('#join > button:not(.spanish-switch)').textContent()).trim(), 'Join', 'the English was taken away');

  await page.locator('[name=name]').fill('Ana R'); await page.locator('[name=code]').fill(app.state.sessionCode); await page.locator('#join > button:not(.spanish-switch)').click();
  await page.waitForFunction(() => window.__snapshot?.world.householdId); await meetFamily(page);
  const host = await fetch(`${url}/api/host`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: app.state.hostKey }) });
  const started = await fetch(`${url}/api/command`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: host.headers.getSetCookie().map(one => one.split(';')[0]).join('; ') }, body: JSON.stringify({ id: 'spanish-proof-start', action: 'start', anyway: true }) });
  assert.equal(started.status, 200);
  await until('the First days list and a tip in Spanish', () => document.querySelector('#first-days-next strong')?.dataset.es && document.querySelector('#tip .tip-words')?.dataset.es);
  measured.firstDays = await spanish('#first-days-next strong'); measured.tip = await spanish('#tip .tip-words');
  mkdirSync('docs/evidence', { recursive: true });
  await page.screenshot({ path: 'docs/evidence/spanish-help.png' });

  // The shop window: a tip over it and three goods on the list, and Send is in it and on the screen.
  const job = name => page.evaluate(name => { const one = [...document.querySelectorAll('.panel-icons button')].find(button => button.dataset.name === name && button.offsetParent); one?.click(); return Boolean(one); }, name);
  await until('a way to town on the bar', () => [...document.querySelectorAll('.panel-icons button')].some(one => one.dataset.name === 'Go to town to trade' && one.offsetParent && one.getAttribute('aria-disabled') !== 'true'));
  assert.ok(await job('Go to town to trade'));
  await page.locator('#errand').waitFor({ state: 'visible' });
  for (let i = 0; i < 3; i++) await page.locator('#errand-lines button', { hasText: '+' }).nth(i).click();
  await page.waitForTimeout(400);
  measured.shop = await page.evaluate(() => { const box = selector => document.querySelector(selector).getBoundingClientRect(), card = box('#errand'), send = box('#errand-send'), at = document.elementFromPoint(send.left + send.width / 2, send.top + send.height / 2);
    return { card: [card.top, card.bottom].map(Math.round), send: [send.top, send.bottom].map(Math.round), pressed: at?.id, listed: document.querySelectorAll('#errand-basket li').length, high: innerHeight }; });
  assert.ok(measured.shop.listed >= 3, 'nothing on the list');
  assert.ok(measured.shop.send[1] <= measured.shop.card[1] && measured.shop.card[1] <= measured.shop.high, `Send is outside its window: ${JSON.stringify(measured.shop)}`);
  assert.equal(measured.shop.pressed, 'errand-send', 'something lies over Send');

  // Another question asked while that one stands takes its place.
  await page.evaluate(() => document.querySelector('#family-collapse')?.click());
  await page.waitForTimeout(400);
  const open = () => page.evaluate(() => ['errand', 'leaving', 'auto-ask', 'going', 'call-menu'].filter(id => !document.getElementById(id).hidden));
  for (let i = 0; i < 3 && !(await open()).includes('auto-ask'); i++) { await page.evaluate(() => [...document.querySelectorAll('#family-panel .panel-auto')].filter(one => one.offsetParent)[1]?.click()); await page.waitForTimeout(1800); }
  assert.deepEqual(await open(), ['auto-ask'], 'the shop window still stands under the question about auto');
  assert.ok(await job('Go to town to trade')); await page.waitForTimeout(600);
  assert.deepEqual(await open(), ['errand'], 'the question about auto still stands under the shop window');
  await page.locator('#errand-close').click();

  // Turned off again, nothing of it is left, and it stays off.
  await page.locator('#tips-toggle').click();
  await page.locator('#tips-list .spanish-switch').click(); await page.waitForTimeout(2500);
  assert.equal(await page.locator('[data-es]').count(), 0, 'Spanish left behind');
  assert.equal(await page.evaluate(() => localStorage.getItem('tr_spanish')), 'no');
  assert.deepEqual(errors, []);
  writeFileSync('docs/evidence/spanish-help.json', `${JSON.stringify({ measured, limits: ['Nobody who speaks Spanish has read it.', 'One computer, a headless browser.'] }, null, 2)}\n`);
  console.log(`PASS: Spanish under the English on the join page, the First days list, a tip and the jobs; Send ${measured.shop.send[1]} of ${measured.shop.card[1]} px in its window; one question at a time`);
} finally {
  await browser.close();
  await app.close();
}
