// A town's farmland drawn as strips of field (public/town-fields.js; docs/BIOMES.md §5, FIC-GONZ-062).
import test from 'node:test';
import assert from 'node:assert/strict';
import { GARDEN, STRIP, drawTownFields, strain, townFieldsIn } from '../public/town-fields.js';

const box = { minX: 3, minY: 5, maxX: 5, maxY: 6.5 }, all = () => true;
const key = one => `${one.salt}|${one.left.toFixed(6)}|${one.top.toFixed(6)}|${one.work}|${one.look}`;

test('a strip is the land\'s: the same from every view of it, though the view moves', () => {
  const here = new Set(townFieldsIn(box, all).map(key));
  const moved = { minX: 3.37, minY: 5.21, maxX: 5.37, maxY: 6.71 }, inBoth = one => one.left > 3.6 && one.right < 4.8 && one.top > 5.4 && one.bottom < 6.3;
  const there = townFieldsIn(moved, all).filter(inBoth);
  assert.ok(there.length > 20);
  for (const one of there) assert.ok(here.has(key(one)), `the strip at ${one.left}, ${one.top} is only in one view`);
});

test('no strip lies on ground that is not the town\'s farmland, or over a road or a river through it', () => {
  const road = x => Math.abs(x - 4) < .012, open = (x, y) => y > 5.5 && !road(x);
  const strips = townFieldsIn(box, open);
  assert.ok(strips.length > 10);
  for (const one of strips) {
    assert.ok(one.top > 5.5, 'a strip on the prairie');
    assert.ok(one.right < 4 || one.left > 4, `a strip across the road, ${one.left} to ${one.right}`);
  }
});

test('strips do not lie over one another, and small gardens fill in where no strip fits', () => {
  const strips = townFieldsIn(box, (x, y) => Math.abs(x - 4) > .05 && Math.abs((x - 3) % .37 - .1) > .02);
  for (const [i, a] of strips.entries()) for (const b of strips.slice(i + 1)) assert.ok(a.left >= b.right || a.right <= b.left || a.top >= b.bottom || a.bottom <= b.top, 'two strips on the same ground');
  assert.ok(strips.some(one => one.salt === 2 && one.right - one.left < GARDEN.wide), 'no gardens');
  assert.ok(STRIP.wide > GARDEN.wide);
});

test('nothing green grows in the fields in the winter of 1835, and young corn stands in them in the spring', () => {
  const shares = Array.from({ length: 200 }, (_, i) => i / 200), winter = new Set(shares.map(share => strain(share, false))), spring = new Set(shares.map(share => strain(share, true)));
  assert.deepEqual([...winter].sort(), ['bare', 'dry', null, 'stubble'].sort());
  assert.ok(spring.has('young') && spring.has(null) && !spring.has('dry'));
});

test('one strip is painted a few times and laid many: the view\'s forty fields are not forty paintings', () => {
  let laid = 0, painted = 0;
  const gradient = { addColorStop() {} };
  const context = canvas => new Proxy({ canvas, globalAlpha: 1, createLinearGradient: () => gradient, drawImage: () => { laid += canvas.page ? 1 : 0; } }, { get: (on, name) => (name in on ? on[name] : () => {}), set: (on, name, to) => { on[name] = to; return true; } });
  const page = context({ width: 1400, height: 800, page: true, ownerDocument: null });
  const camera = { scale: 300, figure: 12, toScreen: p => ({ x: (p.x - 3) * 300, y: (p.y - 5) * 300 }) };
  const before = globalThis.OffscreenCanvas; globalThis.OffscreenCanvas = class { constructor(width, height) { Object.assign(this, { width, height }); } getContext() { return Object.assign(context(this), { createImageData: () => ({ data: new Uint8ClampedArray(4) }) }); } };
  try {
    const inStrip = drawTownFields(page, camera, box, all, { drawSprite: () => true, ready: () => true, makeCanvas: (width, height) => { painted++; const canvas = { width, height }; canvas.getContext = () => context(canvas); return canvas; } });
    assert.ok(laid > 40, `${laid} laid`);
    assert.ok(painted <= 18, `${painted} painted`);
    const one = townFieldsIn(box, all).find(strip => strip.work);
    assert.equal(inStrip((one.left + one.right) / 2, (one.top + one.bottom) / 2), true);
    assert.equal(inStrip(one.left - .003, one.top - .003), false, 'the balk between strips is the grass\'s');
  } finally { globalThis.OffscreenCanvas = before; }
});
