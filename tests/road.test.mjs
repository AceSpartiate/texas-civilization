// The road east (owner, 2026-09-16, docs/ROAD_EAST.md): what a family does besides run in the Runaway Scrape, and what runs
// behind it. The rain and the bogged wagon - dug out, waited out, or left behind; a hunt from the camp with the family
// halted; nursing the sick and buying food among the families camped at a crossing; the pursuit - a warning while a Mexican
// column is near, the choice to press on, and a family that sits still overtaken and robbed, its men taken at a share; the
// neighbours' director, auto and absence answering the same questions by the same rule; the Host's words; a saved road.
//
// The seed is chosen for its weather: it rains on March 14 and 15 with the first family's wagon bogging both days, and the
// 16th is dry (sim/road.mjs `rainyDay`, hashed from the seed); its first family lives at Gonzales.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { applyAction, projectWorld, rollFamily, stepWorld, validateWorld } from '../sim/world.mjs';
import { beginSecondPeriod, beginThirdPeriod } from '../sim/periods.mjs';
import { calendarMinutes } from '../sim/clock.mjs';
// A battle being watched holds everybody's clock to its own step (sim/military-pacing.mjs, docs/BATTLES.md §2.2): since
// 2026-09-25 Coleto is fought on March 19-20, when this class's families are on the road, so what the road holds is read
// through it.
import { battleMinutes } from '../sim/military-pacing.mjs';
import { CHORES } from '../sim/chores.mjs';
import { WAGON_SPEED, WALK_SPEED } from '../sim/travel.mjs';
import { share } from '../sim/scrape.mjs';
import { BOG_ASKS, BOG_SHARE, ROAD_FISH_FOOD, DIG_MILES, LEFT_FOOD_DAYS, PRISONER_SHARE, SPENT_PACE, WARNING_MILES, columnHead, columns, dayOf, pursuit, weatherOf } from '../sim/road.mjs';
import { eatenADay } from '../sim/family.mjs';
import { clockOf } from '../sim/advance.mjs';
import { WATER_HIGH, WATER_SHUT, waterAt } from '../sim/weather.mjs';
import { FORAGE } from '../sim/gathering.mjs';
import { GLORY_WEIGHT, distanceMultiplier } from '../sim/glory.mjs';
import { REFUGES } from '../sim/scrape.mjs';
import { findPath } from '../sim/geography.mjs';
import { waitingOn, whereWords } from '../sim/host.mjs';
import { needsOf } from '../public/family-panel.js';
import { QUESTION_BUDGETS } from '../sim/decision-budget.mjs';
import { STUDY_TICK_MS } from '../sim/crops.mjs';
import { feed } from './support/fed.mjs';

const SEED = 'road-1638';
const DAY = 1440;
const view = (world, householdId) => projectWorld(world, householdId, 'student', { includeMap: false });
const until = (world, done, limit = 3000) => { for (let t = 0; t < limit && !done() && world.status === 'running'; t++) stepWorld(world); };
const main = (world, household) => world.entities[household.mainId || household.principalId];
const people = (world, household) => household.members.map(id => world.entities[id]).filter(one => one.kind === 'person');
const travellers = (world, household) => [...household.members, ...household.property].map(id => world.entities[id]).filter(one => one?.travel?.purpose === 'flee');

let shared = null;
/** A real-land class with rolled families, played through two periods and continued into the spring, running. */
const spring = (options = {}) => {
  if (options.neighbours) return build({ neighbours: true });
  return structuredClone(shared ??= build());
};
function build(options = {}) {
  const world = createGonzalesWorld(SEED, 8, { map: 'colonies', ...options });
  for (const household of Object.values(world.households)) rollFamily(world, household);
  world.status = 'running';
  until(world, () => world.director.complete, 9000);
  beginSecondPeriod(world); world.status = 'running';
  until(world, () => world.director.complete, 9000);
  beginThirdPeriod(world); world.status = 'running';
  // Into the spring fed: the tests make these families played, and a played family can starve (tests/support/fed.mjs).
  return feed(world);
}
/** The first family, a student's, told to leave and gone with the wagon and forty food. */
function fled(world, { auto = false } = {}) {
  const household = world.households['hh-1'];
  assert.equal(household.settlementId, 'gonzales', 'the seed no longer deals the first family to Gonzales');
  household.played = true;
  stepWorld(world);
  assert.equal(household.flight?.status, 'ordered');
  household.resources = { ...household.resources, food: 40, seed: 4, cotton: 2, powder: 3, money: 2 };
  if (auto) main(world, household).auto = true;
  applyAction(world, household.id, { action: 'flee', entityId: main(world, household).id, take: { food: 40, seed: 4, cotton: 2, powder: 3 }, refuge: 'san-felipe' });
  assert.equal(household.flight.status, 'fled');
  assert.equal(household.flight.mode, 'wagon');
  // Weeks on the road and at the refuge with forty food would starve it (sim/hunger.mjs); these tests are of the road, not of
  // hunger, so the family is fed once it has gone (tests/support/fed.mjs).
  feed(world, [household]);
  return household;
}

test('rain bogs the wagon: the family is halted and asked, the calendar holds while a played family decides, and digging out frees it with the ox spent and the diggers worn', () => {
  const world = spring();
  const household = fled(world);
  const person = main(world, household);
  until(world, () => household.flight.bog, 200);
  assert.ok(household.flight.bog, 'the wagon never bogged on a rain day');
  assert.equal(['rain', 'storm'].includes(weatherOf(world, household)), true, 'it bogged on a dry day');
  assert.ok(share(world, household.id, `bog:${dayOf(world.minute)}`) < BOG_SHARE, 'it bogged against its share');
  assert.ok(travellers(world, household).every(one => one.travel.halted), 'the family went on with the wagon in the mud');
  const shown = view(world, household.id).flight;
  assert.equal(shown.ask?.id, 'bog');
  assert.deepEqual(shown.ask.options.map(option => option.id), ['dig', 'wait', 'abandon']);
  assert.ok(shown.ask.options.every(option => option.note && typeof option.can === 'boolean'), 'an answer without its price');
  assert.equal(shown.weather, 'rain');
  assert.deepEqual(needsOf(view(world, household.id), person.id).map(need => need.kind), ['road'], 'the main person carries no "!" for the road');
  assert.equal(calendarMinutes(world), battleMinutes(world, 20), 'the calendar did not hold for a played family deciding');
  assert.equal(waitingOn(world, household), 1);
  assert.throws(() => applyAction(world, household.id, { action: 'road-answer', entityId: person.id, option: 'fly' }), /not one of the answers/);
  const before = Object.fromEntries(people(world, household).map(one => [one.id, one.exertion || 0]));
  applyAction(world, household.id, { action: 'road-answer', entityId: person.id, option: 'dig' });
  assert.ok(household.flight.bog.freeing, 'digging was not begun');
  assert.equal(household.flight.ask, undefined);
  assert.equal(calendarMinutes(world), battleMinutes(world, 240), 'the calendar still held once the family had answered');
  assert.throws(() => applyAction(world, household.id, { action: 'road-answer', entityId: person.id, option: 'dig' }), /Nobody is waiting/);
  const held = person.travel.progress;
  until(world, () => !household.flight.bog, 200);
  assert.equal(household.flight.bog, undefined, 'the wagon was never dug out');
  assert.equal(person.travel.progress, held, 'the family moved while it dug');
  assert.ok(Number.isFinite(household.flight.oxSpentUntil), 'the ox was not spent');
  assert.equal(view(world, household.id).flight.oxSpent, true);
  for (const one of travellers(world, household)) assert.equal(one.travel.speed, WAGON_SPEED * SPENT_PACE, `${one.name} goes at full pace behind a spent ox`);
  for (const one of people(world, household)) if (one.kin?.role === 'father' || one.kin?.role === 'mother') assert.equal(one.exertion, before[one.id] + DIG_MILES, `${one.name} was not worn by the digging`);
  assert.ok(world.events.some(event => event.householdId === household.id && /came out of the mud/.test(event.text)));
  stepWorld(world);
  assert.ok(travellers(world, household).every(one => !one.travel.halted), 'the family stayed halted once the wagon was free');
  assert.ok(person.travel.progress > held, 'the family did not go on');
  // The ox rests, and nothing has bogged it again: the weather can be wet several days together (sim/weather.mjs, 2026-09-20).
  until(world, () => !Number.isFinite(household.flight.oxSpentUntil) && !household.flight.bog, 80);
  for (const one of travellers(world, household)) assert.equal(one.travel.speed, WAGON_SPEED, `${one.name} still goes at half pace after the ox rested`);
  validateWorld(world);
});

// Owner, 2026-09-27: "questions that are not answered fast enough disappear." (sim/lapse.mjs, sim/road.mjs `lapseRoad`)
test('a road question nobody answers lapses with nothing chosen: the wagon stays in the mud until the ground dries, said plainly', () => {
  const world = spring();
  const household = fled(world);
  until(world, () => household.flight.ask?.id === 'bog', 200);
  const opened = world.tick, wagon = world.entities[`${household.id}-wagon`];
  until(world, () => !household.flight.ask, 40);
  assert.equal(household.flight.ask, undefined, 'the question never closed');
  // Ninety real seconds for a student (owner, 2026-09-29), a tick stepped in process counting as one at the Study pace.
  assert.ok(world.tick - opened >= Math.ceil(QUESTION_BUDGETS.road / STUDY_TICK_MS), 'the question closed before its ninety real seconds');
  assert.ok(household.flight.bog, 'the wagon was freed by nobody');
  assert.equal(household.flight.bog.freeing, undefined, 'the family was set to dig by nobody');
  assert.notEqual(wagon.condition, 'lost', 'the wagon was left behind by nobody');
  assert.ok(world.events.some(event => event.householdId === household.id && event.lapsed && /Nobody answered for the family in time, and the question lapsed\. Nothing was done: the wagon stays in the mud/.test(event.text)), 'the record does not say the question lapsed');
  assert.ok(!world.events.some(event => event.householdId === household.id && /^road-bog-/.test(event.decision || '')), 'a lapsed question was written down as a choice');
  until(world, () => !household.flight.bog, 200);
  assert.equal(household.flight.bog, undefined, 'the family was left in the mud for ever');
  assert.ok(world.events.some(event => event.householdId === household.id && /The ground has dried enough; the ox drew the wagon out/.test(event.text)), 'the wagon did not come out of the mud when the ground dried');
  assert.equal(household.flight.oxSpentUntil, undefined, 'nobody dug, and the ox was spent');
  validateWorld(world);
});

test('the wagon stuck again and again is asked about twice on a stretch, and then the family does as it did before; a new stretch asks again', () => {
  const world = spring(), household = Object.values(world.households)[0];
  household.played = true;
  until(world, () => household.flight?.status === 'ordered', 4000);
  if (household.flight.status === 'ordered') applyAction(world, household.id, { action: 'flee', entityId: main(world, household).id, take: {}, refuge: 'san-felipe' });
  const stick = () => { household.flight.bogDay = null; delete household.flight.bog; delete household.flight.ask; delete household.flight.danger; };
  // Every day is a rain day that bogs: the share is met by trying the days the class deals until one does.
  const bogged = () => { stick(); until(world, () => household.flight.bog, 400); assert.ok(household.flight.bog, 'the wagon never bogged'); };
  const asks = () => world.events.filter(event => event.householdId === household.id && /The family is asked what it will do/.test(event.text) && /sank to its axles/.test(event.text)).length;
  for (let n = 1; n <= BOG_ASKS; n++) {
    bogged();
    assert.equal(household.flight.ask?.id, 'bog', `not asked the ${n}. time`);
    applyAction(world, household.id, { action: 'road-answer', entityId: main(world, household).id, option: 'dig' });
  }
  const before = asks();
  bogged();
  assert.equal(household.flight.ask, undefined, 'asked a third time');
  assert.equal(asks(), before);
  assert.ok(household.flight.bog.freeing, 'the family did not do as it did before');
  assert.ok(world.events.some(event => event.householdId === household.id && /did as it did before: unload/i.test(event.text)));
  validateWorld(world);
});

test('a bogged family can wait for a dry day, or leave the wagon and go on on foot with what it can carry, faster', () => {
  // Waiting.
  let world = spring();
  let household = fled(world);
  until(world, () => household.flight.bog, 200);
  const bogDay = household.flight.bog.day;
  applyAction(world, household.id, { action: 'road-answer', entityId: main(world, household).id, option: 'wait' });
  assert.equal(household.flight.bog.waiting, true);
  assert.equal(view(world, household.id).flight.bogged.waiting, true);
  until(world, () => !household.flight.bog, 200);
  assert.equal(household.flight.bog, undefined, 'the ground never dried');
  assert.ok(dayOf(world.minute) > bogDay && !['rain', 'storm'].includes(weatherOf(world, household)), 'the wagon came free on a rain day, or the same day');
  assert.equal(household.flight.oxSpentUntil, undefined, 'waiting spent the ox');
  assert.ok(world.events.some(event => event.householdId === household.id && /ground has dried/.test(event.text)));
  // Leaving the wagon.
  world = spring();
  household = fled(world);
  until(world, () => household.flight.bog, 200);
  const wagon = world.entities[`${household.id}-wagon`], ox = world.entities[`${household.id}-animal`], horse = world.entities[`${household.id}-horse`];
  const grown = people(world, household).filter(one => one.kin?.role === 'father' || one.kin?.role === 'mother' || one.age >= 16).length;
  const carried = view(world, household.id).flight.ask.options.find(option => option.id === 'abandon').note;
  assert.match(carried, new RegExp(`carries ${grown * 1.25}`), `the price does not say what the grown people carry: ${carried}`);
  applyAction(world, household.id, { action: 'road-answer', entityId: main(world, household).id, option: 'abandon' });
  assert.equal(household.flight.mode, 'foot');
  assert.equal(household.flight.bog, undefined);
  assert.equal(wagon.condition, 'lost'); assert.equal(ox.condition, 'lost');
  assert.equal(wagon.travel?.purpose, 'lost', 'the wagon did not stay where it was left');
  assert.equal(horse.travel?.purpose, 'flee', 'the horse was left with the wagon');
  // On foot at its slowest walker (triage 2026-09-29 3.1: the seats dealt again, the horse carrying the youngest): a child of six to
  // nine walks two miles an hour, still faster than the ox; until 2026-10-02 everybody went at a grown person's three.
  const walkers = people(world, household).filter(one => one.travel?.afoot && !one.travel.carried);
  // A carrier of a small child at three quarters of a grown pace (owner, 2026-10-02, "Adults carry small kids").
  const carries = one => people(world, household).some(child => child.travel?.carried === one.id && child.age >= 2);
  const slowest = Math.min(...walkers.map(one => Math.min(!(one.age < 10) ? WALK_SPEED : one.age >= 6 ? 2 / 3 : 0.5, carries(one) ? WALK_SPEED * 0.75 : Infinity)));
  assert.ok(slowest > WAGON_SPEED, 'on foot is not faster than the wagon: the check proves nothing');
  for (const one of people(world, household).filter(one => one.travel)) { assert.equal(one.travel.mode, 'foot'); assert.equal(one.travel.speed, slowest, `${one.name} does not go at the slowest walker's pace`); assert.equal(one.travel.halted, undefined); }
  assert.ok(household.resources.food <= grown * 1.25 / 0.25 + 1e-9 && household.resources.food > 0, `the family carries ${household.resources.food} food on foot`);
  assert.equal(household.resources.money, 2, 'the coin was lost with the wagon');
  assert.ok(world.events.some(event => event.householdId === household.id && /left the wagon and the ox/.test(event.text)));
  validateWorld(world);
  until(world, () => household.flight.status === 'refuged', 400);
  assert.equal(household.flight.status, 'refuged', 'the family never reached its refuge on foot');
  assert.equal(wagon.travel?.purpose, 'lost', 'the lost wagon arrived with the family');
  validateWorld(world);
});

test('a hunt from the camp halts the family where it is, asks the shot as at home, and brings food back; then the family goes on', () => {
  const world = spring();
  const household = fled(world, { auto: true });
  const person = main(world, household);
  const hunter = people(world, household).find(one => one.id !== person.id && (one.kin?.role === 'father' || one.kin?.role === 'mother' || one.age >= 16)) || person;
  until(world, () => household.flight.crossing, 200);
  assert.ok(household.flight.crossing, 'the family never waited at a river');
  delete person.auto;
  // Not offered at home, offered here, refused without powder, in the family's own words.
  const offered = view(world, household.id).work[hunter.id].find(entry => entry.id === 'hunt-road');
  assert.ok(offered?.can, `the hunt from the camp is not open on the road: ${offered?.why}`);
  household.resources.powder = 0;
  assert.match(view(world, household.id).work[hunter.id].find(entry => entry.id === 'hunt-road').why, /powder/);
  household.resources.powder = 3;
  // A steady hand, so the shot goes home and the food is the hunt's.
  hunter.skills = { ...hunter.skills, hunting: 3 }; hunter.exertion = 0; hunter.health = { condition: 'well' };
  const food = household.resources.food;
  applyAction(world, household.id, { action: 'chore', entityId: hunter.id, chore: 'hunt-road' });
  assert.equal(hunter.chore?.id, 'hunt-road');
  assert.equal(view(world, household.id).flight.camp, 'Hunt from the camp');
  assert.equal(whereWords(world, hunter, household), 'waiting to get over at The Colorado crossing');
  until(world, () => hunter.chore?.ask, 12);
  assert.equal(hunter.chore?.ask?.id, 'shot', 'the hunt never stopped to ask');
  // A sighting on the road east as at home (owner, 2026-10-02; sim/hunt-aim.mjs): its "!" is the sighting's.
  assert.deepEqual(needsOf(view(world, household.id), hunter.id).map(need => need.kind), ['sighting']);
  applyAction(world, household.id, { action: 'answer-chore', entityId: hunter.id, option: 'take' });
  until(world, () => !hunter.chore, 12);
  assert.equal(hunter.chore, null, 'the hunt never ended');
  assert.ok(household.resources.food > food, `no food came back to the camp: ${household.resources.food} from ${food}`);
  assert.equal(household.resources.powder, 2, 'the shot spent no powder');
  // The crossing is long over; the camp held the family until the hunter came back, and then it went on - unless the same
  // tick's rain bogged the wagon, which is the road's own business and holds it again.
  assert.equal(household.flight.crossing, undefined, 'the river still held the family after the hunt');
  const held = person.travel.progress;
  if (!household.flight.bog) {
    assert.ok(travellers(world, household).every(one => !one.travel.halted), 'the family stayed halted once the hunt was over');
    stepWorld(world);
    assert.ok(person.travel.progress > held || household.flight.bog, 'the family did not go on after the hunt');
  }
  validateWorld(world);
});

test('the pursuit: a family camped at San Felipe is warned as Santa Anna’s column nears, its main person carries the "!", and pressing on takes it east to Lynchburg', () => {
  const world = spring();
  const household = fled(world, { auto: true });
  const person = main(world, household);
  until(world, () => household.flight.status === 'refuged', 400);
  assert.equal(household.flight.refuge, 'san-felipe');
  delete person.auto;
  assert.equal(household.flight.danger, undefined, 'the column was near before it entered the country');
  until(world, () => household.flight.danger, 2000);
  assert.ok(household.flight.danger, 'no warning ever came');
  assert.equal(household.flight.danger.id, 'santa-anna');
  assert.ok(household.flight.danger.miles <= WARNING_MILES);
  assert.ok(pursuit(world, world.map.sites['san-felipe']).miles <= WARNING_MILES);
  const shown = view(world, household.id).flight;
  assert.equal(shown.ask?.id, 'danger');
  assert.match(shown.ask.text, /Santa Anna/);
  // The rule the game uses (sim/pursuit.mjs, since 2026-09-27; design audit S20): soldiers come after a family they can see, and
  // the question says from how far they could see this one now - never the old distance rule ("sits still", "on top of it").
  assert.match(shown.ask.text, /only when they can see it, and as it is now they could see the wagon from about \d+ (miles?|yards) \(on the road, in the (open|brush|timber)(, in the (rain|fog))?(, at night)?\)\./);
  for (const text of [shown.ask.text, ...shown.ask.options.map(one => one.note)]) assert.doesNotMatch(text, /sits still|on top of it|If the army comes/, `a note still describes the distance rule: ${text}`);
  assert.deepEqual(shown.ask.options.map(option => option.id), ['press-on', 'stay', 'abandon']);
  assert.match(shown.ask.options[0].label, /Lynchburg/);
  assert.deepEqual(needsOf(shown ? view(world, household.id) : null, person.id).map(need => need.kind), ['road']);
  assert.equal(calendarMinutes(world), battleMinutes(world, 20), 'the calendar did not hold for the warning');
  assert.ok(world.events.some(event => event.householdId === household.id && /Word along the road: Santa Anna/.test(event.text)), 'the warning is not in the family\'s record');
  // Sick or well by now, as the road has left them (since 2026-09-26 the column comes on the record's April 6, not March 24).
  // Named since 2026-09-27 (sim/disease.mjs): "sick with a chill on the chest, at San Felipe ...".
  assert.match(whereWords(world, person, household), /^((very )?sick( with [a-z ]+)?, )?at San Felipe de Austin, fled from home$/);
  applyAction(world, household.id, { action: 'road-answer', entityId: person.id, option: 'press-on' });
  assert.equal(household.flight.status, 'fled');
  assert.equal(household.flight.refuge, 'lynchburg');
  assert.equal(household.flight.mode, 'wagon');
  assert.ok(travellers(world, household).length >= 2, 'the family did not set out together');
  assert.equal(calendarMinutes(world), battleMinutes(world, 240));
  until(world, () => household.flight.status === 'refuged', 300);
  assert.equal(household.flight.refuge, 'lynchburg', 'the family never reached Lynchburg');
  assert.equal(household.flight.overtaken, undefined, 'a family that pressed on was overtaken');
  // Warned of once, and asked once, for the column on the stretch (interactions audit M5): setting out from the refuge cleared
  // the danger, and the column still near brought the word and the question - and the hold on the class - back the next tick.
  const told = pattern => world.events.filter(event => event.householdId === household.id && pattern.test(event.text)).length;
  assert.equal(told(/Word along the road: Santa Anna/), 1, 'the word of Santa Anna’s column was written again');
  assert.equal(told(/Santa Anna.* is close behind\. The family is asked/), 1, 'the family was asked about Santa Anna’s column again');
  // At the new refuge the list is cleared: a column coming on again there is a new question, whether to go on further east.
  assert.equal(household.flight.warned, undefined, 'the columns warned of on the way were kept at the new refuge');
  validateWorld(world);
});

test('the columns march along the map’s roads between their dated places and arrive on the record’s dates, Gonzales to Beeson’s by its own road; across country only to a place off the roads', () => {
  // Since 2026-09-26 the columns are the record's (sim/advance.mjs, docs/battle-research/mexican-advance.md); a column's dates
  // are the record's timeline, read against the class's clock (`clockOf`).
  const world = createGonzalesWorld(SEED, 5, { map: 'colonies' });
  const clock = clockOf(world);
  const column = id => columns().find(one => one.id === id);
  const offRoad = (head, points) => Math.min(...points.slice(1).map((b, i) => { const a = points[i]; const dx = b.x - a.x, dy = b.y - a.y; const t = Math.max(0, Math.min(1, ((head.x - a.x) * dx + (head.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(head.x - a.x - t * dx, head.y - a.y - t * dy); }));
  const straightOff = (head, a, b) => offRoad(head, [world.map.sites[a], world.map.sites[b]]);
  // Sesma from Béxar to Gonzales, Urrea from Coleto to Victoria, Filisola from the Atascosito crossing to San Felipe: halfway in
  // time, on the road and off the straight line, and at the place on the record's date.
  // (The road from Béxar runs nearly straight, so only the other two are held off the straight line.)
  for (const [id, from, to, bends] of [['sesma', 'bexar', 'gonzales', false], ['urrea', 'coleto', 'victoria', true], ['filisola', 'lower-colorado-crossing', 'san-felipe', true]]) {
    const path = column(id).path, i = path.findIndex((stop, k) => k > 0 && stop.siteId === to && path[k - 1].siteId === from);
    assert.ok(i > 0, `${id} has no stretch from ${from} to ${to}`);
    const head = columnHead(world, column(id), Math.round((path[i - 1].minute + path[i].minute) / 2) + clock);
    const road = findPath(world.map, from, to).points;
    assert.ok(offRoad(head, road) < 0.01, `${id}'s head is ${offRoad(head, road).toFixed(2)} miles off the road from ${from} to ${to}`);
    if (bends) assert.ok(straightOff(head, from, to) > 0.05, `${id}'s head still walks the straight line from ${from} to ${to}`);
    const there = columnHead(world, column(id), path[i].minute + clock);
    assert.ok(Math.hypot(there.x - world.map.sites[to].x, there.y - world.map.sites[to].y) < 0.01, `${id} did not reach ${to} on its date`);
  }
  // Santa Anna down the Brazos: by the road down the right bank to Thompson's, a place of the map since 2026-09-26
  // (docs/SCRAPE.md §10 (c)), at the middle of the march and at Thompson's on the morning of April 12.
  const santa = column('santa-anna'), brazos = santa.path.findIndex(stop => stop.siteId === 'thompsons');
  const early = columnHead(world, santa, Math.round((santa.path[brazos - 1].minute + santa.path[brazos].minute) / 2) + clock);
  assert.ok(offRoad(early, findPath(world.map, 'san-felipe', 'thompsons').points) < 0.01, 'Santa Anna did not go down the Brazos by the road');
  const ferry = columnHead(world, santa, santa.path[brazos].minute + clock);
  assert.ok(Math.hypot(ferry.x - world.map.sites.thompsons.x, ferry.y - world.map.sites.thompsons.y) < 0.01, "Santa Anna was not at Thompson's on the record's date");
  // Gonzales to the Colorado opposite Beeson's: by the road between them (HIST-TEX-087, on the map since 2026-09-17), not round
  // by San Felipe; Sesma's camp is off the road, on the west bank, and is reached across the last stretch.
  const sesma = column('sesma'), colorado = sesma.path.findIndex(stop => stop.point && stop.via === 'columbus-crossing');
  const midway = columnHead(world, sesma, Math.round((sesma.path[colorado - 1].minute + sesma.path[colorado].minute) / 2) + clock);
  const beesons = findPath(world.map, 'gonzales', 'columbus-crossing');
  assert.ok(!beesons.nodes.some(node => node.id === 'san-felipe'), "the way from Gonzales to Beeson's still goes round by San Felipe");
  assert.ok(offRoad(midway, beesons.points) < 0.01, `Sesma's head is ${offRoad(midway, beesons.points).toFixed(2)} miles off the road to Beeson's`);
});

test('a family that stays is overtaken: the wagon, the animals and the goods taken, the grown men prisoners at the share, the rest let go; a played family is spotlit; and it is not taken twice', () => {
  const world = spring();
  const household = fled(world, { auto: true });
  const person = main(world, household);
  until(world, () => household.flight.status === 'refuged', 400);
  delete person.auto;
  until(world, () => household.flight.danger, 2000);
  applyAction(world, household.id, { action: 'road-answer', entityId: person.id, option: 'stay' });
  assert.equal(household.flight.danger.stayed, true);
  assert.equal(view(world, household.id).flight.danger.stayed, true);
  const before = people(world, household).filter(one => one.health.condition !== 'dead' && one.location.siteId === 'san-felipe');
  until(world, () => household.flight.overtaken, 400);
  assert.ok(household.flight.overtaken, 'the family that stayed was never overtaken');
  // Taken by the soldiers who saw it and came after it (sim/pursuit.mjs), not by a distance from a column's head (gone 2026-09-27).
  assert.equal(household.flight.overtaken.column, household.flight.chase?.by ?? household.flight.pursued?.at(-1)?.by, 'the family was taken by soldiers who never came after it');
  assert.deepEqual([household.resources.seed, household.resources.cotton, household.resources.powder], [0, 0, 0], 'the goods were not taken');
  // Except a few days' food, left to those let go (owner, 2026-09-30: "Leave a few days' food"; sim/road.mjs `LEFT_FOOD_DAYS`).
  const letGo = people(world, household).filter(one => one.health.condition !== 'dead' && one.health.condition !== 'captured' && one.location.siteId === 'san-felipe');
  assert.ok(household.resources.food > 0 && household.resources.food <= Math.ceil(eatenADay(world, letGo) * LEFT_FOOD_DAYS * 10) / 10 + 1e-9, `the family was left ${household.resources.food} food, not a few days'`);
  assert.equal(household.resources.money, 2, 'the coin was taken');
  for (const role of ['wagon', 'animal', 'horse']) { const beast = world.entities[`${household.id}-${role}`]; assert.equal(beast.condition, 'taken', `the ${role} was not taken`); assert.ok(world.map.sites[beast.location.siteId], `the ${role} is nowhere`); }
  for (const one of before) {
    const man = one.sex === 'male' && (one.kin?.role === 'father' || one.age >= 16);
    const taken = man && share(world, one.id, 'overtaken') < PRISONER_SHARE;
    assert.equal(one.health.condition === 'captured', taken, `${one.name} (${one.kin?.role}, ${one.age}) ${taken ? 'was let go' : 'was taken'}`);
    if (taken) assert.equal(whereWords(world, one, household), 'a prisoner');
  }
  assert.ok(world.events.some(event => event.householdId === household.id && /came up with the family at San Felipe/.test(event.text)));
  assert.equal(world.spotlight?.key, `overtaken:${household.id}:santa-anna`, 'the Host\'s camera did not go to the family');
  assert.equal(household.flight.status, 'refuged');
  assert.equal(household.flight.ask, undefined);
  assert.equal(view(world, household.id).flight.overtaken, true);
  // Caught costs glory as a desertion does (owner, 2026-09-17), once for the column, and never on the family's wire.
  const caught = Object.values(world.glory[household.id].awards).filter(award => award.event === 'overtaken-santa-anna');
  assert.equal(caught.length, 1, 'being overtaken cost the family no glory');
  assert.equal(caught[0].points, -2 * GLORY_WEIGHT.enlisted * distanceMultiplier(caught[0].miles), 'being overtaken did not cost what a desertion costs');
  assert.doesNotMatch(JSON.stringify(view(world, household.id)), /overtaken-santa-anna/, 'the glory rode the wire');
  validateWorld(world);
  // Never twice by the same column. Since 2026-09-27 (sim/pursuit.mjs) a family that sets out again on foot from San Felipe with
  // Sesma's division camped in the town may be seen and taken by that other column while it waits its turn at the crossing;
  // the rule held here is Santa Anna's own.
  const byHim = event => event.householdId === household.id && /Santa Anna’s column came up with the family/.test(event.text);
  const once = world.events.filter(byHim).length;
  until(world, () => world.director.milestones['victory-word'], 2000);
  assert.equal(world.events.filter(byHim).length, once, 'the same column took the family twice');
  assert.equal(household.flight.status, 'returning', 'the family did not turn home with the news');
  assert.equal(household.flight.mode, 'foot');
  validateWorld(world);
});

test('families nobody plays dig out, hunt from the camp when short, and press on when warned, through the director; an absent family is answered at once by the same rule, and one whose main person was on auto is asked', () => {
  // The director's family, from its own projection through applyAction.
  const world = spring({ neighbours: true });
  const household = world.households['hh-1'];
  household.resources = { ...household.resources, food: 12, powder: 3, money: 0 };
  until(world, () => household.flight?.status === 'fled', 12);
  assert.equal(household.flight?.status, 'fled', 'the director never fled its family');
  until(world, () => household.flight.bog, 200);
  assert.ok(household.flight.bog, 'the director\'s wagon never bogged');
  until(world, () => !household.flight.ask, 6);
  assert.equal(household.flight.ask, undefined, 'the director never answered the bog');
  const answer = world.events.find(event => event.householdId === household.id && event.decision === 'road-bog-dig');
  assert.ok(answer, 'the director did not dig its wagon out');
  assert.match(answer.text, /^The family will/, `the bog was answered by silence, not the director: ${answer.text}`);
  assert.equal(calendarMinutes(world), battleMinutes(world, 240), 'a family nobody plays held the calendar');
  // Short of food with a shot in the house, one grown hand hunts from the camp.
  until(world, () => household.flight.crossing, 200);
  // A shot in the house as well as the hunger: the condition under test is both, and on the longer road of the weather of
  // 2026-09-20 this family had spent its three shots hunting before it got here.
  household.resources.food = 1;
  household.resources.powder = 3;
  // And a rifle in the house: which of the family has gone to the war with its one rifle is the class's own story to here (since
  // each plot has its own crop, 2026-09-30, the director's farm runs differently and on this seed a son enlisted with it), and a
  // second keeps the condition under test the hunger and the shot, not the war.
  household.rifles = (Number.isInteger(household.rifles) ? household.rifles : 1) + 1;
  // Given time for the wagon to be out of the mud: a bogged family digs before it hunts, and since 2026-09-20 the weather
  // is its own country's, so the wet stretch it is standing in may hold a few days (sim/weather.mjs).
  until(world, () => people(world, household).some(one => one.chore?.id === 'hunt-road'), 60);
  assert.ok(people(world, household).some(one => one.chore?.id === 'hunt-road'), 'the director did not hunt from the camp when short');
  assert.equal(people(world, household).filter(one => one.chore?.id === 'hunt-road').length, 1, 'two went hunting at once');
  // Warned at the refuge, it goes on east.
  until(world, () => household.flight.status === 'refuged', 400);
  // Whichever refuge it made first - which one depends on how long the road took it, and the weather of 2026-09-20 makes
  // that vary - the point is that being warned there sends it on east rather than leaving it sitting.
  const first = household.flight.refuge;
  assert.ok(REFUGES.includes(first), `the director refuged nowhere: ${first}`);
  until(world, () => household.flight.refuge !== first, 2000);
  assert.ok(['lynchburg', 'liberty', 'nacogdoches'].includes(household.flight.refuge), `the director did not press on east when warned: ${household.flight.refuge}`);
  assert.equal(household.flight.overtaken, undefined);
  // An absent family is answered the tick after it is asked.
  const absent = spring();
  const theirs = fled(absent);
  absent.households['hh-1'].absent = true;
  until(absent, () => theirs.flight.bog, 200);
  assert.ok(theirs.flight.bog);
  assert.equal(calendarMinutes(absent), battleMinutes(absent, 240), 'an absent family held the calendar');
  stepWorld(absent);
  assert.equal(theirs.flight.ask, undefined, 'an absent family was not answered at once');
  assert.match(absent.events.find(event => event.householdId === theirs.id && event.decision === 'road-bog-dig')?.text || '', /deciding for itself/);
  // A main person on auto no longer is: auto went off as the family left, and the question is the student's (owner, 2026-12-30,
  // docs/SCRAPE.md §22: "Turn it off and say so").
  const auto = spring();
  const ours = fled(auto, { auto: true });
  until(auto, () => ours.flight.bog, 200);
  stepWorld(auto);
  assert.equal(ours.flight.ask?.id, 'bog', 'auto answered for a family on the road');
  assert.ok(!auto.events.some(event => event.householdId === ours.id && event.decision === 'road-bog-dig'), 'auto dug the wagon out');
});

test('nursing the sick keeps them alive that day and mends them sooner, and a real buys food among the families camped at a crossing', () => {
  const world = spring();
  const household = fled(world);
  household.absent = true;
  until(world, () => household.flight.crossing, 200);
  delete household.absent;
  assert.ok(household.flight.crossing);
  const [nurse, patient] = people(world, household).filter(one => one.kin?.role === 'father' || one.kin?.role === 'mother' || one.age >= 16);
  assert.ok(nurse && patient, 'the family has no two grown people');
  assert.match(view(world, household.id).work[nurse.id].find(entry => entry.id === 'tend-sick').why, /Nobody of the family is sick/);
  patient.health = { condition: 'sick', recoversAt: world.minute + 5 * DAY };
  const mends = patient.health.recoversAt;
  applyAction(world, household.id, { action: 'chore', entityId: nurse.id, chore: 'tend-sick' });
  assert.equal(nurse.chore?.id, 'tend-sick');
  assert.equal(view(world, household.id).flight.camp, 'Nurse the sick');
  until(world, () => !nurse.chore, 15);
  assert.equal(nurse.chore, null, 'the nursing never ended');
  // A day sooner for the nursing, and sooner again for the rest the halt gave them (sim/disease.mjs, since 2026-09-27: a sick
  // person resting mends two days a day), so at least a day.
  assert.ok(patient.health.recoversAt <= mends - DAY, `the sick did not mend a day sooner for the nursing: ${patient.health.recoversAt} against ${mends}`);
  assert.notEqual(patient.health.condition, 'dead', 'somebody nursed died');
  assert.ok(world.events.some(event => event.householdId === household.id && /a day nearer mending/.test(event.text)));
  // Trading.
  const buyer = people(world, household).find(one => one.id !== nurse.id && !one.chore && (one.kin?.role === 'father' || one.kin?.role === 'mother' || one.age >= 16)) || nurse;
  until(world, () => !buyer.chore, 12);
  household.resources.money = 2;
  // Out of food, as a family that buys it among the others is (and as this one was by the crossing before it was fed once gone,
  // tests/support/fed.mjs): so what the family eats while the real is spent does not come off the two it buys.
  household.resources.food = 0;
  const food = household.resources.food;
  applyAction(world, household.id, { action: 'chore', entityId: buyer.id, chore: 'trade-crossing' });
  until(world, () => !buyer.chore, 8);
  // Two reales is less than ten days of food costs, so all of it is spent (2026-12-30, docs/SCRAPE.md §22; the amount in tests/leaving.test.mjs).
  assert.equal(household.resources.money, 0, 'the reales were not paid');
  const bought = household.resources.food - food;
  assert.ok(bought > 2.8 && bought <= 4, `two reales did not buy four food (less what the family ate meanwhile): ${bought}`);
  assert.ok(world.events.some(event => event.householdId === household.id && /paid 2 reales among the families camped there, for 4 food/.test(event.text)));
  // Not on the open road between crossings.
  const moving = spring();
  const theirs = fled(moving);
  theirs.absent = true;
  until(moving, () => !theirs.flight.bog && !theirs.flight.ask && travellers(moving, theirs).every(one => !one.travel.halted) && moving.tick % 2 === 0, 30);
  const there = view(moving, theirs.id).work[main(moving, theirs).id].find(entry => entry.id === 'trade-crossing');
  assert.equal(there?.can, false);
  assert.match(there?.why || '', /no other families camped here/);
});

test('the Host\'s words for the road, and a saved road that cannot be is refused', () => {
  const world = spring();
  const household = fled(world);
  const person = main(world, household);
  assert.equal(whereWords(world, person, household), 'on the road east to San Felipe de Austin');
  until(world, () => household.flight.bog, 200);
  assert.equal(whereWords(world, person, household), 'bogged in the mud on the road east to San Felipe de Austin');
  household.flight.ask = { id: 'landslide', openedTick: 1 };
  assert.throws(() => validateWorld(world), /Invalid road question/);
  household.flight.ask = { id: 'bog', openedMinute: world.minute };
  assert.throws(() => validateWorld(world), /Invalid road question/);
  delete household.flight.ask;
  household.flight.bog = { minute: world.minute };
  assert.throws(() => validateWorld(world), /Invalid bog/);
  household.flight.bog = { minute: world.minute, day: dayOf(world.minute) };
  validateWorld(world);
});

test('with no powder and no coin, a line in the river at the crossing is what a family on the road has left', () => {
  // Measured 2026-09-20 (docs/BIOME_GAMEPLAY.md §10.4): the four works a family does at home took the median family's
  // hungry ticks from 65.5 to 8.5 and did nothing whatever for Columbia and Matagorda, because their hunger is this road.
  // The camp hunt wants powder and the trade wants coin; this wants neither. `FIC-GONZ-178`.
  const world = spring();
  const household = fled(world);
  const person = main(world, household);
  const offered = () => (view(world, household.id).work[person.id] || []).find(entry => entry.id === 'fish-road');
  // Out on the road between crossings there is no water to put a line in, and it says so.
  const dry = offered();
  assert.ok(dry, 'the line was not listed on the road at all');
  assert.equal(dry.can, false, 'a line went into the ground somewhere between two rivers');
  assert.match(dry.why, /no water to put a line in/);
  until(world, () => household.flight.crossing || household.flight.status === 'refuged', 400);
  const waiting = Boolean(household.flight.crossing) || household.flight.status === 'refuged';
  assert.ok(waiting, 'the family never reached a crossing or a refuge');
  const where = world.map.sites[household.flight.crossing?.siteId] || person.location;
  const flooded = waterAt(world, where) >= WATER_SHUT;
  const entry = offered();
  assert.ok(entry, 'the line was not even listed on the road');
  if (flooded) {
    // Dilue Harris at the Trinity: drift wood "as far as we could see", and the families in the bottom that night
    // "without fire or anything to eat". A flooded river is why they are waiting; it must not also be where they are fed.
    assert.equal(entry.can, false, 'a line went into a river that was over its banks');
    assert.match(entry.why, /over its banks|drift/);
  } else {
    assert.equal(entry.can, true, `the line was refused: ${entry.why}`);
    // It costs nothing: no powder and no coin, which is the whole point of it.
    household.resources = { ...household.resources, powder: 0, money: 0, food: 3 };
    assert.equal(offered().can, true, 'a family with no powder and no coin could not fish');
    // The family eats while the line is in, and since the owner's roll of 2026-09-22 it may be twenty people eating, so the
    // catch is measured against the same family left on the bank for the same ticks rather than against the food before.
    const twin = structuredClone(world);
    const started = world.tick;
    applyAction(world, household.id, { action: 'chore', entityId: person.id, chore: 'fish-road' });
    until(world, () => !person.chore, 60);
    assert.equal(person.chore, null, 'the line never came out of the water');
    while (twin.tick < world.tick) stepWorld(twin);
    assert.ok(world.tick > started);
    const without = twin.households[household.id].resources.food;
    assert.ok(without > 0, 'the family on the bank ran out of food, so the comparison below would understate the catch');
    // What a pair of hands brings out of the river is `ROAD_FISH_FOOD` by that person's own skill, as every produce is.
    assert.ok(household.resources.food >= without + ROAD_FISH_FOOD, `the food went to ${household.resources.food} with the line in and ${without} without`);
    assert.equal(household.resources.powder, 0, 'the line burned powder');
    assert.equal(household.resources.money, 0, 'the line cost coin');
    assert.ok(world.events.some(event => event.claimId === 'FIC-GONZ-178' && /out of the river at the camp/.test(event.text)),
      'the family was not told what came out of the river');
  }
  // And it is less than the same hours bring at the family's own creek: five thousand people are on the same bank.
  assert.ok(ROAD_FISH_FOOD < FORAGE.fish.food, 'the road fed a family as well as its own creek did');

  // The flood, held whichever way this class's own river happened to be running above. The weather of a day is a pure
  // function of the class and the day (sim/weather.mjs), so a day when this river is over its banks is looked for and the
  // clock is moved to it to *read* the offer - nothing is stepped and the minute is put back. Dilue Harris at the Trinity:
  // drift wood "as far as we could see", and the families in the bottom that night "without fire or anything to eat".
  const minute = world.minute, crossing = household.flight.crossing;
  // The river the family is waiting at, put at a crossing this class does run over its banks: the west is the driest of
  // the three countries and this class never floods the Colorado at La Grange, while the Brazos at San Felipe goes over
  // about one day in a hundred (measured over 200 classes, docs/WEATHER.md §10).
  const flood = world.map.sites['san-felipe'];
  let over = -1;
  for (let day = dayOf(world.minute); day < dayOf(world.minute) + 400 && over < 0; day++) {
    if (waterAt(world, flood, day) >= WATER_SHUT) over = day;
  }
  assert.ok(over > 0, 'this class never ran the Brazos over its banks in four hundred days');
  // A river merely **up** is still fished. The flight east happens in the wet spring, so a line that closed whenever the
  // water was high would be shut exactly when a family needs it; only a river over its banks stops it.
  let high = -1;
  for (let day = dayOf(world.minute); day < dayOf(world.minute) + 400 && high < 0; day++) {
    const level = waterAt(world, flood, day);
    if (level >= WATER_HIGH && level < WATER_SHUT) high = day;
  }
  assert.ok(high > 0, 'this class never ran the Brazos up without flooding it');
  household.flight.crossing = { siteId: 'san-felipe', until: world.minute + DAY };
  world.minute = high * DAY + 12 * 60;
  const up = offered();
  world.minute = over * DAY + 12 * 60;
  const shut = offered();
  world.minute = minute;
  household.flight.crossing = crossing;
  assert.equal(up.can, true, `a line was refused at a river that was merely up: ${up.why}`);
  assert.equal(shut.can, false, 'a line went into a river that was over its banks');
  assert.match(shut.why, /over its banks|drift/);
  validateWorld(world);
});

test('a family nobody plays puts a line in the river when it has neither powder nor coin', () => {
  const world = spring({ neighbours: true });
  // The director answers the order to leave for every family nobody plays, so the flight is its own doing here.
  const household = world.households['hh-1'];
  until(world, () => household.flight?.status === 'fled', 600);
  assert.equal(household.flight?.status, 'fled', 'the director never took the family out of Gonzales');
  household.resources = { ...household.resources, food: 0, powder: 0, money: 0 };
  // The director's road think sends one person after food a day (sim/neighbours.mjs): with no powder for the camp hunt and
  // no coin for the trade, the line is the only one of the three it can reach.
  let fished = false;
  for (let tick = 0; tick < 600 && !fished && world.status === 'running'; tick++) {
    stepWorld(world);
    fished ||= people(world, household).some(one => one.chore?.id === 'fish-road')
      || world.events.some(event => event.householdId === household.id && event.claimId === 'FIC-GONZ-178');
  }
  assert.ok(fished, 'a family with nothing was never sent to the water on the road east');
  validateWorld(world);
});
