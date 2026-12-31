// The regressions tests/class-days.test.mjs, tests/pace.test.mjs and tests/reconnect.test.mjs guard for the class days, injected one at a
// time (CLAUDE.md: "A new test is not evidence until it has failed"). Each is put back whatever happens.
//
// Run: npm run test:class-days-injections  → writes docs/evidence/class-days-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const FILES = ['tests/class-days.test.mjs', 'tests/pace.test.mjs', 'tests/reconnect.test.mjs'];
const DAYS = 'server/class-days.mjs', APP = 'server/app.mjs', PANEL = 'public/class-panel.js';
const INJECTIONS = [
  { name: 'the time is worked out from the tick alone', file: DAYS, from: 'return [0, 1].map(end => (MEASURED[below]', to: 'return [0, 1].map(end => MEASURED[9500][period][end] * ms / 9500) && [0, 1].map(end => MEASURED[9500][period][end] * ms / 9500) || [0, 1].map(end => (MEASURED[below]', expect: 'a whole game is about eight' },
  { name: 'the first day\'s joining is forgotten', file: DAYS, from: "(world.status === 'lobby' ? LOBBY_MINUTES : 0)", to: '0', expect: 'a whole game is about eight' },
  { name: 'the days asked for are met one short', file: DAYS, from: 'const target = wanted * PLAY_MINUTES_A_DAY;', to: 'const target = (wanted - 1) * PLAY_MINUTES_A_DAY;', expect: 'the teacher says how many' },
  { name: 'any number of days is taken', file: DAYS, from: 'if (!dayChoices(world).includes(wanted)) return null;', to: '', expect: 'the teacher says how many' },
  { name: 'nobody is told the speed is too fast to read', file: DAYS, from: 'pace < HURRIED_MS', to: 'false', expect: 'the teacher says how many' },
  { name: 'what is already played is counted again', file: DAYS, from: 'minutesFrom(period, 1 - periodShare(world), ms)', to: 'minutesFrom(1, 1, ms)', expect: 'where the class is' },
  { name: 'the guide\'s table is out of date', file: 'TEACHER.md', from: '| **5** | 2½ |', to: '| **5** | 4 |', expect: "the teacher's guide ships" },
  { name: 'the pace is not kept with the class', file: APP, from: '              wantedPace = wanted;\n              s.pace = wanted;', to: '              wantedPace = wanted;', expect: 'the class days a teacher has set' },
  { name: 'the days change nothing', file: APP, from: '              wantedPace = wanted;\n', to: '', expect: 'the class days a teacher has set' },
  { name: 'a class kept at its days opens at Study', file: APP, from: 'if (keptPace(state.pace)) pace = keptPace(state.pace);', to: 'if (paceNamed(state.pace)) pace = PACES[state.pace];', expect: 'the class days a teacher has set' },
  { name: 'the page asks nothing', file: PANEL, from: "ask: 'How many class days do you have?'", to: "ask: ''", expect: 'the Host is asked how many' },
];
const failing = output => [...new Set([...output.matchAll(/^\s*✖ (.+?) \(\d/gm)].map(match => match[1].trim()))];
const run = () => { const result = spawnSync(process.execPath, ['--test', ...FILES], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000 }); return failing(`${result.stdout}${result.stderr}`); };
for (const one of INJECTIONS) if (!readFileSync(one.file, 'utf8').replace(/\r\n/g, '\n').includes(one.from)) throw new Error(`Injection pattern not found in ${one.file}: ${one.name}`);
const clean = run();
if (clean.length) throw new Error(`The tests fail before anything is injected: ${clean.join('; ')}`);
const record = [];
for (const one of INJECTIONS) {
  const original = readFileSync(one.file, 'utf8'), crlf = original.includes('\r\n');
  const text = original.replace(/\r\n/g, '\n').replace(one.from, () => one.to);
  writeFileSync(one.file, crlf ? text.replace(/\n/g, '\r\n') : text);
  let failed;
  try { failed = run(); } finally { writeFileSync(one.file, original); }
  const caught = failed.some(name => name.includes(one.expect));
  record.push({ name: one.name, file: one.file, expected: one.expect, caught, failed });
  console.log(`${caught ? 'CAUGHT' : 'MISSED'} ${one.name}${caught ? '' : ` (failed: ${failed.join('; ') || 'nothing'})`}`);
}
if (run().length) throw new Error('The tests fail after every file was put back');
mkdirSync('docs/evidence', { recursive: true });
writeFileSync('docs/evidence/class-days-injections.json', `${JSON.stringify({ record: 'class-days-injections', date: new Date().toISOString().slice(0, 10), files: FILES, caught: record.filter(one => one.caught).length, of: record.length, injections: record }, null, 2)}\n`);
console.log(`\n${record.filter(one => one.caught).length} of ${record.length} caught by the test written for them.`);
