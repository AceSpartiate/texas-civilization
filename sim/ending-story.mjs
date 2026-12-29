// The ending's words about a family's own spring, and the class's own debrief (docs/FLASHBACK.md §8; the design audit of
// 2026-09-28, docs/audits/2026-09-28-design.md S24, S25, S27). Kept apart from sim/ending.mjs, which reads these through three
// small calls, so the numbers there and the story here can each change without the other.
//
// - **S25, the flight said as it was.** Until now any family whose flight had ended at home read "They fled east in the spring,
//   and came home to a burned farm" - whether the farm burned or not - and every other read "They were told to leave". Now:
//   stayed or went, burned or standing, by whose hand, and where the family was when the class ended: home, on the road home,
//   camped at its refuge or still on the road east (triage 2026-09-29 2.9).
// - **S27, the war's prisoners named.** Somebody taken at San Patricio, Agua Dulce or Goliad was never named at the ending (the
//   Scrape's prisoners were). They are named now, with what the record says became of the men taken with them (`HIST-TEX-059`:
//   the San Patricio and Agua Dulce prisoners went to Matamoros). They are not weighed: a casualty of the war never changes the
//   number (sim/ending.mjs `PRISONER_WEIGHT`).
// - **S24, a debrief from this class's own story.** The fixed questions were all about October 1835 (three of them are now the
//   whole war's, and the one about the scoring is gone: triage 2026-09-29 2.8, sim/ending.mjs `DISCUSSION`). The class's own hooks
//   come first now: the widest gap between two families in hearing the same news, two neighbours who chose differently when
//   told to leave, and a family that sent somebody to the war beside one that sent nobody - named, and asked *why*, never who
//   was right.
import { householdName } from './family.mjs';
import { dateOf } from './clock.mjs';
import { happenings } from './flashback.mjs';
// The household goods carried or lost (owner, 2026-09-29, D9 (a)), in words (sim/flight-goods.mjs).
import { householdWords } from './flight-goods.mjs';

const DAY = 1440;
const day = (world, minute) => dateOf(world, minute).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const people = (world, household) => household.members.map(id => world.entities[id]).filter(entity => entity?.kind === 'person');

/**
 * The family's record of leaving its wagon in the road (sim/road.mjs `abandonWagon`, marked `road: 'wagon-left'`, `WAGON_LEFT`
 * there), or null: in the mud, with the army close behind, or to run from the soldiers. A class saved before 2026-10-02 has the
 * same sentence without the mark. Said in "Our story" and shown in the flashback (design audit M14, triage 2026-09-29 3.4); never
 * weighed - coin stays the score (docs/MONEY_AND_GLORY.md §3).
 */
export const wagonLeftEvent = (world, household) => (world.events || []).find(event => event.householdId === household.id && (event.road === 'wagon-left' || /^The family left the wagon and the ox where they stood/.test(event.text || ''))) || null;

/**
 * Who of the family died, and of what, said first in its story (2026-12-28, the game review): a family that had starved to the last
 * child was told only that it was "camped at Washington". Counted, not named, for the story goes up on the projector and a child who
 * died is never named there (sim/ending.mjs `unnamedOnProjector`). Null for a family that lost nobody.
 */
export function deathsLine(world, household) {
  const all = people(world, household), dead = all.filter(person => person.health?.condition === 'dead');
  if (!dead.length) return null;
  const starved = dead.filter(person => person.health.starved).length;
  // A class from before the sicknesses had names keeps only the record of it (sim/disease.mjs `die`).
  const died = new Set((world.events || []).filter(event => event.sickness === 'died').map(event => event.actorId));
  const sick = dead.filter(person => !person.health.starved && (person.health.disease || died.has(person.id))).length;
  const causes = [[starved, 'of hunger'], [sick, 'of sickness'], [dead.length - starved - sick, 'in the war']].filter(([n]) => n);
  const count = n => (n === 1 ? 'one' : String(n));
  const words = causes.length === 1 ? `${dead.length === 1 ? 'One' : dead.length} of the family died ${causes[0][1]}.`
    : `${dead.length} of the family died: ${causes.map(([n, how]) => `${count(n)} ${how}`).join(causes.length === 2 ? ' and ' : ', ')}.`;
  return dead.length === all.length ? `${words} Nobody was left alive at the end.` : words;
}

/** The spring, in one or two plain sentences: stayed or went, what became of the farm, and where the family was at the end. */
export function flightLine(world, household) {
  const flight = household.flight;
  if (!flight) return null;
  const burnedBy = flight.burnedBy?.hand === 'mexican' ? `soldiers of ${flight.burnedBy.name}` : 'the Texas army';
  const burned = Number.isFinite(flight.burned);
  const refuge = flight.refuge ? world.map.sites[flight.refuge]?.name : null;
  if (flight.status === 'ordered') return 'They were told to leave in the spring, and the class ended before they had decided.';
  if (flight.status === 'stayed') {
    // The foragers took a stayer's goods before they burned the farm (owner, 2026-09-29, D9 (c); sim/scrape.mjs `burnByForagers`).
    const taken = flight.burnedBy?.taken?.length ? ` They took everything in the house first: ${flight.burnedBy.taken.join(', ')}.` : '';
    // And the whole herd (owner, 2026-09-30: "Yes, all of it").
    const drove = flight.burnedBy?.drove ? ` They drove off the whole herd: ${flight.burnedBy.drove}.` : '';
    return burned
      ? `They were told to leave in the spring and stayed on the farm. On ${day(world, flight.burned)} ${burnedBy} burned it.${taken}${drove}`
      : 'They were told to leave in the spring and stayed on the farm. The Mexican army never came that way, and the house stands.';
  }
  // A family still on the road had not reached its refuge: it was making for it. One that went before any order, on the word it
  // had heard, is said so, with the crop it lost (owner, 2026-09-29, D9 (b); sim/early-word.mjs).
  const early = flight.early ? ` They went before any order came, on the word they had heard${flight.early.crop ? `, and lost the ${flight.early.crop} in the field` : ''}.` : '';
  // What they carried of their household goods, and what they left in the house to burn (D9 (a); sim/flight-goods.mjs).
  const carried = householdWords(flight.took);
  const leftToBurn = burned ? (flight.burnedBy?.lost || []).filter(words => !/^[\d.]+ (food|seed|cotton|powder)$/.test(words)) : [];
  const goods = `${carried ? ` They took ${carried} with them.` : ''}${leftToBurn.length ? ` ${leftToBurn.join(', ').replace(/^./, c => c.toUpperCase())} ${leftToBurn.length > 1 || /^\d/.test(leftToBurn[0]) ? 'were' : 'was'} left in the house, and burned with it.` : ''}`;
  // The wagon left in the road, and when (triage 2026-09-29 3.4).
  const wagonLeft = wagonLeftEvent(world, household);
  const leftIt = wagonLeft ? ` On ${day(world, wagonLeft.minute)} they left the wagon and the ox in the road and went on on foot, with only what they could carry.` : '';
  const went = `They fled east in the spring${refuge ? `, ${flight.status === 'fled' ? 'making for' : 'to'} ${refuge}` : ''}.${early}${goods}${leftIt}`;
  // Nobody answered the order in time, and the house burned as they went (sim/scrape.mjs `burnForSilence`, `FIC-GONZ-907`).
  const farm = burned && flight.burnedBy?.lapsed
    ? ` Nobody answered the order in time, and they left in a rush: ${burnedBy} burned the farm behind them, on ${day(world, flight.burned)}.`
    : burned
    ? ` While they were gone, ${burnedBy} burned the farm, on ${day(world, flight.burned)}.`
    : ' The farm they left was never burned.';
  // Where the family was when the class ended, by its own status (triage 2026-09-29 2.9): until this every family not yet home
  // read "on the road home", a family still going east and one camped at a refuge as much as one turned for home.
  // Nowhere, for a family with nobody left alive to be there (`deathsLine` has said so).
  const end = people(world, household).every(person => person.health?.condition === 'dead') ? ''
    : flight.status === 'home'
    ? burned ? ' They came home to the ashes.' : ' They came home to the house standing.'
    : flight.status === 'returning' ? ' When the class ended they were on the road home.'
    : flight.status === 'refuged' ? ` When the class ended they were camped at ${refuge || 'a refuge to the east'}.`
    : ' When the class ended they were still on the road east.';
  return `${went}${farm}${end}`;
}

/**
 * The spring in the Host's table, a few words a column (triage 2026-09-29 2.8): fled or stayed and where the family was at the
 * end, and whether the farm burned. `null` for a class that never reached the order to leave, so the page shows a dash.
 */
export function springWords(world, household) {
  const flight = household.flight;
  if (!flight) return Object.values(world.households).some(one => one.flight) ? { spring: 'Not told to leave', farm: 'Standing' } : null;
  const refuge = flight.refuge ? world.map.sites[flight.refuge]?.name : null;
  const spring = {
    ordered: 'Told to leave; had not decided',
    stayed: 'Stayed',
    fled: 'Fled; still on the road east',
    refuged: `Fled; camped at ${refuge || 'a refuge'}`,
    returning: 'Fled; on the road home',
    home: 'Fled; home again',
  }[flight.status] || flight.status;
  // A family with nobody left alive is nowhere at the end, as its own page says (`flightLine`): the Host's table had one that had died
  // to the last person "still on the road east" (2026-12-29).
  if (['fled', 'refuged', 'returning', 'home'].includes(flight.status) && people(world, household).every(person => person.health?.condition === 'dead')) return { spring: 'Fled; nobody lived to the end', farm: Number.isFinite(flight.burned) ? `Burned ${day(world, flight.burned)}` : 'Standing' };
  return { spring, farm: Number.isFinite(flight.burned) ? `Burned ${day(world, flight.burned)}` : 'Standing' };
}

/** The line for a family that sent nobody: it stayed with the land, or - in the spring - did not. */
export function nobodyWentLine(household) {
  return ['fled', 'refuged', 'returning', 'home'].includes(household.flight?.status)
    ? 'Nobody from the family went to Gonzales or to the army.'
    : 'Nobody from the family went to Gonzales or to the army. They stayed with the land.';
}

/** Where the record puts the war's prisoners, by the fight they were taken in. `HIST-TEX-059`; `HIST-TEX-064` for Goliad. */
const TAKEN_AT = Object.freeze([
  { match: /San Patricio/, where: 'San Patricio', after: 'The men taken there were marched to Matamoros.' },
  { match: /Agua Dulce/, where: 'Agua Dulce Creek', after: 'The men taken there were marched to Matamoros.' },
  { match: /Goliad|Coleto|Fannin/, where: 'Goliad', after: 'A few of Fannin\'s men were kept alive as workmen and marched to Matamoros.' },
]);
/**
 * The family's people held by the Mexican army as prisoners of the war (the army's `service.status` 'captured'), each named
 * with where and what the record says of the men taken with them. The Scrape's prisoners are sim/ending.mjs `scrapePrisoners`.
 */
export function warPrisoners(world, household) {
  return people(world, household).filter(person => person.health?.condition === 'captured' && person.service?.status === 'captured').map(person => {
    const said = [...world.events].reverse().find(event => event.actorId === person.id && /prisoner/i.test(event.text || ''));
    const place = TAKEN_AT.find(one => one.match.test(said?.text || ''));
    return { personId: person.id, name: person.name, where: place?.where || null, text: `${person.name} was taken prisoner by the Mexican army${place ? ` at ${place.where}` : ''}${said ? ` on ${day(world, said.minute)}` : ''}, and was still a prisoner when the class ended.${place ? ` ${place.after}` : ''}` };
  });
}

/** Two questions for the family itself, from its own story: when the news came, and what the spring cost. */
export function familyQuestions(world, household) {
  const questions = [];
  // The news the class waited longest on, dated as it really happened (sim/flashback.mjs `happenings`, the fog lifted).
  const fall = happenings(world, household.id).find(one => one.topicId === 'alamo-fall');
  if (fall && Number.isFinite(fall.heardMinute)) {
    const late = Math.round((fall.heardMinute - fall.minute) / DAY);
    if (late > 1) questions.push(`Your family heard that the Alamo had fallen ${late} days after it happened. What would you have done differently if you had known sooner?`);
  }
  if (household.flight?.status === 'stayed') questions.push('Your family stayed when it was told to leave. What made staying seem like the better choice at the time?');
  else if (household.flight?.leftMinute) questions.push('What did your family leave behind when it fled, and why those things?');
  if (!questions.length) questions.push('Which moment in your family\'s story would you change, and what do you think would have happened instead?');
  return questions;
}

/**
 * A played family, by its name, for the class's own hooks: a family nobody played is not named on the projector. A played family
 * whose student was away at the end is still theirs and still in the story (owner, 2026-09-29: "Any played family"; triage 1.4).
 */
const namedFamilies = world => Object.values(world.households).filter(household => household.played);

/** Questions for the class from what happened in it, named, each asking why. At most three; none when nothing fits. */
export function classHooks(world) {
  const families = namedFamilies(world);
  const hooks = [];
  // The widest gap in hearing the same news. Since 2026-09-29 the spring's word goes by express, settlement by settlement
  // (sim/expresses.mjs, docs/COLONIES.md §5.4c), so the Alamo, Goliad and San Jacinto reach families days apart as the cannon
  // did. When a family heard is the first line its journal has of it - a rumour counts - not the last, firmer account.
  const TOPICS = ['cannon-request', 'alamo-fall', 'goliad-massacre', 'san-jacinto'];
  const first = new Map();
  for (const event of world.events || []) if (event.type === 'information' && TOPICS.includes(event.topicId) && !first.has(`${event.householdId}:${event.topicId}`)) first.set(`${event.householdId}:${event.topicId}`, event.minute);
  let widest = null;
  for (const topic of TOPICS) {
    const when = families.map(household => ({ household, minute: first.get(`${household.id}:${topic}`) ?? world.knowledge?.households?.[household.id]?.[topic]?.receivedMinute })).filter(one => Number.isFinite(one.minute)).sort((a, b) => a.minute - b.minute);
    if (when.length < 2) continue;
    const gap = when.at(-1).minute - when[0].minute;
    if (!widest || gap > widest.gap) widest = { topic, gap, first: when[0], last: when.at(-1) };
  }
  const NEWS = { 'cannon-request': 'that soldiers had come for the cannon at Gonzales', 'alamo-fall': 'that the Alamo had fallen', 'goliad-massacre': 'what had happened to Fannin\'s men at Goliad', 'san-jacinto': 'of San Jacinto' };
  if (widest && widest.gap >= DAY) hooks.push(`${householdName(world, widest.first.household)} heard ${NEWS[widest.topic]} on ${day(world, widest.first.minute)}; ${householdName(world, widest.last.household)} not until ${day(world, widest.last.minute)}. Why did the same news reach them so far apart, and what did each do in between?`);
  // Two neighbours who chose differently when told to leave.
  const went = families.filter(household => household.flight?.leftMinute), stayed = families.filter(household => household.flight?.status === 'stayed');
  const pair = stayed.map(one => [one, went.find(other => other.settlementId === one.settlementId) || went[0]]).find(([, other]) => other);
  if (pair) hooks.push(`${householdName(world, pair[1])} fled east when told to leave; ${householdName(world, pair[0])} stayed. What did each know, and what did each risk?`);
  // A family that sent somebody to the war beside one that sent nobody.
  const sent = families.filter(household => Object.keys(world.glory?.[household.id]?.awards || {}).some(key => /^(gonzales|gathering|concepcion|grass-fight|bexar-storming|enlistment|alamo|san-patricio|agua-dulce|coleto|goliad|san-jacinto|houston-camp):/.test(key)));
  const none = families.filter(household => !sent.includes(household));
  if (sent.length && none.length) hooks.push(`${householdName(world, sent[0])} sent somebody to the war; ${householdName(world, none[0])} sent nobody. How did that choice change what happened at home?`);
  // A family's name can begin "the Springwright family": a question on the projector begins with a capital (found by
  // npm run test:ending-spring, 2026-09-29).
  return hooks.map(hook => hook.charAt(0).toUpperCase() + hook.slice(1));
}
