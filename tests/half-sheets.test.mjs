// Sheets at half their size (docs/PERFORMANCE_LOAD.md, 2026-12-31): what is drawn small comes at a quarter of the pixels, what is drawn
// large comes whole, a figure's flat colours are never mixed, and a tree or a package with no halves shows the same pictures, larger.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { halfOf, planWebp } from '../scripts/build-webp.mjs';
import { pictureFor } from '../server/delivery.mjs';
import { variantOf } from '../public/person-palette.js';

const assets = fileURLToPath(new URL('../public/assets/', import.meta.url));
const libraries = () => [{ base: 'frontier-v1/', atlas: JSON.parse(readFileSync(`${assets}frontier-v1/atlas.json`, 'utf8')) }, { base: '', atlas: JSON.parse(readFileSync(`${assets}claude-standins/atlas.json`, 'utf8')) }];

test('every sheet has a half but those of the cast whose colours are found by growing regions, and every sheet says its width', () => {
  const halves = new Map(planWebp(libraries()).filter(item => item.half).map(item => [item.png, item]));
  for (const { atlas, base } of libraries()) for (const [sheet, info] of Object.entries(atlas.sheets)) {
    const png = info.image.startsWith('/assets/') ? info.image.slice(8) : base + info.image, frames = Object.entries(atlas.frames).filter(([, frame]) => frame.sheet === sheet);
    const grown = frames.some(([name, frame]) => variantOf(name) && !frame.semantic), keyed = frames.some(([, frame]) => frame.semantic);
    assert.equal(halves.get(png)?.half, grown ? undefined : keyed ? 'keyed' : 'mean', sheet);
    assert.ok(info.width > 0, `${sheet}: the page could not tell its half from the whole`);
  }
  assert.ok(halves.size > 400);
});

test('a half figure keeps its flat colours: no pixel between two of them, and none from the clear ground', t => {
  const dir = mkdtempSync(join(tmpdir(), 'texas-half-')), python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  try {
    // Skin beside cloth beside nothing, the edges on odd columns so that every block across one holds both.
    const script = `from PIL import Image\nimport sys\nim=Image.new('RGBA',(12,4),(0,0,0,0))\nfor y in range(4):\n  for x in range(9): im.putpixel((x,y),(240,96,48,255) if x<3 else (40,200,40,255))\nim.save(sys.argv[1])`;
    const made = spawnSync(python, ['-c', script, join(dir, 'a.png')], { encoding: 'utf8' });
    if (made.status !== 0) return t.skip('Python with Pillow is not here');
    const jobs = ['keyed', 'mean'].map(half => ({ src: join(dir, 'a.png'), dst: join(dir, `${half}.webp`), lossless: true, half }));
    const run = spawnSync(python, [fileURLToPath(new URL('../scripts/webp-encode.py', import.meta.url))], { input: JSON.stringify(jobs), encoding: 'utf8', env: { ...process.env, WEBP_JOBS: '1' } });
    assert.equal(run.status, 0, run.stderr);
    const read = spawnSync(python, ['-c', `from PIL import Image\nimport sys,json\nprint(json.dumps([[im.size,[list(im.getpixel((x,0))) for x in range(im.width)]] for im in [Image.open(p).convert('RGBA') for p in sys.argv[1:]]]))`, join(dir, 'keyed.webp'), join(dir, 'mean.webp')], { encoding: 'utf8' });
    const [[size, keyed], [, mean]] = JSON.parse(read.stdout);
    assert.deepEqual(size, [6, 2]);
    const flat = ([r, g, b, a]) => a === 0 || (r === 240 && g === 96 && b === 48) || (r === 40 && g === 200 && b === 40);
    assert.ok(keyed.every(flat), `a colour that means something else: ${JSON.stringify(keyed)}`);
    assert.ok(!mean.every(flat), 'the sheet does not test an edge');
    assert.deepEqual(keyed.map(one => one[3]), [255, 255, 255, 255, 128, 0], 'its outline was not softened');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the server sends the half while it is current, and the whole sheet, never pinned, where there is none', () => {
  const root = mkdtempSync(join(tmpdir(), 'texas-half-'));
  try {
    const find = name => existsSync(join(root, name)) ? join(root, name) : null, sha = bytes => createHash('sha256').update(bytes).digest('hex');
    const put = (name, bytes) => { mkdirSync(join(root, name, '..'), { recursive: true }); writeFileSync(join(root, name), bytes); return sha(bytes); };
    const png = put('art/a.png', 'png'), whole = put('webp/art/a.webp', 'whole'), half = put('webp/half/art/a.webp', 'half');
    const record = pictures => put('webp/record.json', JSON.stringify({ pictures }));
    assert.equal(halfOf('art/a.png'), 'webp/half/art/a.webp');
    record({ 'webp/art/a.webp': { png, webp: whole } });
    let answer = pictureFor('webp/half/art/a.webp', find);
    assert.ok(answer.path.endsWith(join('webp', 'art', 'a.webp'))); assert.equal(answer.pins, null, 'the whole sheet would be kept a year as the half');
    record({ 'webp/art/a.webp': { png, webp: whole }, 'webp/half/art/a.webp': { png, webp: half, half: 'mean' }, more: 1 });
    answer = pictureFor('webp/half/art/a.webp', find);
    assert.ok(answer.path.includes('half')); assert.deepEqual(answer.pins, [png]);
    put('art/a.png', 'a newer picture');
    answer = pictureFor('webp/half/art/a.webp', find);
    assert.ok(answer.path.endsWith('a.png'), 'an older picture was sent'); assert.equal(answer.pins, null);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('the page takes the half for what it draws small, the whole for what it draws large, and draws both in the same place', async () => {
  const saved = { fetch: globalThis.fetch, createImageBitmap: globalThis.createImageBitmap };
  const frame = (sheet, x) => ({ sheet, x, y: 10, w: 40, h: 80, anchorX: .5, anchorY: 1 });
  const names = ['near', 'far', 'none', 'laid'], asked = [];
  const atlas = { sheets: Object.fromEntries(names.map(name => [name, { image: `atlases/${name}.png`, width: 200, height: 100 }])), frames: Object.fromEntries(names.map(name => [`${name}-1`, frame(name, 20)])) };
  globalThis.fetch = async url => {
    if (String(url).endsWith('frontier-v1/atlas.json')) return { ok: true, json: async () => atlas };
    if (String(url).endsWith('.json')) return { ok: false };
    asked.push(String(url).replace('/assets/webp/', '').replace(/frontier-v1\/atlases\/|\.webp.*/g, '')); return { ok: true, blob: async () => ({ url: String(url) }) };
  };
  globalThis.createImageBitmap = async ({ url }) => { const half = url.includes('/half/') && !url.includes('none'); return { width: half ? 100 : 200, height: half ? 50 : 100, half, close() { this.closed = true; } }; };
  try {
    const { drawSprite, loadArt, onArtReady, spriteImage, watchMissing } = await import(`../public/art.js?half-test=${Date.now()}`);
    const drawn = []; let came = 0; onArtReady(() => { came++; });
    const ctx = { canvas: { width: 500, height: 500 }, globalAlpha: 1, getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), translate() {}, scale() {}, transform() {}, rotate() {}, drawImage(image, ...at) { assert.ok(!image.closed, 'drawn from a sheet let go of'); drawn.push({ image, at }); } };
    const settle = () => new Promise(done => setTimeout(done, 10)), last = () => drawn.at(-1);
    await loadArt();
    drawSprite(ctx, 'far-1', 100, 100, 20); drawSprite(ctx, 'near-1', 100, 100, 70); drawSprite(ctx, 'none-1', 100, 100, 20); await settle();
    assert.deepEqual(asked, ['half/far', 'near', 'half/none']);
    drawSprite(ctx, 'far-1', 100, 100, 20); const small = last();
    assert.deepEqual(small.at.slice(0, 4), [10, 5, 20, 40], 'the frame is not where it stands in the half');
    drawSprite(ctx, 'none-1', 100, 100, 20);
    assert.deepEqual(last().at.slice(0, 4), [20, 10, 40, 80], 'a whole sheet sent for a half was read as one');
    assert.deepEqual(last().at.slice(4), small.at.slice(4), 'the two are drawn in different places');
    drawSprite(ctx, 'none-1', 100, 100, 70); await settle(); drawSprite(ctx, 'none-1', 100, 100, 70);
    assert.equal(asked.length, 3, 'a whole sheet was asked for twice');
    // The camera comes close: drawn from the half until the whole is here, then from that, and asked for once.
    const before = came, stop = watchMissing();
    drawSprite(ctx, 'none-1', 100, 100, 70); drawSprite(ctx, 'far-1', 100, 100, 70); assert.ok(last().image.half);
    assert.deepEqual([...stop()], ['far'], 'the map does not know its ground was drawn from the half, and stays soft');
    drawSprite(ctx, 'far-1', 100, 100, 70); await settle();
    assert.deepEqual(asked.slice(3), ['far']); assert.ok(came > before, 'nothing draws the picture again');
    drawSprite(ctx, 'far-1', 100, 100, 70); assert.ok(!last().image.half); assert.ok(small.image.closed, 'the half is still held');
    drawSprite(ctx, 'far-1', 100, 100, 20); await settle(); assert.equal(asked.length, 4, 'the half was fetched again');
    // Laid as a pattern: never from the half.
    drawSprite(ctx, 'laid-1', 100, 100, 20); await settle(); assert.equal(spriteImage('laid-1'), null); await settle();
    assert.deepEqual(asked.slice(4), ['half/laid', 'laid']); assert.equal(spriteImage('laid-1').frame.w, 40);
  } finally { Object.assign(globalThis, saved); }
});
