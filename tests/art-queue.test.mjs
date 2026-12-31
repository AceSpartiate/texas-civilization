// Pictures never hold up a student's order (2026-12-28, public/art.js `SHEETS_AT_ONCE`, `offCanvas`): two sheets at a time, the next
// one started is one the screen still wants, and a drawing off the canvas asks for nothing.
import test from 'node:test';
import assert from 'node:assert/strict';

const frame = sheet => ({ sheet, x: 0, y: 0, w: 10, h: 10, anchorX: .5, anchorY: 1 });
const names = ['nature', 'buildings', 'transport', 'market', 'far-town', 'left-behind', 'battle'];
const atlas = { sheets: Object.fromEntries(names.map(name => [name, { image: `atlases/${name}.png` }])), frames: Object.fromEntries(names.map(name => [`${name}-1`, frame(name)])) };
const asked = [], open = new Map();
globalThis.createImageBitmap = async () => ({ width: 10, height: 10 });
globalThis.fetch = async url => {
  if (String(url).endsWith('atlas.json')) return { ok: !String(url).includes('claude'), json: async () => atlas };
  if (String(url).endsWith('.json')) return { ok: false };
  const name = String(url).match(/([\w-]+)\.webp/)[1];
  asked.push(name);
  await new Promise(done => open.set(name, done));
  return { ok: true, blob: async () => ({}) };
};
const { SHEETS_AT_ONCE, drawSprite, loadArt } = await import('../public/art.js');
const settle = () => new Promise(done => setTimeout(done, 5));
const arrive = async name => { open.get(name)(); open.delete(name); await settle(); };
const ctx = { canvas: { width: 100, height: 100 }, globalAlpha: 1, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), translate() {}, scale() {}, transform() {}, rotate() {}, drawImage() {} };

test('two sheets come at once, off-screen ones are never asked for, and the next is one still wanted', async () => {
  void loadArt({ sheets: ['market'] });
  await settle();
  assert.equal(SHEETS_AT_ONCE, 2);
  assert.deepEqual(asked, ['nature', 'buildings']);
  drawSprite(ctx, 'far-town-1', 5000, 50, 10);
  drawSprite(ctx, 'left-behind-1', 50, 50, 10);
  await arrive('nature');
  assert.deepEqual(asked.slice(2), ['transport'], 'a core sheet did not go first');
  assert.equal(open.size, 2, 'more than two were on their way');
  await arrive('buildings');
  await arrive('transport');
  assert.deepEqual(asked.slice(2, 5), ['transport', 'market', 'left-behind']);
  // The page moves on: something asked for long ago waits behind what is on the screen now.
  drawSprite(ctx, 'battle-1', 50, 50, 10);
  await arrive('market'); await arrive('left-behind');
  assert.ok(asked.includes('battle'));
  assert.ok(!asked.includes('far-town'), 'a town a hundred miles off the screen was fetched');
  drawSprite(ctx, 'far-town-1', 50, 50, 10); await settle();
  assert.ok(asked.includes('far-town'), 'it was not fetched once it was on the screen');
  for (const name of [...open.keys()]) await arrive(name);
});
