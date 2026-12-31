// The picture sheets a page has stopped drawing are let go of (public/art.js `letSheetsGo`, docs/PERFORMANCE_LOAD.md, 2026-12-29): kept for
// as long as the page was open, they were the most memory a Chromebook gave the game, and it only ever grew.
import test from 'node:test';
import assert from 'node:assert/strict';

const MB = 1024 * 1024, SIDE = 2048; // 16 MB a sheet unpacked, so twelve fill the limit
const names = Array.from({ length: 30 }, (_, i) => `s${i}`);
const ATLAS = {
  sheets: Object.fromEntries(['nature', ...names].map(name => [name, { image: `${name}.png` }])),
  frames: Object.fromEntries(['nature', ...names].map(name => [`f-${name}`, { sheet: name, x: 0, y: 0, w: 10, h: 10, anchorX: .5, anchorY: 1 }])),
};
const context = () => ({ canvas: { width: 100, height: 100 }, globalAlpha: 1, translate() {}, transform() {}, scale() {}, drawImage(image) { if (image.closed) throw new Error('drew a sheet already let go'); this.drew = image; } });

test('sheets not drawn lately are let go once the page holds too many; the core, the ground\'s and those in use are kept', async () => {
  const saved = { fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap, now: performance.now };
  let clock = 0; const fetched = [];
  performance.now = () => clock;
  globalThis.fetch = async url => {
    if (url.endsWith('/frontier-v1/atlas.json')) return { ok: true, json: async () => ATLAS };
    if (url.endsWith('.json')) return { ok: false };
    fetched.push(url.replace(/.*\/|\.webp.*/g, ''));
    return { ok: true, blob: async () => ({}) };
  };
  globalThis.createImageBitmap = async () => ({ width: SIDE, height: SIDE, close() { this.closed = true; } });
  try {
    const art = await import(`../public/art.js?let-go=${Date.now()}`), ctx = context();
    await art.loadArt();
    const settle = () => new Promise(resolve => setTimeout(resolve, 5));
    const draw = async name => { art.drawSprite(ctx, `f-${name}`, 5, 5, 5); await settle(); return art.drawSprite(ctx, `f-${name}`, 5, 5, 5); };
    // The kept ground is drawn with s0, once, and stands on the page long after.
    await draw('s0'); const stop = art.watchMissing(); art.drawSprite(ctx, 'f-s0', 5, 5, 5); stop();
    // Twenty sheets in ten seconds: over the limit, and every one of them in use, so all are kept.
    for (const name of names.slice(1, 20)) { clock += 500; assert.ok(await draw(name) > 0); }
    assert.equal(art.sheetsHeld().letGo, 0, 'a sheet in use was let go');
    assert.ok(art.sheetsHeld().bytes > art.sheetsHeld().limit);
    // Two minutes on, drawing only s2 still, a new sheet comes: the oldest go, down to the limit and no further.
    clock += 120000; art.drawSprite(ctx, 'f-s2', 5, 5, 5);
    assert.ok(await draw('s20') > 0);
    const held = art.sheetsHeld();
    assert.ok(held.bytes <= held.limit && held.bytes > held.limit - 32 * MB, `${held.bytes / MB} MB held of ${held.limit / MB}`);
    assert.ok(held.letGo > 0);
    for (const kept of ['nature', 's0', 's2']) assert.ok(art.hasSprite(`f-${kept}`), `${kept} was let go`);
    assert.equal(art.hasSprite('f-s1'), false, 'the longest unused was not the first to go');
    // Far over the limit nothing rests so long: ten new ones, five seconds apart, never hold twice it for the asking.
    for (const name of names.slice(20, 30)) { clock += 5000; await draw(name); art.drawSprite(ctx, 'f-s2', 5, 5, 5); }
    assert.ok(art.sheetsHeld().bytes <= art.sheetsHeld().limit * 2);
    // Drawn again, it is fetched again, and draws.
    const before = fetched.filter(name => name === 's1').length;
    assert.ok(await draw('s1') > 0, 'a sheet let go never came back');
    assert.equal(fetched.filter(name => name === 's1').length, before + 1);
  } finally { performance.now = saved.now; globalThis.fetch = saved.fetch; globalThis.createImageBitmap = saved.createImageBitmap; }
});

test('what is drawn off the screen is measured, not drawn, and keeps no sheet; a canvas moved under the drawing is asked where it is', async () => {
  const saved = { fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap };
  globalThis.fetch = async url => (url.endsWith('/frontier-v1/atlas.json') ? { ok: true, json: async () => ATLAS } : url.endsWith('/frontier-v1/animation.json')
    ? { ok: true, json: async () => ({ clips: { walk: { frames: [{ sprite: 'f-nature', duration: 100 }], loop: true } } }) } : url.endsWith('.json') ? { ok: false } : { ok: true, blob: async () => ({}) });
  globalThis.createImageBitmap = async () => ({ width: 64, height: 64 });
  try {
    const art = await import(`../public/art.js?off=${Date.now()}`);
    await art.loadArt();
    let laid = 0, moved = 0;
    const ctx = { ...context(), save() {}, restore() {}, rotate() {}, drawImage() { laid++; }, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: moved, f: 0 }) };
    const on = art.drawSprite(ctx, 'f-nature', 50, 50, 20);
    assert.ok(on > 0); assert.equal(laid, 1);
    assert.equal(art.drawSprite(ctx, 'f-nature', 5000, 50, 20), on, 'its width is still told');
    assert.equal(laid, 1, 'drawn where nobody can see it');
    art.drawSprite(ctx, 'f-nature', 110, 50, 20);
    assert.equal(laid, 2, 'one half over the edge was left out');
    assert.ok(art.drawClip(ctx, 'walk', -5000, 50, 20) > 0); assert.equal(laid, 2, 'a clip was drawn where nobody can see it');
    moved = -4950; art.drawSprite(ctx, 'f-nature', 5000, 50, 20);
    assert.equal(laid, 3, 'left out though the canvas had been moved under it');
  } finally { Object.assign(globalThis, saved); }
});

test('on a machine hard put to draw, nothing standing throws a shadow, and its lamp is still noted', async () => {
  const saved = { fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap, document: globalThis.document };
  globalThis.fetch = async url => (url.endsWith('/frontier-v1/atlas.json') ? { ok: true, json: async () => ATLAS } : url.endsWith('.json') ? { ok: false } : { ok: true, blob: async () => ({}) });
  globalThis.createImageBitmap = async () => ({ width: 64, height: 64 });
  try {
    const art = await import(`../public/art.js?bare=${Date.now()}`);
    await art.loadArt();
    let laid = 0; const seen = [];
    const ctx = { ...context(), drawImage() { laid++; } }, inner = { ...ctx, drawImage() {}, fillRect() {} };
    globalThis.document = { createElement: () => ({ getContext: () => inner }) };
    const sun = { alpha: .3, reach: .5, flat: .4, foot: null, least: 1, seen: name => seen.push(name) };
    art.castShadows(sun); art.drawSprite(ctx, 'f-nature', 50, 50, 20);
    assert.deepEqual([laid, seen.length], [2, 1], 'the thing and its shadow');
    art.castShadows({ ...sun, bare: true }); art.drawSprite(ctx, 'f-nature', 50, 50, 20);
    assert.deepEqual([laid, seen.length], [3, 2], 'the thing alone, and its lamp noted');
    art.castShadows(null);
  } finally { Object.assign(globalThis, saved); if (!saved.document) delete globalThis.document; }
});

test('a swaying oak throws its shadow and leaves the next thing its own', async () => {
  const saved = { fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap, document: globalThis.document };
  globalThis.fetch = async url => (url.endsWith('/frontier-v1/atlas.json') ? { ok: true, json: async () => ATLAS } : url.endsWith('/frontier-v1/animation.json') ? { ok: true, json: async () => ({ clips: { oak: { frames: [{ sprite: 'f-nature', duration: 100 }] } } }) } : url.endsWith('.json') ? { ok: false } : { ok: true, blob: async () => ({}) });
  globalThis.createImageBitmap = async () => ({ width: 64, height: 64 });
  try {
    const art = await import(`../public/art.js?swayed=${Date.now()}`);
    await art.loadArt();
    let laid = 0; const seen = [], ctx = { ...context(), save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, drawImage() { laid++; } }, inner = { ...ctx, drawImage() {}, fillRect() {} };
    globalThis.document = { createElement: () => ({ getContext: () => inner }) };
    art.castShadows({ alpha: .3, reach: .5, flat: .4, foot: null, least: 1, seen: name => seen.push(name) });
    art.drawClip(ctx, 'oak', 50, 50, 20); assert.deepEqual([laid, seen.length], [2, 1], 'the oak and one shadow');
    art.drawSprite(ctx, 'f-nature', 80, 50, 20); assert.deepEqual([laid, seen.length], [4, 2], 'nothing after the oak has a shadow');
    art.castShadows(null);
  } finally { Object.assign(globalThis, saved); if (!saved.document) delete globalThis.document; }
});
