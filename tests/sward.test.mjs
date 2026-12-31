import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLOOM_DAYS, STEP, SWARD, drawSward, inFlower, swardField, thickness, useSwardCanvas } from '../public/sward.js';
import { springMinute } from '../public/light.js';

const W = 1366, H = 768;
const camera = (cx, cy, scale) => ({ scale, toWorld: p => ({ x: cx + (p.x - W / 2) / scale, y: cy + (p.y - H / 2) / scale }), toScreen: p => ({ x: (p.x - cx) * scale + W / 2, y: (p.y - cy) * scale + H / 2 }) });
const field = (cx, cy, scale) => swardField(W, H, scale, camera(cx, cy, scale).toWorld);
const at = (f, x, y) => f.values[Math.round((y - f.y0) / STEP) * f.columns + Math.round((x - f.x0) / STEP)];
/** A canvas that only remembers what was laid on it. */
function paper(width, height) {
  const laid = [], ctx = { canvas: null, globalAlpha: 1, drawImage: (picture, x, y) => laid.push({ picture, x, y, alpha: ctx.globalAlpha }), createRadialGradient: () => ({ addColorStop() {} }) };
  for (const name of ['fillRect', 'beginPath', 'moveTo', 'lineTo', 'quadraticCurveTo', 'stroke', 'fill', 'ellipse']) ctx[name] = () => {};
  const canvas = { width, height, laid, getContext: () => ctx }; ctx.canvas = canvas; return canvas;
}
useSwardCanvas(paper);
const lay = (view, options) => { const canvas = paper(W, H); return { field: drawSward(canvas.getContext('2d'), view, options), laid: canvas.laid }; };

test('the grass belongs to the land: the camera moves and a drift stays where it is', () => {
  for (const scale of [120, 260, 900]) {
    const a = field(40, -12, scale), b = field(40 + STEP * 10 / scale, -12 - STEP * 4 / scale, scale); let far = 0;
    for (let x = STEP * 12; x < W - STEP * 12; x += STEP) for (let y = STEP * 6; y < H - STEP * 6; y += STEP) far = Math.max(far, Math.abs(at(a, x, y) - at(b, x - STEP * 10, y + STEP * 4)));
    assert.ok(far < .001, `at ${scale} a drift moved by ${far}`);
    // And what is laid, not only what it is laid by.
    const view = camera(40, -12, scale), moved = camera(40 + 120 / scale, -12, scale), key = (l, dx) => `${Math.round((l.x + dx) / 2)},${Math.round(l.y / 2)}`;
    const one = lay(view, {}).laid.filter(l => l.x > 200 && l.x < 1000 && l.y > 100 && l.y < 500), two = new Set(lay(moved, {}).laid.flatMap(l => [-1, 0, 1].flatMap(e => [-1, 0, 1].map(f => `${Math.round((l.x + 120) / 2) + e},${Math.round(l.y / 2) + f}`))));
    assert.ok(one.length > 10); assert.ok(one.every(l => two.has(key(l, 0))), `at ${scale} a patch left its place`);
  }
});

test('dragged by any distance, not a bush that stood on the edge of a drift comes or goes', () => {
  for (const scale of [120, 260, 900]) for (const [dx, dy] of [[5, 0], [-3.4, 7.7], [301.25, -140.5]]) {
    const a = field(40, -12, scale), b = field(40 + dx / scale, -12 + dy / scale, scale); let changed = 0, seen = 0;
    for (let i = 0; i < 3000; i++) { const x = i * 37.31 % W, y = i * 53.77 % H; if (x - dx < 0 || x - dx > W || y - dy < 0 || y - dy > H) continue; seen++; if (Math.abs(thickness(a, x, y) - thickness(b, x - dx, y - dy)) > 1e-6) changed++; }
    assert.ok(seen > 1000); assert.ok(changed <= seen * .002, `at ${scale}, dragged ${dx}, ${dy}, ${changed} of ${seen} places grew thicker or thinner`);
  }
});

test('there are thick places and thin ones in every view, and the scatter is no heavier for them', () => {
  for (const scale of [60, 120, 260, 500, 900, 1500]) {
    let thick = 0, thin = 0, all = 0, sum = 0;
    for (const [x, y] of [[0, 0], [40, -12], [-60, 25], [90, 70]]) { const f = field(x, y, scale); for (const v of f.values) { all++; if (v > .3) thick++; else if (v < -.3) thin++; } for (let i = 0; i < 400; i++) sum += thickness(f, i * 37 % W, i * 53 % H) / 1600; }
    assert.ok(thick / all > .12 && thin / all > .12, `at ${scale}: ${(thick / all).toFixed(2)} thick, ${(thin / all).toFixed(2)} thin`);
    assert.ok(sum > .85 && sum < 1.25, `at ${scale} things are scattered ${sum.toFixed(2)} times as thickly as before`);
  }
});

test('the prairie flowers in spring and at no other time', () => {
  const day = date => springMinute({ minute: (Date.parse(`${date}T12:00:00Z`) - Date.parse('1835-09-28T00:00:00Z')) / 60000 - 360, arrivalClass: true });
  assert.equal(day('1836-03-01'), 720, 'the days are counted from midnight on the first of March');
  for (const date of ['1835-10-02', '1835-12-10', '1836-02-20']) { assert.equal(inFlower(day(date)), 0, date); assert.equal(lay(camera(40, -12, 260), { flowers: inFlower(day(date)) }).field.laid.bloom, 0); }
  assert.ok(inFlower(day('1836-03-13')) > 0 && inFlower(day('1836-03-13')) < 1); assert.equal(inFlower(day('1836-04-21')), 1);
  assert.ok(lay(camera(40, -12, 260), { flowers: 1 }).field.laid.bloom > 10);
  // In steps, for the kept ground is drawn again at each.
  const seen = new Set(); for (let m = 0; m < (BLOOM_DAYS + 5) * 1440; m += 60) seen.add(inFlower(m)); assert.equal(seen.size, 5);
});

test('little grows on the sand, in a field or in the water', () => {
  const view = camera(40, -12, 260), weight = grown => lay(view, { flowers: 1, grown: () => grown }).laid.reduce((sum, l) => sum + l.alpha, 0), prairie = weight(SWARD.prairie);
  assert.equal(weight(SWARD.water), 0); assert.ok(weight(SWARD.sand) < prairie * .2 && weight(SWARD.fields) < prairie * .25, `${weight(SWARD.sand)} and ${weight(SWARD.fields)} of ${prairie}`);
});

test('the page has the grass, and draws the ground again as the flowers come on', () => {
  const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8'), server = readFileSync(new URL('../server/app.mjs', import.meta.url), 'utf8');
  assert.match(server, /'\/sward\.js'/); assert.match(app, /const drawnFrom = \[[^\n]*inFlower\(springMinute\(world\)\)[^\n]*\];/);
  const parts = app.match(/const GROUND_KEY_PARTS = \[([^\]]*)\]/)[1].split(',').length, from = app.match(/const drawnFrom = \[(.*)\];/)[1], key = app.match(/const baseKey = \[\.\.\.drawnFrom(.*)\];/)[1];
  let depth = 0, inputs = 1; for (const c of from + key) { if ('([{'.includes(c)) depth++; else if (')]}'.includes(c)) depth--; else if (c === ',' && !depth) inputs++; }
  assert.equal(parts, inputs, 'every input of the kept ground has its name');
});
