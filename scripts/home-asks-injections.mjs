// The regressions tests/home-asks.test.mjs and its two neighbours guards, injected one at a time (CLAUDE.md: "A new test is not evidence until it has failed").
// Each replaces one exact piece of a file, runs the tests, checks that the test written for it failed, and puts the file back.
//
// Run: npm run test:home-asks-injections  → writes docs/evidence/home-asks-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const FILES = ['tests/home-asks.test.mjs', 'tests/farm-sale.test.mjs', 'tests/road.test.mjs'];
const T = { trader: 'a trader the war has shut off', coats: 'a coat for the army', early: 'a neighbour leaving before', camp: 'a family camped on the road is asked', gate: 'volunteers stop at the gate', cost: 'an answer costs what it says', waits: 'a question waits behind a rider', call: 'a call to arms comes before', nobody: 'nobody is asked who is not there', land: "Houston's offer is put", vote: 'the election is put to the men', letter: "Travis's letter asks", run: 'a family on the run', short: 'every question is short', farm: 'a burned farm counts little', bog: 'the wagon stuck again' };
const ASKS = 'sim/home-asks.mjs';
const only = process.argv[2];
const INJECTIONS = [
  { name: 'the volunteers come a week early', file: ASKS, from: 'askMinute(world, 1835, 10, 14, 9)', to: 'askMinute(world, 1835, 10, 7, 9)', expect: T.gate },
  { name: 'the question has no title of its own', file: 'sim/directors.mjs', from: 'title: home.title, ', to: '', expect: T.gate },
  { name: 'food the family has not got is given', file: ASKS, from: "  if (answer.food && !((household.resources.food ?? 0) >= answer.food)) return { can: false, why: `The family has less than ${answer.food} food.` };\n", to: '', expect: T.cost },
  { name: 'an answer costs no food', file: ASKS, from: '  if (answer.food) resources.food = r4((resources.food ?? 0) - answer.food);\n', to: '', expect: T.cost },
  { name: 'what was given never comes back', file: ASKS, from: '  bringBack(world);\n', to: '', expect: T.cost },
  { name: 'supper sold brings no coin', file: ASKS, from: '(resources.money ?? 0) + (answer.money || 0)', to: '(resources.money ?? 0)', expect: T.cost },
  { name: 'its minutes run while a rider talks', file: 'sim/decision-budget.mjs', from: 'questionWaits(world, householdId, ask) || homeAskWaits(world, householdId) || Boolean(fightUp?.(household)), expire: () => lapseHomeAsk', to: 'Boolean(fightUp?.(household)), expire: () => lapseHomeAsk', expect: T.waits },
  { name: 'it hides a call to arms', file: 'sim/directors.mjs', from: 'const home = householdId && !homeAskWaits(world, householdId) ?', to: 'const home = householdId ?', expect: T.call },
  { name: 'its minutes run while a call stands before it', file: 'sim/decision-budget.mjs', from: ' || homeAskWaits(world, householdId)', to: '', expect: T.call },
  { name: 'it never lapses', file: ASKS, from: 'if (open) closeAsk(world, world.households[householdId], open.askId);', to: '', expect: T.waits },
  { name: 'a family whose student has gone is asked', file: ASKS, from: 'if (!household.played || household.absent || household.arriving', to: 'if (!household.played || household.arriving', expect: T.nobody },
  { name: 'a family nobody plays is asked', file: ASKS, from: 'if (!household.played || household.absent || household.arriving', to: 'if (household.absent || household.arriving', expect: T.nobody },
  { name: 'land is offered before the call is heard', file: 'sim/winter.mjs', from: '  if (!winterWordHeard(world, household, kind)) return WINTER_WORD', to: '  if (false) return WINTER_WORD', expect: T.land },
  { name: 'the answer sends nobody to enlist', file: 'sim/world.mjs', from: "    if (chore) {\n      if (entity.chore) abandonChore(world, household, entity);", to: "    if (false) {\n      if (entity.chore) abandonChore(world, household, entity);", expect: T.land },
  { name: 'the land offer holds back the election', file: ASKS, from: "!(askId === 'vote' && homeAskFor(world, householdId).askId === 'land-offer')", to: 'true', expect: T.vote },
  { name: 'the election is put to everybody at home', file: ASKS, from: 'return (able.length ? able : home)', to: 'return home', expect: T.vote },
  { name: "Travis's letter is asked about before it comes", file: ASKS, from: " && Boolean(world.knowledge?.households?.[household.id]?.['alamo-siege'])", to: '', expect: T.letter },
  { name: 'food for Gonzales is counted by the miles', file: ASKS, from: 'causes: [choiceId], flat: true }', to: 'causes: [choiceId] }', expect: T.letter },
  { name: 'a sick child in the house is no danger', file: ASKS, from: '  if (answer.measles) sickChildInTheHouse(world, household, choiceId);\n', to: '', expect: T.run },
  { name: 'taking a family in counts as food does', file: ASKS, from: "helps: 'sheltered', measles", to: "helps: 'helped', measles", expect: T.run },
  { name: 'the trader gives credit', file: ASKS, from: "  if (answer.coin && !((household.resources.money ?? 0) >= answer.coin))", to: '  if (false)', expect: T.trader },
  { name: 'the powder is never handed over', file: ASKS, from: "for (const [good, amount] of Object.entries(answer.gains || {}))", to: 'for (const [good, amount] of [])', expect: T.trader },
  { name: 'coin spent is not in the ledger', file: ASKS, from: '(answer.money || answer.coin) && { coin:', to: 'answer.money && { coin:', expect: T.trader },
  { name: 'a hide the family has not got is given', file: ASKS, from: "  if (answer.hides && !((household.resources.hides ?? 0) >= answer.hides))", to: '  if (false)', expect: T.coats },
  { name: 'the hide given is kept', file: ASKS, from: '  if (answer.hides) resources.hides = r4((resources.hides ?? 0) - answer.hides);\n', to: '', expect: T.coats },
  { name: 'the neighbour leaves after the Alamo falls', file: ASKS, from: 'askMinute(world, 1836, 3, 3, 9)', to: 'askMinute(world, 1836, 3, 9, 9)', expect: T.early },
  { name: 'no family in camp is asked anything', file: ASKS, from: 'Boolean(household.flight) && !camped(household)', to: 'Boolean(household.flight)', expect: T.camp },
  { name: 'a family in camp is asked what is asked at home', file: ASKS, from: 'Boolean(HOME_ASKS[askId]?.road) && withFamilyOnRoad', to: 'withFamilyOnRoad', expect: T.camp },
  { name: 'the river camp is told to a family in it as to one at home', file: ASKS, from: '(camped(household) && HOME_ASKS[askId].roadText) || ', to: '', expect: T.camp },
  { name: 'the mother comes only to a house', file: ASKS, from: ' || withFamilyOnRoad(household, person))', to: ')', expect: T.camp },
  { name: 'a price is not said', file: ASKS, from: "note: '5 food, for nothing.'", to: "note: 'For nothing.'", expect: T.short },
  { name: 'a home family is counted forty for a burned farm', file: 'sim/farm-sale.mjs', from: 'export const HOME_BURNED_FARM_GLORY = 2;', to: 'export const HOME_BURNED_FARM_GLORY = 40;', expect: T.farm },
  { name: 'a family that fought is counted as one that stayed home', file: 'sim/farm-sale.mjs', from: "WAR_PARTS = Object.freeze(['fought', ", to: 'WAR_PARTS = Object.freeze([', expect: T.farm },
  { name: 'the wagon is asked about every time', file: 'sim/road.mjs', from: '(flight.bogAsked || 0) < BOG_ASKS', to: 'true', expect: T.bog },
  { name: 'the family forgets what it chose', file: 'sim/road.mjs', from: '    flight.bogAnswer = option;\n', to: '', expect: T.bog },
].filter(one => !only || one.name.includes(only));

const failing = output => [...new Set([...output.matchAll(/^\s*✖ (.+?) \(\d/gm)].map(match => match[1].trim()).filter(name => !/^tests[\\/]/.test(name) && name !== 'failing tests:'))];
/** The suite, or only the test an injection is aimed at with the file it is in, so that the whole list takes minutes. */
const run = (files = FILES) => { const result = spawnSync(process.execPath, ['--test', ...(files.includes('tests/road.test.mjs') ? ['--test-name-pattern', 'stuck again|question|volunteers|answer|asked|offer|election|letter|on the run|farm|counted'] : []), ...files], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 240000 }); return failing(`${result.stdout}${result.stderr}`); };

// Every pattern is checked before anything runs, so a stale one fails in a second rather than thirty injections in.
for (const injection of INJECTIONS) {
  const original = readFileSync(injection.file, 'utf8');
  if (!original.replace(/\r\n/g, '\n').includes(injection.from)) throw new Error(`Injection pattern not found in ${injection.file}: ${injection.name}`);
}
const clean = run();
if (clean.length) throw new Error(`The tests fail before anything is injected: ${clean.join('; ')}`);
const record = [];
for (const injection of INJECTIONS) {
  const original = readFileSync(injection.file, 'utf8');
  const crlf = original.includes('\r\n');
  const text = original.replace(/\r\n/g, '\n').replace(injection.from, injection.to);
  writeFileSync(injection.file, crlf ? text.replace(/\n/g, '\r\n') : text);
  let failed;
  try { failed = run([injection.expect === T.bog ? FILES[2] : injection.expect === T.farm ? FILES[1] : FILES[0]]); } finally { writeFileSync(injection.file, original); }
  const caught = failed.some(name => name.includes(injection.expect));
  record.push({ name: injection.name, file: injection.file, expected: injection.expect, caught, failed });
  console.log(`${caught ? 'CAUGHT' : 'MISSED'} ${record.length} of ${INJECTIONS.length} ${injection.name}${caught ? '' : ` (failed: ${failed.join('; ') || 'nothing'})`}`);
}
if (run().length) throw new Error('The tests fail after every file was put back');
mkdirSync('docs/evidence', { recursive: true });
writeFileSync('docs/evidence/home-asks-injections.json', `${JSON.stringify({ record: 'home-asks-injections', date: new Date().toISOString().slice(0, 10), files: FILES, caught: record.filter(one => one.caught).length, of: record.length, injections: record }, null, 2)}\n`);
console.log(`\n${record.filter(one => one.caught).length} of ${record.length} caught by the test written for them. Wrote docs/evidence/home-asks-injections.json`);
