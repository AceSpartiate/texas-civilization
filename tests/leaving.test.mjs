// Going east, clear and fair (docs/SCRAPE.md §22; owner, 2026-12-30: "I like all eight of your suggestions"). Each test is seen failing under
// the fault it guards by `scripts/leaving-injections.mjs`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { atTimeline, spring } from './support/scrape-spring.mjs';
import { applyAction, projectWorld, stepWorld } from '../sim/world.mjs';
import { flightProjection, packFlight } from '../sim/scrape.mjs';
import { on } from '../sim/advance.mjs';
import { learn } from '../sim/knowledge.mjs';
import { MILES_A_DAY, RIVER_DAYS, clueWords, columnClue, compass, tripDays } from '../sim/leaving.mjs';
import { FOOD_WARN_DAYS } from '../sim/auto-road.mjs';
import { CAMP_BUY_DAYS, CAMP_FOOD_PER_REAL } from '../sim/road.mjs';
import { eatenADay } from '../sim/family.mjs';
import { actingId } from '../sim/acting.mjs';
import { awayLines, clockWords, foodCheck, roughTrip, tripWords } from '../public/leaving.js';

const view = (world, id) => projectWorld(world, id, 'student', { includeMap: false });
const people = (world, household) => household.members.map(id => world.entities[id]).filter(one => one && !['dead', 'captured'].includes(one.health?.condition));
const said = (world, household, pattern) => world.events.filter(event => event.householdId === household.id && pattern.test(event.text || ''));
/** The first family, played, on the tick it is told to leave. */
function ordered(resources = {}) {
  const world = spring(), household = world.households['hh-1'];
  household.played = true;
  stepWorld(world);
  assert.equal(household.flight?.status, 'ordered');
  household.resources = { ...household.resources, food: 40, seed: 0, cotton: 0, powder: 3, money: 9, ...resources };
  return { world, household };
}
const leave = (world, household, take = { food: 40 }, refuge = 'washington') => applyAction(world, household.id, { action: 'flee', entityId: actingId(world, household), take, refuge });

test('every place says how far, how many rivers and how many days, and no more than four are put first', () => {
  const { world, household } = ordered();
  const flight = flightProjection(world, household);
  assert.equal(flight.refuges.length, 5);
  assert.deepEqual(flight.refuges.filter(one => one.first).map(one => one.id), ['san-felipe', 'washington', 'liberty', 'nacogdoches']);
  for (const one of flight.refuges) {
    assert.ok(one.road >= one.miles, `${one.id}: the road is shorter than the crow's flight`);
    assert.deepEqual(one.days, tripDays(one.road, one.rivers, 'wagon'));
    assert.ok(one.days[0] < one.days[1] && one.note.length > 20);
  }
  assert.ok(flight.refuges.every((one, i, all) => !i || all[i - 1].road <= one.road), 'the places are not nearest first');
  // What everybody going eats is what the road takes from the store.
  assert.ok(Math.abs(flight.eats - eatenADay(world, people(world, household).filter(one => one.location.siteId === household.homeSiteId && !one.travel))) < 0.01);
  assert.equal(flight.money, 9);
});

test('the days said are days the road really takes: the measured flights fall inside them', () => {
  // Measured in play, 2026-12-30 (docs/SCRAPE.md §22): miles by road, rivers, days, and how the family went.
  const trips = [[188, 3, 23.5, 'wagon'], [173, 2, 17.8, 'wagon'], [110, 1, 16.8, 'wagon'], [100, 2, 14.5, 'wagon'], [138, 1, 15.3, 'wagon'], [161, 2, 18.5, 'wagon'], [145, 1, 10.5, 'wagon'], [82, 0, 12.3, 'wagon'], [73, 1, 11.7, 'wagon'], [110, 0, 10.3, 'wagon'], [241, 2, 24.2, 'wagon'], [259, 2, 25.3, 'wagon'], [206, 2, 26.6, 'wagon'], [178, 1, 21, 'wagon'], [93, 1, 12.8, 'wagon'], [99, 1, 12.9, 'wagon'], [118, 1, 8.7, 'wagon'], [171, 1, 9, 'foot'], [143, 0, 6.8, 'foot'], [284, 2, 15.3, 'foot']];
  for (const [miles, rivers, days, mode] of trips) { const [least, most] = tripDays(miles, rivers, mode); assert.ok(days >= least - 0.6 && days <= most, `${miles} miles, ${rivers} rivers, ${mode}: took ${days}, said ${least} to ${most}`); }
  assert.ok(MILES_A_DAY.wagon[0] < MILES_A_DAY.foot[0] && RIVER_DAYS > 0);
});

test('the food is set beside the road: enough, too little and none, and what the coin can buy', () => {
  assert.equal(foodCheck({ food: 40, eats: 2, trip: [7, 16] }).level, 'good');
  assert.match(foodCheck({ food: 40, eats: 2, trip: [7, 16] }).text, /This food lasts about 20 days\. The trip may take 7 to 16 days\. That is enough\./);
  assert.equal(foodCheck({ food: 20, eats: 2, trip: [7, 16] }).level, 'close');
  const short = foodCheck({ food: 8, eats: 2, trip: [7, 16], money: 9 });
  assert.equal(short.level, 'bad');
  assert.match(short.text, /It will run out on the road\. The family’s 9 reales can buy about 18 more food on the way\./);
  assert.match(foodCheck({ food: 0, eats: 2, trip: [7, 16] }).text, /There is no food packed\..* There is no money to buy more/);
  assert.equal(foodCheck({ food: 20, eats: 2 }).level, 'none');
  assert.equal(tripWords([1, 1]), '1 day');
  assert.equal(clockWords(161000), '2:41');
  const rough = roughTrip({ x: 0, y: 0 }, { x: 100, y: 0 }, 'wagon');
  assert.ok(rough.road === 130 && rough.days[0] < rough.days[1]);
});

test('a wagon and a father away are said before the family goes without them', () => {
  const { world, household } = ordered();
  assert.deepEqual(awayLines(flightProjection(world, household)), [], 'somebody was said to be away with everybody at home');
  const father = world.entities[household.principalId], wagon = world.entities[`${household.id}-wagon`], town = world.map.sites['san-felipe'];
  const wagons = Object.values(world.entities).filter(one => one.householdId === household.id && one.kind === 'wagon');
  if (wagons.length > 1) { wagon.location = { x: town.x, y: town.y, siteId: 'san-felipe' }; assert.match(awayLines(flightProjection(world, household))[0], /The family would go without it\.$/, 'with another wagon at home the family was told it goes on foot'); }
  for (const one of [father, ...wagons]) one.location = { x: town.x, y: town.y, siteId: 'san-felipe' };
  wagon.borrowedBy = father.id;
  const flight = flightProjection(world, household), lines = awayLines(flight);
  assert.equal(flight.mode, 'foot');
  assert.match(lines[0], new RegExp(`^The wagon is not at home: it is with ${father.name} at San Felipe de Austin\\. Leave now and the family goes on foot`));
  assert.match(lines[1], new RegExp(`^${father.name} \\(at San Felipe de Austin\\) is away\\. The family would leave first`));
  father.service = { kind: 'houston', status: 'serving' };
  assert.match(awayLines(flightProjection(world, household)).at(-1), /is with the army and cannot come/);
});

test('which way the army is marching is told from what the family has heard, and never from what it has not', () => {
  assert.deepEqual([[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].map(([x, y]) => compass(x, y)), ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast']);
  const world = spring(), household = world.households['hh-1'];
  world.knowledge.households[household.id] = {};
  assert.equal(columnClue(world, household), null);
  assert.equal(clueWords(null), 'The family has not heard where the Mexican army is.');
  atTimeline(world, on(1836, 3, 15, 12));
  world.knowledge.households[household.id] = {};
  assert.equal(columnClue(world, household), null, 'a column nobody told the family of was named');
  learn(world, household.id, 'column:sesma-gonzales', { status: 'rumor', source: 'talk', text: 'Soldiers.' });
  assert.equal(columnClue(world, household), null, 'a rumour was given as news of the army');
  learn(world, household.id, 'column:sesma-gonzales', { status: 'unconfirmed', source: 'A rider', text: 'Soldiers at Gonzales.' });
  const near = columnClue(world, household);
  assert.deepEqual({ name: near.name, place: near.place, going: near.going, way: near.way }, { name: 'Sesma’s column', place: 'Gonzales', going: 'east', way: 'near' });
  assert.match(clueWords(near), /marching east\. That way comes close to this farm\. Armies can turn\.$/);
  // The same news to farms elsewhere: behind it, off to one side, and far ahead.
  const home = world.map.sites[household.homeSiteId], gonzales = world.map.sites.gonzales, at = (dx, dy) => { Object.assign(home, { x: gonzales.x + dx, y: gonzales.y + dy }); return columnClue(world, household); };
  assert.equal(at(-60, 0).way, 'away');
  assert.equal(at(50, 60).way, 'past');
  assert.equal(at(50, 5).way, 'near');
  assert.equal(at(160, 0).way, 'far');
  assert.match(clueWords(at(50, 60)), /it will pass about \d+ miles from this farm/);
});

test('a family at home is told what the news means for its farm as the news comes', () => {
  const world = spring();
  for (const household of Object.values(world.households)) household.played = true;
  atTimeline(world, on(1836, 3, 21, 12));
  const told = Object.values(world.households).flatMap(household => said(world, household, /^The last the family heard, .*(marching|camped)/).filter(event => event.claimId === 'FIC-GONZ-1254'));
  assert.ok(told.length >= 1, 'nobody was told which way the army was marching');
});

test('nobody goes east on auto: it goes off as they leave, is said once, and cannot be put on until the family is home', () => {
  const { world, household } = ordered();
  const acting = actingId(world, household), helper = people(world, household).find(one => one.id !== acting && one.age >= 10);
  helper.auto = true; helper.order = { chore: 'plant-field', held: 'no seed' };
  leave(world, household);
  assert.equal(helper.auto, undefined, 'somebody went east on auto');
  const words = said(world, household, /^Auto is off for /);
  assert.equal(words.length, 1);
  assert.match(words[0].text, new RegExp(`${helper.name} until the family is home`));
  assert.throws(() => applyAction(world, household.id, { action: 'set-auto', entityId: helper.id, auto: true }), /Auto is off until the family is home/);
  assert.equal(view(world, household.id).entities.find(one => one.id === helper.id).noAuto, true);
  // Come up with the family still on auto: off there too.
  helper.auto = true; stepWorld(world);
  assert.equal(helper.auto, undefined, 'auto stayed on, on the road');
  assert.equal(said(world, household, /^Auto is off for /).length, 2);
  // Home again, the switch is the student's.
  household.flight.status = 'home'; for (const one of people(world, household)) delete one.travel;
  applyAction(world, household.id, { action: 'set-auto', entityId: helper.id, auto: true });
  assert.equal(helper.auto, true);
});

test('the food running low on the road is said plainly, once, with what can be done', () => {
  const { world, household } = ordered();
  leave(world, household, { food: 20 });
  const eats = eatenADay(world, people(world, household)), low = () => said(world, household, /Nobody will do it unless you say so/);
  household.resources.food = eats * (FOOD_WARN_DAYS + 2); stepWorld(world);
  assert.equal(low().length, 0, 'warned with days of food in hand');
  household.resources.food = eats * (FOOD_WARN_DAYS - 0.5); stepWorld(world); stepWorld(world);
  assert.equal(low().length, 1, 'not warned once');
  assert.match(low()[0].text, /^The family has food for about 2 more days\. Send somebody to hunt from the camp, fish at a river, or buy food/);
  household.resources.food = eats * 20; stepWorld(world);
  household.resources.food = eats * 1.5; stepWorld(world);
  assert.equal(low().length, 2, 'fed and hungry again, the family was not warned again');
});

test('one buying among the camped families lays in food for days, or all the coin can buy', () => {
  for (const [money, food, days] of [[40, 0, CAMP_BUY_DAYS], [3, 0, null]]) {
    const { world, household } = ordered({ money });
    leave(world, household);
    // Camped at a flooded river.
    household.flight.crossing = { siteId: 'san-felipe', until: world.minute + 3000 };
    household.resources.money = money; household.resources.food = food;
    const eats = eatenADay(world, people(world, household)), buyer = world.entities[actingId(world, household)];
    applyAction(world, household.id, { action: 'chore', entityId: buyer.id, chore: 'trade-crossing' });
    for (let t = 0; t < 12 && buyer.chore; t++) stepWorld(world);
    const paid = money - household.resources.money;
    assert.equal(paid, days ? Math.ceil(days * eats / CAMP_FOOD_PER_REAL) : money, `${money} reales: paid ${paid}`);
    assert.ok(household.resources.food > paid * CAMP_FOOD_PER_REAL - 2 && household.resources.food <= paid * CAMP_FOOD_PER_REAL, 'the food bought is not what was paid for');
    const words = said(world, household, /paid \d+ reales among the families camped there, for \d+ food/);
    assert.equal(words.length, 1); assert.equal(words[0].coin, -paid);
  }
});

test('a family that decides alone still packs and goes as it did', () => {
  const { world, household } = ordered();
  const packed = packFlight(flightProjection(world, household));
  assert.equal(packed.refuge, 'san-felipe');
  assert.equal(packed.take.food, 40);
});
