// A child who presses whatever is on the screen (2026-12-31). No written test found what this did in one night: a dead child's switch that
// stopped Auto for the whole class, words that went out under the pointer, a "Send" that could only be refused, a box over an urgent question.
// It goes through the autumn, the winter, the Scrape and the last days with their ending on a Chromebook's usable screen, then does the same to the Host's page with a class of six, and holds
// the class to five things:
//   - no error on the page;
//   - no fault the server has to leave out of a tick to go on (server/app.mjs `inParts`);
//   - no button whose words cannot be read, with the pointer on it or off it;
//   - one box to choose in at a time, no message squeezed to a line, and none left up over the ending;
//   - the class still running, and time still passing, at the end.
// What the server refused is printed and not judged: some refusals are the game's own answer.
//
//   npm run test:random-child                     all five parts, 70 seconds each
//   SEED=x PART=autumn FOR=600000 SHOTS=<folder> npm run test:random-child
//
// ceiling: the presses are drawn from the seed, but what is on the screen when each lands is the clock's, so a run is not the same twice. A fault is
// told with the last presses before it; a seed in front of a recorded clock is the way out, if one ever cannot be found again from those.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { beginSecondPeriod, beginThirdPeriod } from '../sim/periods.mjs';
import { stepWorld } from '../sim/world.mjs';
import { dateOf } from '../sim/clock.mjs';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const SEED = process.env.SEED || 'random-child', FOR = Number(process.env.FOR || 70000), SHOTS = process.env.SHOTS || null;
const PARTS = process.env.PART ? [process.env.PART] : ['autumn', 'winter', 'spring', 'last', 'host'];
/** Words under this contrast against what they stand on cannot be read at all; the marks that are a picture (★) are not words. */
const UNREADABLE = 2;

const finish = world => { for (let i = 0; i < 9000 && !world.director.complete; i++) stepWorld(world); assert.ok(world.director.complete, 'the days before did not finish'); };
function later(seed, count, periods, there) {
  const world = createGonzalesWorld(seed, count, { map: 'colonies' });
  for (const begin of periods) { world.status = 'running'; finish(world); begin(world); }
  world.status = 'running';
  world.periodStart = world.minute;
  for (let i = 0; i < 6000 && !there(world, i); i++) stepWorld(world);
  delete world.periodStart;
  world.status = 'lobby';
  return world;
}
const WORLDS = {
  autumn: (seed, count) => createGonzalesWorld(seed, count, { map: 'colonies', neighbours: true, starts: true }),
  // The second day, from its first morning: the winter's town, its votes, the enlistings and the word from Béxar.
  winter: (seed, count) => later(seed, count, [beginSecondPeriod], world => world.minute >= world.periodStart + 60 * 24),
  spring: (seed, count) => later(seed, count, [beginSecondPeriod, beginThirdPeriod], (_, ticks) => ticks >= 60),
  // The last days, with San Jacinto and the ending in them.
  last: (seed, count) => later(seed, count, [beginSecondPeriod, beginThirdPeriod], world => dateOf(world, world.minute) >= Date.UTC(1836, 3, 19)),
};
WORLDS.host = WORLDS.autumn;
/** Never pressed: what leaves the class, ends it, or makes a noise. A teacher means those. */
const NOT_PRESSED = /leave the class|sign out|listen|sound|full screen|end game|end the|stop for today|remove|new class|^close the class/i;
/** A number from 0 to 1, the same ones for the same seed. */
function dice(seed) {
  let r = [...seed].reduce((sum, letter) => Math.imul(sum ^ letter.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return () => { r = (Math.imul(r ^ (r >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return ((r ^ (r >>> 13)) >>> 0) / 4294967296; };
}
// What is asked is pressed more than what is only there, or a child would spend the class on the map's own buttons.
const weight = one => /ask-option|work-option/.test(one.kind) ? 14 : /encounter|military|tip|town-scene|site-choose|auto-ask|lapse/.test(one.box + one.id) ? 8
  : /panel-icon/.test(one.kind) ? 5 : /first-days/.test(one.box) ? 3 : /map-nav/.test(one.box) ? 0.6 : 1.5;

/** On the page: every button that could be pressed now, kept in `window.__pressable`. */
function pressable() {
  window.__pressable = [];
  return [...document.querySelectorAll('button,select,[role=button]')].filter(node => {
    const box = node.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    if (!box.width || !box.height || node.disabled || node.getAttribute('aria-disabled') === 'true' || x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    const top = document.elementFromPoint(x, y);
    return top && (top === node || node.contains(top));
  }).map((node, at) => {
    window.__pressable.push(node);
    return { at, words: (node.innerText || node.getAttribute('aria-label') || node.title || node.id || '').trim().replace(/\s+/g, ' ').slice(0, 60), id: node.id, kind: String(node.className), box: node.closest('[id]')?.id || '' };
  });
}
/** On the page: the words of buttons that cannot be read where they stand. A background that is a picture is not measured. */
function unreadable(least) {
  const numbers = text => (text.match(/[\d.]+/g) || []).map(Number);
  const light = colour => { const part = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * part(colour[0]) + 0.7152 * part(colour[1]) + 0.0722 * part(colour[2]); };
  const found = [];
  for (const node of document.querySelectorAll('button,button *')) {
    const words = [...node.childNodes].filter(child => child.nodeType === 3).map(child => child.textContent).join('').trim();
    if (!/[\p{L}\d×+−]/u.test(words) || node.closest('button').disabled) continue;
    const box = node.getBoundingClientRect();
    if (box.width < 8 || box.height < 8) continue;
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    if (!top || !(top === node || node.contains(top))) continue;
    let behind = null;
    for (let one = node; one && !behind; one = one.parentElement) {
      const style = getComputedStyle(one), colour = numbers(style.backgroundColor);
      if (style.backgroundImage !== 'none') {
        const first = style.backgroundImage.includes('url(') ? null : style.backgroundImage.match(/rgba?\([^)]*\)/);
        const own = first ? numbers(first[0]) : null;
        if (!own) { behind = 'picture'; } else if (own.length === 3 || own[3] >= 0.85) behind = own;
      }
      if (!behind && (colour.length === 3 || colour[3] >= 0.85)) behind = colour;
    }
    if (!behind || behind === 'picture') continue;
    const a = light(numbers(getComputedStyle(node).color)), b = light(behind), contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    if (contrast < least) found.push(`"${words.slice(0, 40)}" ${contrast.toFixed(1)} to 1 (${node.closest('button').id || node.closest('button').className || 'button'}${node.closest('button').matches(':hover') ? ', the pointer on it' : ''})`);
  }
  return found;
}
/** On the page: boxes that stand in one another's place, and any left up when the story is told. */
function crowded() {
  const up = ids => ids.filter(id => { const one = document.querySelector(id); return one && one.getClientRects().length > 0; });
  const choosing = up(['#site-choose', '#survey-choose', '#house-plan', '#house-placement']), sheets = up(['#neighbours', '#tips-list', '#family-journal[data-open=true]']), world = window.__snapshot?.world;
  const notice = document.querySelector('#military-notice'), room = notice && !notice.hidden ? notice.getBoundingClientRect().height : 99;
  const over = world?.slice?.complete || world?.status === 'ended';
  const words = document.querySelector('.panel-row[data-focused=true] .panel-icons .panel-reason:not(.panel-travelling)')?.getBoundingClientRect();
  const card = document.querySelector('#selection'), box = card && !card.hidden && card.getClientRects().length && innerWidth > 760 ? card.getBoundingClientRect() : null;
  const met = (one, other) => Math.min(one.right, other.right) - Math.max(one.left, other.left) > 12 && Math.min(one.bottom, other.bottom) - Math.max(one.top, other.top) > 12;
  const boxOf = id => (up([id]).length ? document.querySelector(id).getBoundingClientRect() : null);
  const under = box && ['#site-choose', '#survey-choose', '#neighbours[data-open=true]', '.panel-row[data-focused=true] .panel-icons'].find(id => { const one = boxOf(id); return one && met(one, box); });
  const rows = innerWidth > 760 ? [...document.querySelectorAll('#family-panel .panel-row')].map(one => one.getBoundingClientRect()).filter(one => one.height) : [];
  const onRow = ['#site-choose', '#survey-choose'].find(id => { const one = boxOf(id); return one && rows.some(row => met(row, one)); });
  return [words?.height > words?.width && `a line of words stood on end, ${Math.round(words.width)} by ${Math.round(words.height)}`, under && `the card beside a person stands with ${under} over it`, onRow && `${onRow} stands over the family's own rows`, room > 1 && room < 38 && 'a message squeezed to a line', choosing.length > 1 && `${choosing.join(' and ')} up together`, sheets.length > 1 && `${sheets.join(' and ')} up together`,
    over && [...choosing, ...up(['#flight-open', '#leaving'])].length && `${[...choosing, ...up(['#flight-open', '#leaving'])].join(' and ')} still up when the story is told`].filter(Boolean);
}
/** On the page: the middle of every kind of button not yet looked at with the pointer on it. */
function newKinds() {
  window.__pointed ??= new Set();
  const kindOf = node => [node.id, node.className, node.getAttribute('aria-pressed'), node.dataset.active, node.closest('[id]')?.id].join('|');
  return [...document.querySelectorAll('button')].filter(node => {
    const box = node.getBoundingClientRect();
    if (box.width < 8 || box.height < 8 || node.disabled || window.__pointed.has(kindOf(node))) return false;
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    if (!top || !(top === node || node.contains(top))) return false;
    return true;
  }).slice(0, 6).map(node => { window.__pointed.add(kindOf(node)); const box = node.getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; });
}

const report = [], browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const leftOut = [], sayError = console.error;
console.error = (...words) => { const said = words.map(word => word?.stack || String(word)).join(' '); if (said.includes('left out')) leftOut.push(said.slice(0, 400)); sayError(...words); };
try {
  for (const part of PARTS) {
    const roll = dice(`${SEED}:${part}`), app = createClassroom({ seed: SEED, playerCount: 22, tickMs: 1100, worldFactory: WORLDS[part] });
    const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`, errors = [], faint = new Set(), crowds = new Set(), refused = new Set(), trail = [];
    const page = await (await browser.newContext({ viewport: { width: 1366, height: 633 } })).newPage();
    page.on('pageerror', error => errors.push(`${error.stack?.slice(0, 300)} << ${trail.slice(-6).join(' > ')}`));
    await page.goto(url);
    const key = await fetch(`${url}/api/host`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: app.state.hostKey }) });
    const Cookie = key.headers.getSetCookie().map(one => one.split(';')[0]).join('; ');
    const order = action => fetch(`${url}/api/command`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie }, body: JSON.stringify({ id: `host-${action}-${Date.now()}`, action, ...(action === 'start' && { anyway: true }) }) });
    if (part === 'host') {
      for (const name of ['Ada', 'Ben', 'Cal', 'Dee', 'Eli', 'Fay']) await fetch(`${url}/api/join`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, code: app.state.sessionCode }) });
      await page.setViewportSize({ width: 1366, height: 768 });
      await page.goto(`${url}/host#${app.state.hostKey}`);
      await page.waitForFunction(() => window.__snapshot?.world.role === 'host');
    } else {
      await page.locator('[name=name]').fill('Presser');
      await page.locator('[name=code]').fill(app.state.sessionCode);
      await page.getByRole('button', { name: 'Join', exact: true }).click();
      await page.waitForFunction(() => window.__snapshot?.world.householdId);
      await meetFamily(page);
    }
    await order('start');
    const from = app.state.world.tick, begun = Date.now(), look = async () => { for (const words of await page.evaluate(unreadable, UNREADABLE).catch(() => [])) faint.add(words); 
      // A card on its way out of the way is not a fault: only what still stands there most of a second later.
      const now = await page.evaluate(crowded).catch(() => []); if (!now.length) return;
      await page.waitForTimeout(800);
      const still = await page.evaluate(crowded).catch(() => []);
      for (const words of now) if (still.includes(words)) crowds.add(`${words} << ${trail.slice(-3).join(' > ')}`);
      if (SHOTS && now.some(words => still.includes(words))) { mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: `${SHOTS}/${part}-crowded-${crowds.size}.png` }).catch(() => {}); }
    };
    let presses = 0, shot = 0;
    while (Date.now() - begun < FOR) {
      if (app.state.world.status === 'paused') await order('resume');
      const open = (await page.evaluate(pressable).catch(() => [])).filter(one => !NOT_PRESSED.test(one.words + one.id));
      let at = roll() * open.reduce((sum, one) => sum + weight(one), 0);
      const pick = open.find(one => (at -= weight(one)) <= 0);
      if (pick) {
        trail.push(pick.words); presses++;
        const spot = await page.evaluate(([index, share]) => {
          const node = window.__pressable[index];
          if (node.tagName !== 'SELECT') { const box = node.getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height / 2]; }
          const choices = [...node.options].filter(one => !one.disabled);
          node.value = choices[Math.floor(share * choices.length)]?.value; node.dispatchEvent(new Event('change', { bubbles: true })); return null;
        }, [pick.at, roll()]).catch(() => null);
        if (spot) await page.mouse.click(...spot);
        await page.waitForTimeout(150);
        await look();
      }
      await page.waitForTimeout(200);
      const said = await page.evaluate(() => { const box = document.querySelector('#error'); return box && !box.hidden ? box.textContent.trim() : ''; }).catch(() => '');
      if (said) refused.add(`${said.slice(0, 160)} << ${trail.at(-1)}`);
      // The pointer over each new kind of button as it comes up, where one colour for every button once put the pale ones' words out.
      for (const spot of await page.evaluate(newKinds).catch(() => [])) { await page.mouse.move(...spot); await page.waitForTimeout(170); await look(); }
      if (SHOTS && Date.now() - shot > 9000) { shot = Date.now(); mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: `${SHOTS}/${part}-${String(presses).padStart(4, '0')}.png` }).catch(() => {}); }
    }
    const { world } = app.state;
    report.push({ part, seed: SEED, presses, ticks: world.tick - from, refused: [...refused], faint: [...faint], crowds: [...crowds], errors, leftOut: [...leftOut] });
    for (const words of refused) console.log(`refused: ${words}`);
    assert.deepEqual(errors, [], `${part}: the page threw`);
    assert.deepEqual(leftOut, [], `${part}: the server left something out of a tick to go on`);
    assert.deepEqual([...faint], [], `${part}: words on a button that cannot be read`);
    assert.deepEqual([...crowds], [], `${part}: boxes in each other's place`);
    assert.ok(presses > 25, `${part}: only ${presses} presses`);
    // A teacher's own presses pause the class for a question, so there it is only asked that time went on at all.
    assert.ok(world.status === 'ended' || part === 'last' || (part === 'host' && world.tick - from > 3) || world.tick - from > FOR / 1100 / 2, `${part}: the class stood still (${world.status}, ${world.tick - from} ticks)`);
    console.log(`PASS ${part}: ${presses} presses at random over ${world.tick - from} ticks; no error on the page, nothing left out by the server, every button's words can be read`);
    await page.context().close();
    await app.close();
  }
  mkdirSync('docs/evidence', { recursive: true });
  if (!process.env.PART) writeFileSync('docs/evidence/random-child-browser.json', `${JSON.stringify({ checked: new Date().toISOString(), device: 'same computer, headless; not a Chromebook', report }, null, 2)}\n`);
} finally { console.error = sayError; await browser.close(); }
process.exit(0);
