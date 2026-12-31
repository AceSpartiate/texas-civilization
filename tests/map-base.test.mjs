// What the map keeps between frames, and how its detail hands over as a student zooms (docs/PERFORMANCE_RENDER.md).
//
// Owner, 2026-09-17: the game was "exceptionally laggy" on a school laptop, and "rivers and forests pop in and out of their
// places during zoom. their shapes and sizes change too." The drawing itself is in public/app.js, a browser module these
// tests cannot import; what decides it - when the kept ground is still right, which pieces of a river can reach the screen,
// how wide water is, how the woods and the scattered ground hand over between zooms, how a grid of cover is smoothed, and
// how a class of ground looks - is here, pure, and held.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nearLine, screenMiles, MARGIN, REST_MS, SETTLE_MS, groundPlan, groundReuse, layGround, withMargin, CANVAS_PIXEL_BUDGET, canvasRatio, groundInputs, distanceToSegments, ramp, sameLayerKey, scatterItem, scatterLevels, segmentsNear, setText, smoothCover, WATER, waterWidth, creekOpacity } from '../public/map-base.js';
import { curveThrough, visibleSegments } from '../public/curve.js';
import { WOODS_BANDS, woodsLayers } from '../public/woods-view.js';
import { DEFAULT_GROUND, GROUND_CLASSES, groundClassAt, markFor } from '../public/ground-classes.js';
import { decodeLand, decodeProvince, flatPoints, landWeights, lineBand } from '../public/land-levels.js';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { projectWorld, stepWorld } from '../sim/world.mjs';

/** One wheel step of the map (public/app.js, the wheel handler). */
const STEP = 1.15;
const zooms = (from, to) => { const out = []; for (let v = from; v <= to; v *= STEP) out.push(v); return out; };

test('the kept ground is laid down again only for the same snapshot, camera and canvas', () => {
  const world = {}, key = [3, world, world.map, 1366, 768, 88.1, -24.2, 401.8];
  assert.equal(sameLayerKey(key, [3, world, world.map, 1366, 768, 88.1, -24.2, 401.8]), true);
  assert.equal(sameLayerKey(key, [3, {}, undefined, 1366, 768, 88.1, -24.2, 401.8]), false, 'a new snapshot draws the ground again');
  assert.equal(sameLayerKey(key, [4, world, world.map, 1366, 768, 88.1, -24.2, 401.8]), false, 'art or a woods tile landing draws it again');
  assert.equal(sameLayerKey(key, [3, world, world.map, 1366, 768, 88.1, -24.2, 402]), false, 'a zoom draws it again');
  assert.equal(sameLayerKey(key, [3, world, world.map, 1280, 768, 88.1, -24.2, 401.8]), false, 'a resize draws it again');
  assert.equal(sameLayerKey(null, key), false, 'nothing kept yet');
});

test('the map is drawn sharp on a dense screen but never at more pixels than a 1080p frame', () => {
  // A plain 1366 by 768 Chromebook: one canvas pixel a CSS pixel, as ever.
  assert.equal(canvasRatio(1366, 768, 1), 1);
  // A small dense screen keeps its full density while it fits.
  assert.equal(canvasRatio(800, 600, 2), 2);
  // A 1536 by 864 screen at density 1.25 (a 1080p Chromebook) is drawn at its own density: it fits.
  assert.equal(canvasRatio(1536, 864, 1.25), 1.25);
  // A 1440 by 900 screen at density 2 was 2880 by 1800, 5.2 million pixels a frame: now at the budget.
  const ratio = canvasRatio(1440, 900, 2);
  assert.ok(ratio > 1 && ratio < 2);
  assert.ok(Math.abs(1440 * ratio * 900 * ratio - CANVAS_PIXEL_BUDGET) < 1, `${Math.round(1440 * ratio * 900 * ratio)} pixels`);
  // Never below one canvas pixel a CSS pixel, however large the window.
  assert.equal(canvasRatio(3840, 2160, 2), 1);
  assert.equal(canvasRatio(0, 0, 3), 2, 'density held to two, as before');
});

test('a node is written only when its words change, so the drawing loop does not touch the page twelve times a second', () => {
  let writes = 0, text = 'Following';
  const node = { get textContent() { return text; }, set textContent(value) { writes++; text = value; } };
  for (let i = 0; i < 12; i++) setText(node, 'Following');
  assert.equal(writes, 0);
  setText(node, 'Watching Rosa');
  assert.equal(writes, 1);
  assert.equal(text, 'Watching Rosa');
});

// A node as the page's DOM has it, for `setText`: `textContent =` replaces whatever is inside with one new text node (or none).
function fakeNode(text) {
  const node = { childNodes: [], replaced: 0 };
  const put = words => { node.childNodes = words ? [{ nodeType: 3, data: words }] : []; };
  Object.defineProperty(node, 'firstChild', { get: () => node.childNodes[0] || null });
  Object.defineProperty(node, 'textContent', { get: () => node.childNodes.map(child => child.data).join(''), set: words => { node.replaced++; put(words); } });
  put(text);
  return node;
}

test('the panel changes a line\'s words in place: the same text node, never a new one each tick', () => {
  // A baby napping, then crawling, then asleep, and the "!"'s countdown every second: each was a text node thrown away and a
  // new one added, which scripts/family-commands-browser-proof.mjs counts as the family panel rebuilt (2026-09-29).
  const line = fakeNode('Napping.'), kept = line.firstChild;
  assert.equal(setText(line, 'Crawling about the yard.'), true);
  assert.equal(line.textContent, 'Crawling about the yard.');
  assert.equal(line.firstChild, kept, 'the text node was replaced rather than changed');
  assert.equal(line.replaced, 0);
  assert.equal(setText(line, 'Crawling about the yard.'), false, 'the same words were set again');
  // Emptied, and filled from empty: there is no text node to keep, so one is made.
  assert.equal(setText(line, ''), true);
  assert.equal(line.textContent, '');
  assert.equal(setText(line, null), false, 'nothing is the empty line');
  assert.equal(setText(line, 'Asleep for the night.'), true);
  assert.equal(line.textContent, 'Asleep for the night.');
  // A node holding more than one text node (an icon and its words) is replaced whole, as before.
  const mixed = fakeNode('x');
  mixed.childNodes.push({ nodeType: 1, data: 'y' });
  setText(mixed, 'z');
  assert.equal(mixed.textContent, 'z');
  assert.equal(mixed.replaced, 1);
});

test('a course is measured against only its segments near the view, and every distance in the view is unchanged', () => {
  // A long wandering course, like a river across the colonies.
  const points = Array.from({ length: 1200 }, (_, i) => ({ x: i * 0.25, y: Math.sin(i / 7) * 3 + Math.cos(i / 31) * 9 }));
  const box = { minX: 140, minY: points[572].y - 2, maxX: 146, maxY: points[572].y + 2 }, reach = 0.4;
  const near = segmentsNear(points, box, reach);
  assert.ok(near.length > 0 && near.length < 80, `${near.length} segments kept of ${points.length - 1}`);
  const all = Array.from({ length: points.length - 1 }, (_, i) => i + 1);
  for (let i = 0; i < 400; i++) {
    const p = { x: box.minX + ((i * 37) % 97) / 97 * (box.maxX - box.minX), y: box.minY + ((i * 53) % 89) / 89 * (box.maxY - box.minY) };
    const whole = distanceToSegments(p, points, all), kept = distanceToSegments(p, points, near);
    if (whole < reach) assert.equal(kept, whole, `the distance at ${p.x},${p.y}`);
    else assert.ok(kept >= reach, `a point further than the reach stays further at ${p.x},${p.y}`);
  }
  // A creek running just outside the view, closer to its edge than the reach: it is still measured.
  const beside = [{ x: 0, y: 10.3 }, { x: 5, y: 10.3 }];
  const view = { minX: 1, minY: 8, maxX: 4, maxY: 10 };
  assert.deepEqual(segmentsNear(beside, view, 0.5), [1]);
  assert.ok(Math.abs(distanceToSegments({ x: 2, y: 9.9 }, beside, segmentsNear(beside, view, 0.5)) - 0.4) < 1e-9);
});

test('a river laid down only where it can reach the screen is the same curve there', () => {
  const recorder = () => { const calls = []; return { calls, beginPath: () => calls.push(['begin']), moveTo: (x, y) => calls.push(['move', x, y]), lineTo: (x, y) => calls.push(['line', x, y]), bezierCurveTo: (...a) => calls.push(['bezier', ...a])  }; };
  // In screen pixels: a course that runs far off both sides of a 1000 by 600 screen.
  const points = Array.from({ length: 400 }, (_, i) => ({ x: -6000 + i * 40, y: 300 + Math.sin(i / 5) * 200 }));
  const full = recorder(), culled = recorder();
  curveThrough(full, points);
  const { segments, count } = visibleSegments(points, 1000, 600, 20);
  curveThrough(culled, points, segments);
  const fullCurves = full.calls.filter(call => call[0] === 'bezier');
  const culledCurves = culled.calls.filter(call => call[0] === 'bezier');
  assert.equal(culledCurves.length, count);
  assert.ok(count < 60 && count > 20, `${count} of ${points.length - 1} segments laid down`);
  // Every piece of the full curve that could put paint on the screen is laid down, identically.
  const kept = new Set(culledCurves.map(call => call.join()));
  fullCurves.forEach((call, i) => {
    const xs = [points[i].x, call[1], call[3], call[5]], ys = [points[i].y, call[2], call[4], call[6]];
    const onScreen = Math.max(...xs) + 20 >= 0 && Math.min(...xs) - 20 <= 1000 && Math.max(...ys) + 20 >= 0 && Math.min(...ys) - 20 <= 600;
    if (onScreen) assert.ok(kept.has(call.join()), `segment ${i} reaches the screen and was not laid down as it was`);
  });
  // A bend whose two points are above the screen, but whose curve dips into it, is laid down.
  const bend = [{ x: 400, y: -2000 }, { x: 400, y: -60 }, { x: 700, y: -60 }, { x: 700, y: -2000 }];
  assert.equal(visibleSegments(bend, 1000, 600, 20).segments[1], 1, 'the bend dips into the screen');
  // A course wholly off screen lays nothing down.
  assert.equal(visibleSegments(points.map(p => ({ x: p.x, y: p.y + 5000 })), 1000, 600, 20).count, 0);
});

test('water narrows steadily as the camera pulls back and never swells into a lake at a wide zoom', () => {
  for (const [kind, water] of Object.entries(WATER)) {
    let last = null;
    for (const scale of zooms(1.5, 5000)) {
      const width = waterWidth(water.miles, scale, water.floor);
      if (last) {
        assert.ok(width >= last.width, `${kind} gets narrower as the camera comes in at ${scale}`);
        assert.ok(width / last.width <= STEP + 1e-9, `${kind} jumps from ${last.width} to ${width} in one wheel step at ${scale}`);
      }
      last = { width };
    }
    // True width close in, where the trees on its bank are drawn at their size.
    assert.ok(Math.abs(waterWidth(water.miles, 4736, water.floor) - water.miles * 4736) < 0.5, `${kind} is its true width close in`);
  }
  // Pulled back to a county and beyond, a river is a line a few pixels wide: it was eighteen, and read as a lake.
  assert.ok(waterWidth(WATER.river.miles, 40, WATER.river.floor) < 4, 'a river at a county\'s zoom');
  assert.ok(waterWidth(WATER.river.miles, 4, WATER.river.floor) < 3.1, 'a river across the whole country');
  // Creeks are detail: none at the whole country, all of them at a colony, and faded in between rather than switched.
  assert.equal(creekOpacity(3.6), 0);
  assert.equal(creekOpacity(30), 1);
  for (const scale of zooms(2, 60)) assert.ok(Math.abs(creekOpacity(scale * STEP) - creekOpacity(scale)) < 0.4, `creeks pop at ${scale}`);
});

test('the woods hand over between trees, canopy and shade across bands of zoom, never at one wheel step', () => {
  const aspect = 768 / 1366;
  let last = null;
  for (const wide of zooms(0.25, 200)) {
    const layers = woodsLayers(wide, wide * wide * aspect);
    for (const value of Object.values(layers)) assert.ok(value >= 0 && value <= 1);
    if (last) for (const name of ['trees', 'patches', 'shade']) {
      assert.ok(Math.abs(layers[name] - last[name]) <= 0.5, `the ${name} jump from ${last[name]} to ${layers[name]} in one wheel step at ${wide} miles across`);
    }
    // Wherever the map draws woods at all, some layer of them is there: no zoom where the forest blinks out.
    if (wide <= 60) assert.ok(layers.patches + layers.shade > 0.3, `the woods thin to nothing at ${wide} miles across`);
    last = layers;
  }
  // Close in every tree, and the canopy still under them; middle distance the canopy alone; far out the shade.
  assert.deepEqual(woodsLayers(0.3, 0.05).trees, 1);
  assert.ok(woodsLayers(0.3, 0.05).patches > 0.3, 'the canopy is kept under the trees');
  assert.equal(woodsLayers(4, 9).trees, 0);
  assert.equal(woodsLayers(4, 9).shade, 0);
  assert.equal(woodsLayers(30, 500).patches, 0);
  assert.equal(woodsLayers(30, 500).shade, 1);
  assert.ok(WOODS_BANDS.trees[0] / WOODS_BANDS.trees[1] >= 2, 'the trees fade over at least two wheel steps');
});

/** Every scattered thing a view of `viewMiles` across draws in a box, by where it stands, with the strength it is drawn at. */
function scatterIn(box, viewMiles) {
  const found = new Map();
  for (const { level, cell, alpha } of scatterLevels(viewMiles, { finest: 0.01, across: 48 })) {
    for (let cy = Math.floor(box.minY / cell); cy <= Math.floor(box.maxY / cell); cy++) {
      for (let cx = Math.floor(box.minX / cell); cx <= Math.floor(box.maxX / cell); cx++) {
        const item = scatterItem(level, cx, cy);
        if (item.roll > 0.105) continue;
        const x = (cx + item.jx) * cell, y = (cy + item.jy) * cell;
        if (x < box.minX || x > box.maxX || y < box.minY || y > box.maxY) continue;
        found.set(`${x.toFixed(9)},${y.toFixed(9)}`, { alpha, share: item.share });
      }
    }
  }
  return found;
}

test('the scattered ground stays where it is as the camera comes in, and only fades in or out', () => {
  // A small patch of prairie watched from a county's width down to a farm's.
  const box = { minX: 88.1, minY: -24.3, maxX: 88.35, maxY: -24.15 };
  let wider = null;
  for (let view = 40; view >= 0.3; view /= STEP) {
    const now = scatterIn(box, view);
    if (wider) {
      for (const [at, thing] of wider) {
        const still = now.get(at);
        assert.ok(still, `something at ${at}, seen ${view * STEP} miles across, is gone at ${view}`);
        assert.equal(still.share, thing.share, 'and is still the same kind of thing');
        assert.ok(still.alpha >= thing.alpha - 1e-9, 'and no fainter closer in');
      }
    }
    wider = now;
  }
  // A view costs about what the old scatter did: a few hundred things, not thousands.
  for (const view of [0.3, 1, 5, 20, 40]) {
    const levels = scatterLevels(view, { finest: 0.01, across: 48 });
    const cells = levels.reduce((sum, { cell }) => sum + Math.ceil(view / cell + 1) * Math.ceil(view * 0.57 / cell + 1), 0);
    assert.ok(cells * 0.105 < 1400, `${Math.round(cells * 0.105)} things expected at ${view} miles across`);
  }
});

test('a grid of cover is smoothed into soft edges without bleeding grey into the empty cells', () => {
  // One timber cell in the middle of five by five, as the woods' patches colour it.
  const colour = [86, 116, 56, 0.7];
  const { width, height, data } = smoothCover(5, 5, (column, row) => column === 2 && row === 2 ? colour : null, { upscale: 4 });
  assert.equal(width, 20); assert.equal(height, 20);
  const pixel = (x, y) => Array.from(data.slice((y * width + x) * 4, (y * width + x) * 4 + 4));
  const middle = pixel(10, 10), edge = pixel(8, 10), outside = pixel(5, 10), far = pixel(0, 0);
  assert.ok(middle[3] > edge[3] && edge[3] > outside[3], `alpha falls away from the middle: ${middle[3]} ${edge[3]} ${outside[3]}`);
  assert.ok(edge[3] > 0 && edge[3] < 255 * 0.7, 'the cell\'s edge is soft');
  assert.equal(far[3], 0, 'far cells stay empty');
  for (const p of [middle, edge, outside]) if (p[3] > 3) assert.ok([0, 1, 2].every(i => Math.abs(p[i] - colour[i]) <= 2), `the colour holds where it thins: ${p}`);
});

test('a class of ground is a table entry, and the prairie draws the marks the map always drew', () => {
  // The scatter before classes: rocks below .095, scrub below .17, prickly pear below .21, grass above.
  for (const [share, sprite, size] of [[0.05, 'rocks', .5], [0.094, 'rocks', .5], [0.1, 'scrub', 1], [0.12, 'scrub', 1], [0.19, 'prickly-pear', 1], [0.5, 'grass-tuft', .6], [0.999, 'grass-tuft', .6]]) {
    const mark = markFor('prairie', share);
    assert.equal(mark.sprite, sprite, `share ${share}`);
    assert.equal(mark.size, size);
  }
  assert.equal(markFor('no-such-ground', 0.05).sprite, 'rocks', 'an unknown class is drawn as prairie');
  for (const [id, kind] of Object.entries(GROUND_CLASSES)) {
    assert.equal(kind.colour.length, 3, `${id} has a colour`);
    assert.ok(id === 'water' ? kind.alpha === 0 : kind.alpha > 0 && kind.alpha < 1, `${id} lets the relief show through`);
    assert.ok(kind.marks.at(-1).upTo >= 1, `${id}'s marks cover every roll`);
  }
  const grid = { minX: 10, minY: 20, cellMiles: 0.5, columns: 3, rows: 2, classes: ['prairie', 'desert', 'marsh'], cells: '012210' };
  assert.equal(groundClassAt(grid, 10.1, 20.1), 'prairie');
  assert.equal(groundClassAt(grid, 10.6, 20.1), 'desert');
  assert.equal(groundClassAt(grid, 11.2, 20.6), 'prairie');
  assert.equal(groundClassAt(grid, 10.6, 20.6), 'desert');
  assert.equal(groundClassAt(grid, 9, 20), DEFAULT_GROUND, 'off the grid');
  assert.equal(groundClassAt(null, 0, 0), DEFAULT_GROUND, 'a map without a grid');
  assert.equal(ramp(5, 0, 10), 0.5);
  assert.equal(ramp(5, 20, 10), 1, 'a ramp that falls');
});

test("the real land's levels decode as the data says, and a zoom picks its band and grids without a jump", () => {
  const read = name => JSON.parse(gunzipSync(readFileSync(new URL(`../public/terrain/${name}`, import.meta.url))));
  const province = decodeProvince(read('colonies-province.json.gz'));
  const land = decodeLand(read('colonies-land.json.gz'));
  // Every land class the data names has a table entry, so none is drawn as something else.
  for (const id of land[0].classes) if (id !== 'none') assert.ok(GROUND_CLASSES[id], `${id} has a table entry`);
  // Grids finest first; a cell is its class, the low nibble of the data's byte.
  assert.deepEqual(land.map(grid => grid.cellMiles), [0.5, 2, 8]);
  assert.equal(land[0].cells.length, land[0].columns * land[0].rows);
  assert.ok(land[0].cells.every(value => value < land[0].classes.length));
  assert.ok(land[0].cells.some(value => land[0].classes[value] === 'floodplain'), 'the bottomland is on the land');
  // A river is its points in miles, and every coarser band keeps only points of the finer one: choosing a band never moves it.
  const brazos = province.rivers.find(river => river.name === 'Brazos River' && river.levels[3]);
  assert.ok(brazos.miles > 0.05 && brazos.miles < 0.1, `the Brazos is ${brazos.miles} miles across`);
  for (let band = 1; band < 4; band++) {
    const finer = new Set(brazos.levels[band - 1].map(p => `${p.x},${p.y}`));
    assert.ok(brazos.levels[band].every(p => finer.has(`${p.x},${p.y}`)), `band ${band} keeps only points of band ${band - 1}`);
  }
  // Bands by zoom: coarse far out, finest close in, and never coarser as the camera comes in.
  let last = 3;
  for (const scale of zooms(1, 5000)) { const band = lineBand(province.bands, scale); assert.ok(band <= last); last = band; }
  assert.equal(lineBand(province.bands, 2000), 0);
  assert.ok(lineBand(province.bands, 4) >= 1, 'the whole country is not drawn at the finest band');
  // Grids by zoom: the weights sum to one and hand over across wheel steps.
  let previous = null;
  for (const scale of zooms(1, 5000)) {
    const weights = landWeights(scale);
    assert.ok(Math.abs(weights.reduce((sum, w) => sum + w, 0) - 1) < 1e-9);
    if (previous) weights.forEach((w, i) => assert.ok(Math.abs(w - previous[i]) <= 0.5, `grid ${i} jumps at scale ${scale}`));
    previous = weights;
  }
  assert.deepEqual(landWeights(1), [0, 0, 1], 'pulled right back: the eight-mile grid');
  assert.deepEqual(landWeights(5), [0, 1, 0], 'the whole country on a laptop: the two-mile grid');
  assert.deepEqual(landWeights(400), [1, 0, 0], 'a county: the half-mile grid');
  assert.deepEqual(flatPoints([100, -250, 1, 2]), [{ x: 1, y: -2.5 }, { x: 0.01, y: 0.02 }]);
});

test('the land\'s pictures are made by one pure function, off the page\'s main thread when the browser has workers', async () => {
  // Found profiling a load (2026-09-17): making them on the main thread was one task of about two seconds with the CPU
  // throttled six times, the page frozen just after the map first appeared.
  const { landPictureData, landUpscale, smoothCover } = await import('../public/map-base.js');
  const { readFileSync } = await import('node:fs');
  const grid = { columns: 6, rows: 4, cells: Uint8Array.from({ length: 24 }, (_, i) => i % 3), shade: Uint8Array.from({ length: 24 }, (_, i) => 100 + i * 4) };
  const palette = [null, [200, 180, 90, 0.4], [60, 90, 40, 0.7]];
  const pictures = landPictureData(grid, palette, 2);
  assert.deepEqual(pictures.wash, smoothCover(6, 4, (c, r) => palette[grid.cells[r * 6 + c]] || null, { upscale: 2 }), 'the wash is not each cell its class colour, smoothed');
  assert.equal(pictures.shade.width, 12);
  assert.ok(pictures.shade.data.some(v => v > 0), 'no hillshade drawn');
  assert.equal(landUpscale({ columns: 602, rows: 550 }), 2);
  const worker = readFileSync(new URL('../public/land-worker.js', import.meta.url), 'utf8');
  assert.match(worker, /import \{ landPictureData, smoothCover \} from '\.\/map-base\.js'/);
  assert.match(worker, /kind === 'cover'/, 'the worker does not smooth the woods cover');
  const client = readFileSync(new URL('../public/smooth-worker.js', import.meta.url), 'utf8');
  assert.match(client, /new Worker\('\/land-worker\.js', \{ type: 'module' \}\)/);
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  assert.match(app, /if \(!canSmoothOffThread\(\)\) \{/, 'the page makes the land pictures on the main thread even where it has workers');
  assert.match(app, /smoothOffThread\(\{ kind: 'land'/, 'the page does not send the land to the worker');
  // The woods' cover too (2026-09-17): a third of a second each time it was smoothed on the main thread.
  const woodsPage = readFileSync(new URL('../public/woods-view.js', import.meta.url), 'utf8');
  assert.match(woodsPage, /if \(across && canSmoothOffThread\(\)\) \{/, 'the woods cover is smoothed on the main thread even where the page has workers');
  assert.match(woodsPage, /smoothOffThread\(\{ kind: 'cover'/);
  const server = readFileSync(new URL('../server/app.mjs', import.meta.url), 'utf8');
  assert.match(server, /\['\/land-worker\.js', \['\.\.\/public\/land-worker\.js', 'text\/javascript'\]\]/, 'the server does not serve the worker');
  assert.match(server, /\['\/smooth-worker\.js', \['\.\.\/public\/smooth-worker\.js', 'text\/javascript'\]\]/, 'the server does not serve the worker client');
});

test('the page never decides for itself who may be watched: it draws whoever the server sent a place for', async () => {
  // Owner, 2026-09-21, after a class on Chromebooks: "students saw characters moving too fast... if they're moving too fast
  // then players shouldn't be able to follow them until they arrive." From 2026-09-17 to 2026-09-21 the page worked this out
  // for itself, out of a position the server had already handed it, and hid only the long middle of a fast journey - so at
  // four or twelve hours a tick the figure appeared, jumped the whole window in one step and vanished. The rule is the
  // server's now (sim/sight.mjs, tests/travel-sight.test.mjs) and the page only reads it.
  const page = await import('../public/map-base.js');
  assert.equal(typeof page.outOfSight, 'undefined', 'the page still works out for itself who is out of sight');
  assert.equal(page.away({ travel: { away: true, to: 'gonzales' } }), true, 'somebody the server sent away is not read as away');
  assert.equal(page.away({ travel: { points: [], progress: 0 } }), false, 'somebody on a watched road was read as away');
  assert.equal(page.away({ location: { x: 0, y: 0 } }), false, 'somebody standing still was read as away');
  assert.equal(page.away(null), false, 'nobody was read as away');
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
  // The one filter, and no second opinion beside it: somebody away arrives with no `location` at all.
  assert.match(app, /const entities = entitiesOf\(world\)\.filter\(entity => entity\.location\);/, 'the map filters its own people some other way');
  assert.match(app, /const observed = observedOf\(world\)\.filter\(entity => entity\.location\);/, 'the map filters other people some other way');
  assert.equal(/outOfSight/.test(app), false, 'the page still carries the old client-side rule');
  // What a student is told instead, on the card: where they went, how far is left, and roughly when they get there.
  assert.match(app, /Away on the road to \$\{placeName\(world, chosen\.travel\.to\)\} · about \$\{chosen\.travel\.miles\} miles off · should be \$\{chosen\.travel\.back\}/, 'the card does not say what became of somebody away');
  assert.match(app, /minutesATick = world\.minute - lastTickSeen\.minute/, 'the page does not know how long a tick stood for');
  // Pressing the portrait of somebody away used to leave the camera with nobody to frame and nothing to fall back on, and
  // the frame threw on every painted frame (found 2026-09-21 by scripts/travel-sight-proof.mjs).
  assert.match(app, /const watched = watchedId \? entitiesOf\(world\)\.find\(entity => entity\.id === watchedId && entity\.location\) : null;/,
    'the camera still tries to follow somebody with no place to be followed at');
});

// The ground is drawn again only when what it is drawn from changed (2026-09-18). Until then every snapshot, and every click,
// drew the whole country again under people who were only walking.
test('the ground\'s key holds while only people move, the clock turns and the story grows, and changes with everything the ground draws', () => {
  const world = createGonzalesWorld('ground-key', 5, { map: 'colonies' });
  world.status = 'running';
  for (let tick = 0; tick < 40; tick++) stepWorld(world);
  const view = () => projectWorld(world, 'hh-1', 'student', { includeMap: false });
  const before = view();
  for (let tick = 0; tick < 3; tick++) stepWorld(world);
  const after = view();
  assert.notEqual(after.minute, before.minute, 'the clock did not turn');
  assert.equal(groundInputs(after), groundInputs(before), 'a snapshot in which only the clock and the people moved redraws the ground');
  // A copy is judged by what it holds, and the same snapshot is not read twice.
  assert.equal(groundInputs(structuredClone(after)), groundInputs(after));
  assert.equal(groundInputs(after), groundInputs(after));
  // Each thing the ground draws, changed on its own, changes the key.
  const changed = mutate => { const copy = structuredClone(after); mutate(copy); return groundInputs(copy); };
  const same = groundInputs(after);
  const plot = { id: 'plot-x', x: 1, y: 2, state: 'staked', work: 0, spells: 6 };
  for (const [what, mutate] of [
    ['a plot staked', w => { w.land = { ...(w.land || {}), plots: [...(w.land?.plots || []), plot] }; }],
    ['the field sown', w => { w.household = { ...w.household, field: { crop: 'corn', state: 'young' } }; }],
    ['the grant', w => { w.land = { ...(w.land || {}), grant: { bounds: { minX: 0, minY: 0, maxX: 1, maxY: 1 } } }; }],
    ['the lane cut', w => { w.land = { ...(w.land || {}), lane: { miles: 1, cut: 0.5 } }; }],
    ['the house site being chosen', w => { w.land = { ...(w.land || {}), choosingSite: true }; }],
    ['somebody off to survey', w => { w.entities[0].chore = { id: 'survey-plot', plot: { x: 3, y: 4 } }; }],
    ['the woods are the land\'s', w => { w.map = { ...(w.map || {}), woods: w.map?.woods === 'landfire-2016' ? null : 'landfire-2016' }; }],
  ]) assert.notEqual(changed(mutate), same, `${what} did not redraw the ground`);
  // The work on a staked plot moves the turned earth in its middle.
  const staked = structuredClone(after); staked.land = { ...(staked.land || {}), plots: [plot] };
  const worked = structuredClone(staked); worked.land.plots[0].work = 3;
  assert.notEqual(groundInputs(worked), groundInputs(staked), 'clearing done on a plot did not redraw the ground');
  // The Host's ground is every family's land.
  const host = projectWorld(world, undefined, 'host', { includeMap: false });
  const hostCopy = structuredClone(host);
  const someone = Object.keys(hostCopy.overview?.lands || {})[0];
  assert.ok(someone, 'the Host is sent no family\'s land');
  hostCopy.overview.lands[someone].plots = [plot];
  assert.notEqual(groundInputs(hostCopy), groundInputs(host), 'a family\'s plot on the Host\'s map did not redraw the ground');
  assert.equal(groundInputs(null), '');
});

const VIEW = { width: 1366, height: 768 };
const cameraAt = (cx, cy, scale) => ({ cx, cy, scale, toScreen: p => ({ x: VIEW.width / 2 + (p.x - cx) * scale, y: VIEW.height / 2 + (p.y - cy) * scale }), toWorld: s => ({ x: cx + (s.x - VIEW.width / 2) / scale, y: cy + (s.y - VIEW.height / 2) / scale }) });
/** Play a camera over a kept ground as public/app.js does; returns how often it was drawn, and every frame's lay. */
function play(cameras, { from = ['land'], every = 80, kept = {} } = {}) {
  let drawn = 0; const lays = [];
  cameras.forEach((camera, i) => {
    const plan = groundPlan(kept, from, camera, VIEW, i * every);
    if (plan.draw) { drawn++; kept.from = from; kept.at = { cx: camera.cx, cy: camera.cy, scale: camera.scale, margin: plan.margin }; }
    lays.push({ lay: layGround(kept.at, camera, VIEW), at: kept.at });
  });
  return { drawn, lays, kept };
}

/** Whether the ground laid there reaches every edge of the screen, measured here and not by the rule under test. */
const reaches = ({ lay, at }) => lay.x <= 0 && lay.y <= 0 && lay.x + (VIEW.width + 2 * at.margin.x) * lay.ratio >= VIEW.width && lay.y + (VIEW.height + 2 * at.margin.y) * lay.ratio >= VIEW.height;

test('a camera on the move slides the ground it has, and draws it again only when it would run out', () => {
  // A film's camera drifting five pixels a frame for ten seconds: drawn again a handful of times, not a hundred and twenty.
  const drift = Array.from({ length: 125 }, (_, i) => cameraAt(i * 5 / 900, i * 2 / 900, 900)), { drawn, lays } = play(drift);
  assert.ok(drawn <= 7, `the ground was drawn ${drawn} times in 125 frames`);
  for (const [i, one] of lays.entries()) assert.ok(reaches(one), `the ground does not reach the edge of the screen on frame ${i}: ${JSON.stringify(one.lay)}`);
  // The other way too, which runs out at the other edges.
  const back = play([...drift].reverse()); assert.ok(back.drawn <= 7 && back.lays.every(reaches), `going back drew the ground ${back.drawn} times`);
  // Moving in on a fight is the same, until it would be stretched more than a little.
  const inward = play(Array.from({ length: 40 }, (_, i) => cameraAt(0, 0, 900 * 1.004 ** i)));
  assert.ok(inward.drawn <= 6 && inward.lays.every(reaches), `moving in drew the ground ${inward.drawn} times`);
});

test('the slid ground lies exactly where it would have been drawn', () => {
  const from = cameraAt(3, 2, 900), at = { cx: 3, cy: 2, scale: 900, margin: { x: 300, y: 170 } }, bigger = withMargin(from, at.margin), tree = { x: 3.31, y: 1.87 };
  for (const now of [from, cameraAt(3.2, 1.95, 900), cameraAt(3.1, 2.05, 930)]) {
    const lay = layGround(at, now, VIEW), kept = bigger.toScreen(tree), want = now.toScreen(tree);
    assert.ok(Math.hypot(lay.x + kept.x * lay.ratio - want.x, lay.y + kept.y * lay.ratio - want.y) < 0.75, `a tree stands ${JSON.stringify([lay.x + kept.x * lay.ratio, lay.y + kept.y * lay.ratio])}, not ${JSON.stringify(want)}`);
  }
  const back = bigger.toWorld(bigger.toScreen(tree)); assert.ok(Math.hypot(back.x - tree.x, back.y - tree.y) < 1e-9);
});

test('a still view has the ground drawn for exactly where it stands, and what changes on the land is always drawn', () => {
  const still = cameraAt(1, 1, 900), { drawn, kept } = play([still, still, still]);
  assert.equal(drawn, 1, 'a still view was drawn again'); assert.equal(kept.at.margin.x, 0, 'a still view was given a margin');
  // Moved and come to rest: at once the slid one, and after a moment the exact one.
  const moving = play(Array.from({ length: 6 }, (_, i) => cameraAt(1 + i * .01, 1, 900))), rest = cameraAt(1.05, 1, 900);
  assert.equal(moving.kept.at.margin.x, Math.round(VIEW.width * MARGIN));
  assert.equal(groundPlan(moving.kept, ['land'], rest, VIEW, 440).draw, false, 'the ground was drawn the moment the camera stopped');
  assert.equal(groundPlan(moving.kept, ['land'], rest, VIEW, 400 + SETTLE_MS + 40).draw, false, 'a ground only slid was drawn at the first pause');
  const settled = groundPlan(moving.kept, ['land'], rest, VIEW, 400 + REST_MS + 40);
  assert.ok(settled.draw && settled.margin.x === 0, 'a camera come to rest keeps a slid ground');
  // One that was moving in has a ground a little stretched, which is put right at once.
  const inward = play(Array.from({ length: 8 }, (_, i) => cameraAt(0, 0, 900 * 1.004 ** i)));
  assert.equal(groundPlan(inward.kept, ['land'], cameraAt(0, 0, 900 * 1.004 ** 7), VIEW, 560 + SETTLE_MS + 40).draw, true, 'a stretched ground was left on a still view');
  // Moving in to nearly three times the size, as a film does on a fight, draws it seven times or so, and a hand's zoom keeps it truer.
  const closer = film => play(Array.from({ length: 100 }, (_, i) => ({ ...cameraAt(0, 0, 900 * 1.01 ** i), film })));
  assert.ok(closer('follow').drawn <= 8 && closer('follow').lays.every(({ lay }) => lay.ratio <= 1.161), `a film moving in drew the ground ${closer('follow').drawn} times`);
  assert.ok(closer(null).lays.every(({ lay }) => lay.ratio <= 1.071), 'the ground under a hand was stretched too far');
  // A film's camera that stops for a second and starts again, over and over, does not pay for the ground each time.
  const film = [], step = cameraAt(0, 0, 900).scale; for (let i = 0, x = 0; i < 120; i++) { if (i % 24 < 12) x += 4 / step; film.push({ ...cameraAt(x, 0, 900), film: 'follow' }); }
  assert.ok(play(film).drawn <= 3, `a film that stops and starts drew the ground ${play(film).drawn} times`);
  // One step only, a jump to a place, is not a camera on the move.
  assert.equal(play([still, cameraAt(5, 5, 900), cameraAt(5, 5, 900)]).kept.at.margin.x, 0);
  // A plot cleared while the camera moves is drawn, however far the kept ground would have reached.
  assert.equal(groundPlan(moving.kept, ['another land'], cameraAt(1.06, 1, 900), VIEW, 480).draw, true, 'the land changed and the ground was not drawn');
});

/** Play a ground pieced as public/app.js pieces it: a small world painted a cell at a time, `ink` being what stands at each place in miles. */
function pieced(cameras, { fresh = [] } = {}) {
  const view = { width: 60, height: 40 }, kept = {}, shows = [];
  const cam = (cx, cy, scale) => ({ cx, cy, scale, toScreen: p => ({ x: view.width / 2 + (p.x - cx) * scale, y: view.height / 2 + (p.y - cy) * scale }), toWorld: s => ({ x: cx + (s.x - view.width / 2) / scale, y: cy + (s.y - view.height / 2) / scale }) });
  let version = 0; const ink = (at, box) => ({ x: at.x, y: at.y, v: box && at.x >= box.minX && at.x < box.maxX && at.y >= box.minY && at.y < box.maxY ? version : 0 });
  const same = (a, b) => a && a.v === b.v && Math.abs(a.x - b.x) < .001 && Math.abs(a.y - b.y) < .001; // a hundredth of a pixel
  let painted = 0, whole = 0;
  cameras.forEach(([cx, cy, scale, lands], i) => {
    const camera = cam(cx, cy, scale); if (lands) { version++; kept.fresh = [lands]; }
    const box = fresh[0] || lands || shows.box; if (lands) shows.box = lands;
    const plan = groundPlan(kept, ['land'], camera, view, i * 5000); // a drag and a rest: each a still view of its own
    if (plan.draw) {
      const w = view.width + plan.margin.x * 2, h = view.height + plan.margin.y * 2, next = new Map(), reuse = plan.reuse;
      const drawn = reuse ? withMargin(camera, plan.margin, reuse.nudge, reuse.at) : withMargin(camera, plan.margin);
      if (reuse) for (const [key, one] of kept.cells) { const [x, y] = key.split(',').map(Number); if (x + reuse.x >= 0 && y + reuse.y >= 0 && x + reuse.x < w && y + reuse.y < h) next.set(`${x + reuse.x},${y + reuse.y}`, one); }
      for (const r of reuse?.rects || [{ x: 0, y: 0, w, h }]) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { next.set(`${x},${y}`, ink(drawn.toWorld({ x, y }), box)); painted++; }
      if (!reuse) whole++;
      kept.cells = next; kept.from = ['land']; kept.fresh = []; kept.at = reuse ? reuse.at : { cx, cy, scale, margin: plan.margin };
      const wrong = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!same(next.get(`${x},${y}`), ink(drawn.toWorld({ x, y }), box))) wrong.push(`${x},${y}`);
      shows.push({ wrong, at: kept.at, camera });
    }
  });
  return { shows, painted, whole, area: view.width * view.height };
}

test('a map dragged is painted only where it has come into view, and every part of it is right', () => {
  // Ten pixels to a tenth of a mile, so that a cell of the little world is a pixel; dragged by whole pixels and by parts of one.
  const drags = [[0, 0, 10], [1.2, .7, 10], [2.9, -.4, 10], [.5, -1.13, 10], [-.27, .31, 10], [-.24, .33, 10]], { shows, painted, whole, area } = pieced(drags);
  assert.equal(whole, 1, `the whole of it was painted ${whole} times`);
  for (const [i, one] of shows.entries()) {
    assert.deepEqual(one.wrong.slice(0, 5), [], `drag ${i} left ${one.wrong.length} places wrong`);
    assert.ok(Math.abs(one.at.cx - one.camera.cx) * 10 <= .5 + 1e-9 && Math.abs(one.at.cy - one.camera.cy) * 10 <= .5 + 1e-9, `after drag ${i} the ground is more than half a pixel from where it stands`);
  }
  assert.ok(painted < area * 4.2, `${(painted / area).toFixed(1)} screens were painted for ${drags.length} views`);
  // A jump to a place, or in by a step, has nothing to keep; nor has one that shows a third of what it did.
  assert.equal(pieced([[0, 0, 10], [50, 50, 10]]).whole, 2); assert.equal(pieced([[0, 0, 10], [0, 0, 11]]).whole, 2); assert.equal(pieced([[0, 0, 10], [4.4, 0, 10]]).whole, 2);
});

test('woods that arrive are painted where they stand, and the rest of the ground is kept', () => {
  const tile = { minX: .5, minY: .2, maxX: 1.5, maxY: 1.2 }, { shows, painted, whole, area } = pieced([[0, 0, 10], [0, 0, 10, tile], [.3, .1, 10]]);
  assert.equal(whole, 1); assert.equal(shows.length, 3, 'a tile that landed was not painted');
  for (const [i, one] of shows.entries()) assert.deepEqual(one.wrong.slice(0, 5), [], `view ${i} has ${one.wrong.length} places wrong`);
  assert.ok(painted < area * 1.4, `${(painted / area).toFixed(2)} screens were painted for one tile`);
  // The same view with nothing landed is not painted at all, and a country of tiles is painted whole.
  assert.equal(pieced([[0, 0, 10], [0, 0, 10]]).shows.length, 1);
  assert.equal(pieced([[0, 0, 10], [0, 0, 10, { minX: -9, minY: -9, maxX: 9, maxY: 9 }]]).whole, 2);
});

test('a ground drawn larger than the screen while the map moves has the same bushes as one the size of the screen', () => {
  const camera = { ...cameraAt(3, 2, 900), scale: 900 }, still = { width: VIEW.width, height: VIEW.height }, margin = { x: 340, y: 190 };
  const levels = (camera, canvas) => JSON.stringify(scatterLevels(screenMiles(camera, canvas), { finest: .01, across: 48 }));
  assert.equal(levels(withMargin(camera, margin), { width: VIEW.width + 680, height: VIEW.height + 380 }), levels(camera, still));
  assert.ok(Math.abs(screenMiles(camera, still) - Math.max(VIEW.width, VIEW.height) / 900) < 1e-9);
});

test('whether a place is near a line is the same answer as measuring every piece of it, and asks only the pieces beside it', () => {
  let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const line = [{ x: 0, y: 0 }]; for (let i = 0; i < 1500; i++) line.push({ x: line[i].x + random() * .1 - .03, y: line[i].y + random() * .1 - .05 });
  let read = 0; const counted = line.map(p => ({ get x() { read++; return p.x; }, y: p.y }));
  for (const all of [line.map((_, i) => i).slice(1), [3, 4, 5, 900, 901], [1], []]) {
    const near = nearLine(line, all); let yes = 0;
    for (let i = 0; i < 3000; i++) { const x = random() * 60 - 5, at = line[Math.floor(random() * line.length)], p = i % 2 ? { x, y: at.y } : { x: at.x + random() * .2 - .1, y: at.y + random() * .2 - .1 }, off = .02 + random() * .1, says = near(p.x, p.y, off);
      assert.equal(says, distanceToSegments(p, line, all) < off); yes += says; }
    assert.ok(all.length < 10 || yes > 300, 'the places asked about were never near it');
  }
  const near = nearLine(counted, counted.map((_, i) => i).slice(1)); read = 0;
  for (let i = 0; i < 100; i++) near(line[i * 10].x + 1, line[i * 10].y + 1, .05);
  assert.ok(read < 100 * 60, `${read / 100} pieces measured for one place`);
});
