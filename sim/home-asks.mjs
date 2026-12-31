// What the family is asked at home: the winter's news put as questions, and one question in each long quiet stretch (owner,
// 2026-12-28, "Do 1-6 in order", the fifth group of the review of that day; docs/HOME_QUESTIONS.md; `FIC-GONZ-1242`, `-1243`).
//
// Measured before this (the review, thirty-two classes): the second class period put no question to a family from end to end,
// about fifty minutes, and a family that sent nobody to the war had a stretch of forty to fifty-five minutes in the first and the
// third with nothing asked of it but by riders. Houston's offer of land, the election and Travis's letter were news that rode past;
// the work they open was in the work list, and nobody said so.
//
// **The winter's three** come from what the family has heard, never before it (sim/winter.mjs `winterWordHeard`):
// - `land-offer`: Houston's call (`HIST-TEX-048`). A man who may fight goes to enlist, or nobody does.
// - `vote`: the election of February 1 (`HIST-TEX-052`). A man of twenty-one goes into town, or stays at his work.
// - `travis-letter`: "We want men and provisions" (`HIST-TEX-616`, `-055`). Somebody rides, or food is sent, or neither.
// The answer that sends somebody begins the same work the list has (sim/chores.mjs), by the same rules and refusals.
//
// **The home front's four**, each one decision with a cost, on days the measure found empty: volunteers at the gate (October 14)
// and a neighbour whose husband is in the army (November 12), then a family running from the west with a child who has measles (March
// 18) and the camp at the flooded river (April 9). Help in the autumn comes back in December. Help to a family in the spring counts
// as any help to another family does (owner, 2026-09-28, "Any help"), once and flat.
//
// **Four more, and the river camp asked of the families in it** (2026-12-30, the study's sixth: "Three quiet stretches of 23 to 42 minutes
// remain. Add one family question to each"; `FIC-GONZ-1256`): a trader the war has shut off the Béxar road (October 8), coats for the men
// before Béxar (December 7), a neighbour leaving before the fall of the Alamo is known (March 3) and two children lost on the road
// (March 29). And the camp at the river, which
// had passed by every family that fled - it reached one in eight - is put to a family camped there with the rest (`road`, `roadText`).
//
// They are asked only of a family a student is answering for; the families nobody plays choose the winter's work as their director
// always has (sim/neighbours.mjs), and are not asked the home front's. ceiling: a share for them, as sim/supplies.mjs has, is the way
// out if a class wants the neighbours' answers told.
//
// One question at a time: none is put while another request of the family's is open, and one waits behind a rider as the call does
// (sim/encounters.mjs `questionWaits`). Shown, it has the call's five real minutes (sim/decision-budget.mjs) and then lapses, nothing
// done. Kept in `world.homeAsks`, absent on every class saved before, which reads as nothing asked yet: no `saveVersion` moved.
import { eachFamily } from './parts.mjs';
import { record } from './events.mjs';
import { recordLapse } from './lapse.mjs';
import { awardGlory } from './glory.mjs';
import { share } from './shares.mjs';
import { canAnswerCalls } from './family.mjs';
import { canTake } from './disease.mjs';
import { choreAvailability } from './chores.mjs';
import { mayVote, pollsOpen, winterOpen } from './winter.mjs';
import { musterAskFor } from './muster.mjs';
import { supplyAskFor } from './supplies.mjs';
import { momentOf } from './directors.mjs';
import { withFamilyOnRoad } from './auto-road.mjs';

const DAY = 1440;
const GONE = Object.freeze(['dead', 'captured']);
const r4 = value => Math.round(value * 10000) / 10000;
/** A minute of this class's clock on a day and hour, as sim/supplies.mjs `minuteAt` counts it (month from 1). */
export const askMinute = (world, year, month, day, hour) => (Date.UTC(year, month - 1, day, hour) - (world.director?.arrival ? Date.UTC(1835, 8, 28, 6) : Date.UTC(1835, 8, 29))) / 60000;
/** Whether one of the family who can take the measles does, from a sick child in the house for a night: about one in three. */
export const HOUSE_CATCH = 0.35;
/** Food sent to the men gathering at Gonzales: what the army before Béxar is sent (sim/supplies.mjs). */
const LETTER_FOOD = 6;

/**
 * The questions, in order. `period` is the class period it belongs to; `opens` and `closes` say when it may be put; `who` whether
 * this family is one it is for. An answer costs `food`, `powder`, `hides` or `coin`; brings `money` or `gains` now, or `back` later;
 * begins a `chore`; or `helps`. `road` is a question a family camped on the road is asked too, in its `roadText`.
 */
export const HOME_ASKS = Object.freeze({
  trader: {
    period: 1, opens: world => askMinute(world, 1835, 10, 8, 9), closes: world => askMinute(world, 1835, 10, 14, 8),
    title: 'A trader at the gate', button: 'Choose what to do', claimId: 'FIC-GONZ-1256',
    text: 'A trader has stopped at the gate with a loaded mule cart. He was going to Béxar, but the fighting has closed the road, so he must sell his goods here. He has powder and lead, and he needs corn for his mules. Does the family trade?',
    answers: {
      'ask-buy-powder': { label: 'Buy powder and lead', note: '1 real, for 3 powder.', coin: 1, gains: { powder: 3 }, done: 'bought 3 powder from a trader for 1 real.' },
      'ask-sell-corn': { label: 'Sell him corn', note: '4 food, for 2 reales.', food: 4, money: 2, done: 'sold a trader corn for his mules, for 2 reales.' },
      'ask-none': { label: 'Send him on', note: 'The family buys and sells nothing.', done: 'sent the trader on down the road.' },
    },
  },
  'road-volunteers': {
    period: 1, opens: world => askMinute(world, 1835, 10, 14, 9), closes: world => askMinute(world, 1835, 10, 25, 9),
    title: 'Volunteers at the gate', button: 'Choose what to do', claimId: 'FIC-GONZ-1243',
    text: 'Six volunteers on their way to the army have stopped at the gate. They have walked all day and have eaten nothing. They ask for supper and a dry place to sleep. What does the family do?',
    answers: {
      'ask-feed': { label: 'Give them supper', note: '3 food, for nothing. They say they will remember it.', food: 3, done: 'gave six volunteers supper and a dry place to sleep.',
        back: { month: 12, day: 8, food: 5, text: 'One of the volunteers the family fed in October stopped on his way home from the army. He left them beef: 5 food.' } },
      'ask-sell': { label: 'Sell them supper', note: '3 food, for 2 reales.', food: 3, money: 2, done: 'sold six volunteers their supper for 2 reales.' },
      'ask-none': { label: 'Send them on', note: 'The family keeps its food.', done: 'sent the volunteers on down the road.' },
    },
  },
  'neighbour-husband': {
    period: 1, opens: world => askMinute(world, 1835, 11, 12, 9), closes: world => askMinute(world, 1835, 11, 25, 9),
    title: 'A neighbour asks for help', button: 'Choose what to do', claimId: 'FIC-GONZ-1243',
    text: 'A neighbour has come to the door. Her husband is with the army at Béxar, and her corn is nearly gone. Her boy can shoot, but there is no powder in the house. What does the family do?',
    answers: {
      'ask-food': { label: 'Give her corn', note: '4 food. She says her husband will make it good when he is home.', food: 4, done: 'gave a neighbour corn while her husband is with the army.',
        back: { month: 12, day: 8, food: 6, text: 'The neighbour\'s husband is home from the army. They killed hogs, and brought the family 6 food for the corn it gave.' } },
      'ask-powder': { label: 'Give her powder', note: '1 powder, so the boy can hunt.', powder: 1, done: 'gave a neighbour powder so that her boy could hunt.',
        back: { month: 12, day: 8, food: 3, text: 'The neighbour\'s boy brought the family a share of a deer, shot with the powder it gave: 3 food.' } },
      'ask-none': { label: 'Say no', note: 'The family keeps what it has.', done: 'told a neighbour the family had nothing to spare.' },
    },
  },
  coats: {
    period: 1, opens: world => askMinute(world, 1835, 12, 7, 9), closes: world => askMinute(world, 1835, 12, 16, 9),
    title: 'Coats for the army', button: 'Choose what to do', claimId: 'FIC-GONZ-1256',
    text: 'It is December, and a cold wind is blowing. The men with the army at Béxar left home in October in summer clothes. Neighbours are sewing coats for them, and ask what the family can give. What does it send?',
    answers: {
      'ask-cloth': { label: 'Buy cloth and sew a coat', note: '2 reales.', coin: 2, done: 'sewed a coat for the men at Béxar, from 2 reales of cloth.', helps: 'supplied' },
      'ask-hide': { label: 'Give a deer hide', note: '1 hide, for a buckskin coat.', hides: 1, done: 'gave a hide for a buckskin coat for the men at Béxar.', helps: 'supplied' },
      'ask-none': { label: 'Send nothing', note: 'The family keeps its money and its hides.', done: 'sent no coat to the men at Béxar.' },
    },
  },
  vote: {
    period: 2, opens: world => momentOf(world, 'election-opens'), closes: world => momentOf(world, 'election-close') - 240, claimId: 'HIST-TEX-052',
    who: (world, household, people) => pollsOpen(world) && people.some(person => mayVote(person) && !person.voted),
    title: 'The election', button: 'Choose who votes',
    text: 'Tomorrow, February 1, every settlement elects men to a convention that will decide what Texas does next: stay in Mexico, or break away. Only men of twenty-one and over may vote, and the polls are in town. Does anybody go?',
    answers: {
      'ask-vote': { label: 'Go into town and vote', note: 'He is away from his work for the trip.', chore: 'go-vote' },
      'ask-none': { label: 'Stay at work', note: 'The others choose the delegates.', done: 'stayed at work and did not vote.' },
    },
  },
  'land-offer': {
    period: 2, opens: world => momentOf(world, 'winter-news'), closes: world => momentOf(world, 'alamo-siege'), claimId: 'HIST-TEX-048',
    // Not asked before the call is heard: enlisting refuses until then (sim/winter.mjs), and a question with one answer is not asked.
    title: 'Land for soldiers', button: 'Choose who goes',
    text: 'General Houston is calling for soldiers, and land is promised to the men who sign on. Does somebody from your family go to San Felipe to enlist?',
    answers: {
      'ask-regular': { label: 'Join the regular army', note: '800 acres and $24, promised, for two years. Leaving early is desertion.', chore: 'enlist-regular' },
      'ask-volunteer': { label: 'Join as a volunteer', note: '640 acres, promised, for the war, or 320 for a year. The family can send for him, but then the land is lost.', chore: 'enlist-auxiliary' },
      'ask-none': { label: 'Nobody goes', note: 'Everybody stays to work the farm.', done: 'decided that nobody from the family would enlist for land.' },
    },
  },
  'travis-letter': {
    period: 2, opens: world => momentOf(world, 'travis-gonzales'), closes: world => momentOf(world, 'alamo-assault'), claimId: 'HIST-TEX-616',
    who: (world, household) => winterOpen(world) && Boolean(world.knowledge?.households?.[household.id]?.['alamo-siege']),
    title: 'Travis asks for help', button: 'Choose what to do',
    text: 'Colonel Travis has written from the Alamo. The Mexican army is all around it, he has about 150 men, and he asks for men and provisions. Volunteers are gathering at Gonzales. What does your family do?',
    answers: {
      'ask-ride': { label: 'Ride to Gonzales to go in', note: 'He goes in with the men riding for the Alamo. Once he has ridden, nobody can send for him.', chore: 'join-relief' },
      'ask-provisions': { label: `Send ${LETTER_FOOD} food`, note: `${LETTER_FOOD} food goes to the men gathering at Gonzales, for good.`, food: LETTER_FOOD, done: `sent ${LETTER_FOOD} food to the men gathering at Gonzales.`, helps: 'supplied', from: 'gonzales' },
      'ask-none': { label: 'Send nothing', note: 'The family keeps its people and its food.', done: 'decided to send nobody, and nothing, to Gonzales.' },
    },
  },
  'early-neighbour': {
    period: 2, opens: world => askMinute(world, 1836, 3, 3, 9), closes: world => askMinute(world, 1836, 3, 12, 9), claimId: 'FIC-GONZ-1256',
    title: 'A neighbour is leaving', button: 'Choose what to do',
    text: 'A neighbour is loading a wagon. "If the Alamo falls, the army will come this way," she says. "We are going east now, before the roads are full." She cannot carry all her corn, and will sell it cheap. What does the family do?',
    answers: {
      'ask-buy-corn': { label: 'Buy her corn', note: '2 reales, for 6 food.', coin: 2, gains: { food: 6 }, done: 'bought 6 food from a neighbour who was leaving, for 2 reales.' },
      'ask-help-load': { label: 'Give her bread for the road', note: '2 food, for nothing.', food: 2, done: 'gave a neighbour bread for the road east.', helps: 'helped' },
      'ask-none': { label: 'Wish her well', note: 'The family keeps its food and its money.', done: 'watched a neighbour set out for the east.' },
    },
  },
  'runaway-child': {
    period: 3, opens: world => askMinute(world, 1836, 3, 18, 9), closes: world => askMinute(world, 1836, 3, 31, 9), claimId: 'FIC-GONZ-1243',
    title: 'A family on the run', button: 'Choose what to do',
    text: 'A mother and three children have come up the road from the west, running from the Mexican army. It is raining, and the youngest has measles. They ask to sleep in the house tonight. What does the family do?',
    answers: {
      'ask-take-in': { label: 'Take them in', note: '3 food. Anybody here who has not had measles may catch it.', food: 3, done: 'took in a mother and three children for the night, one of them with measles.', helps: 'sheltered', measles: true },
      'ask-food-road': { label: 'Give them food for the road', note: '3 food. They sleep under their wagon.', food: 3, done: 'gave a family on the run food for the road.', helps: 'helped' },
      'ask-none': { label: 'Send them on', note: 'Nothing is given, and nobody here is put in danger.', done: 'sent a family on the run away from the door.' },
    },
  },
  'lost-children': {
    period: 3, opens: world => askMinute(world, 1836, 3, 29, 9), closes: world => askMinute(world, 1836, 4, 7, 9), claimId: 'FIC-GONZ-1256',
    title: 'Two lost children', button: 'Choose what to do', road: true,
    text: 'A girl of nine and her small brother have come up the road alone. The crowd at the last river was so thick that they lost their mother\'s wagon in the dark. They are wet and hungry. What does the family do?',
    answers: {
      'ask-keep': { label: 'Keep them until she comes', note: '4 food. Somebody has to look for their mother.', food: 4, done: 'took in two lost children until their mother could be found.', helps: 'sheltered',
        back: { year: 1836, month: 4, day: 13, food: 2, text: 'The mother of the two lost children found them safe with the family. She cried, and gave what she could: 2 food.' } },
      'ask-send-word': { label: 'Feed them and send them on', note: '2 food. They go with the next wagon east.', food: 2, done: 'fed two lost children and found them a place in a wagon going east.', helps: 'helped' },
      'ask-none': { label: 'Leave them to others', note: 'The family keeps its food.', done: 'left two lost children for somebody else to help.' },
    },
  },
  'river-camp': {
    period: 3, opens: world => askMinute(world, 1836, 4, 9, 9), closes: world => askMinute(world, 1836, 4, 20, 9), claimId: 'FIC-GONZ-1243',
    title: 'The camp at the river', button: 'Choose what to do', road: true,
    roadText: 'It has rained for days, and the rivers are over their banks. Families from the west are camped in the mud all round yours. Some have had no bread for days, and they ask everybody with corn to share it. What does the family do?',
    text: 'The river is over its banks, and families running from the army are camped in the mud, waiting to cross. They have had no bread for days. They ask everybody near for corn. What does the family do?',
    answers: {
      'ask-give': { label: 'Give them corn', note: '5 food, for nothing.', food: 5, done: 'carried corn to the families camped at the river.', helps: 'helped' },
      'ask-sell': { label: 'Sell them corn', note: '4 food, for 2 reales: what food costs in the camps.', food: 4, money: 2, done: 'sold corn to the families camped at the river for 2 reales.' },
      'ask-none': { label: 'Keep the corn', note: 'The family may need it if it has to run too.', done: 'kept the family\'s corn.' },
    },
  },
});
export const HOME_ASK_IDS = Object.freeze(Object.keys(HOME_ASKS));
export const HOME_ANSWERS = Object.freeze([...new Set(HOME_ASK_IDS.flatMap(id => Object.keys(HOME_ASKS[id].answers)))]);

const people = (world, household) => household.members.map(id => world.entities[id]).filter(Boolean);
const atHome = (household, person) => person.location?.siteId === household.homeSiteId && !person.travel;
/** Camped on the road east, where a question marked `road` is put to the family too. */
const camped = household => household.flight?.status === 'refuged';
/** Where the family is asked: at home, or, for a question of the road, at its camp. */
const present = (household, person, askId) => (camped(household) ? Boolean(HOME_ASKS[askId]?.road) && withFamilyOnRoad(household, person) : atHome(household, person));
const mayAnswer = (household, person, askId) => person?.kind === 'person' && !GONE.includes(person.health?.condition) && canAnswerCalls(person) && present(household, person, askId);
/** The question in the words for where the family is. */
const wordsOf = (household, askId) => (camped(household) && HOME_ASKS[askId].roadText) || HOME_ASKS[askId].text;
/** Whether the family is on its way and can be asked nothing: `present` says what is asked in camp. */
const awayFrom = household => Boolean(household.flight) && !camped(household);

/**
 * The question open to this family now, or null: the first of them in the order above. Two can be open only over the election, whose
 * polls stand one day: it is put over Houston's offer, which waits behind it with its minutes and comes back when it is answered.
 */
export function homeAskFor(world, householdId) {
  const asks = world.homeAsks?.[householdId];
  if (!asks) return null;
  for (const askId of HOME_ASK_IDS) if (asks[askId]?.status === 'open') return { askId, ...asks[askId] };
  return null;
}
/**
 * Whether a greater question stands before the family: a call to arms, the march, the muster, the army's request, a rumour, a settlement
 * short of food. A question at home waits behind it with its minutes, whichever came first, and comes back when it is answered: while
 * it stood in front, the call's own five minutes ran out behind it unseen (2026-12-28). So it waits behind the road's own question,
 * the wagon bogged or the column close behind, which a family in camp is asked first (2026-12-31).
 */
export const homeAskWaits = (world, householdId) => Boolean(supplyAskFor(world, householdId) || musterAskFor(world, householdId) || world.households[householdId]?.flight?.ask)
  || [world.marches, world.calls, world.requests, world.rumors].some(table => table?.[householdId]?.status === 'open');
/** Whether something else is being asked of this family, so that this waits its turn. */
const asked = (world, householdId, askId) => Boolean(homeAskFor(world, householdId) && !(askId === 'vote' && homeAskFor(world, householdId).askId === 'land-offer')) || homeAskWaits(world, householdId);

/** Whether this person can give this answer, and if not, why, in the words on the control. */
export function homeAvailability(world, householdId, entity, askId, action) {
  const household = world.households[householdId], answer = HOME_ASKS[askId]?.answers[action];
  if (!answer) return { can: false, why: 'That is not an answer to this.' };
  if (!entity || entity.householdId !== householdId || GONE.includes(entity.health?.condition)) return { can: false, why: `${entity?.name || 'They'} cannot answer.` };
  if (!canAnswerCalls(entity)) return { can: false, why: `${entity.name} is too young to answer for the family.` };
  if (!present(household, entity, askId)) return { can: false, why: camped(household) ? `${entity.name} is not with the family.` : `${entity.name} is away from home.` };
  // Somebody at work leaves it to go, as for a call to arms, so what he is doing now is no reason against him.
  if (answer.chore) { const { can, why } = choreAvailability(world, household, { ...entity, chore: null }, answer.chore); if (!can) return { can: false, why: why || 'That cannot be done now.' }; }
  if (answer.food && !((household.resources.food ?? 0) >= answer.food)) return { can: false, why: `The family has less than ${answer.food} food.` };
  if (answer.coin && !((household.resources.money ?? 0) >= answer.coin)) return { can: false, why: `The family has less than ${answer.coin} ${answer.coin === 1 ? 'real' : 'reales'}.` };
  if (answer.hides && !((household.resources.hides ?? 0) >= answer.hides)) return { can: false, why: 'The family has no hide to give.' };
  if (answer.powder && !((household.resources.powder ?? 0) >= answer.powder)) return { can: false, why: 'The family has no powder to give.' };
  return { can: true, why: '' };
}
export function homeOptions(world, householdId, entity, askId) {
  return Object.entries(HOME_ASKS[askId].answers).map(([id, answer]) => ({ id, label: answer.label, note: answer.note, ...homeAvailability(world, householdId, entity, askId, id) }));
}
/**
 * Who the question is put to: whoever at home could do something about it - for the vote, the men who may vote - and, if nobody
 * can any more, everybody at home old enough to answer, who may still say no.
 */
export function homeAnswerers(world, householdId, askId) {
  const household = world.households[householdId];
  const home = people(world, household).filter(person => mayAnswer(household, person, askId));
  const able = home.filter(person => homeOptions(world, householdId, person, askId).some(option => option.id !== 'ask-none' && option.can));
  return (able.length ? able : home).map(person => person.id);
}

/** Put each question to each family it is for, once, while it may be; close it when its day is past; bring back what is owed. Every tick. */
export function advanceHomeAsks(world) {
  if (!world.map?.sites?.bexar || !world.director || world.status !== 'running') return;
  bringBack(world);
  const period = world.period || 1;
  for (const household of eachFamily(world, 'advanceHomeAsks')) {
    // Its student gone, or its day past, or the family told to leave: closed.
    for (const askId of HOME_ASK_IDS) {
      if (world.homeAsks?.[household.id]?.[askId]?.status !== 'open') continue;
      if (world.minute >= HOME_ASKS[askId].closes(world) || awayFrom(household) || HOME_ASKS[askId].period !== period) closeAsk(world, household, askId);
      else if (!household.played || household.absent) closeAsk(world, household, askId, { quiet: true });
    }
    if (!household.played || household.absent || household.arriving) continue;
    for (const askId of HOME_ASK_IDS) {
      const ask = HOME_ASKS[askId];
      if (ask.period !== period || awayFrom(household) || world.homeAsks?.[household.id]?.[askId]) continue;
      if (!(world.minute >= ask.opens(world)) || !(world.minute < ask.closes(world)) || asked(world, household.id, askId)) continue;
      const home = people(world, household).filter(person => mayAnswer(household, person, askId));
      if (!home.length || (ask.who && !ask.who(world, household, home))) continue;
      // Not a question if there is only one answer to it.
      if (!home.some(person => homeOptions(world, household.id, person, askId).some(option => option.id !== 'ask-none' && option.can))) continue;
      const id = record(world, 'pressure', { householdId: household.id, importance: 2, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-1242', causes: [], text: wordsOf(household, askId) });
      ((world.homeAsks ??= {})[household.id] ??= {})[askId] = { id, status: 'open', offeredMinute: world.minute, closes: ask.closes(world) };
      break;
    }
  }
}

/** What the open question's answer begins, checked: the chore's id, or null. Throws the words on the control when it cannot be. */
export function homeAnswerChore(world, householdId, entity, action) {
  const open = homeAskFor(world, householdId);
  if (!open) throw new Error('Nobody is asking that.');
  const { can, why } = homeAvailability(world, householdId, entity, open.askId, action);
  if (!can) throw new Error(why);
  return HOME_ASKS[open.askId].answers[action].chore || null;
}
/** The family's answer, and what it costs. Work it begins has been begun by the caller (sim/world.mjs), by the work's own rules. */
export function answerHomeAsk(world, householdId, entity, action) {
  const household = world.households[householdId], open = homeAskFor(world, householdId);
  if (!open) throw new Error('Nobody is asking that.');
  const spec = HOME_ASKS[open.askId], answer = spec.answers[action], ask = world.homeAsks[householdId][open.askId];
  const choiceId = record(world, 'choice', { actorId: entity.id, householdId, importance: 2, causes: [ask.id], claimId: spec.claimId, decision: action, ...((answer.money || answer.coin) && { coin: (answer.money || 0) - (answer.coin || 0) }),
    text: `${entity.name} ${answer.done || `chose: ${answer.label.toLowerCase()}.`}` });
  Object.assign(ask, { status: 'answered', answer: action, actorId: entity.id, choiceId });
  const resources = household.resources;
  if (answer.food) resources.food = r4((resources.food ?? 0) - answer.food);
  if (answer.powder) resources.powder = r4((resources.powder ?? 0) - answer.powder);
  if (answer.hides) resources.hides = r4((resources.hides ?? 0) - answer.hides);
  if (answer.money || answer.coin) resources.money = r4((resources.money ?? 0) + (answer.money || 0) - (answer.coin || 0));
  for (const [good, amount] of Object.entries(answer.gains || {})) resources[good] = r4((resources[good] ?? 0) + amount);
  // Counted once and not times the miles: nobody of the family travelled for it (owner, 2026-09-30, "Flat").
  if (answer.helps) awardGlory(world, { event: `ask-${open.askId}`, claimId: spec.claimId, personId: entity.id, householdId, role: answer.helps, fromSiteId: answer.from || (camped(household) && household.flight.refuge) || household.homeSiteId, causes: [choiceId], flat: true });
  if (answer.measles) sickChildInTheHouse(world, household, choiceId);
}
/** A night with a sick child in the house: one of the family who can take the measles may, ten to twelve days on (`HIST-TEX-072`). */
function sickChildInTheHouse(world, household, causeId) {
  for (const person of people(world, household)) {
    if (!atHome(household, person) || !canTake(world, person, 'measles') || person.exposed?.measles) continue;
    if (share(world, person.id, 'ask:measles') >= HOUSE_CATCH) continue;
    person.exposed = { ...(person.exposed || {}), measles: world.minute + (10 + Math.floor(share(world, person.id, 'ask:wait') * 3)) * DAY };
    record(world, 'consequence', { householdId: household.id, importance: 1, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-1243', causes: [causeId], text: 'The children slept beside the sick child. Measles takes about ten days to show.' });
    return;
  }
}
/** What was given, made good later: the autumn's in December, the lost children's in April. */
function bringBack(world) {
  for (const [householdId, asks] of Object.entries(world.homeAsks || {})) for (const [askId, ask] of Object.entries(asks)) {
    const back = ask.status === 'answered' && !ask.returned && HOME_ASKS[askId].answers[ask.answer]?.back;
    if (!back || world.minute < askMinute(world, back.year || 1835, back.month, back.day, 10)) continue;
    const household = world.households[householdId];
    ask.returned = true;
    if (!people(world, household).some(person => !GONE.includes(person.health?.condition) && (atHome(household, person) || withFamilyOnRoad(household, person)))) continue;
    household.resources.food = r4((household.resources.food ?? 0) + back.food);
    record(world, 'consequence', { householdId, importance: 2, classification: 'FICTIONAL FOR GAMEPLAY', claimId: HOME_ASKS[askId].claimId, causes: [ask.choiceId], text: back.text });
  }
}

/** A question nobody answered in its five real minutes (sim/decision-budget.mjs): closed, and nothing done. */
export function lapseHomeAsk(world, householdId) {
  const open = homeAskFor(world, householdId);
  if (open) closeAsk(world, world.households[householdId], open.askId);
}
function closeAsk(world, household, askId, { quiet = false } = {}) {
  const ask = world.homeAsks[household.id][askId];
  ask.status = 'expired';
  if (!quiet) recordLapse(world, { householdId: household.id, causes: [ask.id], text: `Nobody from the family answered in time (${HOME_ASKS[askId].title.toLowerCase()}). Nothing was done.` });
}

/** The question as the family's request (sim/directors.mjs `directorProjection`). */
export function homeAskProjection(world, householdId) {
  const open = homeAskFor(world, householdId);
  if (!open) return null;
  const { title, button } = HOME_ASKS[open.askId], text = wordsOf(world.households[householdId], open.askId);
  return { id: open.id, askId: open.askId, status: 'open', offeredMinute: open.offeredMinute, text, title, button };
}
/** A saved question that cannot be, or null. */
export function homeAsksInvalid(world) {
  if (world.homeAsks === undefined) return null;
  if (!world.homeAsks || typeof world.homeAsks !== 'object') return 'Invalid questions at home';
  for (const [householdId, asks] of Object.entries(world.homeAsks)) {
    if (!world.households[householdId] || !asks || typeof asks !== 'object') return 'A question asked of a family that is not there';
    for (const [askId, ask] of Object.entries(asks)) {
      if (!HOME_ASKS[askId] || !['open', 'answered', 'expired'].includes(ask?.status) || !Number.isFinite(ask.offeredMinute)) return 'Invalid question at home';
      if (ask.status === 'answered' && (!HOME_ASKS[askId].answers[ask.answer] || !world.entities[ask.actorId])) return 'Invalid answer at home';
    }
  }
  return null;
}
