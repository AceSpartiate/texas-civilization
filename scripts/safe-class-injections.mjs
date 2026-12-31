// The regressions tests/safe-class.test.mjs guards, injected one at a time (CLAUDE.md: "A new test is not evidence until it has failed").
// Each replaces one exact piece of a file, runs the tests, checks that the test written for it failed, and puts the file back.
//
// Run: npm run test:safe-class-injections  → writes docs/evidence/safe-class-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const TEST = 'tests/safe-class.test.mjs', APP = 'server/app.mjs', STEADY = 'server/steady.mjs', PARTS = 'sim/parts.mjs';
const T = { named: 'a fault names the part', steady: 'the class makes its tick', family: 'broken day costs that family alone', server: 'goes on in the server', page: 'a page that cannot be made', back: 'a teacher goes back', slow: 'a computer that cannot keep up', hungry: 'a family going hungry' };
const INJECTIONS = [
  { name: 'a part does not say it failed', file: PARTS, from: 'failed ??= at; throw error;', to: 'throw error;', expect: T.named },
  { name: 'a family left out has its turn', file: PARTS, from: 'if (skip.has(key)) continue;', to: '', expect: T.named },
  { name: 'what was left out stays out for every tick after', file: PARTS, from: 'finally { skip = new Set(); check = null; at = null; }', to: 'finally { check = null; at = null; }', expect: T.named },
  { name: 'a part left out is never tried again', file: STEADY, from: 'if (one.left > 0) one.left -= 1;', to: 'if (one.left > 0) ;', expect: T.steady },
  { name: 'a fault that stays is tried as often as a new one', file: STEADY, from: '|| LEFT_OUT_TICKS / 2) * 2)', to: '|| LEFT_OUT_TICKS / 2) * 0 + LEFT_OUT_TICKS)', expect: T.steady },
  { name: 'a disk that cannot be written is taken for a fault in the game', file: STEADY, from: 'error?.status === 503 || ', to: '', expect: T.steady },
  { name: 'the families go in one turn together', file: 'sim/chores.mjs', from: "eachFamily(world, 'advanceChores')", to: 'Object.values(world.households)', expect: T.family },
  { name: 'a fault stops the class as it used to', file: APP, from: 'steady.run((without, checked) => commit(', to: '((step) => step([], false))((without, checked) => commit(', expect: T.server },
  { name: 'the Host is not told', file: APP, from: '...(steady.now.length && { setAside:', to: '...(false && { setAside:', expect: T.server },
  { name: 'one page that cannot be made stops the rest', file: APP, from: 'try { send(stream, made, actors); } catch (error) {', to: 'send(stream, made, actors); try { } catch (error) {', expect: T.page },
  { name: 'a class is taken back while it runs', file: APP, from: "if (s.world.status !== 'paused') throw new Error('Pause the class first.');\n              const kept", to: 'const kept', expect: T.back },
  { name: 'going back keeps no copy of now', file: APP, from: "archived = archiveSave(savePath, 'before-going-back');", to: '', expect: T.back },
  { name: 'going back loses what students wrote', file: APP, from: 'if (s.teaching) s.teaching.from = Math.min', to: 'delete s.teaching; if (s.teaching) s.teaching.from = Math.min', expect: T.back },
  { name: 'another class\'s copy is offered', file: 'server/storage.mjs', from: '.includes(`"sessionId":"${sessionId}"`) ?', to: '.length ?', expect: T.back },
  { name: 'a class back at its copy runs on by itself', file: APP, from: "if (['running', 'ended'].includes(s.world.status)) s.world.status = 'paused';\n              s.wentBack", to: 's.wentBack', expect: T.back, copy: 'running' },
  { name: 'a slow computer is not eased', file: APP, from: 'Math.max(pace, floor || 0, easedPace())', to: 'Math.max(pace, floor || 0)', expect: T.slow },
  { name: 'every class run by a test is eased', file: APP, from: 'if (!easePace || took.length < 5)', to: 'if (took.length < 5)', expect: T.slow },
  { name: 'a family nobody plays is marked', file: 'sim/host.mjs', from: '...(watchedFamily(household) && hungriest(', to: '...(hungriest(', expect: T.hungry },
  { name: 'the list is cried over at the first short day', file: 'public/live-page.js', from: 'if (!starving.length && !weak.length) return \'\';', to: '', expect: T.hungry },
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
writeFileSync('docs/evidence/safe-class-injections.json', `${JSON.stringify({ record: 'safe-class-injections', date: new Date().toISOString().slice(0, 10), caught: record.filter(one => one.caught).length, of: record.length, injections: record }, null, 2)}\n`);
console.log(`\n${record.filter(one => one.caught).length} of ${record.length} caught by the test written for them.`);
