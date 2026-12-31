// The regressions tests/half-sheets.test.mjs guards, injected one at a time (CLAUDE.md: "A new test is not evidence until it has failed").
// Each replaces one exact piece of a file, runs the tests, checks that the test written for it failed, and puts the file back.
//
// Run: npm run test:half-sheets-injections  → writes docs/evidence/half-sheets-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const TEST = 'tests/half-sheets.test.mjs', ART = 'public/art.js', ENCODE = 'scripts/webp-encode.py', SERVE = 'server/delivery.mjs';
const T = { plan: 'every sheet has a half', flat: 'keeps its flat colours', serve: 'the server sends the half', page: 'the page takes the half' };
const INJECTIONS = [
  { name: 'the older cast is halved', file: 'scripts/build-webp.mjs', from: "lossless ? null : 'mean'", to: "'mean'", expect: T.plan },
  { name: 'a recoloured figure is averaged like a tree', file: ENCODE, from: 'if how == "mean":', to: 'if how:', expect: T.flat },
  { name: 'an outline is mixed into the colour beside it', file: ENCODE, from: 'near < 48', to: 'near < 4800', expect: T.flat },
  { name: 'a half made from an older picture is sent', file: SERVE, from: "fileFacts(half).sha256 === entry.webp && (!png || fileFacts(png).sha256 === entry.png)", to: 'fileFacts(half).sha256 === entry.webp', expect: T.serve },
  { name: 'the whole sheet is kept a year as the half', file: SERVE, from: 'return instead && { ...instead, pins: null };', to: 'return instead;', expect: T.serve },
  { name: 'everything comes whole', file: ART, from: 'const half = !wholeWanted.has(name);', to: 'const half = false;', expect: T.page },
  { name: 'what is drawn large comes at half', file: ART, from: 'requestSheet(frame.sheet, false, large);', to: 'requestSheet(frame.sheet);', expect: T.page },
  { name: 'the whole sheet is never asked for once the half is here', file: ART, from: 'if (large && image.k < 1) { missing?.add(frame.sheet); requestSheet(frame.sheet, false, true); }', to: '', expect: T.page },
  { name: 'the map does not know its ground was drawn from the half', file: ART, from: '{ missing?.add(frame.sheet); requestSheet(frame.sheet, false, true); }', to: 'requestSheet(frame.sheet, false, true);', expect: T.page },
  { name: 'a frame is read from where it stands in the whole sheet', file: ART, from: 'ctx.drawImage(image, frame.x * image.k,', to: 'ctx.drawImage(image, frame.x,', expect: T.page },
  { name: 'a whole sheet sent for a half is read as one', file: ART, from: "half && image.width < art.sheets[name].width * .75 ? .5 : 1", to: 'half ? .5 : 1', expect: T.page },
  { name: 'the half is held beside the whole', file: ART, from: 'if (was && was !== image) was.close?.();', to: '', expect: T.page },
  { name: 'the ground is laid from the half', file: ART, from: 'if (frame && image?.k !== 1) {', to: 'if (frame && !image) {', expect: T.page },
];
const failing = output => [...new Set([...output.matchAll(/^not ok \d+ - (.+)$/gm)].map(match => match[1].trim()))];
const run = () => { const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', TEST], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 120000 }); return failing(`${result.stdout}${result.stderr}`); };
for (const injection of INJECTIONS) if (!readFileSync(injection.file, 'utf8').replace(/\r\n/g, '\n').includes(injection.from)) throw new Error(`Injection pattern not found in ${injection.file}: ${injection.name}`);
const clean = run();
if (clean.length) throw new Error(`The tests fail before anything is injected: ${clean.join('; ')}`);
const record = [];
for (const injection of INJECTIONS) {
  const original = readFileSync(injection.file, 'utf8'), crlf = original.includes('\r\n');
  const text = original.replace(/\r\n/g, '\n').replace(injection.from, () => injection.to);
  writeFileSync(injection.file, crlf ? text.replace(/\n/g, '\r\n') : text);
  let failed;
  try { failed = run(); } finally { writeFileSync(injection.file, original); }
  const caught = failed.some(name => name.includes(injection.expect));
  record.push({ name: injection.name, file: injection.file, expected: injection.expect, caught, failed });
  console.log(`${caught ? 'CAUGHT' : 'MISSED'} ${record.length} of ${INJECTIONS.length} ${injection.name}${caught ? '' : ` (failed: ${failed.join('; ') || 'nothing'})`}`);
}
mkdirSync('docs/evidence', { recursive: true });
writeFileSync('docs/evidence/half-sheets-injections.json', `${JSON.stringify({ record: 'half-sheets-injections', date: new Date().toISOString().slice(0, 10), caught: record.filter(one => one.caught).length, of: record.length, injections: record }, null, 2)}\n`);
console.log(`\n${record.filter(one => one.caught).length} of ${record.length} caught by the test written for them.`);
