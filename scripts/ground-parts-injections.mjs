// The regressions the pieced ground's tests guard (tests/map-base.test.mjs, tests/audio-cues.test.mjs), injected one at a time (CLAUDE.md:
// "A new test is not evidence until it has failed"). Run: npm run test:ground-parts-injections → docs/evidence/ground-parts-injections.json
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const MAP = 'tests/map-base.test.mjs', SOUND = 'tests/audio-cues.test.mjs', BASE = 'public/map-base.js';
const DRAG = 'a map dragged is painted only', WOODS = 'woods that arrive are painted', RIVER = 'a river is as loud';
const INJECTIONS = [
  { name: 'the whole country is painted again at every drag', file: BASE, from: 'reuse: groundReuse(kept, camera, view, margin)', to: 'reuse: null', expect: DRAG },
  { name: 'the kept part goes down a pixel out', file: BASE, from: 'x = lay.x + margin.x, y', to: 'x = lay.x + margin.x + 1, y', expect: DRAG },
  { name: 'the new part is drawn for the camera asked for, not the one the kept part stands at', file: BASE, from: 'nudge: { x: (camera.cx - at.cx) * camera.scale', to: 'nudge: { x: 0 * camera.scale', expect: DRAG },
  { name: 'the strip down one side is left bare', file: BASE, from: ', { x: right, y: top, w: w - right, h: bottom - top }]', to: ']', expect: DRAG },
  { name: 'half a pixel after half a pixel is let add up', file: BASE, from: 'const at = { cx: old.cx - (x + old.margin.x - margin.x) / camera.scale,', to: 'const at = { cx: camera.cx,', expect: DRAG },
  { name: 'woods that land are not painted', file: BASE, from: 'const changed = kept.fresh?.length > 0;', to: 'const changed = false;', expect: WOODS },
  { name: 'woods that land are painted beside where they stand', file: BASE, from: 'Math.floor(across(box.minX) - pad)', to: 'Math.floor(across(box.minX) + 6)', expect: WOODS },
  { name: 'a river is silent though a reach of it is near', file: 'public/audio-cues.js', from: ') > reach) continue;', to: ') > reach / 8) continue;', expect: RIVER, tests: SOUND },
];
const failing = output => [...new Set([...output.matchAll(/^not ok \d+ - (.+)$/gm)].map(match => match[1].trim()))];
const run = file => { const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', file], { encoding: 'utf8', timeout: 240000 }); return failing(`${result.stdout}${result.stderr}`); };
const lf = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
for (const one of INJECTIONS) if (!lf(one.file).includes(one.from)) throw new Error(`Injection pattern not found in ${one.file}: ${one.name}`);
const clean = [...run(MAP), ...run(SOUND)];
if (clean.length) throw new Error(`The tests fail before anything is injected: ${clean.join('; ')}`);
const record = [];
for (const one of INJECTIONS) {
  const original = readFileSync(one.file, 'utf8'), text = lf(one.file).replace(one.from, () => one.to);
  let failed;
  writeFileSync(one.file, original.includes('\r\n') ? text.replace(/\n/g, '\r\n') : text);
  try { failed = run(one.tests || MAP); } finally { writeFileSync(one.file, original); }
  const caught = failed.some(name => name.includes(one.expect));
  record.push({ name: one.name, file: one.file, expected: one.expect, caught, failed });
  console.log(`${caught ? 'CAUGHT' : 'MISSED'} ${record.length} of ${INJECTIONS.length} ${one.name}${caught ? '' : ` (failed: ${failed.join('; ') || 'nothing'})`}`);
}
mkdirSync('docs/evidence', { recursive: true });
writeFileSync('docs/evidence/ground-parts-injections.json', `${JSON.stringify({ record: 'ground-parts-injections', date: new Date().toISOString().slice(0, 10), caught: record.filter(one => one.caught).length, of: record.length, injections: record }, null, 2)}\n`);
console.log(`\n${record.filter(one => one.caught).length} of ${record.length} caught by the test written for them.`);
