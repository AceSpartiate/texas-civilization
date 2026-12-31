// The regressions tests/ending-film.test.mjs and the recap's line of work guard, injected one at a time (CLAUDE.md: "A new test is not
// evidence until it has failed"). Each replaces one exact piece of a file, runs the tests, checks that the test written for it failed, and
// puts the file back.
//
// Run: npm run test:ending-film-injections  → writes docs/evidence/ending-film-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const FILM = 'tests/ending-film.test.mjs', AUTO = 'tests/auto-repeat.test.mjs', TEACH = 'tests/teaching.test.mjs';
const T = { kinds: 'each kind of ending', picks: 'the server picks', history: 'what came next tells', files: 'every part has its film', order: 'the last screen reads', work: 'what its own people did', sheet: 'the teacher\'s sheet', secret: 'a day ends with', gone: 'a family with nobody left is told so', bare: 'over a bare field' };
const INJECTIONS = [
  { name: 'a class ended early is told its spring', file: 'sim/what-came-next.mjs', from: "  if (!over) return ['next'];\n", to: '', expect: T.kinds },
  { name: 'a family with nobody left is told of its farm', file: 'sim/what-came-next.mjs', from: "  if (!left) return ['nobody', 'next'];\n", to: '', expect: T.kinds },
  { name: 'a burned farm is told as standing', file: 'sim/ending.mjs', from: "burned: farm.kind === 'burned', land", to: 'burned: false, land', expect: T.picks },
  { name: 'the dead are not told of', file: 'sim/ending.mjs', from: "?.health?.condition === 'dead'), burned", to: "?.health?.condition === 'gone'), burned", expect: T.picks },
  { name: 'the film says the war is over before it is', file: 'sim/ending.mjs', from: "world.minute >= momentOf(world, 'victory-word')", to: 'true', expect: T.picks },
  { name: 'the room is shown a family\'s own ending', file: 'sim/ending.mjs', from: "film: ['next'] })", to: "film: ['home', 'next'] })", expect: T.picks },
  { name: 'slavery is left out', file: 'sim/what-came-next.mjs', from: 'The new laws protect slavery, and', to: 'The new laws are strict, and', expect: T.history },
  { name: 'a shot names a claim HISTORY.md does not have', file: 'sim/what-came-next.mjs', from: "'HIST-TEX-1197'", to: "'HIST-TEX-9197'", expect: T.history },
  { name: 'the page writes other words than the voice says', file: 'sim/what-came-next.mjs', from: 'It is late to plant.', to: 'It is too late to plant.', expect: T.files },
  { name: 'the sum stands before the history', file: 'public/ending.js', from: '  parts.push(count);\n', to: '  parts.splice(1, 0, count);\n', expect: T.order },
  { name: 'the history is not read aloud', file: 'public/ending.js', from: "if (family.film) reading.next = ['What came next in Texas.', ", to: "if (family.film) reading.next = ['What came next.'].concat([]) || [", expect: T.order },
  { name: 'another family\'s work is counted', file: 'sim/recap.mjs', from: "if (event.householdId !== householdId || !within(event, from, to)) continue;\n    const text", to: "if (!within(event, from, to)) continue;\n    const text", expect: T.work },
  { name: 'every errand is told again on its own', file: 'sim/recap.mjs', from: '|sold [\\d.]+ \\w+ at the store', to: '', expect: T.work },
  { name: 'a student may open the sheet with the answers', file: 'server/app.mjs', from: "url.pathname === '/api/teacher-sheet') {\n        if (identity.role !== 'host')", to: "url.pathname === '/api/teacher-sheet') {\n        if (!identity.role)", expect: T.secret, tests: TEACH },
  { name: 'the sheet has other days than the guide', file: 'server/teacher-sheet.mjs', from: "['Winter 1836', '1½', '1', '½'", to: "['Winter 1836', '2', '1', '½'", expect: T.sheet, tests: TEACH },
  { name: 'a dead family is told where it stands so far', file: 'sim/ending.mjs', from: '&& { gone: true }', to: '&& { gone: false }', expect: T.gone },
  { name: 'a harvest is offered over a bare field', file: 'sim/auto.mjs', from: "|| (bare && entry.id === 'harvest-field')", to: '', expect: T.bare, tests: AUTO },
];
const failing = output => [...new Set([...output.matchAll(/^not ok \d+ - (.+)$/gm)].map(match => match[1].trim()))];
const run = files => { const result = spawnSync(process.execPath, ['--test', '--test-reporter=tap', ...files], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000 }); return failing(`${result.stdout}${result.stderr}`); };
for (const injection of INJECTIONS) if (!readFileSync(injection.file, 'utf8').replace(/\r\n/g, '\n').includes(injection.from)) throw new Error(`Injection pattern not found in ${injection.file}: ${injection.name}`);
const clean = run([FILM, TEACH, AUTO]);
if (clean.length) throw new Error(`The tests fail before anything is injected: ${clean.join('; ')}`);
const record = [];
for (const injection of INJECTIONS) {
  const original = readFileSync(injection.file, 'utf8'), crlf = original.includes('\r\n');
  const text = original.replace(/\r\n/g, '\n').replace(injection.from, () => injection.to);
  writeFileSync(injection.file, crlf ? text.replace(/\n/g, '\r\n') : text);
  let failed;
  try { failed = run([injection.tests || (injection.expect === T.work ? TEACH : FILM)]); } finally { writeFileSync(injection.file, original); }
  const caught = failed.some(name => name.includes(injection.expect));
  record.push({ name: injection.name, file: injection.file, expected: injection.expect, caught, failed });
  console.log(`${caught ? 'CAUGHT' : 'MISSED'} ${record.length} of ${INJECTIONS.length} ${injection.name}${caught ? '' : ` (failed: ${failed.join('; ') || 'nothing'})`}`);
}
mkdirSync('docs/evidence', { recursive: true });
writeFileSync('docs/evidence/ending-film-injections.json', `${JSON.stringify({ record: 'ending-film-injections', date: new Date().toISOString().slice(0, 10), caught: record.filter(one => one.caught).length, of: record.length, injections: record }, null, 2)}\n`);
console.log(`\n${record.filter(one => one.caught).length} of ${record.length} caught by the test written for them.`);
