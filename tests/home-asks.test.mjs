// What the family is asked at home (sim/home-asks.mjs, docs/HOME_QUESTIONS.md, `FIC-GONZ-1242`, `-1243`): the winter's news put as
// questions - Houston's offer of land, the election, Travis's letter - and one question in each long quiet stretch. And, from the same
// day, a wagon stuck again answered as the family answered before (sim/road.mjs, `FIC-GONZ-1244`) and what a burned farm counts for a
// family that stayed home (sim/farm-sale.mjs, `FIC-GONZ-1245`). And the four of 2026-12-30, and the river camp asked in camp
// (`FIC-GONZ-1256`). Each test was seen failing under the injection
// scripts/home-asks-injections.mjs names for it (docs/evidence/home-asks-injections.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { applyAction, projectWorld, rollFamily, stepWorld, validateWorld } from '../sim/world.mjs';
import { beginSecondPeriod, beginThirdPeriod } from '../sim/periods.mjs';
import { supplyAskFor } from '../sim/supplies.mjs';
import { HOME_ASKS, askMinute, homeAskFor } from '../sim/home-asks.mjs';
import { canTake } from '../sim/disease.mjs';
import { dateOf } from '../sim/clock.mjs';
import { mayVote } from '../sim/winter.mjs';
import { spendDecisionBudget } from '../sim/decision-budget.mjs';
import { directorProjection } from '../sim/directors.mjs';
import { questionWaits } from '../sim/encounters.mjs';
import { answersRequest, needsOf } from '../public/family-panel.js';
import { MOMENTS } from '../public/military-attention.js';
import { feed } from './support/fed.mjs';
import { settle } from './support/settled.mjs';

const view = (world, id) => projectWorld(world, id, 'student', { includeMap: false });
const asked = (world, id, askId) => world.homeAsks?.[id]?.[askId];
/** Steps the class, every family kept fed, the call to arms and every other request but `keep` turned down, until `done`. */
function run(world, done, { keep = null, limit = 9000 } = {}) {
  for (let t = 0; t < limit && !done() && world.status === 'running'; t++) {
    if (t % 10 === 0) feed(world);
    stepWorld(world);
    for (const id of Object.keys(world.households)) {
      if (world.households[id].absent || [keep].flat().includes(homeAskFor(world, id)?.askId) || ![homeAskFor(world, id), world.calls?.[id], world.requests?.[id], world.rumors?.[id], supplyAskFor(world, id)].some(one => one?.status === 'open')) continue;
      const { request } = view(world, id), NO = ['ask-none', 'stay-put', 'stay', 'stay-home', 'supply-none'];
      for (const [who, options] of Object.entries(request?.status === 'open' ? request.answerers || {} : {})) { const no = options.find(option => NO.includes(option.id) && option.can); if (no) { applyAction(world, id, { action: no.id, entityId: who }); break; } }
    }
  }
  assert.ok(done(), `never came to it (${dateOf(world, world.minute).toISOString()})`);
  return world;
}
const memo = make => { let kept = null; return () => structuredClone(kept ??= make()); };
const autumn = memo(() => {
  const world = createGonzalesWorld('home-asks', 5, { map: 'colonies' });
  for (const household of Object.values(world.households)) { rollFamily(world, household); household.played = true; }
  settle(world);
  world.status = 'running';
  return world;
});
/** A family this question stands open to and is shown to: not waiting behind the rider who brought the word. */
const openFor = (world, askId) => Object.keys(world.households).find(id => asked(world, id, askId)?.status === 'open' && directorProjection(world, id, 'student').request?.askId === askId);
const trader = memo(() => { const world = autumn(); return run(world, () => openFor(world, 'trader'), { keep: 'trader' }); });
const coats = memo(() => { const world = gate(); return run(world, () => openFor(world, 'coats'), { keep: 'coats' }); });
const gate = memo(() => { const world = autumn(); return run(world, () => openFor(world, 'road-volunteers'), { keep: 'road-volunteers' }); });
const winter = memo(() => { const world = gate(); run(world, () => world.director.complete); beginSecondPeriod(world); world.status = 'running'; return world; });
const offer = memo(() => { const world = winter(); return run(world, () => openFor(world, 'land-offer'), { keep: 'land-offer' }); });
const polls = memo(() => { const world = offer(); return run(world, () => openFor(world, 'vote'), { keep: 'vote' }); });
const letter = memo(() => { const world = polls(); return run(world, () => openFor(world, 'travis-letter'), { keep: 'travis-letter' }); });
const spring = memo(() => { const world = letter(); run(world, () => world.director.complete); beginThirdPeriod(world); world.status = 'running'; return world; });
const runaways = memo(() => { const world = spring(); return run(world, () => openFor(world, 'runaway-child'), { keep: 'runaway-child' }); });

test('volunteers stop at the gate in mid-October: a question on the card, the "!" and the message, with its prices', () => {
  const world = gate(), id = openFor(world, 'road-volunteers');
  assert.equal(dateOf(world, asked(world, id, 'road-volunteers').offeredMinute).toISOString().slice(0, 10), '1835-10-14');
  const shown = view(world, id), { request } = shown;
  assert.equal(request.kind, 'ask');
  assert.match(request.text, /Six volunteers/);
  const [who, options] = Object.entries(request.answerers)[0];
  assert.deepEqual(options.map(option => option.id), ['ask-feed', 'ask-sell', 'ask-none']);
  assert.ok(options.every(option => option.note), 'an answer has no price said');
  assert.ok(answersRequest(request, who));
  assert.ok(needsOf(shown, who).some(need => need.kind === 'call'), 'no "!" on who may answer');
  assert.equal(MOMENTS.call.title(null, shown), 'Volunteers at the gate');
  assert.equal(MOMENTS.call.action(null, shown), 'Choose what to do');
  validateWorld(world);
});

test('an answer costs what it says, once; supper given comes back in December, and supper sold does not', () => {
  const world = gate(), id = openFor(world, 'road-volunteers'), household = world.households[id];
  const who = Object.keys(view(world, id).request.answerers)[0];
  household.resources.food = 2;
  assert.throws(() => applyAction(world, id, { action: 'ask-feed', entityId: who }), /less than 3 food/);
  assert.equal(household.resources.food, 2, 'a refused answer cost food');
  household.resources.food = 40;
  const sold = structuredClone(world);
  applyAction(world, id, { action: 'ask-feed', entityId: who });
  assert.equal(household.resources.food, 37);
  assert.throws(() => applyAction(world, id, { action: 'ask-feed', entityId: who }), /Nobody is asking/);
  const coin = sold.households[id].resources.money;
  applyAction(sold, id, { action: 'ask-sell', entityId: who });
  assert.equal(sold.households[id].resources.money, coin + 2);
  const back = w => w.events.find(event => event.householdId === id && /fed in October/.test(event.text));
  for (const w of [world, sold]) run(w, () => w.minute > askMinute(w, 1835, 12, 8, 14));
  assert.ok(back(world), 'the volunteers never came back');
  assert.equal(world.homeAsks[id]['road-volunteers'].returned, true);
  assert.equal(back(sold), undefined, 'supper that was paid for was paid for twice');
  validateWorld(world);
});

test('a question waits behind a rider with its minutes, and lapses after five real minutes with nothing done', () => {
  const world = gate(), id = openFor(world, 'road-volunteers'), household = world.households[id];
  const key = `call:ask:${id}:road-volunteers`, spent = () => world.decisionClock?.[key]?.spent || 0;
  (world.encounters ??= {})['rider-test'] = { id: 'rider-test', status: 'open', householdId: id, openedMinute: asked(world, id, 'road-volunteers').offeredMinute, listenerId: household.principalId, carrierId: household.principalId };
  assert.equal(questionWaits(world, id, homeAskFor(world, id)), true);
  assert.notEqual(directorProjection(world, id, 'student').request?.kind, 'ask', 'shown over the rider');
  const before = spent();
  spendDecisionBudget(world, 60_000);
  assert.equal(spent(), before, 'its minutes ran behind the rider');
  delete world.encounters['rider-test'];
  const food = household.resources.food;
  spendDecisionBudget(world, 299_000 - before);
  assert.ok(homeAskFor(world, id), 'lapsed before its five minutes');
  spendDecisionBudget(world, 2_000);
  assert.equal(asked(world, id, 'road-volunteers').status, 'expired');
  assert.equal(household.resources.food, food);
  assert.ok(world.events.some(event => event.lapsed && event.householdId === id && /Volunteers at the gate/i.test(event.text)));
});

test('a call to arms comes before a question at home, which waits with its minutes and comes back', () => {
  const world = gate(), id = openFor(world, 'road-volunteers'), shown = () => directorProjection(world, id, 'student').request, key = `call:ask:${id}:road-volunteers`;
  spendDecisionBudget(world, 60_000);
  const spent = world.decisionClock[key].spent;
  assert.ok(spent > 0, 'its minutes never ran');
  const was = world.calls?.[id], call = { ...was, id: 'ev-call', status: 'open', offeredMinute: world.minute, gather: world.households[id].homeSiteId, text: 'A call to arms.' };
  (world.calls ??= {})[id] = call;
  assert.equal(shown().kind, 'call', 'the question at home stood over the call');
  spendDecisionBudget(world, 60_000);
  assert.equal(world.decisionClock[key]?.spent ?? 0, spent, 'its minutes ran behind the call');
  call.status = 'refused';
  assert.equal(shown().askId, 'road-volunteers', 'it did not come back');
});

test('nobody is asked who is not there to answer: a family nobody plays, one whose student has gone', () => {
  const world = autumn(), [unplayed, gone, here] = Object.keys(world.households);
  delete world.households[unplayed].played;
  world.households[gone].absent = true;
  // Nothing else is being asked of them, or they would only be waiting their turn.
  run(world, () => world.minute > askMinute(world, 1835, 10, 13, 9));
  for (const id of [unplayed, gone]) if (world.calls?.[id]) world.calls[id].status = 'refused';
  run(world, () => asked(world, here, 'road-volunteers'));
  run(world, () => world.minute > askMinute(world, 1835, 10, 15, 9));
  assert.equal(world.homeAsks[unplayed], undefined);
  assert.equal(world.homeAsks[gone], undefined);
});

test('Houston\'s offer is put to a family once it has heard the call, on the men who may go, and the answer sends him to enlist', () => {
  const world = offer(), id = openFor(world, 'land-offer');
  assert.ok(world.knowledge.households[id]['winter-terms'], 'asked before the call reached the family');
  for (const other of Object.keys(world.households)) if (asked(world, other, 'land-offer')) assert.ok(asked(world, other, 'land-offer').offeredMinute >= world.knowledge.households[other]['winter-terms'].receivedMinute, `${other} was asked before it had heard`);
  const { request } = view(world, id), [who, options] = Object.entries(request.answerers)[0];
  assert.match(Object.values(request.answerers)[0][0].note, /800 acres and \$24/, 'the price of enlisting is not said');
  for (const [person, given] of Object.entries(request.answerers)) assert.ok(given.some(option => option.id !== 'ask-none' && option.can), `the question stands on ${person}, who cannot go`);
  assert.ok(options.find(option => option.id === 'ask-regular').can);
  // He leaves what he was doing for it, as for a call to arms.
  const person = world.entities[who];
  applyAction(world, id, { action: 'ask-regular', entityId: who });
  assert.equal(person.chore?.id, 'enlist-regular');
  assert.equal(asked(world, id, 'land-offer').answer, 'ask-regular');
  run(world, () => person.service?.status === 'serving', { limit: 2000 });
  assert.equal(person.service.kind, 'regular');
});

test('the election is put to the men who may vote and nobody else, over an offer of land still unanswered, and voting takes him to town', () => {
  const keep = ['land-offer', 'vote'], both = winter();
  run(both, () => { const id = openFor(both, 'vote'); return id && asked(both, id, 'land-offer')?.status === 'open'; }, { keep });
  const one = openFor(both, 'vote');
  applyAction(both, one, { action: 'ask-none', entityId: Object.keys(view(both, one).request.answerers)[0] });
  assert.equal(asked(both, one, 'land-offer').status, 'open', 'answering the election answered the offer');
  run(both, () => directorProjection(both, one, 'student').request?.askId === 'land-offer', { keep, limit: 100 });
  const world = polls(), id = openFor(world, 'vote'), { request } = view(world, id);
  for (const person of Object.keys(request.answerers)) assert.ok(mayVote(world.entities[person]), `${person} may not vote and was asked to`);
  const who = Object.keys(request.answerers)[0];
  applyAction(world, id, { action: 'ask-vote', entityId: who });
  assert.equal(world.entities[who].chore?.id, 'go-vote');
});

test('Travis\'s letter asks for men and provisions: food goes, counts once and flat, and nobody has to ride', () => {
  const world = letter(), id = openFor(world, 'travis-letter'), household = world.households[id];
  assert.ok(world.knowledge.households[id]['alamo-siege'], 'asked before the letter came');
  const { request } = view(world, id), who = Object.keys(request.answerers)[0];
  household.resources.food = 20;
  applyAction(world, id, { action: 'ask-provisions', entityId: who });
  assert.equal(household.resources.food, 14);
  const award = Object.values(world.glory[id].awards).find(one => one.event === 'ask-travis-letter');
  assert.deepEqual([award.role, award.points, award.flat], ['supplied', 1, true]);
  assert.equal(world.entities[who].chore?.id === 'join-relief', false);
  validateWorld(world);
});

test('a family on the run: taking them in counts more than food for the road, and may bring the measles into the house', () => {
  const base = runaways(), id = openFor(base, 'runaway-child');
  assert.equal(base.households[id].flight, undefined, 'a family told to leave was asked to take others in');
  const outcome = (seedShift, action) => {
    const world = structuredClone(base); world.seed = `${world.seed}${seedShift}`; world.households[id].resources.food = 20;
    const who = Object.keys(view(world, id).request.answerers)[0];
    applyAction(world, id, { action, entityId: who });
    return { world, award: Object.values(world.glory?.[id]?.awards || {}).find(one => one.event === 'ask-runaway-child'), exposed: world.households[id].members.filter(one => world.entities[one].exposed?.measles > world.minute) };
  };
  assert.equal(outcome('', 'ask-take-in').award.points, 2);
  assert.equal(outcome('', 'ask-food-road').award.points, 1);
  assert.equal(outcome('', 'ask-none').award, undefined);
  const could = base.households[id].members.some(one => canTake(base, base.entities[one], 'measles'));
  assert.ok(could, 'nobody of this family can take the measles: the test checks nothing');
  const taken = Array.from({ length: 40 }, (_, i) => outcome(i, 'ask-take-in').exposed.length);
  assert.ok(taken.some(n => n === 1) && taken.some(n => n === 0) && taken.every(n => n <= 1), `exposed: ${taken.join('')}`);
  assert.ok(Array.from({ length: 40 }, (_, i) => outcome(i, 'ask-food-road').exposed.length).every(n => n === 0), 'food for the road brought the measles in');
});

test('a trader the war has shut off the Béxar road sells powder for coin and buys corn for coin, and gives no credit', () => {
  const world = trader(), id = openFor(world, 'trader'), household = world.households[id], who = Object.keys(view(world, id).request.answerers)[0];
  assert.equal(dateOf(world, asked(world, id, 'trader').offeredMinute).toISOString().slice(0, 10), '1835-10-08');
  Object.assign(household.resources, { money: 0, food: 10, powder: 1 });
  const can = option => view(world, id).request.answerers[who].find(one => one.id === option).can;
  assert.equal(can('ask-buy-powder'), false);
  assert.throws(() => applyAction(world, id, { action: 'ask-buy-powder', entityId: who }), /less than 1 real\./);
  assert.equal(household.resources.powder, 1, 'a refused answer gave powder');
  const bought = structuredClone(world); bought.households[id].resources.money = 3;
  applyAction(bought, id, { action: 'ask-buy-powder', entityId: who });
  assert.deepEqual([bought.households[id].resources.money, bought.households[id].resources.powder], [2, 4]);
  assert.equal(bought.events.findLast(event => /bought 3 powder/.test(event.text)).coin, -1, 'the ledger of coin does not have it');
  applyAction(world, id, { action: 'ask-sell-corn', entityId: who });
  assert.deepEqual([household.resources.money, household.resources.food], [2, 6]);
  validateWorld(world); validateWorld(bought);
});

test('a coat for the army before Béxar takes the coin or the hide it says, and counts as what was sent', () => {
  const base = coats(), id = openFor(base, 'coats'), who = Object.keys(view(base, id).request.answerers)[0];
  assert.equal(dateOf(base, asked(base, id, 'coats').offeredMinute).toISOString().slice(0, 10), '1835-12-07');
  Object.assign(base.households[id].resources, { money: 5, hides: 0 });
  assert.throws(() => applyAction(base, id, { action: 'ask-hide', entityId: who }), /no hide/);
  base.households[id].resources.hides = 1;
  const after = answer => { const world = structuredClone(base); applyAction(world, id, { action: answer, entityId: who }); validateWorld(world); return { ...world.households[id].resources, award: Object.values(world.glory?.[id]?.awards || {}).find(one => one.event === 'ask-coats')?.role }; };
  const cloth = after('ask-cloth'), hide = after('ask-hide'), none = after('ask-none');
  assert.deepEqual([cloth.money, cloth.hides, cloth.award], [3, 1, 'supplied']);
  assert.deepEqual([hide.money, hide.hides, hide.award], [5, 0, 'supplied']);
  assert.deepEqual([none.money, none.hides, none.award], [5, 1, undefined]);
});

test('a neighbour leaving before the Alamo falls sells her corn cheap, before this family is told to go', () => {
  const world = letter();
  run(world, () => openFor(world, 'early-neighbour'), { keep: 'early-neighbour' });
  const id = openFor(world, 'early-neighbour'), household = world.households[id], who = Object.keys(view(world, id).request.answerers)[0];
  assert.equal(dateOf(world, asked(world, id, 'early-neighbour').offeredMinute).toISOString().slice(0, 10), '1836-03-03');
  Object.assign(household.resources, { money: 2, food: 10 });
  applyAction(world, id, { action: 'ask-buy-corn', entityId: who });
  assert.deepEqual([household.resources.money, household.resources.food], [0, 16]);
});

test('a family camped on the road is asked what the road asks, in its own words, and never on the way or of what is asked at home', () => {
  const world = spring(), fled = new Set();
  const go = () => { for (const household of Object.values(world.households)) if (household.flight?.status === 'ordered' && !fled.has(household.id)) {
    const main = household.members.map(one => world.entities[one]).find(one => one.id === household.principalId && !one.travel && one.location?.siteId === household.homeSiteId);
    if (!main) continue;
    try { applyAction(world, household.id, { action: 'flee', entityId: main.id, take: { food: Math.min(20, Math.floor(household.resources.food)) }, refuge: 'san-felipe' }); fled.add(household.id); } catch { /* held up a tick: tried again */ }
  } };
  const seen = {};
  const look = () => { go(); for (const [id, given] of Object.entries(world.homeAsks || {})) for (const [askId, ask] of Object.entries(given)) if (!seen[`${id}:${askId}`]) {
    const household = world.households[id];
    seen[`${id}:${askId}`] = { askId, status: household.flight?.status || 'home', people: ask.status === 'open' ? Object.keys(view(world, id).request?.answerers || {}) : [] };
    if (household.flight) assert.ok(HOME_ASKS[askId].road, `${askId} was asked of a family that is ${household.flight.status}`);
  } return false; };
  const camp = askId => Object.keys(world.households).find(id => fled.has(id) && asked(world, id, askId)?.status === 'open' && view(world, id).request?.askId === askId);
  run(world, () => { look(); return camp('lost-children'); }, { keep: ['lost-children', 'river-camp'] });
  const id = camp('lost-children'), household = world.households[id];
  assert.ok(id, `no family in camp was asked (${JSON.stringify(Object.values(seen))})`);
  assert.equal(household.flight.status, 'refuged');
  const who = Object.keys(view(world, id).request.answerers)[0];
  assert.equal(world.entities[who].location.siteId, household.flight.refuge, 'somebody who is not in the camp was asked');
  // On a day the measles family would be asked of a house, the same family in camp is asked only what the road asks.
  const other = structuredClone(world); delete other.homeAsks[id]; other.minute = askMinute(other, 1836, 3, 30, 9); stepWorld(other);
  assert.deepEqual(Object.keys(other.homeAsks[id] || {}), ['lost-children'], 'a question for a house was put to a family in camp');
  household.resources.food = 12;
  applyAction(world, id, { action: 'ask-keep', entityId: who });
  assert.equal(household.resources.food, 8);
  assert.equal(Object.values(world.glory[id].awards).find(one => one.event === 'ask-lost-children').role, 'sheltered');
  // The mother comes for them in April, wherever the family is with somebody to meet her.
  run(world, () => { look(); return asked(world, id, 'lost-children').returned; }, { keep: ['river-camp'], limit: 3000 });
  const back = world.events.find(event => event.householdId === id && /mother of the two lost children/.test(event.text));
  assert.ok(back, 'the mother never came');
  assert.ok(back.minute >= askMinute(world, 1836, 4, 13, 9));
  const river = Object.entries(seen).filter(([, one]) => one.askId === 'river-camp');
  assert.ok(river.some(([, one]) => one.status === 'refuged'), `the river camp was asked of nobody in it (${JSON.stringify(river)})`);
  const wet = river.find(([, one]) => one.status === 'refuged')[0].split(':')[0];
  assert.match(world.events.find(event => event.householdId === wet && /rivers are over their banks/.test(event.text)).text, /camped in the mud all round yours/);
  validateWorld(world);
});

test('every question is short enough to read, has a "none" answer, and says each price', () => {
  for (const [id, ask] of Object.entries(HOME_ASKS)) {
    assert.ok((ask.roadText || '').length <= 330 && Boolean(ask.roadText) <= Boolean(ask.road), `${id}'s words for the road`);
    assert.ok(ask.text.length <= 330, `${id} is ${ask.text.length} characters`);
    assert.ok(ask.answers['ask-none'], `${id} cannot be turned down`);
    for (const [answer, spec] of Object.entries(ask.answers)) {
      if (spec.food) assert.match(`${spec.label} ${spec.note}`, new RegExp(`${spec.food} food`), `${id} ${answer} does not say its food`);
      if (spec.coin) assert.match(spec.note, new RegExp(`${spec.coin} real`), `${id} ${answer} does not say its coin`);
      if (spec.hides) assert.match(spec.note, /1 hide/, `${id} ${answer} does not say its hide`);
      for (const [good, amount] of Object.entries(spec.gains || {})) assert.match(spec.note, new RegExp(`${amount} ${good}`), `${id} ${answer} does not say what it brings`);
      assert.ok(spec.chore || spec.done, `${id} ${answer} says nothing for the journal`);
    }
  }
});
