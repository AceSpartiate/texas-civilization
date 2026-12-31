// The bugs the study of 2026-12-30 found, each held here (docs/STATUS.md; the owner approved the list the same day).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCinema } from '../public/battle-cinema.js';
import { probeState } from '../public/reconnect.js';
import { visibleName } from '../server/names.mjs';
import { spoken } from '../server/voice/text.mjs';
import { LOBBY_ACTIONS, PAUSED_ACTIONS } from '../sim/world.mjs';

const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

test('a film cut straight from one fight to another never goes back to the first in a lull', () => {
  const alamo = { cx: -61.32, cy: 4.52, scale: 1500 }, agua = { cx: -20.74, cy: 117.26, scale: 1550 };
  const film = createCinema({ mode: 'host' });
  let t = 0;
  const run = (ms, input) => { for (const end = t + ms; t < end; t += 50) film.update({ open: null, members: [], running: true, ended: false, reduced: false, current: alamo, home: null, live: true, liftPx: 60, ...input }, t); };
  run(20000, { focus: true, firing: true, battleId: 'alamo', field: alamo });
  run(14000, { focus: true, firing: false, battleId: 'agua-dulce', field: agua });
  run(6000, { focus: false, firing: false, battleId: 'agua-dulce', field: agua });
  const view = film.view(t);
  assert.ok(Math.hypot(view.cx - agua.cx, view.cy - agua.cy) < 1, `the camera is at ${view.cx.toFixed(1)}, ${view.cy.toFixed(1)}, not at Agua Dulce`);
});

test('years and days are read as people say them, and counts are left alone', () => {
  for (const [written, said] of [
    ['Autumn 1835.', 'Autumn eighteen thirty-five.'],
    ['It was August 30, 1830.', 'It was August thirtieth, eighteen thirty.'],
    ['In 1907 and about 1900, the 1830s.', 'In nineteen oh seven and about nineteen hundred, the eighteen thirties.'],
    ['October 2 and 3, 1835', 'October second and third, eighteen thirty-five'],
    ['December 21 to 23', 'December twenty-first to twenty-third'],
    ['May 12 came.', 'May twelfth came.'],
    ['1,500 men came.', '1,500 men came.'],
    ['It is 1512 acres, or 206 = 1830.', 'It is 1512 acres, or 206 = 1830.'],
  ]) assert.equal(spoken(written), said);
});

test('a name of nothing but invisible characters is no name, and a real one keeps its letters', () => {
  for (const blank of ['\u200b\u200c', '\u202e', '\u0007', '\u3164', '  ', null, 7]) assert.equal(visibleName(blank), '');
  assert.equal(visibleName('  Ana\u202e  María O’Neil '), 'Ana María O’Neil');
  assert.equal(visibleName('李 明'), '李 明');
});

test('a paused class still lets a family be named and dressed, and nothing else', () => {
  assert.deepEqual([...PAUSED_ACTIONS].sort(), ['rename', 'roll-family', 'set-appearance']);
  for (const action of PAUSED_ACTIONS) assert.ok(LOBBY_ACTIONS.has(action), `${action} moves nothing in the world`);
});

test('asking for the class gives up on a server that never answers', async () => {
  let signal;
  await probeState(async (_, options) => { signal = options.signal; throw new Error('no answer'); });
  assert.ok(signal instanceof AbortSignal, 'the try can time out');
});

test('the page: silence is a broken stream, nobody ticked is not an answer, and a load comes down to what is left', () => {
  assert.match(app, /Date\.now\(\) - heardAt > SILENT_MS/);
  assert.match(app, /addEventListener\('ping', event => \{\s*fetch\([^\n]*\n\s*heard\(\);/);
  assert.match(app, /if \(!stayOnly && !ticked\.length\) \{/);
  assert.match(readFileSync(new URL('../public/leaving.js', import.meta.url), 'utf8'), /if \(Number\(input\.value\) > flight\.have\[good\]\)/);
  assert.match(app, /sitePick\?\.point\]\.filter\(Boolean\)/);
});
