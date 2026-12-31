// The mistakes the checks of a clear small screen guard (docs/FAMILY_PANEL.md, amendment 2026-12-30 "clear space"), injected one at a time
// (CLAUDE.md: "A new test is not evidence until it has failed"). Run: npm run test:clear-screen-injections
//   -> writes docs/evidence/clear-screen-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const FILES = ['tests/clear-screen.test.mjs', 'tests/short-bar.test.mjs', 'tests/family-column.test.mjs'];
const S = 'public/speech.js', B = 'public/short-bar.js', P = 'public/family-panel.js', C = 'sim/childhood.mjs';
const T = { edge: 'off the edge of the picture', twice: 'never say the same words', six: 'six works at most', owner: "the owner's works and the like", across: 'stands across it', past: 'above the bottom buttons only' };
const INJECTIONS = [
  { name: 'words held to the edge for somebody off it', file: S, from: 'if (x < 0 || x > width || y < 0 || y > height) return null;', to: '', expect: T.edge },
  { name: 'nobody is heard at all', file: S, from: 'if (x < 0 || x > width || y < 0 || y > height) return null;', to: 'return null;', expect: T.edge },
  { name: 'the same words out of two mouths', file: C, from: 'if (!heard.has(said)) break;', to: 'break;', expect: T.twice },
  { name: 'eight works before More', file: B, from: 'export const SHOWN_AT_MOST = 6;', to: 'export const SHOWN_AT_MOST = 8;', expect: T.six },
  { name: 'a named work is moved to make six', file: B, from: "!more.includes(icon) && !keep(icon) && icon.key !== 'rest'", to: "!more.includes(icon) && icon.key !== 'rest'", expect: T.six },
  { name: 'the garden stays and the town goes', file: B, from: "(shop && icons.find(", to: "(false && icons.find(", expect: T.owner },
  { name: 'the family stops above a bar beside it', file: P, from: 'for (const box of [bar, ...others]) if (drawn(box) && across(box))', to: 'if (drawn(bar)) foot = Math.min(foot, bar.top - gap);\n  for (const box of others) if (drawn(box) && across(box))', expect: T.past },
  { name: 'the family runs down under a bar across it', file: P, from: 'for (const box of [bar, ...others])', to: 'for (const box of others)', expect: T.across },
];
const failing = output => [...new Set([...output.matchAll(/^\s*✖ (.+?) \(\d/gm)].map(match => match[1].trim()).filter(name => !/^tests[\\/]/.test(name) && name !== 'failing tests:'))];
const run = () => { const result = spawnSync(process.execPath, ['--test', ...FILES], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); return failing(`${result.stdout}${result.stderr}`); };
// Every pattern is checked before anything runs, so a stale one fails in a second.
for (const one of INJECTIONS) if (!readFileSync(one.file, 'utf8').replace(/\r\n/g, '\n').includes(one.from)) throw new Error(`Injection pattern not found in ${one.file}: ${one.name}`);
const clean = run();
if (clean.length) throw new Error(`The tests fail before anything is injected: ${clean.join('; ')}`);
const record = [];
for (const [index, injection] of INJECTIONS.entries()) {
  const original = readFileSync(injection.file, 'utf8'), crlf = original.includes('\r\n');
  const text = original.replace(/\r\n/g, '\n').replace(injection.from, () => injection.to);
  writeFileSync(injection.file, crlf ? text.replace(/\n/g, '\r\n') : text);
  let failed;
  try { failed = run(); } finally { writeFileSync(injection.file, original); }
  const caught = failed.some(name => name.includes(injection.expect));
  record.push({ name: injection.name, file: injection.file, expected: injection.expect, caught, failed });
  console.log(`${index + 1} of ${INJECTIONS.length} ${caught ? 'CAUGHT' : 'MISSED'} ${injection.name}${caught ? '' : ` (failed: ${failed.join('; ') || 'nothing'})`}`);
}
if (run().length) throw new Error('The tests fail after every file was put back');
mkdirSync('docs/evidence', { recursive: true });
const caught = record.filter(one => one.caught).length;
writeFileSync('docs/evidence/clear-screen-injections.json', `${JSON.stringify({ record: 'clear-screen-injections', date: new Date().toISOString().slice(0, 10), files: FILES, caught, of: record.length, injections: record }, null, 1)}\n`);
console.log(`\n${caught} of ${record.length} caught by the test written for them.`);
if (caught < record.length) process.exitCode = 1;
