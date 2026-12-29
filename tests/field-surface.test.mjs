// A family's field as it is drawn (public/field-surface.js; docs/LIGHT.md §4): worn into the grass, planted by hand, and never in the road.
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawFieldSurface, fieldLayout, inRoad, roadsThrough } from '../public/field-surface.js';

const spread = list => { const mean = list.reduce((a, b) => a + b, 0) / list.length; return Math.sqrt(list.reduce((a, b) => a + (b - mean) ** 2, 0) / list.length); };
const plots = Array.from({ length: 30 }, (_, i) => fieldLayout(`hh-${i}:plot-1`));

test('a field keeps inside its survey and fills nearly all of it, with no two sides alike and none ruled', () => {
  for (const { edge } of plots) {
    assert.ok(edge.every(([x, y]) => x > 0 && x < 1 && y > 0 && y < 1)); const area = Math.abs(edge.reduce((sum, [x, y], i) => { const [p, q] = edge[(i + 1) % edge.length]; return sum + x * q - p * y; }, 0)) / 2; assert.ok(area > .72, `it covers ${area.toFixed(2)} of its ten acres`);
    const north = edge.filter(([x, y]) => y < .2 && x > .25 && x < .75).map(([, y]) => y); assert.ok(spread(north) > .003, `its north side is ruled: ${spread(north)}`);
  }
  assert.notDeepEqual(plots[0].edge, plots[1].edge); assert.equal(fieldLayout('hh-0:plot-1'), plots[0]);
});

test('the crop is in rows and not on a grid: uneven steps, gaps, and plants of many sizes', () => {
  const uneven = [];
  for (const { plants, rows } of plots) {
    let bare = 0;
    assert.ok(plants.length > 120 && plants.length < 235, `${plants.length} plants`); assert.ok(plants.every(p => p.x > .04 && p.x < .96 && p.y > .06 && p.y < .96));
    for (const row of rows) { const mine = plants.filter(p => Math.abs(p.y - row.at(p.x)) < .0065).map(p => p.x).sort((a, b) => a - b), apart = mine.slice(1).map((x, i) => x - mine[i]), steps = apart.filter(step => step < .08); bare += apart.length - steps.length; if (steps.length > 5) uneven.push(spread(steps)); }
    assert.ok(bare > 4, `${bare} places where nothing came up`); assert.ok(spread(plants.map(p => p.size)) > .08); assert.ok(plants.some(p => p.flip) && plants.some(p => !p.flip));
    assert.ok(plants.every((p, i) => !i || p.y >= plants[i - 1].y), 'a plant behind is drawn over one in front');
  }
  // From one plant to the next, leaving out where one never came up.
  const mean = uneven.reduce((a, b) => a + b, 0) / uneven.length; assert.ok(uneven.length > 300 && mean > .006, `the steps along a row vary by ${mean.toFixed(4)}`);
});

/** A canvas that only counts. */
const counting = () => new Proxy({ canvas: { width: 600, height: 600 }, globalAlpha: 1 }, { get: (t, k) => k in t ? t[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
test('nobody plants in the road, and the rest of the field is planted as it was', () => {
  const field = { left: 100, top: 100, right: 400, bottom: 400 }, road = { points: [{ x: 250, y: -500 }, { x: 260, y: 900 }], width: 40 }, was = globalThis.OffscreenCanvas;
  globalThis.OffscreenCanvas = class { getContext() { return { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }; } };
  try {
    const plant = roads => { const at = []; drawFieldSurface(counting(), field, { identity: 'a', growing: { crop: 'corn', state: 'ripe' }, figure: 34, roads, drawSprite: (ctx, name, x, y) => at.push({ x, y }) }); return at; };
    const open = plant([]), pieces = roadsThrough([road, { points: [{ x: 900, y: 0 }, { x: 900, y: 600 }], width: 40 }], field), crossed = plant(pieces);
    assert.equal(pieces.length, 1); assert.ok(crossed.length < open.length - 10 && crossed.length > open.length * .6, `${crossed.length} of ${open.length}`);
    assert.ok(crossed.every(p => Math.abs(p.x - 254) > 24), 'corn in the road'); assert.deepEqual(crossed, open.filter(p => !inRoad(p.x, p.y, pieces)));
  } finally { globalThis.OffscreenCanvas = was; }
});
