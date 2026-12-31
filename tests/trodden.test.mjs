// The roads, the streets and the squares as one trodden ground (public/trodden.js; docs/LIGHT.md §4).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clearOf, drawTrodden, grassIn, landings, pieces, roadOverWater, sides, stretches, turned, wornRing } from '../public/trodden.js';
import { curvePoints } from '../public/weather-art.js';
import { useTextureSource } from '../public/ground-texture.js';

const place = p => ({ x: p.x / 1000, y: p.y / 1000 });
/** A way as `drawTrodden` holds one while it lays it. */
const wayOf = (points, width) => { const line = turned(points, width), runs = stretches(line, 4, 800, 600, 20); return { points, width, line, runs, near: pieces(runs) }; };
/** A canvas that keeps what is done to it. */
function recorder(width = 800, height = 600) {
  const calls = [], ctx = { canvas: { width, height }, calls, globalAlpha: 1, path: [], save() {}, restore() {}, setTransform() {}, scale() {}, translate() {}, clearRect() {}, fillRect() {}, drawImage() {}, ellipse(...a) { calls.push(['ellipse', ...a]); },
    beginPath() { this.path = []; }, moveTo(x, y) { this.path.push({ x, y, move: true }); }, lineTo(x, y) { this.path.push({ x, y }); }, arc() {}, closePath() {}, bezierCurveTo(a, b, c, d, x, y) { this.path.push({ x, y }); }, quadraticCurveTo(a, b, x, y) { this.path.push({ x, y }); },
    fill() { calls.push(['fill', { style: this.fillStyle, alpha: this.globalAlpha, path: this.path }]); }, stroke() { calls.push(['stroke', { style: this.strokeStyle, width: this.lineWidth, alpha: this.globalAlpha, path: this.path }]); },
    createPattern: () => ({ setTransform() {} }) };
  return ctx;
}
/** The small layers are the module's own, made once: kept here, and what is on them forgotten before each drawing. */
const layers = [];
const drawn = scene => {
  const was = globalThis.document; globalThis.document = { createElement: () => { const ctx = recorder(), canvas = { width: 0, height: 0, getContext: () => ctx }; ctx.canvas = canvas; layers.push(ctx); return canvas; } };
  for (const layer of layers) layer.calls.length = 0;
  try { const ctx = recorder(); useTextureSource(() => null); drawTrodden(ctx, { scale: 1000, tile: 64, ...scene }); return { ctx, small: layers }; } finally { globalThis.document = was; }
};

test('a road bends without a corner: along its curve no two steps turn more than a little', () => {
  const [run] = stretches(curvePoints([{ x: 20, y: 300 }, { x: 260, y: 300 }, { x: 400, y: 460 }, { x: 760, y: 460 }], 12), 4, 800, 600, 20);
  const turns = run.slice(1).map((p, i) => Math.abs(Math.atan2(run[i].tx * p.ty - run[i].ty * p.tx, run[i].tx * p.tx + run[i].ty * p.ty)));
  assert.ok(Math.max(...turns) < .25, `it turns ${Math.max(...turns)} at a step`);
  const [left, right] = sides(run, 30, place); left.forEach((p, i) => assert.ok(Math.hypot(p.x - right[i].x, p.y - right[i].y) < 42)); assert.ok(new Set(left.map((p, i) => Math.round(Math.hypot(p.x - run[i].x, p.y - run[i].y) * 2))).size > 3, 'its side is ruled');
});

test('a surveyed street keeps its line, but for its corners turned', () => {
  const street = [{ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 200 }], line = turned(street, 20);
  assert.deepEqual(line[0], street[0]); assert.deepEqual(line.at(-1), street[2]);
  for (const p of line) assert.ok(Math.min(Math.abs(p.y) + Math.max(0, p.x - 200), Math.abs(p.x - 200) + Math.max(0, -p.y)) < 6, `${p.x}, ${p.y} is off the street`);
  assert.ok(!line.some(p => p.x === 200 && p.y === 0), 'the corner is still sharp');
});

test('only what can be seen of a way is stepped along, and a place on it is the same place however it is reached', () => {
  const long = [{ x: -100000, y: 100 }, { x: 100000, y: 100 }], runs = stretches(long, 5, 800, 600, 20); const points = runs.flat();
  assert.ok(points.length < 200, `${points.length} steps`); assert.ok(points.some(p => p.x < 5) && points.some(p => p.x > 795)); assert.equal(runs[0].whole, 200000);
});

test('ruts stop at a crossing; of two ways along one line, one keeps its ruts', () => {
  const a = wayOf([{ x: 0, y: 300 }, { x: 800, y: 300 }], 20), b = wayOf([{ x: 400, y: 0 }, { x: 400, y: 600 }], 20), same = wayOf([{ x: 0, y: 302 }, { x: 800, y: 302 }], 20);
  assert.ok(clearOf({ x: 400, y: 300, tx: 1, ty: 0 }, a, [a, b]) < 0); assert.ok(clearOf({ x: 100, y: 300, tx: 1, ty: 0 }, a, [a, b]) > 20);
  const at = { x: 100, y: 300, tx: 1, ty: 0 }; assert.ok(clearOf(at, a, [a, same]) > 0, 'the first of the two lost its ruts'); assert.ok(clearOf({ ...at, y: 302 }, same, [a, same]) < 0, 'both have ruts, side by side');
  assert.equal(clearOf({ x: 100, y: 300 }, a, [a], [[{ x: 50, y: 250 }, { x: 150, y: 250 }, { x: 150, y: 350 }, { x: 50, y: 350 }]]), -1, 'ruts across a plaza');
});

test('a plaza has a worn edge, near where it was surveyed, wound as the ways are whichever way its corners go', () => {
  const square = [{ x: 100, y: 100 }, { x: 400, y: 100 }, { x: 400, y: 400 }, { x: 100, y: 400 }], area = ring => ring.reduce((sum, p, i) => { const q = ring[(i + 1) % ring.length]; return sum + p.x * q.y - q.x * p.y; }, 0);
  const ring = wornRing(square, place, 12, 6), back = wornRing([...square].reverse(), place, 12, 6);
  assert.equal(Math.sign(area(ring)), Math.sign(area(back))); const north = ring.filter(p => p.y < 130 && p.x > 130 && p.x < 370).map(p => p.y); assert.ok(Math.max(...north) - Math.min(...north) > 2, 'ruled'); assert.ok(north.every(y => Math.abs(y - 100) < 12));
  const [run] = stretches([{ x: 0, y: 0 }, { x: 100, y: 0 }], 10, 800, 600, 20), [left, right] = sides(run, 20, place); assert.equal(Math.sign(area([...left, ...right.reverse()])), Math.sign(area(ring)), 'a street would cut a hole in the plaza it crosses');
});

test('every way and square in view is one fill, and a street that simply ends goes out into the grass', () => {
  const ways = [{ kind: 'street', points: [{ x: 100, y: 300 }, { x: 700, y: 300 }], width: 20 }, { kind: 'street', points: [{ x: 400, y: 300 }, { x: 400, y: 900 }], width: 20 }, { kind: 'road', points: [{ x: 100, y: 300 }, { x: -200, y: 300 }], width: 24 }], squares = [[{ x: 380, y: 280 }, { x: 460, y: 280 }, { x: 460, y: 340 }, { x: 380, y: 340 }]];
  const { ctx } = drawn({ ways, squares }), fills = ctx.calls.filter(([what]) => what === 'fill').map(([, f]) => f);
  assert.ok(fills[0].path.filter(p => p.move).length >= 4, 'the ways are laid one over another'); assert.equal(fills[0].alpha, 1);
  const going = fills.slice(1); assert.ok(going.length >= 3 && going.every(f => f.alpha < 1)); assert.ok(going.every(f => f.path.every(p => p.x > 560)), 'an end that meets another way fades'); assert.ok(Math.max(...fills[0].path.map(p => p.x)) < 660, 'the street stops short');
});

test('a doorway is worn, with a footway to a street close by, and none across water or far over the grass', () => {
  const scene = { ways: [{ kind: 'street', points: [{ x: 0, y: 300 }, { x: 800, y: 300 }], width: 20 }], aprons: [{ x: 200, y: 200, wide: 40, high: 16 }, { x: 600, y: 80, wide: 40, high: 16 }] };
  const strokes = extra => drawn({ ...scene, ...extra }).small.flatMap(l => l.calls).filter(([what]) => what === 'stroke').length, dry = strokes({});
  assert.equal(dry, 1); assert.equal(strokes({ wet: p => p.y > 240 && p.y < 260 }), 0, 'a footway goes through the river');
  assert.equal(drawn(scene).small.flatMap(l => l.calls).filter(([what]) => what === 'ellipse').length, 2);
});

test('every house of a town has worn ground at its foot, and no tree, stake or gun does', async () => {
  const { TOWN_LAYOUTS } = await import('../sim/town-layouts.mjs'), source = readFileSync(new URL('../public/town-art.js', import.meta.url), 'utf8'), no = new RegExp(source.match(/const NO_DOOR = \/(.+)\/;/)[1]);
  const all = Object.values(TOWN_LAYOUTS).flatMap(town => town.buildings.map(b => b.sprite)), grown = all.filter(s => /oak|pecan|stake|post$|cannon|skiff|raft/.test(s) && !/jacal/.test(s)), built = all.filter(s => /house|cabin|shop|jacal|hall|hotel|chapel|building|adobe|shed|mill/.test(s));
  assert.ok(grown.length > 0 && built.length > 20); assert.deepEqual(grown.filter(s => !no.test(s)), []); assert.deepEqual(built.filter(s => no.test(s)), []);
  assert.match(source, /filter\(building => !NO_DOOR\.test\(building\.sprite\)\)/);
});

test('the map lays its roads and its towns together, and a town keeps its ruled wash only from far off', () => {
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.equal((app.match(/drawTrodden\(ground,/g) || []).length, 1); assert.doesNotMatch(app, /drawTownGround|drawGonzalesGround|drawBexarGround|drawRoad\(/);
  assert.match(app, /feature\.kind==='town'&&camera\.scale>=200/);
});

test('at a ferry over open water the road ends on each bank, dry, and only the ferry is between', () => {
  // A bay from 4 to 6, and a pond further on that is no business of the ferry's.
  const wet = x => (x > 4 && x < 6) || (x > 9 && x < 9.5), road = [{ x: 0, y: 0 }, { x: 5, y: .2 }, { x: 12, y: 0 }], found = landings(road, { x: 5, y: .3 }, wet, 3);
  assert.ok(Math.abs(found.a.x - 4) < .01 && Math.abs(found.b.x - 6) < .01, `the landings are at ${found.a.x} and ${found.b.x}`);
  assert.ok(!wet(found.a.x) && !wet(found.b.x), 'a landing stands in the water');
  assert.ok(found.from < found.to);
  assert.equal(landings(road, { x: 5, y: 2 }, wet, 3), null, 'a road two miles from the ferry was cut');
  assert.equal(landings(road, { x: 2, y: 0 }, wet, 1), null, 'a road with no water by the ferry was cut');
  assert.equal(landings([{ x: 5, y: 0 }, { x: 12, y: 0 }], { x: 5, y: 0 }, wet, 3), null, 'a road that begins in the water has no near bank');
});

// What the page really draws there is looked at by `npm run test:water-mouths` (scripts/water-look.mjs --check).
test('the page cuts the road at Lynch\'s landings and draws the ferry between them', () => {
  const page = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(page, /splitAlong\(route\.points\.filter\(Boolean\), over\.from\)\[0\], splitAlong\(route\.points\.filter\(Boolean\), over\.to\)\[1\]/);
  assert.match(page, /if \(!over\) trod\.ways\.push/);
  assert.match(page, /if \(banked\) overFlood\.push\(\(\) => \{ const a = groundCamera\.toScreen\(banked\.a\), b = groundCamera\.toScreen\(banked\.b\); drawFerry\(/);
});

test('a ford or a bridge lies where its road is drawn over the water, the way the road goes', () => {
  const road = [{ x: 0, y: 0 }, { x: 40, y: 40 }, { x: 100, y: 100 }], creek = [{ x: 0, y: 52 }, { x: 100, y: 52 }], far = [{ x: 0, y: 90 }, { x: 100, y: 90 }];
  const met = roadOverWater([road], [far, creek], { x: 60, y: 30 }, 60);
  assert.ok(Math.abs(met.x - 52) < 1e-9 && Math.abs(met.y - 52) < 1e-9, `the nearer water: ${JSON.stringify(met)}`);
  assert.ok(Math.abs(met.way - Math.PI / 4) < 1e-9, 'it lies the way the road goes');
  assert.ok(Math.abs(met.slant - Math.SQRT2) < 1e-9, 'and is longer for going over at a slant');
  assert.equal(roadOverWater([road], [creek], { x: 60, y: 30 }, 5), null, 'nothing so near');
  assert.equal(roadOverWater([road], [[{ x: 0, y: 10 }, { x: 5, y: 10 }]], { x: 5, y: 10 }, 60), null, 'water that stops short of the road');
});

test('grass stands in a wide square, never in a way, at a door or over its edge, and always in the same places', () => {
  // Five streets run down it, forty pixels wide.
  const street = p => Math.min(...[200, 700, 1200, 1700, 2200].map(x => Math.abs(p.x - x) - 20));
  const ring = [{ x: 0, y: 0 }, { x: 2700, y: 0 }, { x: 2700, y: 1800 }, { x: 0, y: 1800 }], door = { x: 450, y: 300, wide: 60, high: 25 }, scale = 4000;
  const at = grassIn(ring, { scale, origin: { x: 0, y: 0 }, clear: p => street(p), doors: [door] });
  assert.ok(at.length > 30, `only ${at.length} patches`);
  for (const p of at) {
    assert.ok(p.x - p.r >= -1e-6 && p.x + p.r <= 2700 && p.y - p.r >= -1e-6 && p.y + p.r <= 1800, 'over the edge');
    assert.ok(street(p) >= p.r, 'in the street');
    assert.ok(Math.hypot((p.x - door.x) / (door.wide + p.r), (p.y - door.y) / (door.high + p.r)) >= 1, 'on the doorstep');
  }
  // Dragged, the grass goes with the ground.
  const moved = grassIn(ring.map(p => ({ x: p.x + 40, y: p.y + 10 })), { scale, origin: { x: 40, y: 10 }, clear: p => street({ x: p.x - 40 }), doors: [{ ...door, x: 490, y: 310 }] });
  assert.deepEqual(moved.map(p => [Math.round(p.x - 40), Math.round(p.y - 10)]), at.map(p => [Math.round(p.x), Math.round(p.y)]));
  assert.deepEqual(grassIn(ring, { scale: 300, origin: { x: 0, y: 0 } }), [], 'too far out to see it');
});
