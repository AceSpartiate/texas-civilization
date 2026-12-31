// The edge of a wood as it is drawn (public/wood-edge.js; docs/LIGHT.md §5): uneven, by the place alone, and never the simulation's timber.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BANK_LEAST, EDGE_MILES, PATCH, bankShare, bendPicture, edgeReach, sideHeight, youngGrowth } from '../public/wood-edge.js';
import { landAround } from '../sim/ground.mjs';
import { PATCH_MILES, treesIn, patchCover } from '../sim/woods.mjs';

// One block of timber, four patches by three, in open prairie.
const block = { left: 160, top: 80, right: 164, bottom: 83 }, timber = (x, y) => { const i = Math.floor(x / PATCH), j = Math.floor(y / PATCH); return i >= block.left && i < block.right && j >= block.top && j < block.bottom; };
const trees = []; for (let n = 0; n < 1200; n++) trees.push({ x: (block.left + ((n * .7548776662) % 1) * 4) * PATCH, y: (block.top + ((n * .5698402909) % 1) * 3) * PATCH, kind: { id: 'elm' }, size: 1 });

test("a patch is the simulation's own", () => assert.equal(PATCH, PATCH_MILES));

test('young growth reaches out from every side of a wood, unevenly, and none stands in the timber or far from it', () => {
  const young = youngGrowth(trees, timber); assert.ok(young.length > 60, `${young.length} young trees round a wood of ${trees.length}`);
  const box = { l: block.left * PATCH, r: block.right * PATCH, t: block.top * PATCH, b: block.bottom * PATCH };
  const off = young.map(p => Math.hypot(Math.max(box.l - p.x, 0, p.x - box.r), Math.max(box.t - p.y, 0, p.y - box.b)));
  assert.ok(young.every(p => !timber(p.x, p.y)), 'young growth stands in the timber'); assert.ok(Math.max(...off) <= EDGE_MILES + .01, `one stands ${Math.max(...off)} miles out`);
  for (const [side, on] of [['west', p => p.x < box.l], ['east', p => p.x > box.r], ['north', p => p.y < box.t], ['south', p => p.y > box.b]]) assert.ok(young.some(on), `none on the ${side} side`);
  // The line it makes: along any half mile of side the reach goes from next to nothing to most of the way, and no young tree is past it.
  const reaches = Array.from({ length: 100 }, (_, i) => edgeReach(box.l + i * .005, box.t - .01) / EDGE_MILES); assert.ok(Math.min(...reaches) < .25 && Math.max(...reaches) > .75, `the side is still ruled: ${Math.min(...reaches)} to ${Math.max(...reaches)}`);
  assert.ok(young.every((p, i) => off[i] <= edgeReach(p.x, p.y) + 1e-9), 'a young tree stands past where the growth reaches');
  assert.ok(young.every(p => p.young > .25 && p.young <= .9), 'a young tree as tall as the wood'); assert.deepEqual(youngGrowth(trees, timber), young);
});

test('ground not known yet, and timber that goes on, grow nothing', () => {
  assert.equal(youngGrowth(trees, (x, y) => timber(x, y) || null).length, 0); assert.equal(youngGrowth(trees, () => true).length, 0);
  assert.ok(trees.every(tree => sideHeight(tree, () => true) === 1));
});

test("the wood's own trees step down to a bare side, and nowhere to nothing", () => {
  const heights = trees.map(tree => sideHeight(tree, timber)); assert.ok(heights.some(h => h < .75)); assert.ok(heights.every(h => h >= .4 && h <= 1));
  trees.forEach((tree, i) => { const x = tree.x / PATCH, y = tree.y / PATCH; if (Math.min(x - block.left, block.right - x, y - block.top, block.bottom - y) > .5) assert.equal(heights[i], 1); });
});

test("round a real family's woods it is a fringe and not another wood", () => {
  const woods = { rule: 'biomes', nearCreek: landAround().nearCreek }, box = { minX: 130, minY: -22, maxX: 131, maxY: -21 }, real = treesIn(box, woods);
  const young = youngGrowth(real, (x, y) => patchCover(Math.floor(x / PATCH), Math.floor(y / PATCH), woods) === 'timber');
  assert.ok(real.length > 300, `${real.length} trees: nothing was tried`); assert.ok(young.length < real.length * .6, `${young.length} young round ${real.length}`);
});

test('the wash of the woods is bent the same way whichever box of the map it is made for, and keeps its size', () => {
  const upscale = 4, picture = (column0, columns) => { const width = columns * upscale, height = 12 * upscale, data = new Uint8ClampedArray(width * height * 4); for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) { const c = column0 + Math.floor(x / upscale), r = Math.floor(y / upscale); if (c >= 104 && c < 126 && r >= 3 && r < 9) data.set([90, 120, 60, 200], (y * width + x) * 4); } return { width, height, data }; };
  const a = bendPicture(picture(100, 30), { upscale, column: 100 }), b = bendPicture(picture(102, 28), { upscale, column: 102 }); let wet = 0;
  for (let y = 0; y < a.height; y++) for (let x = 3 * upscale; x < 28 * upscale; x++) { const p = a.data[(y * a.width + x) * 4 + 3], q = b.data[(y * b.width + x - 2 * upscale) * 4 + 3]; assert.equal(p, q, `at ${x}, ${y}`); wet += p > 80; }
  assert.ok(wet > 132 * 16 * .8 && wet < 132 * 16 * 1.2, `a wood of 2112 pixels is ${wet}`);
  // No side of it is one straight line.
  const tops = []; for (let x = 5 * upscale; x < 25 * upscale; x++) { let y = 0; while (y < a.height && a.data[(y * a.width + x) * 4 + 3] < 80) y++; tops.push(y); } assert.ok(Math.max(...tops) - Math.min(...tops) >= 2, `its top is ruled: ${tops}`);
  const sides = []; for (let y = 4 * upscale; y < 8 * upscale; y++) { let x = 0; while (x < a.width && a.data[(y * a.width + x) * 4 + 3] < 80) x++; sides.push(x); } assert.ok(Math.max(...sides) - Math.min(...sides) >= 2, `its side is ruled: ${sides}`);
});

test('the page draws each tree where it stands, with its young growth marked, and works a tile out once', async () => {
  const { woodsStanding, ensureWoods, treesVisible } = await import('../public/woods-view.js');
  const { createGonzalesWorld } = await import('../sim/gonzales.mjs'), { woodsCatalogue, woodsTiles } = await import('../sim/woods-view.mjs');
  const world = createGonzalesWorld('wood-edge', 5, { map: 'colonies' }), home = world.map.sites[world.households['hh-1'].homeSiteId], catalogue = woodsCatalogue();
  const scale = 1100, canvas = { width: 1366, height: 768 }, camera = { scale, toWorld: p => ({ x: home.x + (p.x - 683) / scale, y: home.y + (p.y - 384) / scale }) }, was = globalThis.fetch;
  globalThis.fetch = async path => { const url = new URL(path, 'http://page'), tiles = woodsTiles(world, url.searchParams.get('level'), url.searchParams.get('tiles').split(';').map(pair => pair.split(',').map(Number))); return { ok: true, json: async () => ({ tiles }) }; };
  try { for (let i = 0; i < 8; i++) { ensureWoods(world, camera, canvas, 'edge', catalogue, () => {}); await new Promise(done => setTimeout(done, 20)); } } finally { globalThis.fetch = was; }
  const real = treesVisible(camera, canvas, catalogue), standing = woodsStanding(camera, canvas, catalogue), own = standing.filter(t => !t.young);
  assert.ok(real.length > 50, `${real.length} trees: nothing was tried`);
  assert.ok(standing.length > own.length, 'no young growth at all');
  assert.deepEqual(new Set(own.map(t => `${t.x},${t.y}`)), new Set(real.map(t => `${t.x},${t.y}`))); assert.ok(own.every(t => t.stands >= .4 && t.stands <= 1));
  const again = new Set(woodsStanding(camera, canvas, catalogue)); assert.ok(standing.filter(t => again.has(t)).length > standing.length * .5, 'worked out afresh each time');
});

test('a tree on the near bank is only as tall as leaves the river behind it in sight', () => {
  assert.equal(bankShare(() => false), 1, 'a tree with no river behind it is its own height');
  const behind = bankShare(share => share >= .55 && share <= .9);
  assert.ok(behind > .4 && behind < .55, `its crown reaches the river: ${behind}`);
  assert.equal(bankShare(share => share >= .15 && share <= .5), 0, 'one so near that only a sprig is left is not drawn');
  assert.ok(BANK_LEAST > .2);
});
