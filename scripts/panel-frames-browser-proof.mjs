// The wood and brass on the panels (docs/PANEL_FRAMES.md, 2026-12-28): the pictures come, and every panel has the size and place it has
// without them, measured on the same page with those rules taken out and put back. Same computer only: headless Chrome at 1366x633.
// Run: npm run test:frames
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { settle } from '../tests/support/settled.mjs';
import { meetFamily } from './support/meet-family.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const pass = [], errors = [], measured = {}, pictures = new Set();
const ok = label => { pass.push(label); console.log('PASS', label); };
mkdirSync('docs/evidence/panel-frames', { recursive: true });
const dir = mkdtempSync(join(tmpdir(), 'texas-frames-'));
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'], ...(process.env.BROWSER_EXECUTABLE && { executablePath: process.env.BROWSER_EXECUTABLE }) });
const app = createClassroom({ savePath: join(dir, 'save.json'), seed: 'frames', playerCount: 5, tickMs: 9500, worldFactory: () => { const world = createGonzalesWorld('frames', 5, { map: 'colonies' }); settle(world); return world; } });
/** Every named panel on the screen, with the wood and without it, and the most any edge of one differs. */
const compare = (page, names) => page.evaluate(names => {
  const where = () => Object.fromEntries(names.flatMap(name => { const box = document.querySelector(name)?.getBoundingClientRect(); return box?.width ? [[name, [box.left, box.top, box.right, box.bottom]]] : []; }));
  const sheet = [...document.styleSheets].find(one => one.href?.includes('style.css')), out = [];
  const withWood = where();
  for (let i = sheet.cssRules.length - 1; i >= 0; i--) if (sheet.cssRules[i].cssText.includes('assets/ui/')) { out.push([i, sheet.cssRules[i].cssText]); sheet.deleteRule(i); }
  const without = where();
  for (const [i, text] of out.reverse()) sheet.insertRule(text, i);
  return { rules: out.length, panels: Object.fromEntries(Object.keys(withWood).map(name => [name, Math.max(...withWood[name].map((edge, i) => Math.abs(edge - without[name][i])))])) };
}, names);
const steady = (found, need, where) => {
  for (const name of need) assert.ok(name in found.panels, `${name} is not on the ${where}: ${JSON.stringify(found)}`);
  for (const [name, by] of Object.entries(found.panels)) assert.ok(by <= 2.5, `${name} is moved ${by} px by its frame on the ${where}`);
  assert.ok(found.rules >= 4, 'the wood was not there to take away');
};
try {
  const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
  const open = async (address) => { const page = await (await browser.newContext({ viewport: { width: 1366, height: 633 } })).newPage(); page.on('pageerror', error => errors.push(error.message)); page.on('response', answer => { const name = answer.url().match(/assets\/ui\/([a-z]+\.webp)/)?.[1]; if (name && answer.ok()) pictures.add(name); }); await page.goto(address); return page; };
  const page = await open(url);
  await page.locator('[name=name]').fill('Frames'); await page.locator('[name=code]').fill(app.state.sessionCode);
  await page.getByRole('button', { name: 'Join', exact: true }).click(); await page.waitForFunction(() => window.__snapshot?.world.householdId, null, { timeout: 20000 });
  await meetFamily(page, undefined, { cards: true }); if (await page.locator('#wagon-done').isVisible().catch(() => false)) await page.locator('#wagon-done').click();
  await page.locator('#sheet').waitFor({ timeout: 8000 });
  measured.sheet = await compare(page, ['#sheet']); steady(measured.sheet, ['#sheet'], 'opening card');
  await page.screenshot({ path: 'docs/evidence/panel-frames/opening-card.png' });
  await page.locator('#sheet').getByRole('button', { name: 'Skip', exact: true }).click();
  await page.waitForTimeout(1500);
  if (await page.locator('.panel-body').first().isHidden()) await page.locator('#family-collapse').click();
  await page.waitForTimeout(600);
  measured.student = await compare(page, ['#session', '#world', '#food', '#supplies', '.panel-body', '#journal-toggle', '#sound-toggle']);
  steady(measured.student, ['#session', '#food', '.panel-body', '#journal-toggle'], "student's page");
  await page.locator('#journal-toggle').click(); await page.locator('#family-journal[data-open=true]').waitFor();
  await page.waitForTimeout(600);
  measured.journal = await compare(page, ['#family-journal']); steady(measured.journal, ['#family-journal'], 'open journal');
  await page.screenshot({ path: 'docs/evidence/panel-frames/journal.png' });
  ok(`a student's panels keep their size and place in the frames (${JSON.stringify(measured.student.panels)})`);
  const host = await open(`${url}/host#${app.state.hostKey}`);
  await host.waitForTimeout(2500);
  measured.host = await compare(host, ['#session', '#world', '#connection', '#host-live details', '#join-links', '#class-size-row']);
  steady(measured.host, ['#session', '#connection', '#host-live details', '#join-links'], "Host's page");
  await host.screenshot({ path: 'docs/evidence/panel-frames/host.png' });
  ok(`and so do the Host's (${JSON.stringify(measured.host.panels)})`);
  measured.pictures = [...pictures].sort();
  assert.deepEqual(measured.pictures, ['boards.webp', 'frame.webp', 'lip.webp']);
  ok('all three pictures came');
  assert.deepEqual(errors, []);
  ok('no page errors');
} finally { await browser.close(); await app.close(); rmSync(dir, { recursive: true, force: true }); }
writeFileSync('docs/evidence/panel-frames-browser.json', `${JSON.stringify({ proof: 'panel-frames', date: new Date().toISOString().slice(0, 10), environment: 'same computer, headless Chrome 1366x633', pass, measured }, null, 2)}\n`);
