// The shores of bays, lakes and the Gulf (public/open-water.js; docs/LIGHT.md §4), on the map the class is sent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { drawOpenWater, inOpenWater, tracePath, SHORE_MILES } from '../public/open-water.js';
import { decodeProvince } from '../public/land-levels.js';

const sea = decodeProvince(JSON.parse(gunzipSync(readFileSync(new URL('../public/terrain/colonies-province.json.gz', import.meta.url))).toString('utf8'))).sea[0];
const recorder = () => {
  const calls = [], ctx = { globalAlpha: 1, save() {}, restore() {}, clip() {}, beginPath() {}, closePath() {}, fills: 0, strokes: 0, fill() { ctx.fills++; }, stroke() { ctx.strokes++; },
    moveTo: (x, y) => calls.push(['move', x, y]), lineTo: (x, y) => calls.push(['line', x, y]), quadraticCurveTo: (...a) => calls.push(['quad', ...a]) };
  return { calls, ctx };
};
/** The points of a path, each curve walked along. */
const walk = calls => { const out = []; let at = null; for (const [kind, ...a] of calls) { if (kind === 'quad') for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; out.push([u * u * at[0] + 2 * u * t * a[0] + t * t * a[2], u * u * at[1] + 2 * u * t * a[1] + t * t * a[3]]); } else out.push([a[0], a[1]]); at = out.at(-1); } return out; };

test('a bay of four corners is drawn round, and never further from its own line than a quarter of its step', () => {
  const { calls, ctx } = recorder(), diamond = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];
  tracePath(ctx, [diamond]);
  assert.equal(calls.filter(([kind]) => kind === 'line').length, 0, 'a side of the bay is still ruled');
  for (const [x, y] of walk(calls)) assert.ok(Math.abs(Math.abs(x) + Math.abs(y) - 1) <= .26, `the shore was moved to ${x}, ${y}`);
});

test('the edge of the surveyed box keeps its corners, and no bank is drawn along it out at sea', () => {
  const { calls, ctx } = recorder(), ring = [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 30 }, { x: 1, y: 1 }, { x: .5, y: .5 }];
  tracePath(ctx, [ring], { longest: SHORE_MILES });
  for (const corner of [[40, 0], [40, 30]]) assert.ok(calls.some(([kind, x, y]) => kind === 'line' && x === corner[0] && y === corner[1]), `the corner at ${corner} was cut off`);
  const bank = recorder(); tracePath(bank.ctx, [ring], { longest: SHORE_MILES, shore: true });
  let at = null; for (const [kind, ...a] of bank.calls) { const to = a.slice(-2); if (kind !== 'move') assert.ok(Math.hypot(to[0] - at[0], to[1] - at[1]) <= SHORE_MILES, `a bank ${Math.hypot(to[0] - at[0], to[1] - at[1])} miles long was drawn along the box`); at = to; }
});

test("nothing that stands is stood in a bay of the map's own, and an island in one is land", () => {
  const lake = [[{ x: 0, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }, { x: 0, y: 4 }], [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 1, y: 2 }]];
  assert.ok(inOpenWater(3, 3, lake)); assert.ok(!inOpenWater(1.5, 1.5, lake)); assert.ok(!inOpenWater(5, 1, lake));
  // The map's own small rings: bays and ponds, and the islands of the greater ones, which are land.
  const middles = sea.filter(ring => ring.length >= 4 && ring.length < 8).map(ring => ({ x: ring.reduce((n, p) => n + p.x, 0) / ring.length, y: ring.reduce((n, p) => n + p.y, 0) / ring.length }));
  const wet = middles.filter(({ x, y }) => inOpenWater(x, y, sea));
  assert.ok(wet.length > 3, `${wet.length} of the map's ${middles.length} small rings are water`);
});

test('far out a bay is the one flat shape it was, and near it has a bank', () => {
  const ring = [{ x: 0, y: -90 }, { x: 90, y: 0 }, { x: 0, y: 90 }, { x: -90, y: 0 }];
  const far = recorder(), near = recorder();
  drawOpenWater(far.ctx, [ring], 8); drawOpenWater(near.ctx, [ring], 400);
  assert.deepEqual([far.ctx.fills, far.ctx.strokes], [1, 0]);
  assert.ok(near.ctx.strokes >= 6);
});
