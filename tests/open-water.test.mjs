// The shores of bays, lakes and the Gulf (public/open-water.js; docs/LIGHT.md §4), on the map the class is sent.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inSight, inOpenWater, tracePath, waterTest, SHORE_MILES } from '../public/open-water.js';
import { courseOutline, floodOf, mouthCorners, naturalShore, SHORE_WANDER } from '../public/water-body.js';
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

test('asked by the row, open water is where it is asked side by side: the whole coast, and an island in it', () => {
  const screen = sea.map(ring => ring.map(p => ({ x: (p.x - 146) * 30, y: (p.y + 10) * 30 }))), test = waterTest([screen]); let wet = 0;
  for (let i = 0; i < 1500; i++) { const x = (i * 137.31) % 1366, y = (i * 71.77) % 768, now = inOpenWater(x, y, screen); wet += now; assert.equal(test(x, y), now, `at ${x}, ${y}`); }
  assert.ok(wet > 100 && wet < 1400, `${wet} of 1500 places are water: nothing was tried`);
});

// "Looks better, but not good enough" (owner, 2026-12-29): the ponds were ruled diamonds, and the river met them at a sawn corner.
test("a shore wanders as a real one does, never far from the survey's own, the same however often it is asked, and the box's edge not at all", () => {
  const pond = [{ x: 3, y: 2.8 }, { x: 3.2, y: 3 }, { x: 3, y: 3.2 }, { x: 2.8, y: 3 }], shore = naturalShore(pond), rounded = [];
  tracePath({ moveTo: (x, y) => rounded.push(['move', x, y]), lineTo: (x, y) => rounded.push(['line', x, y]), quadraticCurveTo: (...a) => rounded.push(['quad', ...a]), closePath() {} }, [pond]);
  const line = walk(rounded), away = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x - a[0] - dx * t, p.y - a[1] - dy * t); };
  const off = shore.map(p => Math.min(...line.map((q, i) => away(p, q, line[(i + 1) % line.length]))));
  assert.ok(Math.max(...off) < SHORE_WANDER * 1.5 + .02, `a shore was moved ${Math.max(...off)} miles`); assert.ok(Math.max(...off) > .008, 'the pond is still ruled');
  assert.deepEqual(naturalShore(pond.map(p => ({ ...p }))), shore);
  const box = [{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 30 }, { x: 0, y: 30 }]; assert.deepEqual(naturalShore(box), box);
});

test('a river finds its way in and out of a pond, and each bank is rounded off to the shore away from the river', () => {
  const pond = [[{ x: 100, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 100 }, { x: 100, y: 100 }].flatMap((p, i, all) => { const q = all[(i + 1) % 4]; return Array.from({ length: 20 }, (_, n) => ({ x: p.x + (q.x - p.x) * n / 20, y: p.y + (q.y - p.y) * n / 20 })); })];
  const inside = waterTest([pond]), river = courseOutline([{ x: 0, y: 50 }, { x: 90, y: 52 }, { x: 210, y: 48 }, { x: 300, y: 50 }], 20, { inside });
  assert.equal(river.mouths.length, 2); assert.ok(Math.abs(river.mouths[0].x - 100) < 20 && Math.abs(river.mouths[1].x - 200) < 20, JSON.stringify(river.mouths));
  const corners = mouthCorners(river, [pond], inside, 30); assert.equal(corners.length, 4);
  for (const { corner, bank, shore } of corners) {
    const side = Math.sign(corner.y - 50), shoreX = corner.x < 150 ? 100 : 200;
    assert.ok(Math.abs(corner.x - shoreX) < 12, `a corner at ${corner.x}`); assert.ok(shoreX === 100 ? bank.x < 80 : bank.x > 220, `the bank is taken up at ${bank.x}, not on the land`);
    assert.ok(Math.abs(shore.x - shoreX) < 2 && side * (shore.y - corner.y) > 20, `the shore is taken up at ${shore.x}, ${shore.y}, across the river's mouth`);
  }
});

test('the banks never fold over themselves on a bend tighter than the water is wide', () => {
  const { bed, left, right } = courseOutline([{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 75, y: 12 }, { x: 60, y: 24 }, { x: 0, y: 24 }], 60);
  // How far each bank is laid backwards, against the way the river runs, all told.
  for (const bank of [left, right]) { let back = 0; for (let i = 1; i < bank.length; i++) { const dx = bed[i].x - bed[i - 1].x, dy = bed[i].y - bed[i - 1].y, along = ((bank[i].x - bank[i - 1].x) * dx + (bank[i].y - bank[i - 1].y) * dy) / (Math.hypot(dx, dy) || 1); if (along < 0) back -= along; } assert.ok(back < 6, `a bank runs back on itself for ${back.toFixed(1)} pixels`); }
});

test('a river rises, widens and muddies with its level, and not on a fair day', () => {
  assert.deepEqual(floodOf(.1), { wide: 1, silt: 0, over: 0 });
  let was = floodOf(.24); for (const water of [.4, .6, .8, .95]) { const now = floodOf(water); assert.ok(now.wide > was.wide && now.silt >= was.silt, `at ${water}`); was = now; }
  assert.ok(was.over > .9 && was.wide > 2);
});

test('a shore is lighter by what is off the screen, and the same water on it', () => {
  for (let k = 0; k < 40; k++) {
    // A ragged bay of six hundred points, many times the screen, in a different place each time.
    const cx = (k * 397 % 3000) - 1000, cy = (k * 211 % 2200) - 700, ring = Array.from({ length: 600 }, (_, i) => { const turn = i / 600 * Math.PI * 2, r = 1500 + 420 * Math.sin(turn * 7 + k) + 130 * Math.sin(turn * 31); return { x: cx + Math.cos(turn) * r, y: cy + Math.sin(turn) * r }; });
    const light = inSight(ring, { x: -200, y: -200 }, { x: 1566, y: 968 }); assert.ok(light.length < ring.length * .7, `${light.length} of 600 points kept`);
    for (let x = -60; x <= 1426; x += 74) for (let y = -60; y <= 828; y += 74) assert.equal(inOpenWater(x, y, [light]), inOpenWater(x, y, [ring]), `at ${x},${y} in ${k}`);
    const kept = new Set(light); assert.ok(ring.every(p => kept.has(p) || p.x < -200 || p.x > 1566 || p.y < -200 || p.y > 968), 'a point in view was left out');
  }
});
