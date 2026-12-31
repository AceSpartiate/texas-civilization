// The regressions the checks of going east guard (docs/SCRAPE.md §22), injected one at a time (CLAUDE.md: "A new test is not evidence
// until it has failed"). Each replaces one exact piece of a file with the mistake a test is written against, runs the test file, checks
// that the test written for it is among those that fail, and puts the file back byte for byte.
//
// Run: npm run test:leaving-injections  -> writes docs/evidence/leaving-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const FILES = ['tests/leaving.test.mjs'];
const L = 'sim/leaving.mjs', A = 'sim/auto-road.mjs', R = 'sim/road.mjs', S = 'sim/scrape.mjs', P = 'public/leaving.js', W = 'sim/world.mjs';
const T = {
  places: 'every place says how far', days: 'the days said are days the road really takes', food: 'the food is set beside the road', away: 'a wagon and a father away',
  clue: 'which way the army is marching', told: 'a family at home is told', auto: 'nobody goes east on auto', low: 'the food running low', buy: 'one buying among the camped families', alone: 'a family that decides alone',
};
const INJECTIONS = [
  { name: 'five places put first', file: L, from: 'export const PLACES_SHOWN = 4;', to: 'export const PLACES_SHOWN = 5;', expect: T.places },
  { name: 'the places as the map lists them, not nearest first', file: L, from: '.sort((a, b) => (a.road ?? a.miles) - (b.road ?? b.miles))', to: '.sort((a, b) => (a.id < b.id ? 1 : -1))', expect: T.places },
  { name: 'a wagon goes as fast as walkers', file: L, from: 'wagon: Object.freeze([6.5, 14])', to: 'wagon: Object.freeze([14, 21])', expect: T.days },
  { name: 'the rivers cost nothing', file: L, from: 'export const RIVER_DAYS = 0.75;', to: 'export const RIVER_DAYS = 0;', expect: T.days },
  { name: 'food for the shortest trip is called enough', file: P, from: 'if (days >= most)', to: 'if (days >= least)', expect: T.food },
  { name: 'the wagon away is not said', file: L, from: '...(wagon && { wagonAway:', to: '...(false && { wagonAway:', expect: T.away },
  { name: 'a wagon away means on foot, whatever is at home', file: P, from: "${flight.mode === 'wagon' ? 'The family would go without it.'", to: "${false ? 'The family would go without it.'", expect: T.away },
  { name: 'a man with the army is said to be able to follow', file: L, from: "person.service?.status === 'serving' ? { army: true }", to: "false ? { army: true }", expect: T.away },
  { name: 'a column nobody told the family of is named', file: L, from: "if (!report || !FIRM.includes(report.status) || stop.retreat) return;", to: "if (!stop.topic || stop.minute + clockOf(world) > world.minute) return;", expect: T.clue },
  { name: 'a rumour is given as news', file: L, from: '!FIRM.includes(report.status) || ', to: '', expect: T.clue },
  { name: 'north and south turned about', file: L, from: "'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'", to: "'northeast', 'north', 'northwest', 'west', 'southwest', 'south', 'southeast'", expect: T.clue },
  { name: 'a farm behind the army is said to lie before it', file: L, from: "ahead > 0 ? (aside <=", to: "true ? (aside <=", expect: T.clue },
  { name: 'an army a hundred and sixty miles off "comes close"', file: L, from: 'ahead > FAR_MILES', to: 'false', expect: T.clue },
  { name: 'the news comes with no word of its way', file: 'sim/advance-word.mjs', from: 'if (clue) record(', to: 'if (false) record(', expect: T.told },
  { name: 'the family leaves with auto still on', file: S, from: '  roadAutoOff(world, household, goers);\n', to: '', expect: T.auto },
  { name: 'auto can be put on on the road', file: W, from: 'const why = roadAutoRefusal(household, entity); if (why) throw new Error(why);', to: '', expect: T.auto },
  { name: 'the switch is not shown to be off', file: W, from: '&& { noAuto: true })', to: '&& {})', expect: T.auto },
  { name: 'auto goes off and nobody is told', file: A, from: "  record(world, 'consequence', { householdId: household.id, importance: 3, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-1255',\n    text: `Auto is off", to: "  if (false) record(world, 'consequence', { householdId: household.id, importance: 3, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-1255',\n    text: `Auto is off", expect: T.auto },
  { name: 'the warning comes every tick', file: A, from: '|| flight.foodWarned) return false;', to: ') return false;', expect: T.low },
  { name: 'the warning comes once in the whole war', file: A, from: '{ delete flight.foodWarned; return false; }', to: '{ return false; }', expect: T.low },
  { name: 'the warning comes with a week of food in hand', file: A, from: 'if (days > FOOD_WARN_DAYS ||', to: 'if (days > FOOD_SAFE_DAYS ||', expect: T.low },
  { name: 'one buying brings back food for a day', file: R, from: 'export const CAMP_BUY_DAYS = 10;', to: 'export const CAMP_BUY_DAYS = 1;', expect: T.buy },
  { name: 'a family alone packs for nowhere', file: S, from: 'export function packFlight(', to: 'export const packFlight = () => ({ take: {}, refuge: null });\nfunction oldPack(', expect: T.alone },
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
writeFileSync('docs/evidence/leaving-injections.json', `${JSON.stringify({ record: 'leaving-injections', date: new Date().toISOString().slice(0, 10), files: FILES, caught, of: record.length, injections: record }, null, 1)}\n`);
console.log(`\n${caught} of ${record.length} caught by the test written for them.`);
if (caught < record.length) process.exitCode = 1;
