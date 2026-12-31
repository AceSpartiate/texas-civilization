// Settling in: the families arrive, and camp by the wagon until there is a roof.
//
// docs/SETTLING_IN.md §4, step 2. The owner's words: "players should arrive at their farm in
// their wagons." So a new class begins with nobody at a homestead. Every family - its people,
// its ox, its horse and its wagon - is on its own track at dawn on September 28, at the fork
// where that track leaves the road, and travels in at the wagon's pace like any other journey.
// The party came up the road together (`FIC-GONZ-024`); the class begins as each family turns
// off towards its own land.
//
// There is no house on the land when they get there. Until a house has a roof the family
// camps by the wagon, and the camp costs a little and only a little: rest mends more slowly
// at the camp, and food left out keeps worse. That is all. This is peace, and a family is not
// meant to suffer for having arrived.
//
// A class saved before arrivals has no `arriving` marker and no `improvements.cabin`, which
// reads as the cabin that always stood (`improvementsOf`). It is housed, it camps nowhere,
// and it plays as it did - no save version moved.
import { eachFamily } from './parts.mjs';
import { holdingOf, holdingWords } from './grants.mjs';
import { record } from './events.mjs';
import { findPath } from './geography.mjs';
import { improvementsOf, setImprovement } from './improvements.mjs';
import { WAGON_SPEED } from './travel.mjs';
import { onRealLand, paceOf } from './ground.mjs';
import { loadSentence, wagonsOf } from './wagon.mjs';
import { drawnVehicles, riddenHorses, setOut } from './company.mjs';
import { BABY_UNDER } from './furniture.mjs';
import { CABIN_PEOPLE, PERSON_MILES } from './house-footprint.mjs';
import { yardLayout } from './yard-layout.mjs';

/**
 * How much of the usual rest a person gets lying out by the wagon at their own land.
 *
 * Invented (`FIC-GONZ-024`), and stated on the family's land line. Two-thirds: enough to
 * notice after a long walk, too little to keep anybody from working.
 */
export const CAMP_REST_SHARE = 2 / 3;
/**
 * What share of the family's food spoils in a day with no roof over the stores.
 *
 * Invented (`FIC-GONZ-024`), stated on the family's land line. Three in a hundred: about half
 * a day's eating for a family of four across the whole Gonzales afternoon.
 * ceiling: only food spoils. Powder and seed ride dry under the wagon cover; damp powder is a
 * question for the weather, which docs/SETTLING_IN.md leaves for later.
 */
export const CAMP_SPOILAGE_PER_DAY = 0.03;

/** Whether this family has a roof over it. A class saved before arrivals always has. */
export const housed = household => improvementsOf(household).cabin === 'sound';

/**
 * Where the family's tent stands: west of the house and a little before it, clear of the house, the camp, the woodpile, the beasts,
 * the field, the lane and the water (sim/yard-layout.mjs, owner 2026-10-13: "garden and logs for example conflict with roads and the
 * tent"). Until 2026-10-13 a fixed 0.088 mile west of the mark, whatever stood there - the woodpile was drawn over it, and a house
 * placed against the mark over both. It moves only when the land under it changes: a house planned over it, a plot cleared there.
 */
export function tentPoint(world, household) {
  const site = world.map.sites[household.homeSiteId];
  if (!site) return null;
  const laid = yardLayout(world, { ...household, improvements: { ...household.improvements, cabin: 'none' } });
  if (laid?.tent) return laid.tent;
  const r4 = value => Math.round(value * 10000) / 10000;
  return { x: r4(site.x - 1.4 * CABIN_PEOPLE * PERSON_MILES), y: r4(site.y + 0.3 * CABIN_PEOPLE * PERSON_MILES) };
}

/**
 * The tent goes up as the family makes camp on its land (owner, 2026-10-03, by multiple choice: "Automatic on arrival"; sim/shelter.mjs,
 * docs/SETTLING_IN.md §4c, `FIC-GONZ-1091`): the wagon sheet over a ridge pole, somewhere dry until the house has a roof. Not while the
 * family still stands at the surveyor's mark choosing where the house goes - the camp moves with the wagon to the chosen site, and the
 * tent goes up there - and never where there is a roof already. True when it went up.
 */
export function pitchTent(world, household) {
  if (household.tent || housed(household) || household.choosingSite) return false;
  const at = tentPoint(world, household);
  if (!at) return false;
  household.tent = { x: at.x, y: at.y, minute: world.minute };
  return true;
}

/** The fork where this family's own track leaves the road, which is where it begins. */
export function forkOf(world, household) {
  return Object.values(world.map.routes).find(route => route.to === household.homeSiteId)?.from ?? null;
}

/**
 * Where a baby is set down as the family comes in: beside its mother, or whoever is the eldest woman, or the eldest. A family stands about its land
 * in the order of its ages, so the baby lay alone at the end of the row, a third of a mile from the tent in a large one, and slept there
 * (seen 2026-12-31). Null for anybody who can walk.
 */
function besideWhom(world, household, entity) {
  if (entity.kind !== 'person' || !(entity.age < BABY_UNDER)) return null;
  const others = household.members.map(id => world.entities[id]).filter(one => one && one.id !== entity.id && one.age >= 10);
  const babies = household.members.filter(id => world.entities[id]?.age < BABY_UNDER);
  const who = others.find(one => entity.kin?.parents?.includes(one.id) && one.kin?.role === 'mother') || others.find(one => one.kin?.role === 'mother')
    || others.find(one => entity.kin?.parents?.includes(one.id)) || others.sort((a, b) => b.age - a.age)[0];
  const at = who?.travel?.purpose === 'arrive' ? who.travel.settle : who?.location;
  // ceiling: beside where she first stands; she goes about her work and the baby stays by the place, as a baby at home always has.
  return at ? { x: Math.round((at.x + 0.003 + 0.004 * babies.indexOf(entity.id)) * 10000) / 10000, y: Math.round((at.y + 0.002) * 10000) / 10000 } : null;
}
/**
 * The whole family on its own track, not yet moving: the start of a new class.
 *
 * Every member and every piece of property gets the same journey at the wagon's pace, so the
 * family arrives together - nobody walks ahead of the ox, and the horse is led (or, since 2026-09-25, ridden: sim/company.mjs). Where each one
 * was standing in the yard, and what each was going to do, go with them as `settle`, so the
 * family ends up standing about its own land as a family always has.
 *
 * Called again after the family is rolled: anybody already on the road keeps their place, and
 * only the new people are put beside them.
 */
export function putOnTheRoad(world, household, only = null) {
  const fork = forkOf(world, household);
  const path = fork && findPath(world.map, fork, household.homeSiteId);
  if (!path) throw new Error(`No track in to ${household.homeSiteId}`);
  // A family with no vehicle (sim/means.mjs, the band that is hard up; owner, 2026-09-25: "it should be possible to start with no
  // wagon") walks the road in, over the ground as a walker goes it (sim/ground.mjs `paceOf`), at the pace of its slowest walker
  // (sim/company.mjs); whoever of it is already at the fork is turned to walking too. The ox walks with them under its packs.
  // ceiling: the ox under packs keeps the walkers' pace, as the family's oxen do in the flight on foot (sim/scrape.mjs); a pack ox
  // of the record would set a slower one.
  const walking = household.means?.afoot === true && !wagonsOf(world, household).length;
  const mode = walking ? 'foot' : 'wagon';
  const pace = paceOf(path.points, path.ground, mode);
  // `only`: just these of the family - the wagons and oxen its means brought (sim/means.mjs) - and nobody else's journey touched.
  for (const id of only || [...household.members, ...household.property]) {
    const entity = world.entities[id];
    if (entity.travel?.purpose === 'arrive') {
      if (walking && entity.travel.progress === 0 && entity.travel.mode !== 'foot') {
        entity.travel.mode = 'foot';
        if (pace.length) entity.travel.pace = pace.map(run => [...run]); else delete entity.travel.pace;
      }
      continue;
    }
    const by = besideWhom(world, household, entity);
    const settle = { x: by?.x ?? entity.location.x, y: by?.y ?? entity.location.y, ...(entity.kind === 'person' && { task: entity.task }) };
    entity.travel = { from: fork, to: household.homeSiteId, points: path.points.map(point => ({ ...point })), progress: 0, distance: path.distance, speed: WAGON_SPEED, mode, purpose: 'arrive', silent: true, settle, ...(pace.length && { pace: pace.map(run => [...run]) }) };
    entity.location = { ...path.points[0], siteId: null };
    if (entity.kind === 'person') entity.task = 'travel';
  }
  household.arriving = true;
  seatTheCompany(world, household);
}
/**
 * Who rides and who walks on the road in, and the pace they all go at (sim/company.mjs; owner, 2026-09-25), in a class made since
 * the means were rolled. Everybody still at the fork is seated again - a family rolled, or given more wagons, is one company - and
 * everything of the family on the road in goes at the company's pace. A class made before goes at the ox's pace with nobody seated.
 */
export function seatTheCompany(world, household) {
  if (!world.meansRoll) return;
  const movers = [...household.members, ...household.property].map(id => world.entities[id]).filter(entity => entity?.travel?.purpose === 'arrive' && entity.travel.progress === 0);
  if (!movers.length) return;
  setOut(movers, drawnVehicles(movers), entity => entity.travel, riddenHorses(world, movers), world);
}

/**
 * A new class: every family on the road, and no house on any land.
 *
 * Only a class the directors marked as starting on the families' arrival (`director.arrival`).
 */
export function beginArrivals(world) {
  if (!world.director?.arrival) return;
  for (const household of Object.values(world.households)) {
    setImprovement(world, household, 'cabin', 'none');
    putOnTheRoad(world, household);
    // On the real land the wagon comes in to the surveyor's mark and the family chooses where the house goes (sim/homesite.mjs).
    if (onRealLand(world)) household.choosingSite = true;
    // The wagons come in with what the family packed (sim/wagon.mjs), and are unloaded at the land.
    if (household.load?.length) for (const wagon of wagonsOf(world, household)) wagon.laden = true;
    // The founding line was written for a family that already lived here. Nothing has happened
    // in this class yet, so it is corrected in place rather than contradicted by a second one.
    sayTheArrival(world, household);
  }
}
/**
 * The founding line of a family on the road in, corrected in place: said at the start of a new class, and said again when the
 * family is rolled and fitted out with more wagons (sim/world.mjs `rollFamily`), before anything else has happened to it.
 */
export function sayTheArrival(world, household) {
  const founding = world.events.find(event => event.type === 'household-founded' && event.householdId === household.id);
  if (founding) Object.assign(founding, {
    claimId: 'FIC-GONZ-024',
    text: `Dawn on September 28, 1835. Your family has turned off the road${household.settlementId ? ` near ${world.map.sites[household.settlementId].name}` : ''} with ${teamWords(world, household)}, towards land of its own.`,
  });
}

/**
 * What the family comes in with, as the founding line says it: "the wagon, the ox and the horse", or for a family fitted out
 * with more (sim/beasts.mjs `fitOut`) "its two wagons, an ox to each, and the horse".
 */
export function teamWords(world, household) {
  const wagons = wagonsOf(world, household).length;
  // A family with no vehicle at all (sim/means.mjs) walks in, the ox under packs.
  if (!wagons && household.means?.afoot) return 'the ox under packs and the horse, on foot';
  // A family of the poorest means comes with a cart (sim/means.mjs).
  if (wagons === 1 && wagonsOf(world, household)[0].cart) return `the ${wagonsOf(world, household)[0].style === 'carreta' ? 'carreta' : 'cart'}, the ox and the horse`;
  if (wagons < 2) return 'the wagon, the ox and the horse';
  return `its ${NUMBER_WORDS[wagons] || wagons} wagons, an ox to each, and the horse`;
}
const NUMBER_WORDS = Object.freeze({ 2: 'two', 3: 'three', 4: 'four' });

/** Where a family with no roof camps, in the arrival's words: by the wagon, or by its packs for a family that came with none. */
const campWord = (world, household) => (household.means?.afoot && !wagonsOf(world, household).length ? 'by their packs' : 'by the wagon');

/** Whether anybody or anything of this family is still on the road in. */
const stillArriving = (world, household) =>
  [...household.members, ...household.property].some(id => world.entities[id]?.travel?.purpose === 'arrive');

/**
 * A family that has all come in off the road has arrived, and its record says so once.
 *
 * Run after travel each tick. The people themselves arrive silently - six "arrived at" lines
 * and three more for the beasts would bury the one line that matters.
 */
export function advanceArrivals(world) {
  for (const household of eachFamily(world, 'advanceArrivals')) {
    if (!household.arriving || stillArriving(world, household)) continue;
    delete household.arriving;
    // The wagon drawn over to the site the family chose: said once, and not as a second arrival on the land.
    if (household.site && world.events.some(event => event.type === 'site-chosen' && event.householdId === household.id)
      && !world.events.some(event => event.type === 'arrival' && event.householdId === household.id && event.purpose === 'site')) {
      const tent = pitchTent(world, household) ? ' and puts up the tent' : '';
      record(world, 'arrival', { householdId: household.id, importance: 2, destination: household.homeSiteId, purpose: 'site', claimId: 'FIC-GONZ-026', text: household.means?.afoot && !wagonsOf(world, household).length ? (housed(household) ? 'The packs are carried up to the house.' : `The packs are carried over to where the house will stand, and the family makes camp there${tent}.`) : housed(household) ? 'The wagon is drawn up at the house.' : `The wagon is drawn up where the house will stand, and the family makes camp beside it${tent}.` });
      continue;
    }
    const tent = pitchTent(world, household);
    record(world, 'arrival', {
      householdId: household.id, importance: 2, destination: household.homeSiteId, purpose: 'arrive', claimId: 'FIC-GONZ-024',
      // What the wagon brought is said once, here, and not every time it was repacked in the lobby.
      text: [
        housed(household) ? 'The family has reached its own land.' : `The family has reached its own land. There is no house yet, so they camp ${campWord(world, household)}${tent ? ' and put up the tent' : ''}.`,
        ...(household.load ? [loadSentence(household.load)] : []),
        // The food carried on foot beside the vehicles (sim/means.mjs `ARRIVAL_DAYS`), said once with what was unloaded.
        ...(household.packs?.food ? [household.means?.afoot ? `They carried ${household.packs.food} food on their backs, in sacks and bundles, and the ox carried the rest.` : `They carried ${household.packs.food} food more on foot, in sacks and bundles.`] : []),
        ...(household.stock ? [`The cattle and hogs come in behind the ${household.means?.afoot ? 'family' : wagonsOf(world, household).length > 1 ? 'wagons' : 'wagon'}.`] : []),
        holdingWords(holdingOf(world, household)),
        ...(household.choosingSite ? [household.means?.afoot ? "The family stands at the surveyor's mark. Choose where the house will stand." : "The wagon stands at the surveyor's mark. Choose where the house will stand."] : []),
      ].join(' '),
    });
  }
}

/**
 * What the family's shelter is and what it costs them, for their own land line.
 *
 * The camp's effects are stated in numbers on the family's own panel - `FIC-GONZ-008`, a
 * cost a student can see rather than one they discover.
 */
export function shelterProjection(household) {
  return {
    shelter: housed(household) ? 'house' : 'camp',
    ...(household.arriving && { arriving: true }),
    ...(!housed(household) && { camp: { restShare: CAMP_REST_SHARE, spoilagePerDay: CAMP_SPOILAGE_PER_DAY } }),
  };
}
