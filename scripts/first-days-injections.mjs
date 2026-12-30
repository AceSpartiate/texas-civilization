// The regressions the "First days" checks guard, injected one at a time (CLAUDE.md: "A new test is not evidence until it has failed").
// Each replaces one exact piece of a file with the mistake a test is written against, runs the test files, checks that the test written
// for it is among those that fail, and puts the file back byte for byte.
//
// Run: npm run test:first-days-injections  -> writes docs/evidence/first-days-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const FILES = ['tests/first-days.test.mjs', 'tests/afoot.test.mjs', 'tests/tips.test.mjs'];
const S = 'sim/first-days.mjs', P = 'public/first-days.js', W = 'sim/world.mjs';
const T = {
  words: 'the page has words for every item', open: 'nothing is locked', stays: 'a tick is the world\'s and stays', road: 'the wagon being unloaded', next: 'the list points past',
  whose: 'only the family\'s own page', finished: 'finished, it says so', old: 'an old class opens', card: 'the card and "Show me"', all: 'a family with no vehicle does everything on its First days list', tip: 'the farm\'s later tips',
};
const INJECTIONS = [
  { name: 'an item the page has no words for', file: P, from: '  well: { name:', to: '  waterhole: { name:', expect: T.words },
  { name: 'the card names a button the screen calls something else', file: P, from: '“Clear a staked plot”. Prairie', to: '“Clear the plot”. Prairie', expect: T.words },
  { name: '"Show me" looks for a job that does not exist', file: P, from: "keys: ['dig-well']", to: "keys: ['dig-a-well']", expect: T.words },
  { name: 'an order is held back until the list comes to it', file: W, from: "export function applyAction(world, householdId, input, { now = Date.now() } = {}) {", to: "export function applyAction(world, householdId, input, { now = Date.now() } = {}) {\n  if (input?.chore === 'plant-field' && world.households[householdId]?.firstDays && !world.households[householdId].firstDays.done.includes('food')) throw new Error('Not yet');", expect: T.open },
  { name: 'food is ticked from what stands in the house now, and spending it unticks it', file: S, from: "done: (world, household) => household.firstDays?.fed === true },", to: "done: (world, household) => (household.resources?.food ?? 0) > 5 },", expect: T.stays },
  { name: 'the ticks are read afresh each time instead of kept', file: S, from: '  watchFood(household, state);', to: '  state.done = [];\n  watchFood(household, state);', expect: T.stays },
  { name: 'eating down the store counts as a meal found', file: S, from: 'if (state.least === undefined || food < state.least) state.least = food;\n  else if (food > state.least + 0.5)', to: 'if (state.least === undefined) state.least = food;\n  else if (food !== state.least)', expect: T.stays },
  { name: 'unloading the wagon on the road in counts as a meal found', file: S, from: 'if (state.fed || !settled(household)) return;', to: 'if (state.fed) return;', expect: T.road },
  { name: 'no list until the first tick has gone by', file: S, from: '  if (!listed(world, household)) return null;\n  // Between', to: '  if (!listed(world, household) || !household.firstDays) return null;\n  // Between', expect: T.road },
  { name: 'the student is sent to bring in a crop still growing', file: S, from: 'left.find(item => !item.ready || item.ready(world, household)) || left[0]', to: 'left[0]', expect: T.next },
  { name: 'a family nobody plays is given a list', file: S, from: 'Boolean(household?.played) && ', to: '', expect: T.whose },
  { name: 'the list goes on after the family has fled', file: S, from: ' && !household.flight', to: '', expect: T.whose },
  { name: 'the list comes back in the winter', file: S, from: ' && (world.period || 1) === 1', to: '', expect: T.whose },
  { name: 'the finished list never goes', file: S, from: '  if (at !== undefined && world.minute - at > FINISHED_MINUTES) return null;\n', to: '', expect: T.finished },
  { name: 'the list\'s own bookkeeping, and an old guided start, reach the page', file: W, from: 'delete shown.lesson;', to: '', expect: T.old },
  { name: 'a mark that cannot be opens', file: S, from: ' || new Set(state.done).size !== state.done.length', to: '', expect: T.old },
  { name: '"Show me" points at a job somebody is already doing', file: P, from: ' && !icon.active', to: '', expect: T.card },
  { name: 'the projector is given a card', file: P, from: "world.role === 'host' || ", to: '', expect: T.card },
  { name: 'a trade in town is never noticed', file: S, from: 'household.firstDays.traded = true; }', to: 'void 0; }', expect: T.stays },
  { name: 'a crop brought in on foot is never ticked', file: S, from: '(household.field?.changedTick ?? 0) > 0', to: 'false', expect: T.all },
  { name: 'the well\'s tip comes while the family still camps', file: 'public/tips.js', from: "well: open('dig-well') && land?.shelter === 'house'", to: "well: open('dig-well')", expect: T.tip },
  { name: 'an empty house says nothing', file: 'public/tips.js', from: "['short', 'empty', 'weak', 'starving']", to: "['weak', 'starving']", expect: T.tip },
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
writeFileSync('docs/evidence/first-days-injections.json', `${JSON.stringify({ record: 'first-days-injections', date: new Date().toISOString().slice(0, 10), files: FILES, caught, of: record.length, injections: record }, null, 1)}\n`);
console.log(`\n${caught} of ${record.length} caught by the test written for them.`);
if (caught < record.length) process.exitCode = 1;
