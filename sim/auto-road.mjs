// Auto on the road east: off, and said so (owner, 2026-12-30, asked what Auto should do there: "Turn it off and say so"; docs/SCRAPE.md §22,
// `FIC-GONZ-1255`). Until then the switch stayed lit and did nothing: every task auto repeats is work at the farm, so a family whose student
// trusted it walked east finding no food at all. The student must act; auto never keeps a family alive by itself (docs/HUNGER.md §12).
//
//   - whoever sets out with the family goes off auto as it leaves, and the family is told once who (`roadAutoOff`);
//   - nobody with it can be put on auto until it is home (`roadAutoRefusal`), and somebody who joins it on auto goes off it there;
//   - when the food is down to a few days, it is said plainly and once (`warnFood`), with what can be done about it.
//
// A man serving with the army away from the family keeps his switch: it is his camp's work, not the road's (sim/camp.mjs).
import { record } from './events.mjs';
import { listWords } from './family.mjs';

const ON_ROAD = Object.freeze(['fled', 'refuged', 'returning']);
/** Whether the family is on the road: gone east, camped at its refuge, or on the way home. */
export const familyOnRoad = household => ON_ROAD.includes(household?.flight?.status);
/** Whether this person is with the family there: travelling with it, or camped where it is camped. */
export const withFamilyOnRoad = (household, person) => familyOnRoad(household) && person?.service?.status !== 'serving'
  && (['flee', 'return'].includes(person.travel?.purpose) || (household.flight.status === 'refuged' && !person.travel && person.location?.siteId === household.flight.refuge));
/** Why nobody can be put on auto there, or null. */
export const roadAutoRefusal = (household, person) => withFamilyOnRoad(household, person)
  ? 'Auto is off until the family is home. On the road you choose every job and answer every question.' : null;

const switchOff = person => { delete person.auto; delete person.childAuto; if (person.order) delete person.order.held; };
/** Everybody of these who is on auto goes off it, said once in one line. */
export function roadAutoOff(world, household, goers) {
  const on = goers.filter(person => person?.kind === 'person' && person.auto);
  if (!on.length) return false;
  for (const person of on) switchOff(person);
  record(world, 'consequence', { householdId: household.id, importance: 3, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-1255',
    text: `Auto is off for ${listWords(on.map(person => person.name))} until the family is home. On the road nobody finds food or answers questions alone: you choose each job. Watch the food.` });
  return true;
}

/** The days of food left at which a family on the road is warned, and the days it must be back over before it can be warned again. */
export const FOOD_WARN_DAYS = 3, FOOD_SAFE_DAYS = 6;
/** Once as the food runs low on the road, what is left and what can be done. `days` is what the store lasts at the family's eating. */
export function warnFood(world, household, days) {
  const flight = household.flight;
  if (!household.played || household.absent || !familyOnRoad(household) || !Number.isFinite(days)) return false;
  if (days > FOOD_SAFE_DAYS) { delete flight.foodWarned; return false; }
  if (days > FOOD_WARN_DAYS || flight.foodWarned) return false;
  flight.foodWarned = true;
  const left = Math.floor(days);
  record(world, 'consequence', { householdId: household.id, importance: 3, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-1255',
    text: `${left < 1 ? 'The food will be gone in less than a day' : `The family has food for about ${left} more ${left === 1 ? 'day' : 'days'}`}. Send somebody to hunt from the camp, fish at a river, or buy food where other families are camped. Nobody will do it unless you say so.` });
  return true;
}
