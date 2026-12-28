// The house is picked before its place (the game review, 2026-12-28; docs/SETTLING_IN.md): one choice where there had been two
// placings. And two lit works at most on a person's bar (public/short-bar.js `litWorks`; docs/FAMILY_PANEL.md), one warning for a hungry family, and a
// journal without the day's round.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { applyAction, projectWorld, stepWorld, validateWorld } from '../sim/world.mjs';
import { plotsOf } from '../sim/fields.mjs';
import { holdingOf } from '../sim/grants.mjs';
import { houseSiteFacts } from '../sim/houses.mjs';
import { siteFactsFor } from '../sim/homesite.mjs';
import { PIECES, PLANS, plotCatalogue } from '../sim/houseplot.mjs';
import { suggestPlaces } from '../sim/suggest.mjs';
import { daysWords, houseCardLines } from '../public/house-plot.js';
import { LIT_AT_MOST, litWorks, shortBar } from '../public/short-bar.js';
import { feedsNow, needsOf, storyLines } from '../public/family-panel.js';
import { advanceHunger } from '../sim/hunger.mjs';
import { record } from '../sim/events.mjs';

function arrived(seed) {
  const world = createGonzalesWorld(seed, 5, { map: 'colonies' });
  world.status = 'running';
  for (let tick = 0; tick < 200 && Object.values(world.households).some(household => household.arriving); tick++) stepWorld(world);
  return world;
}
function* grid({ minX, maxX, minY, maxY }, side) {
  for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) yield { x: +(minX + (maxX - minX) * (i + .5) / side).toFixed(3), y: +(minY + (maxY - minY) * (j + .5) / side).toFixed(3) };
}

test('the house picked is built where the family sets it, in the one choice', () => {
  const world = arrived('house-first-1'), household = world.households['hh-1'], { bounds } = holdingOf(world, household);
  const point = [...grid(bounds, 9)].find(each => houseSiteFacts(world, household, each, 'round-log').can);
  assert.ok(point, 'there is somewhere to build');
  const { field } = houseSiteFacts(world, household, point, 'round-log');
  applyAction(world, 'hh-1', { action: 'choose-site', ...point, layout: 'round-log' });
  const home = world.map.sites[household.homeSiteId];
  assert.equal(household.choosingSite, undefined);
  assert.equal(household.house.plan, 'round-log');
  assert.deepEqual({ x: household.house.placement.x, y: household.house.placement.y }, { x: home.x, y: home.y }, 'the house stands on the place chosen');
  const laid = plotsOf(world, household)[0];
  assert.deepEqual({ x: laid.x, y: laid.y }, { x: field.x, y: field.y }, 'the field is laid where the chooser drew it');
  assert.equal(projectWorld(world, 'hh-1', 'student').land.house.plan, 'round-log');
  validateWorld(world);
});

test('a place too near the line for the whole house is refused before anything is changed', () => {
  const world = arrived('house-first-2'), household = world.households['hh-1'], { bounds } = holdingOf(world, household);
  const point = [...grid(bounds, 60)].find(each => siteFactsFor(world, household, each).can && !houseSiteFacts(world, household, each, 'dog-run').can);
  assert.ok(point, 'somewhere a post could stand and a dog-run house could not');
  assert.match(houseSiteFacts(world, household, point, 'dog-run').why, /[.]$/);
  const before = JSON.stringify([household, world.map.sites[household.homeSiteId], world.events.length]);
  assert.throws(() => applyAction(world, 'hh-1', { action: 'choose-site', ...point, layout: 'dog-run' }));
  assert.throws(() => applyAction(world, 'hh-1', { action: 'choose-site', ...point, layout: 'a castle' }), /not a kind of house/);
  assert.equal(JSON.stringify([household, world.map.sites[household.homeSiteId], world.events.length]), before);
});

test('the places suggested are places the picked house can stand', () => {
  for (const seed of ['house-first-2', 'house-first-5', 'house-first-6']) {
    const world = arrived(seed);
    for (const household of Object.values(world.households)) {
      const places = suggestPlaces(world, household, 'site', 'dog-run');
      for (const place of places) assert.equal(houseSiteFacts(world, household, place, 'dog-run').can, true, `${seed} ${household.id} ${place.label}`);
    }
  }
});

test('each card says the logs, the days and the beds its house comes to', () => {
  for (const plan of plotCatalogue().plans) {
    const stages = PLANS[plan.id].pieces.flatMap(([type]) => PIECES[type].stages);
    assert.equal(plan.logs, stages.reduce((sum, stage) => sum + Object.values(stage.logs || {}).reduce((a, b) => a + b, 0), 0), plan.id);
    assert.equal(plan.room, PLANS[plan.id].pieces.reduce((sum, [type]) => sum + (PIECES[type].room || 0), 0), plan.id);
  }
  assert.deepEqual([3.5, 8.5, 11, 17, 18.5].map(daysWords), ['half a day', '1 day', '1\u00bd days', '2 days', '2\u00bd days']);
  const cabin = plotCatalogue().plans.find(plan => plan.id === 'round-log');
  assert.deepEqual(houseCardLines(cabin, 9), ['50 logs to cut', 'About 1 day to build', 'Beds for 4 (you are 9)']);
  assert.equal(houseCardLines(cabin, 4)[2], 'Beds for 4');
});

const icon = (key, more = {}) => ({ key, name: key, can: true, active: false, ...more });
const bar = () => [icon('build-house', { cue: true }), icon('hunt-land'), icon('take-small-game'), icon('fish-the-water'), icon('cut-bee-tree'), icon('milk-cow', { can: false }), icon('rest')];

test('one or two works are lit, never every way to food at once', () => {
  const lit = (level, icons = bar(), more = {}) => [...litWorks(icons, { level, feeds: feedsNow, ...more })];
  assert.deepEqual(lit('plenty'), ['build-house'], 'the house alone while there is food');
  assert.deepEqual(lit('low'), ['build-house', 'hunt-land'], 'the house, and the surest way to food');
  assert.deepEqual(lit('starving'), ['hunt-land', 'take-small-game'], 'food alone when the family is starving');
  assert.deepEqual(lit('low', bar(), { pointed: 'rest' }), ['rest', 'build-house'], 'the guided start comes first');
  for (const level of ['plenty', 'low', 'empty', 'starving']) assert.ok(lit(level).length <= LIT_AT_MOST);
  const hunting = bar().map(each => (each.key === 'hunt-land' ? { ...each, active: true } : each));
  assert.deepEqual(lit('starving', hunting), ['build-house'], 'somebody at food already is not pointed at more');
  assert.deepEqual(lit('low', [icon('milk-cow', { can: false }), icon('hunt-land', { can: false, goal: true })]), ['hunt-land'], 'what nobody can press is not lit, but the way short of a thing is');
});

test('the ways to food that are not lit wait behind More', () => {
  const lit = litWorks(bar(), { level: 'low', feeds: feedsNow });
  const { shown, more } = shortBar(bar(), { glows: each => lit.has(each.key) });
  assert.deepEqual(more.map(each => each.key), ['fish-the-water', 'cut-bee-tree', 'milk-cow']);
  assert.ok(shown.some(each => each.key === 'hunt-land'));
});

test('a starving family is one warning, on the row of whoever has least time', () => {
  const person = (id, given, leftMs) => ({ id, kind: 'person', name: `${given} Ruiz`, given, householdId: 'hh-1', health: { condition: 'well' }, hunger: { stage: 'starving', leftMs } });
  const world = { role: 'student', householdId: 'hh-1', household: {}, entities: [person('a', 'Ana', 50000), person('b', 'Ben', 20000), person('c', 'Luz', 40000)] };
  const warned = world.entities.flatMap(one => needsOf(world, one.id).filter(need => need.kind === 'hunger').map(need => [one.id, need.text, need.leftMs]));
  assert.deepEqual(warned, [['b', 'Ana, Ben and Luz are starving.', 20000]]);
  world.entities = [person('a', 'Ana', 50000)];
  assert.equal(needsOf(world, 'a').find(need => need.kind === 'hunger').text, 'Ana Ruiz is starving.');
});

test('the story says a family grown weak in one line', () => {
  const world = arrived('house-first-3'), household = world.households['hh-1'];
  household.played = true;
  const people = household.members.map(id => world.entities[id]).filter(one => one.kind === 'person' && one.health?.condition !== 'dead');
  for (const one of people) one.hunger = { want: 0, stage: 'weak' };
  const before = world.events.length;
  advanceHunger(world);
  const said = world.events.slice(before).filter(event => /weak with hunger/.test(event.text));
  assert.equal(said.length, 1, said.map(event => event.text).join(' / '));
  assert.match(said[0].text, / and \S+ are weak with hunger\.$/);
  validateWorld(world);
});

test('the journal is sent what mattered, not the day\'s round, and says a line again once', () => {
  const world = arrived('house-first-4');
  record(world, 'consequence', { householdId: 'hh-1', importance: 2, text: 'The corn is ready to bring in.' });
  for (let i = 0; i < 40; i++) record(world, 'assignment', { householdId: 'hh-1', importance: 1, text: `Ana set out: keep house. ${i}` });
  const { events } = projectWorld(world, 'hh-1', 'student');
  assert.ok(events.some(event => event.text === 'The corn is ready to bring in.'), 'pushed out by the day\'s round');
  assert.ok(!events.some(event => /set out: keep house/.test(event.text)));
  const lines = storyLines([{ id: 1, text: 'Sold 4 food for 2 reales.' }, { id: 2, text: 'The hoe is worn out.' }, { id: 3, text: 'Sold 5 food for 3 reales.' }]);
  assert.deepEqual(lines.map(line => [line.id, line.times]), [[3, 2], [2, 1]]);
  // The same words again and again go out once, the newest, with the count, and leave the room to what else happened.
  for (let i = 0; i < 30; i++) record(world, 'consequence', { householdId: 'hh-1', importance: 2, text: 'Ana will leave it and come home.' });
  const later = projectWorld(world, 'hh-1', 'student').events, left = later.filter(event => /will leave it/.test(event.text));
  assert.deepEqual(left.map(event => [event.id, event.times]), [[world.events.at(-1).id, 30]]);
  assert.ok(later.some(event => event.text === 'The corn is ready to bring in.'), 'pushed out by one line said again');
  assert.equal(storyLines(later).find(line => /will leave it/.test(line.text)).times, 30);
});
