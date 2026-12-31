// What a family is told as it makes ready to go east, and on the road (docs/SCRAPE.md §22; the study of 2026-12-30, owner: "I like all
// eight of your suggestions"). Four things nobody could see before:
//
//   - how long its food lasts against how long the road may take (`tripTo`, `eatsADay`): the leaving panel opened on San Felipe, the
//     nearest town and one the war burns, and said nothing of the days;
//   - what kind of place each choice is (`PLACE_NOTES`), and which places are put first (`choicesFor`). None is chosen for the student;
//   - who and what is away and would be left (`awayFor`): the wagon in town with the father, most of all;
//   - which way the Mexican columns the family has heard of are marching, and whether that way comes near its farm (`columnClue`;
//     owner, 2026-12-30, on staying home far from the armies: "Safe, with a clue"). From the family's own knowledge only: a column
//     nobody has told it of is never named, and it is never told whether its farm is one that burns.
import { COLUMNS, clockOf } from './advance.mjs';
import { eatenADay } from './family.mjs';
import { findWay } from './ways.mjs';
import { FIRM } from './early-word.mjs';

const DAY = 1440;
/**
 * Miles a day on the road east in the spring of 1836, least and most, and the days one flooded river costs. Measured on 22 flights of
 * the test class (2026-12-30): a wagon made 6.6 to 16 miles a day less its rivers, walkers 20 to 21; a river held a family about three
 * quarters of a day. The slow end is what the panel's food is judged by, so a family that is told it has enough has enough.
 */
export const MILES_A_DAY = Object.freeze({ wagon: Object.freeze([6.5, 14]), foot: Object.freeze([14, 21]) });
export const RIVER_DAYS = 0.75;
/** Across country the road is rougher and slower (sim/flight-route.mjs): the page's words say so, and the days are the road's. */

/** What is said of each refuge, in plain words, from what anybody in Texas knew of the country (`FIC-GONZ-1253`). */
export const PLACE_NOTES = Object.freeze({
  'san-felipe': 'The biggest town near, on the main road east. An army marching east would use the same road.',
  washington: 'A small town up the Brazos River, north of the main road.',
  lynchburg: 'A ferry on the San Jacinto River near the coast, past the town of Harrisburg.',
  liberty: 'A town past the Trinity River. The river would be between the family and the army.',
  nacogdoches: 'An old town far to the northeast, close to the United States.',
});
/** At most this many places are shown first; the rest are in the list under them. */
export const PLACES_SHOWN = 4;

/** The days a road of so many miles may take, least and most, with so many rivers to wait at. */
export function tripDays(miles, rivers, mode) {
  const [slow, fast] = MILES_A_DAY[mode === 'wagon' ? 'wagon' : 'foot'];
  return [Math.max(1, Math.round(miles / fast + rivers * RIVER_DAYS)), Math.max(1, Math.ceil(miles / slow + rivers * RIVER_DAYS))];
}

// A road is found by searching the whole map, and the card is made for every family every tick: kept by the map it was found on.
// The way east does not turn on the day (the flight waits at the rivers itself, `ferries: false`), only on the farm, the place and the mode.
const kept = new WeakMap();
/** The road from the family's farm to a place: its miles, its rivers and the days it may take, or null where there is none. */
export function tripTo(world, household, siteId, mode, crossings) {
  let trips = kept.get(world.map);
  if (!trips) kept.set(world.map, trips = new Map());
  const home = world.map.sites[household.homeSiteId], key = `${household.homeSiteId}:${home?.x}:${home?.y}:${siteId}:${mode}`;
  if (!trips.has(key)) {
    const path = findWay(world, household.homeSiteId, siteId, mode, { ferries: false });
    trips.set(key, path ? { miles: Math.round(path.distance), rivers: crossings(world, path).length } : null);
  }
  const trip = trips.get(key);
  return trip && { ...trip, days: tripDays(trip.miles, trip.rivers, mode) };
}

/** The refuges of the card with their notes and days, nearest first, and which of them are shown first (`first`). */
export function choicesFor(world, household, refuges, mode, crossings) {
  const all = refuges.map(one => ({ ...one, ...(PLACE_NOTES[one.id] && { note: PLACE_NOTES[one.id] }), ...(() => { const trip = tripTo(world, household, one.id, mode, crossings); return trip ? { road: trip.miles, rivers: trip.rivers, days: trip.days } : {}; })() }))
    .sort((a, b) => (a.road ?? a.miles) - (b.road ?? b.miles));
  // With more than can be shown, the nearest and the furthest are always among them, and Lynch's ferry is the one left to the list.
  const spare = all.length > PLACES_SHOWN ? all.filter(one => one.id === 'lynchburg') : [];
  return all.map(one => (spare.includes(one) ? one : { ...one, first: true }));
}

/** What everybody who would go eats in a day. */
export const eatsADay = (world, goers) => Math.round(eatenADay(world, goers) * 100) / 100;

/** Who of the family is not at home, and whether a wagon or the beasts to draw it are away: said before the family goes without them. */
export function awayFor(world, household, { people, beasts, goers }) {
  const placeOf = entity => world.map.sites[entity.travel?.to ?? entity.location?.siteId]?.name || null;
  const away = people.filter(person => !['dead', 'captured'].includes(person.health?.condition) && !goers.includes(person))
    .map(person => ({ name: person.name, ...(person.service?.status === 'serving' ? { army: true } : placeOf(person) && { place: placeOf(person) }) }));
  const wagon = beasts.find(beast => beast.kind === 'wagon' && (beast.travel || beast.location?.siteId !== household.homeSiteId));
  const holder = wagon && world.entities[wagon.borrowedBy];
  return { ...(away.length && { away }), ...(wagon && { wagonAway: { name: wagon.cart ? 'cart' : wagon.carreta ? 'carreta' : 'wagon', ...(placeOf(wagon) && { place: placeOf(wagon) }), ...(holder && { by: holder.name }) } }) };
}

// ------------------------------------------------------------------------------------------------ which way the army is marching

const POINTS_OF_COMPASS = ['east', 'southeast', 'south', 'southwest', 'west', 'northwest', 'north', 'northeast'];
/** The compass word for a way across the map, whose x runs east and y runs south. */
export const compass = (dx, dy) => POINTS_OF_COMPASS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
/** Within this many miles of the way a column is marching, that way "comes near" the farm. */
export const NEAR_WAY_MILES = 25;
/** Further ahead of a column than this, its way today says nothing of the farm: it is only far off. */
export const FAR_MILES = 80;
const pointOf = (world, stop) => stop.point || world.map.sites[stop.siteId] || null;

/**
 * The last the family has heard of the Mexican columns, and what it means for its farm: `{ name, place, miles, from, going, way }`, or
 * null while it has heard of none. `way` is 'near' when the way the column was going comes within `NEAR_WAY_MILES` of the farm ahead of
 * it, 'past' when it goes by further off, and 'away' when it leads away. The heading is the one anybody watching it leave would tell:
 * from the place it was at to the next it went to. It can turn; the words say so (`clueWords`).
 */
export function columnClue(world, household) {
  const known = world.knowledge?.households?.[household.id], home = world.map.sites[household.homeSiteId];
  if (!known || !home) return null;
  let last = null;
  for (const column of COLUMNS) {
    if (column.retreat) continue;
    column.path.forEach((stop, index) => {
      const report = stop.topic && known[`column:${stop.topic}`];
      if (!report || !FIRM.includes(report.status) || stop.retreat) return;
      if (!last || stop.minute > last.stop.minute) last = { column, stop, index };
    });
  }
  if (!last) return null;
  const at = pointOf(world, last.stop);
  if (!at) return null;
  const next = last.column.path.slice(last.index + 1).map(stop => pointOf(world, stop)).find(point => point && Math.hypot(point.x - at.x, point.y - at.y) > 1);
  const dx = home.x - at.x, dy = home.y - at.y, miles = Math.round(Math.hypot(dx, dy));
  const clue = { name: last.column.name, place: last.stop.name || world.map.sites[last.stop.siteId]?.name || null, miles, from: compass(-dx, -dy), daysOld: Math.max(0, Math.floor((world.minute - (last.stop.minute + clockOf(world))) / DAY)) };
  if (!next) return { ...clue, way: miles <= NEAR_WAY_MILES ? 'near' : 'still' };
  const length = Math.hypot(next.x - at.x, next.y - at.y), ux = (next.x - at.x) / length, uy = (next.y - at.y) / length;
  const ahead = dx * ux + dy * uy, aside = Math.abs(dx * uy - dy * ux);
  return { ...clue, going: compass(ux, uy), way: miles <= NEAR_WAY_MILES ? 'near' : ahead > FAR_MILES ? 'far' : ahead > 0 ? (aside <= NEAR_WAY_MILES ? 'near' : 'past') : 'away', ...(ahead > 0 && aside > NEAR_WAY_MILES && { aside: Math.round(aside) }) };
}

/** The clue in a sentence or two a seventh grader can use. */
export function clueWords(clue) {
  if (!clue) return 'The family has not heard where the Mexican army is.';
  const age = clue.daysOld > 1 ? `${clue.daysOld} days ago` : clue.daysOld === 1 ? 'yesterday' : 'today';
  const where = `The last the family heard, ${age}, ${clue.name} was ${clue.place ? `at ${clue.place}` : 'on the road'}, ${clue.miles < 2 ? 'close by' : `about ${clue.miles} miles ${clue.from} of this farm`}${clue.going ? `, marching ${clue.going}` : ''}.`;
  const means = { near: 'That way comes close to this farm.', past: `If it keeps on that way it will pass about ${clue.aside} miles from this farm.`, away: 'That way leads away from this farm.', still: 'It was camped there.', far: 'It is still a long way off.' }[clue.way];
  return `${where} ${means} Armies can turn.`;
}
