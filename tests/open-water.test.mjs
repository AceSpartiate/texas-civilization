// The shores of bays, lakes and the Gulf (public/open-water.js; docs/LIGHT.md §4), on the map the class is sent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { drawOpenWater, drawOpenWaterOver, inOpenWater, tracePath, SHORE_MILES } from '../public/open-water.js';
import { drawSilt, riverMouths } from '../public/weather-art.js';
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

// A river ran over its ponds and into the bay as a road would, with its banks and a blunt end (owner, 2026-12-29).
test('a river is all there at the shore, less and less of it further in, and gone at the depth asked for', () => {
  const strokes = []; let clipped = 0;
  const ctx = { globalCompositeOperation: 'source-over', save() {}, restore() { ctx.globalCompositeOperation = 'source-over'; }, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {}, fill() {}, clip() { clipped++; },
    stroke() { if (ctx.globalCompositeOperation === 'destination-out') strokes.push([ctx.lineWidth / 2, ctx.globalAlpha]); } };
  drawOpenWaterOver(ctx, [[[{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 300, y: 300 }, { x: 0, y: 300 }]]], 500, 40);
  assert.ok(clipped >= 1, 'the open water is laid over the land as well');
  // How much of the river is left at a distance from the shore: what the strokes reaching there took from the water laid over it.
  const left = at => 1 - strokes.filter(([reach]) => reach > at).reduce((n, [, alpha]) => n * (1 - alpha), 1);
  assert.ok(left(1) > .95, `${left(1)} of the river is left at the shore`); assert.equal(left(41), 0);
  for (let d = 1; d < 40; d++) { assert.ok(left(d + 1) <= left(d) + 1e-9, `more of the river at ${d + 1} than at ${d}`); assert.ok(left(d) - left(d + 1) < .2, `the river stops short at ${d}`); }
});

test('the river has a mouth on each side of a pond it runs through, and silts it in flood and not on a fair day', () => {
  const pond = [[{ x: 100, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 100 }, { x: 100, y: 100 }]], river = { width: 20, points: [{ x: 0, y: 50 }, { x: 90, y: 52 }, { x: 210, y: 48 }, { x: 300, y: 50 }] };
  const inside = (x, y) => inOpenWater(x, y, pond), mouths = riverMouths([river], inside, { width: 400, height: 400 });
  assert.equal(mouths.length, 2); assert.ok(Math.abs(mouths[0].x - 100) < 20 && Math.abs(mouths[1].x - 200) < 20, JSON.stringify(mouths));
  assert.equal(riverMouths([{ ...river, width: 2 }], inside, { width: 400, height: 400 }).length, 0, 'a thread of water was given a mouth');
  const clouds = [], ctx = { createRadialGradient: (...a) => { const stops = []; clouds.push([a[5], stops]); return { addColorStop: (at, colour) => stops.push([at, Number(colour.match(/([\d.e-]+)\)$/)[1])]) }; }, fillRect() {} };
  assert.equal(drawSilt(ctx, mouths.map(mouth => ({ ...mouth, water: .1 }))), 0); assert.equal(drawSilt(ctx, mouths.map(mouth => ({ ...mouth, water: .6 }))), 2);
  const [reach, stops] = clouds[0];
  assert.ok(reach > 100, `the silt reaches only ${reach} into a pond a hundred across`); assert.equal(stops.at(-1)[1], 0, 'the silt has an edge');
  for (let i = 1; i < stops.length; i++) assert.ok(stops[i][1] < stops[i - 1][1]);
});
