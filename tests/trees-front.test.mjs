// The trees drawn again over somebody walking among them are the ground's own trees, drawn as the ground drew them (owner,
// 2026-10-05: "Characters that walk through woods sometimes bring the trees with them in a cluster as they walk (graphical
// glitch)."; public/trees-front.js, public/app.js `treesInFront`).
//
// The glitch, as found: the page drew again, over each person on the family's land, every tree near them in the tiles - also the
// trees the ground leaves out (in cleared ground, in a river's channel), which then came and went round whoever walked there; in the
// zoom band where the trees fade in it drew each at its fading strength over itself, a darker tree that walked with them; it stood
// them upright where the ground leaned them in the wind; and it picked them round the server's point, not the figure drawn off it.
// These tests run the page's own `treesInFront`, read out of public/app.js, against a ground and a person set up for each case.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CROWN_HALF, FULL_STRENGTH, FRONT_STRENGTH, clearLaid, figureBox, inFront, paintInFront, redrawn } from '../public/trees-front.js';

const page = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
function declaration(start, end) {
  const from = page.indexOf(start);
  assert.ok(from >= 0, `${start} was not found in public/app.js, so this test checks nothing`);
  return page.slice(from, page.indexOf(end, from) + end.length);
}

/** A camera a mile to 2000 pixels, the world's (10, 10) in the middle of an 800 by 600 canvas. */
const scale = 2000;
const camera = { scale, figure: 38, toScreen: p => ({ x: 400 + (p.x - 10) * scale, y: 300 + (p.y - 10) * scale }), toWorld: s => ({ x: 10 + (s.x - 400) / scale, y: 10 + (s.y - 300) / scale }) };
const canvas = { width: 800, height: 600 };
const kind = { id: 'post-oak', picture: 'post-oak', sized: true, scale: 1 };

/**
 * The page's `treesInFront`, run over `trees` (what the tiles hold near the person), with `drawn` the trees the ground drew (by
 * `x,y`) and `drawnAt` where the person's figure was drawn. Returns the trees painted again, with how each was painted.
 */
function runTreesInFront({ trees, drawn, person, drawnAt, weather = null, kept = new Map() }) {
  const painted = [], standing = [], window = {};
  const ctx = recorder('page', layerLog);
  const treesInFront = new Function('woodsShown', 'woodsCatalogue', 'groundTrees', 'treesNear', 'redrawn', 'treeLook', 'inFront', 'figureBox', 'paintInFront', 'clearLaid', 'frontLayers', 'drawnAt', 'paintTree', 'SIZE', 'window', 'treesNearBy', 'castShadows',
    `${declaration('function treesInFront(', '\n}\n')}\nreturn treesInFront;`,
  )(() => true, { tiles: {} }, drawn, () => trees, redrawn, tree => ({ tree: `${tree.kind.picture}-log`, standIn: null, height: camera.figure * 1.6 }), inFront, figureBox,
    paintInFront, clearLaid, () => [layerCanvas('layer'), layerCanvas('shape')],
    new Map(Object.entries(drawnAt)), (on, item) => painted.push({ ...item, on: on.name, clip: on.clipped, strength: on.globalAlpha }), { timberTree: 1.6 }, window, kept, () => {});
  treesInFront(ctx, {}, camera, canvas, [person], standing, weather);
  for (const each of standing.sort((a, b) => a.y - b.y)) each.draw();
  return { painted, shown: window.__treesInFront };
}
/** A context that records what is done to it, in order: enough of a 2D context for `paintInFront`. */
function recorder(name, log = []) {
  return {
    name, log, canvas, globalCompositeOperation: 'source-over', globalAlpha: 1,
    save() {}, restore() {}, beginPath() {}, setTransform() {}, clearRect() {},
    rect(...box) { this.box = box; }, clip() { this.clipped = this.box; },
    drawImage(from) { log.push(`${name}<-${from.name}:${this.globalCompositeOperation}`); this.laid = this.globalAlpha; },
  };
}
const layerLog = [];
const layerCanvas = name => { const context = recorder(name, layerLog); return { name, getContext: () => context }; };
/** A person on the land: their server point, and where their figure was drawn (the middle of it, `drawnAt`, as public/app.js keeps it). */
const person = (at, feet = at) => {
  const point = camera.toScreen(at), drawnFeet = camera.toScreen(feet);
  return { person: { id: 'p-1', point, figure: camera.figure }, drawnAt: { 'p-1': { x: drawnFeet.x, y: drawnFeet.y - camera.figure * 0.45, size: camera.figure } } };
};
/** A tree a little in front of and below somebody standing at (10, 10): its trunk nearer the viewer, its crown over them. */
const ahead = { x: 10.002, y: 10.006, kind, size: 1 };
const groundOf = (...items) => new Map(items.map(([tree, item]) => [`${tree.x},${tree.y}`, { alpha: 1, height: 40, lean: 0, gale: false, seed: 7, ...item }]));

test('a tree the ground drew in front of somebody is drawn again over them, as the ground drew it, and kept to the figure', () => {
  const { painted, shown } = runTreesInFront({ trees: [ahead], drawn: groundOf([ahead, { lean: 0.3, gale: false, seed: 99 }]), ...person({ x: 10, y: 10 }) });
  assert.equal(painted.length, 1, 'drawn again over them');
  assert.equal(painted[0].lean, 0.3, 'leaning in the wind as the ground leaned it');
  assert.equal(painted[0].seed, 99);
  assert.deepEqual(shown.map(one => one.key), [`${ahead.x},${ahead.y}`]);
  // Kept to the figure: the clip is the figure's own box, to the whole pixel, so no tree is drawn twice beside them.
  const box = figureBox({ x: 400, y: 300 }, camera.figure), left = Math.floor(box.left), top = Math.floor(box.top);
  assert.deepEqual(painted[0].clip, [left, top, Math.ceil(box.left + box.width) - left, Math.ceil(box.top + box.height) - top]);
});

test('a tree the ground left out - in cleared ground, in a river - is never drawn round somebody walking there', () => {
  // The ground drew other trees, behind them: this one, in front, it left out.
  const drawnElsewhere = { x: 9.99, y: 9.99, kind, size: 1 };
  const { painted } = runTreesInFront({ trees: [ahead, drawnElsewhere], drawn: groundOf([drawnElsewhere, {}]), ...person({ x: 10, y: 10 }) });
  assert.equal(painted.length, 0, 'a tree the ground did not draw came along with them');
});

test('the trees round somebody standing still are remembered, and looked for again the moment they move', () => {
  const kept = new Map(), drawn = groundOf([ahead, {}]), here = person({ x: 10, y: 10 });
  assert.equal(runTreesInFront({ trees: [ahead], drawn, ...here, kept }).painted.length, 1);
  // Standing still, the tiles are not asked again: the same tree comes, though the tiles now have none to give.
  assert.equal(runTreesInFront({ trees: [], drawn, ...here, kept }).painted.length, 1, 'the tiles were read again for somebody who had not moved');
  // A step on, still behind where that tree stood: the tiles are asked, and what was round them before is not carried along.
  assert.equal(runTreesInFront({ trees: [], drawn, ...person({ x: 10.0004, y: 10 }), kept }).painted.length, 0, 'a tree came along with them');
  // And forgotten whenever the ground, and so the trees in it, is drawn afresh.
  const page = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(page, /if \(!audit\) \{ groundTrees\.clear\(\); treesNearBy\.clear\(\); \}/);
});

test('while the trees fade in with the zoom, none is drawn again: one over itself would read darker and walk with them', () => {
  const { painted } = runTreesInFront({ trees: [ahead], drawn: groundOf([ahead, { alpha: 0.6 }]), ...person({ x: 10, y: 10 }) });
  assert.equal(painted.length, 0);
  assert.ok(FULL_STRENGTH > 0.6 && FULL_STRENGTH <= 1);
  assert.equal(redrawn(groundOf([ahead, { alpha: 1 }]), ahead)?.alpha, 1);
  assert.equal(redrawn(groundOf([ahead, { alpha: 0.97 }]), ahead), null);
});

test('the trees are picked by where the figure is drawn, not by the server\'s point it is drawn off', () => {
  // The server has them at (10, 10), the tree just in front of that; the page drew them a figure lower, in front of the tree.
  const off = person({ x: 10, y: 10 }, { x: 10, y: 10.012 });
  assert.equal(runTreesInFront({ trees: [ahead], drawn: groundOf([ahead, {}]), ...off }).painted.length, 0, 'drawn over a figure standing in front of it');
  // And drawn a figure higher, behind a tree the server point is in front of.
  const behind = { x: 10, y: 9.997, kind, size: 1 };
  const up = person({ x: 10, y: 9.99 }, { x: 10, y: 9.995 });
  assert.equal(runTreesInFront({ trees: [behind], drawn: groundOf([behind, {}]), ...up }).painted.length, 1, 'not drawn over the figure it stands in front of');
});

test('in front means nearer the viewer with the crown over the figure', () => {
  const feet = { x: 100, y: 100 };
  assert.equal(inFront({ x: 100, y: 110 }, 60, feet, 40), true);
  assert.equal(inFront({ x: 100, y: 90 }, 60, feet, 40), false, 'behind them');
  assert.equal(inFront({ x: 100, y: 170 }, 60, feet, 40), false, 'its crown does not reach up to them');
  assert.equal(inFront({ x: 100 + 60 * CROWN_HALF + 40 * 0.28 + 1, y: 110 }, 60, feet, 40), false, 'off to the side');
});

test('on a day of weather, the tree drawn again over somebody carries the ground\'s weather, and the person under it does not', () => {
  // Seen 2026-10-13 in the weather proof: on the fog and storm days, the trees drawn again over the family were clear, sharp
  // squares in the veiled ground round them, because the ground under them had the wet earth and the veil and they had none.
  layerLog.length = 0;
  const weathered = [];
  const { painted, shown } = runTreesInFront({ trees: [ahead], drawn: groundOf([ahead, {}]), ...person({ x: 10, y: 10 }), weather: on => weathered.push(on.name) });
  assert.equal(painted.length, 1);
  assert.equal(painted[0].on, 'layer', 'painted into a layer of its own, to be weathered there');
  assert.equal(painted[0].strength, 1, 'at full strength in its layer, so weathered it matches the ground under it');
  assert.deepEqual(weathered, ['layer'], 'the ground\'s weather laid on the tree, and never on the page over the person');
  assert.deepEqual(layerLog, ['shape<-layer:source-over', 'layer<-shape:destination-in', 'page<-layer:source-over'],
    'the tree\'s shape kept before the weather, the weather cut back to it, and only then the tree laid on the page');
  assert.equal(shown[0].weathered, true);
  // A fair day: no weather, and nothing to cut back.
  layerLog.length = 0;
  const fair = runTreesInFront({ trees: [ahead], drawn: groundOf([ahead, {}]), ...person({ x: 10, y: 10 }) });
  assert.deepEqual(layerLog, ['page<-layer:source-over']);
  assert.equal(fair.shown[0].weathered, false);
});

test('the page lays the same weather on the trees drawn again as on the ground under the people', () => {
  // One pass for both, so they cannot drift apart: the frame lays `groundWeather` on the page and hands it to `treesInFront`.
  const frame = page.slice(page.indexOf('const groundWeather = '), page.indexOf('applyDrawState(main, mapBase.state);'));
  assert.match(frame, /drawWetGround\(on,/);
  assert.match(frame, /drawWeatherVeil\(on,/);
  assert.match(frame, /treesInFront\(ctx, world, camera, canvas, onLand, standing, groundWeather\)/);
  assert.match(frame, /groundWeather\?\.\(main\)/);
});

test('the trees drawn again over somebody are thinned, together, so they are seen through them and not hidden', () => {
  // Owner, 2026-10-13: "Thin the trees over family members instead of hiding them" - at the yard zoom in the timber, four of a
  // family of five were names over bushes, under five crowns each.
  assert.ok(FRONT_STRENGTH >= 0.3 && FRONT_STRENGTH <= 0.6, `thinned, and still a tree in front of them (${FRONT_STRENGTH})`);
  for (const weather of [null, () => {}]) {
    const page = recorder('page');
    paintInFront(page, figureBox({ x: 400, y: 300 }, camera.figure), () => {}, weather, () => [layerCanvas('layer'), layerCanvas('shape')]);
    assert.equal(page.laid, FRONT_STRENGTH, `laid on the page thinned, ${weather ? 'on a day of weather' : 'on a fair day'}`);
  }
  // Two crowns over one person: painted together, back to front, at full strength, and laid on the page once - thinned one by
  // one they laid each other back up towards solid.
  layerLog.length = 0;
  const nearer = { x: 10.001, y: 10.009, kind, size: 1 };
  const { painted, shown } = runTreesInFront({ trees: [nearer, ahead], drawn: groundOf([ahead, {}], [nearer, {}]), ...person({ x: 10, y: 10 }) });
  assert.deepEqual(painted.map(one => [one.on, one.strength]), [['layer', 1], ['layer', 1]]);
  assert.ok(painted[0].point.y < painted[1].point.y, 'back to front');
  assert.deepEqual(layerLog, ['page<-layer:source-over'], 'one layer laid on the page for both');
  assert.equal(shown.length, 2);
});
