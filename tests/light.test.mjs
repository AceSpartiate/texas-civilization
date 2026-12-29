// The hour's light, the lit windows and the drawing rate (public/light.js, public/map-camera.js `drawPacing`; docs/LIGHT.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clump, dayMinute, drawLight, hearthSmoke, isDay, landNoise, lightAt, lightClock, windowsLit, LONGEST_LIT_TICK } from '../public/light.js';
import { drawPacing } from '../public/map-camera.js';
import { dateOf } from '../sim/clock.mjs';
import { drawSplashes, fogFade } from '../public/weather-art.js';

const at = hour => lightAt(hour * 60);
/** How light a colour looks, 0 to 1. */
const bright = c => (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;

test('broad day is untouched, the evening is warm, and the night is blue, dark, and never too dark to see by', () => {
  for (const hour of [10, 12, 15]) assert.ok(isDay(at(hour)), `${hour} o'clock is not full day`);
  const evening = at(18), night = at(23);
  assert.ok(evening.r > evening.b + 60, 'the evening is not warm');
  assert.ok(night.b > night.r + 40, 'the night is not blue');
  assert.ok(bright(night) > .5, `the night leaves ${bright(night).toFixed(2)} of the light: a student could not see their family`);
  assert.equal(night.dark, 1); assert.equal(at(12).dark, 0);
  // No jump anywhere round the clock, midnight included.
  for (let m = 0; m < 1440; m += 5) assert.ok(Math.abs(bright(lightAt(m)) - bright(lightAt(m + 5))) < .03, `the light jumps at ${m / 60}`);
});

test("the hour drawn is the hour the simulation says it is, in both kinds of class", () => {
  for (const world of [{ minute: 760, arrivalClass: true, director: { arrival: {} } }, { minute: 760 }]) {
    const said = dateOf(world, world.minute), drawn = dayMinute(world) % 1440;
    assert.equal(drawn, said.getUTCHours() * 60 + said.getUTCMinutes());
  }
  // So the fog that hangs until seven and is gone by ten does it by that clock: at noon of an arrival class there is none.
  assert.equal(fogFade(dayMinute({ minute: 6 * 60, arrivalClass: true })), 0);
  assert.equal(fogFade(dayMinute({ minute: 30, arrivalClass: true })), 1);
  assert.match(readFileSync(new URL('../public/app.js', import.meta.url), 'utf8'), /drawWeatherVeil\([^\n]*dayMinute\(world\)/, 'the veil is drawn by the class\'s bare minute');
});

test('the light eases to the hour and stands at broad day when the calendar goes by too fast to tell one', () => {
  const sky = lightClock();
  sky.tick(12 * 60); assert.ok(isDay(sky.now(0)));
  sky.tick(12 * 60 + 20); sky.tick(23 * 60); // a leap: the calendar is racing
  assert.ok(23 * 60 - (12 * 60 + 20) > LONGEST_LIT_TICK);
  assert.ok(isDay({ ...sky.now(60000) }), 'a racing calendar flickers day and night');
  const slow = lightClock();
  slow.tick(17 * 60 + 40); slow.now(0); slow.tick(18 * 60); const first = { ...slow.now(100) };
  for (let i = 2; i < 200; i++) slow.now(i * 100);
  assert.ok(Math.abs(first.g - slow.now(20100).g) > 1, 'the light jumped there in one frame');
  assert.ok(Math.abs(slow.now(20200).g - lightAt(18 * 60).g) < 1, 'the light never arrived');
});

test('a window is lit only where this page already knows somebody is in', () => {
  const start = { minute: 0, arrivalClass: true }, late = { minute: 170 * 1440, arrivalClass: true };
  const home = { id: 'h1', kind: 'homestead' }, town = { id: 'gonzales', kind: 'town' };
  assert.equal(windowsLit(start, home, new Set()), false, 'a neighbour\'s window says they are home, which nobody has told this family');
  assert.equal(windowsLit(start, home, new Set(['h1'])), true);
  assert.equal(windowsLit(start, town, new Set()), true);
  assert.equal(windowsLit(late, town, new Set()), false, 'the towns the families fled still have their lamps lit');
  assert.equal(windowsLit(late, town, new Set(['gonzales'])), true);
});

test('by day the light lays nothing over the picture, and by night it goes under the lamps', () => {
  const calls = [];
  const ctx = { canvas: { width: 10, height: 10 }, save() {}, restore() {}, setTransform() {}, fillRect() { calls.push(`fill ${ctx.globalCompositeOperation}`); }, drawImage() { calls.push('lamp'); } };
  assert.equal(drawLight(ctx, at(12), [], 0).day, true);
  assert.deepEqual(calls, []);
  drawLight(ctx, at(23), [], 0);
  assert.deepEqual(calls, ['fill multiply']);
});

test('hearths smoke most at the morning and the evening meal, and never go out', () => {
  assert.ok(hearthSmoke(7 * 60) > .95 && hearthSmoke(18.5 * 60) > .95);
  assert.ok(hearthSmoke(12 * 60) >= .3 && hearthSmoke(12 * 60) < .5);
});

test('the grass grows in drifts: bare in places, thick in others, about as much in all, and the same every time', () => {
  let sum = 0, bare = 0, thick = 0, n = 0;
  for (let x = 0; x < 120; x++) for (let y = 0; y < 120; y++) { const c = clump(x, y, 1); assert.equal(c, clump(x, y, 1)); sum += c; n++; if (c < .15) bare++; if (c > 1.8) thick++; }
  assert.ok(sum / n > .7 && sum / n < 1.3, `the scatter is ${(sum / n).toFixed(2)} of what it was`);
  assert.ok(bare / n > .12, `only ${(100 * bare / n).toFixed(0)}% is open ground`);
  assert.ok(thick / n > .08, `only ${(100 * thick / n).toFixed(0)}% is thick grass`);
  assert.ok(landNoise(3.999, 2) - landNoise(4.001, 2) < .02, 'the noise has a seam');
});

test('a page draws at thirty a second only while drawing is cheap, and never for more than half its time', () => {
  const pacing = drawPacing();
  assert.equal(pacing.smooth, false, 'a page begins at the slow rate, before anything is known of it');
  for (let i = 0; i < 40; i++) pacing.drew(i * 100, 5);
  assert.equal(pacing.smooth, true);
  for (let i = 0; i < 40; i++) pacing.drew(5000 + i * 100, 11);
  assert.equal(pacing.smooth, true, 'a page near the line flips between the two rates');
  for (let i = 0; i < 40; i++) pacing.drew(10000 + i * 100, 25);
  assert.equal(pacing.smooth, false, 'a slow Chromebook is asked for thirty draws a second');
  // What is only for looks goes when a draw has been dear a while, and does not come back for the little that leaving it out saved.
  const slow = drawPacing(), run = (ms, times = 60) => { for (let i = 0; i < times; i++) slow.drew(i * 90, ms); return slow.plain; };
  assert.equal(run(28), false, 'a machine holding twelve a second was given the plain map');
  slow.drew(0, 400);
  assert.equal(slow.plain, false, 'one slow draw made the map plain');
  assert.equal(run(40), true, 'a machine that cannot hold twelve a second was asked for the shadows too');
  assert.equal(run(30), true, 'the shadows came back as soon as leaving them out had paid, and would flicker');
  assert.equal(run(12), false, 'the map stayed plain on a machine that had got quick');
  pacing.drew(20000, 60);
  assert.equal(pacing.due(20100, 30), false, 'two draws of 60 ms with less than 60 ms between them');
});

test('rain strikes the ground only where it is raining, in new places, and with one stroke however many drops', () => {
  const rings = (mix, time) => {
    const at = []; let strokes = 0;
    const ctx = { globalAlpha: 1, canvas: { width: 1000, height: 600 }, beginPath() {}, moveTo() {}, lineTo() {}, ellipse(x, y) { at.push([x, y]); }, stroke() { strokes++; } };
    // Rain on the left half of the view and a clear sky on the right.
    drawSplashes(ctx, [{ x: 0, width: 500, mix }, { x: 500, width: 500, mix: { rain: 0, storm: 0 } }], time);
    assert.equal(ctx.globalAlpha, 1);
    return { at, strokes };
  };
  const wet = rings({ rain: 1, storm: 0 }, 5000), later = rings({ rain: 1, storm: 0 }, 5000 + 1700);
  assert.ok(wet.at.length >= 20, `${wet.at.length} drops in a hard rain`);
  assert.equal(wet.strokes, 1);
  assert.ok(wet.at.every(([x, y]) => x >= 0 && x <= 500 && y >= 0 && y <= 600), 'rain struck where the sky is clear');
  assert.ok(wet.at.filter(([x, y], i) => Math.hypot(x - later.at[i][0], y - later.at[i][1]) > 5).length > wet.at.length * .8, 'the drops strike the same places over and over');
  assert.deepEqual(rings({ rain: 0, storm: 0 }, 5000), { at: [], strokes: 0 });
});
