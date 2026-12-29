// Each fault below is put into a copy of the drawing, one at a time, and tests/light.test.mjs must catch it (docs/LIGHT.md).
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), dir = mkdtempSync(join(tmpdir(), 'light-injections-'));
for (const part of ['public/light.js', 'public/map-camera.js', 'public/weather-art.js', 'public/curve.js', 'public/app.js', 'package.json', 'tests/light.test.mjs']) cpSync(join(root, part), join(dir, part), { recursive: true });
cpSync(join(root, 'sim'), join(dir, 'sim'), { recursive: true });
cpSync(join(root, 'public'), join(dir, 'public'), { recursive: true, filter: path => !/assets/.test(path) });
const FAULTS = [
  ['the night far too dark', 'public/light.js', '[0, [126, 142, 196], 1]', '[0, [40, 46, 70], 1]'],
  ['the evening not warm', 'public/light.js', '[18, [255, 213, 174], .3]', '[18, [235, 235, 235], .3]'],
  ['every class counted from midnight', 'public/light.js', '? 360 : 0);\n/** The light at', '? 0 : 0);\n/** The light at'],
  ['the fog by the bare minute', 'public/app.js', 'fogBase.canvas : null, dayMinute(world)', 'fogBase.canvas : null, world.minute'],
  ['a racing calendar lit hour by hour', 'public/light.js', 'step > LONGEST_LIT_TICK', 'false'],
  ['the light jumping', 'public/light.js', '/ 1600)', '/ 1)'],
  ['every window lit', 'public/light.js', 'if (peopled.has(site.id)) return true;', 'return true;'],
  ['the fled towns lit', 'public/light.js', '< TOWNS_DARK_MINUTE', '< Infinity'],
  ['a wash over broad day', 'public/light.js', '  if (!day) {', '  if (true) {'],
  ['the hearths out by day', 'public/light.js', 'return .35 + .65', 'return 0 + 1'],
  ['the grass even again', 'public/light.js', 'return n < .3 ? .08 : .08 + (n - .3) ** 2 * 11;', 'return 1;'],
  ['thirty draws a second whatever they cost', 'public/map-camera.js', 'easy = usual < (easy ? 12 : 9)', 'easy = true'],
  ['rain out of a clear sky', 'public/weather-art.js', 'const wet = clamp01(span.mix.rain + span.mix.storm)', 'const wet = 1'],
  ['every drop in one place', 'public/weather-art.js', 'const t = time / SPLASH_MS + i * .618, life = t % 1, born = Math.floor(t)', 'const t = time / SPLASH_MS + i * .618, life = t % 1, born = 0'],
  ['a page that flips between two rates', 'public/map-camera.js', '(easy ? 12 : 9)', '9'],
];
let caught = 0;
const run = () => spawnSync(process.execPath, ['--test', 'tests/light.test.mjs'], { cwd: dir, encoding: 'utf8' });
if (run().status !== 0) { console.log('the tests fail with nothing injected'); process.exit(1); }
for (const [name, file, from, to] of FAULTS) {
  const path = join(dir, file), was = readFileSync(path, 'utf8'), text = was.replaceAll('\r\n', '\n');
  if (text.split(from).length !== 2) { console.log(`NOT PLACED  ${name}`); continue; }
  writeFileSync(path, text.replace(from, () => to));
  const failed = run().status !== 0; writeFileSync(path, was);
  if (failed) caught++;
  console.log(`${failed ? 'caught' : 'MISSED'}  ${name}`);
}
rmSync(dir, { recursive: true, force: true });
console.log(`${caught} of ${FAULTS.length} caught`);
process.exitCode = caught === FAULTS.length ? 0 : 1;
