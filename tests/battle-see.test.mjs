// The fight seen (owner, 2026-10-27: "it was kind of hard to see the battles"; docs/BATTLES.md §17.2, §20). Presentation only: what the
// camera frames and how the men read through their own smoke. The panels stepping out of the way while the film has the camera
// are held by the browser proof (scripts/battle-cinema-browser-proof.mjs), which needs a page. Each test here was seen failing
// under the regression it guards (scripts/battle-see-injections.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattleView } from '../public/battle-view.js';
import { fieldFrame, fightingPoints } from '../public/battle-frame.js';
import { wispBody } from '../public/smoke-wisps.js';

const side = (name, x, y, extra = {}) => ({ side: name, name, count: 100, drawn: 12, style: 'ranks', fire: 'none', action: 'stand', moving: false, x, y, facing: { x: 1, y: 0 }, ...extra });
const span = points => { const framed = fieldFrame(points), xs = framed.map(p => p.x), ys = framed.map(p => p.y); return { w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; };

test('the camera frames where the fighting is: a body standing silent far off is left out, the men being fired at are kept', () => {
  // Coleto at dawn (sim/battles/coleto.mjs): the square, the Mexican guns firing from the timber a quarter mile in front, a company
  // standing with them, and the cavalry and two more companies ringing the square a third of a mile out and more, silent.
  const square = side('texian', 0, 0, { style: 'square', fire: 'volley' });
  const fight = {
    minute: 600, sides: [square, side('mexican', 0.34, 0)],
    groups: [{ ...side('mexican', 0.02, 0.36), id: 'left' }, { ...side('mexican', -0.02, -0.36), id: 'right' }, { ...side('mexican', -0.42, 0, { style: 'mounted' }), id: 'rear' }],
    // The battery firing on it, and the square's own corner guns a tenth of a mile out from its middle, one of them lately.
    guns: [{ id: 'battery-1', side: 'mexican', x: 0.26, y: 0.02, shots: [592, 597] }, { id: 'corner-fl', side: 'texian', x: 0.11, y: 0.11, shots: [595] }, { id: 'corner-bl', side: 'texian', x: -0.11, y: 0.11, shots: [] }],
  };
  const points = fightingPoints(fight);
  const has = (x, y) => points.some(point => Math.abs(point.x - x) < 1e-9 && Math.abs(point.y - y) < 1e-9);
  assert.ok(has(0, 0) && has(0.26, 0.02) && has(0.34, 0), `the square, the guns firing on it and the company beside them are not all framed: ${JSON.stringify(points)}`);
  assert.ok(!has(0.02, 0.36) && !has(-0.42, 0), `the silent ring a third of a mile out is framed with them: ${JSON.stringify(points)}`);
  const all = span([square, ...fight.sides.slice(1), ...fight.groups, ...fight.guns]), now = span(points);
  assert.ok(now.w * now.h < all.w * all.h * 0.6, `the frame is hardly closer: ${now.w.toFixed(2)}x${now.h.toFixed(2)} against ${all.w.toFixed(2)}x${all.h.toFixed(2)} miles`);
  // Gonzales: the Texians firing, the dragoons they fire on standing a fifth of a mile off, and the dragoons' second troop beside
  // them a quarter mile off - all framed.
  const gonzales = fightingPoints({ minute: 10, sides: [side('texian', 0, 0, { style: 'loose', fire: 'scattered' }), side('mexican', 0.2, -0.05, { style: 'mounted' })], groups: [{ ...side('mexican', 0.15, 0.2, { style: 'mounted' }), id: 'second-troop' }] });
  assert.equal(gonzales.length, 3, 'the men being fired on are left out of the frame');
  // What the men fighting are fighting is framed however far: San Jacinto's line walking on the camp at rest across the prairie.
  const advance = fightingPoints({ minute: 10, sides: [side('texian', 0, 0, { moving: true }), side('mexican', 0.62, 0.05, { style: 'camp' })], groups: [{ ...side('mexican', -0.9, 0.8), id: 'far-picket' }] });
  assert.ok(advance.some(point => point.x === 0.62) && !advance.some(point => point.x === -0.9), `the camp the line advances on was left out, or the far picket kept: ${JSON.stringify(advance)}`);
  // The body a family's own man stands in is always framed, however quiet and far (the Grass Fight: the Texian main body holding
  // well off from the fight over the pack train): in one of the ring's companies, or loose in the Texian side.
  const withOwn = fightingPoints({ ...fight, members: ['hh-1-man'], memberUnits: { 'hh-1-man': 'left' } });
  assert.ok(withOwn.some(point => Math.abs(point.x - 0.02) < 1e-9 && Math.abs(point.y - 0.36) < 1e-9), "the company a family's man stands in was left out of the frame");
  const grass = fightingPoints({ minute: 10, members: ['hh-1-man'], sides: [side('texian', 1.7, 0, { action: 'hold' }), side('mexican', 0, 0, { moving: true })], groups: [{ ...side('texian', 0.1, 0.05, { style: 'mounted', fire: 'scattered' }), id: 'bowie' }] });
  assert.ok(grass.some(point => point.x === 1.7), "the Texian side a family's man stands in, holding off from the fight, was left out of the frame");
  // In a lull - nobody firing, nobody moving, no gun lately - everybody, as before.
  assert.equal(fightingPoints({ ...fight, minute: 900, sides: [{ ...square, fire: 'none' }, fight.sides[1]] }).length, 8, 'a lull is not framed whole');
  // A frame the engagement names is taken as it is.
  assert.deepEqual(fightingPoints({ ...fight, frame: [{ x: 1, y: 2 }] }), [{ x: 1, y: 2 }]);
});

/** A page that can make canvases, so that the battle has a smoke layer: `night` is every tint washed over it. */
function fakeDocument() {
  const night = [];
  const make = () => ({ width: 0, height: 0, isLayer: true, ctx: null, getContext() {
    return this.ctx ||= new Proxy({ globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '' }, {
      get(target, key) {
        if (key === 'createRadialGradient') return () => ({ addColorStop() {} });
        if (key === 'fillRect') return () => { if (target.globalCompositeOperation === 'source-atop') night.push(target.fillStyle); };
        return key in target ? target[key] : () => {};
      },
      set(target, key, value) { target[key] = value; return true; },
    });
  } });
  return { night, document: { createElement: make } };
}
function recorder() {
  const log = [];
  const ctx = new Proxy({ globalAlpha: 1, measureText: text => ({ width: String(text).length * 6 }), createRadialGradient: () => ({ addColorStop() {} }) }, {
    get(target, key) { return key in target ? target[key] : () => {}; },
    set(target, key, value) { target[key] = value; return true; },
  });
  const art = { animated: (c, clip, x, y, size) => { log.push(['figure', clip, x, y, size]); return 30; }, drawSprite: (c, sprite, x, y, size, options) => { log.push([/^smoke-/.test(sprite) ? 'puff' : 'figure', sprite, x, y, size, options?.alpha ?? 1]); return size; }, miniPerson: () => {} };
  return { log, ctx, art };
}
const camera = { toScreen: p => ({ x: 683 + p.x * 1800, y: 384 + p.y * 1800 }), figure: 30, scale: 1800 };
const bounds = { width: 1366, height: 768 };
const fightOf = minute => ({ id: 'seen', phase: 'fight', minute, caption: 'x', live: true, over: false, lines: [], fallen: [], members: [], commands: null, formations: [],
  sides: [side('texian', -0.08, 0, { style: 'loose', fire: 'scattered', drawn: 20, spread: { width: 0.2, depth: 0.08 } }), side('mexican', 0.1, 0, { fire: 'volley', drawn: 20, facing: { x: -1, y: 0 } })] });

test('the men stand in their smoke: thick on the ground behind every one of them, thin over them, and never a hole cut in it', () => {
  const { night, document } = fakeDocument();
  globalThis.document = document;
  try {
    const { log, ctx, art } = recorder(), view = createBattleView(art);
    ctx.drawImage = image => { if (image?.isLayer) log.push(['smoke', ctx.globalAlpha]); };
    let shown = null;
    for (let t = 0; t < 40000; t += 1000 / 30) { log.length = 0; shown = view.draw(ctx, fightOf(Math.floor(t / 1000)), { camera, time: t, now: t, tickMs: 1000, bounds }); }
    const isMan = entry => entry[0] === 'figure' && /^(volunteer|regular)/.test(entry[1]);
    assert.ok(shown.banksInView > 5 && shown.cover >= 0.85, `the fight did not build its smoke: ${shown.banksInView} banks, cover ${shown.cover}`);
    assert.ok(log.filter(isMan).length >= 30, `only ${log.filter(isMan).length} men drawn`);
    const laid = log.flatMap((entry, i) => entry[0] === 'smoke' ? [{ i, alpha: entry[1] }] : []);
    assert.equal(laid.length, 2, `the smoke was laid ${laid.length} times`);
    assert.ok(laid[0].i < log.findIndex(isMan) && laid[0].alpha === 1, 'the smoke is not lying whole on the ground before the first man is drawn');
    assert.ok(laid[1].i > log.findLastIndex(isMan) && laid[1].alpha > 0.2 && laid[1].alpha < 0.45, `the smoke over the men is ${laid[1].alpha} of itself`);
    // Laid already by the page, under its own people (public/app.js): not a second time.
    log.length = 0;
    view.smokeUnder(ctx, fightOf(41), { camera, now: 41000, bounds }); view.draw(ctx, fightOf(41), { camera, time: 41000, now: 41000, tickMs: 1000, bounds });
    assert.equal(log.filter(entry => entry[0] === 'smoke').length, 2, 'the page and the battle both laid the smoke on the ground');
    // By day it is its own colour; by night the smoke over the men is as dark as they are.
    assert.equal(night.length, 0, 'the smoke was darkened by day');
    view.draw(ctx, { ...fightOf(42), light: 'night' }, { camera, time: 42000, now: 42000, tickMs: 1000, bounds });
    assert.equal(night.length, 1, 'the smoke over the men is white at night');
  } finally { delete globalThis.document; }
});

test('a wisp of smoke is torn, not a disc: nothing at its edge, uneven inside, and no two alike', () => {
  const row = seed => { const body = wispBody(seed); return Array.from({ length: 24 * 24 }, (_, i) => body((i % 24 + .5) / 24, (Math.floor(i / 24) + .5) / 24)); };
  const pictures = [1, 2, 3, 4, 5, 6].map(row);
  for (const [n, at] of pictures.entries()) {
    const edge = at.filter((_, i) => i < 24 || i >= 552 || i % 24 === 0 || i % 24 === 23);
    assert.ok(Math.max(...edge) < 0.02, `wisp ${n + 1} is cut off square at its edge: ${Math.max(...edge)}`);
    assert.ok(Math.max(...at) > 0.75, `wisp ${n + 1} has no body: ${Math.max(...at)}`);
    // Round a ring half way out a disc is the same all the way: a wisp is thick here and gone there.
    const body = wispBody(n + 1), ring = Array.from({ length: 32 }, (_, i) => body(.5 + .3 * Math.cos(i / 32 * 6.283), .5 + .3 * Math.sin(i / 32 * 6.283)));
    assert.ok(Math.max(...ring) - Math.min(...ring) > 0.25, `wisp ${n + 1} is a disc: ${Math.min(...ring).toFixed(2)} to ${Math.max(...ring).toFixed(2)} round it`);
  }
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) assert.ok(pictures[a].reduce((sum, v, i) => sum + Math.abs(v - pictures[b][i]), 0) / 576 > 0.04, `wisps ${a + 1} and ${b + 1} are the same`);
});
