// "First days", the new student's checklist (owner, 2026-12-30, by multiple choice: "Yes, as the new tutorial" - it ticks itself and
// locks nothing). docs/FIRST_DAYS.md. sim/first-days.mjs says what is done; public/first-days.js holds the words and what "Show me" finds.
//
// Each test was proven by injecting the regression it guards (scripts/first-days-injections.mjs). The whole list worked through by a
// family is tests/afoot.test.mjs ("a family with no vehicle does everything on its First days list").
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { applyAction, projectWorld, stepWorld, validateWorld } from '../sim/world.mjs';
import { FINISHED_MINUTES, FIRST_DAY_IDS, markFirstDays, noteTrade } from '../sim/first-days.mjs';
import { ITEMS, firstDaysCard, showMe } from '../public/first-days.js';
import { choreCatalogue } from '../sim/chores.mjs';
import { settle } from './support/settled.mjs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const view = (world, id = 'hh-1', role = 'student') => projectWorld(world, id, role, { includeMap: false });
function running(seed, { home = true } = {}) {
  const world = createGonzalesWorld(seed, 5);
  if (home) settle(world);
  world.households['hh-1'].played = true;
  world.status = 'running';
  if (home) stepWorld(world);
  return world;
}

test('the page has words for every item the server ticks, short enough for the card, and every button it names is on the screen', () => {
  assert.deepEqual(Object.keys(ITEMS), [...FIRST_DAY_IDS]);
  const screen = [read('public/index.html'), read('public/app.js'), read('public/family-panel.js'), read('sim/chores.mjs')].join('\n').replace(/&ldquo;|&rdquo;/g, '"');
  const jobs = new Set(choreCatalogue().map(chore => chore.id));
  for (const [id, item] of Object.entries(ITEMS)) {
    assert.ok(item.name.length <= 34, `"${item.name}" is too long for a line of the list`);
    // Every way the item can be worded, asked in worlds that tell them apart.
    const worlds = [{}, { land: { arriving: true, house: {} } }, { work: { p: [{ id: 'harvest-field', can: true }, { id: 'clear-plot', can: true }] } }];
    for (const words of new Set(worlds.map(world => item.how(world)))) {
      assert.ok(words.length <= 105, `${id}: ${words.length} characters is more than a glance`);
      for (const [, name] of words.matchAll(/“([^”]+)”/g)) assert.ok(screen.includes(name), `${id} names a button that is not on the screen: “${name}”`);
    }
    for (const key of item.keys || []) assert.ok(jobs.has(key), `${id} points at a job that does not exist: ${key}`);
  }
});

test('nothing is locked: every order goes through whatever the list says, and in any order', () => {
  const world = running('first-days-open');
  const family = world.households['hh-1'];
  family.resources.seed = 12;
  assert.ok(view(world).firstDays.next !== 'plant', 'planting is already the next thing, so this proves nothing');
  applyAction(world, 'hh-1', { action: 'chore', entityId: family.principalId, chore: 'plant-field' });
  assert.equal(world.entities[family.principalId].chore?.id, 'plant-field');
  // Nor is a work withheld or greyed for the list's sake: what the page is offered is the same with a list and without one.
  const other = running('first-days-open');
  delete other.households['hh-1'].firstDays; other.households['hh-1'].played = true;
  const listed = view(running('first-days-open'));
  const offers = one => Object.fromEntries(Object.entries(one.work).map(([id, list]) => [id, list.map(entry => [entry.id, entry.can])]));
  assert.deepEqual(offers(listed), offers(view(other)));
});

test('a tick is the world\'s and stays: bringing in the crop, spending the food or losing the job unticks nothing', () => {
  const world = running('first-days-ticks');
  const family = world.households['hh-1'];
  assert.ok(view(world).firstDays.done.includes('site'), 'a family settled on its land has not chosen its site');
  assert.ok(!view(world).firstDays.done.includes('job'));
  family.resources.seed = 12;
  applyAction(world, 'hh-1', { action: 'chore', entityId: family.principalId, chore: 'plant-field' });
  assert.ok(view(world).firstDays.done.includes('job'), 'an order given did not tick at once');
  for (const id of family.members) world.entities[id].chore = null;
  // Food that comes in, once the family is on its land; not the food it stands on, and not what it eats.
  family.resources.food = 6; markFirstDays(world, family);
  family.resources.food = 4; markFirstDays(world, family);
  assert.ok(!view(world).firstDays.done.includes('food'), 'eating was taken for a meal found');
  family.resources.food = 9; markFirstDays(world, family);
  assert.ok(view(world).firstDays.done.includes('food'), 'food brought home did not tick');
  family.resources.food = 0;
  noteTrade(family);
  stepWorld(world);
  const { done } = view(world).firstDays;
  for (const id of ['site', 'job', 'food', 'trade']) assert.ok(done.includes(id), `${id} came unticked`);
});

test('the wagon being unloaded on the road in is not a meal found', () => {
  const world = running('first-days-road', { home: false });
  const family = world.households['hh-1'];
  assert.ok(family.arriving, 'the family is not on the road, so this proves nothing');
  family.resources.food = 2; markFirstDays(world, family);
  family.resources.food = 40; markFirstDays(world, family);
  assert.ok(!family.firstDays.fed && !view(world).firstDays.done.includes('food'));
  assert.equal(view(world).firstDays.next, 'site');
  // Up with the map: the moment the class starts, before a tick has marked anything.
  delete family.firstDays;
  assert.deepEqual([view(world).firstDays.next, view(world).firstDays.done], ['site', []]);
  assert.equal(family.firstDays, undefined, 'looking at the page wrote to the world');
});

test('the list points past what cannot be worked at yet: a crop still growing is not the next thing', () => {
  const world = running('first-days-next');
  const family = world.households['hh-1'];
  family.firstDays.done = ['site', 'job', 'house', 'food', 'plant', 'trade'];
  family.field = { ...family.field, state: 'planted', crop: 'corn', changedTick: world.tick };
  const waiting = view(world).firstDays;
  assert.notEqual(waiting.next, 'harvest', 'the student was sent to bring in a crop that is still growing');
  family.field.state = 'ripe';
  assert.equal(view(world).firstDays.next, 'harvest');
});

test('only the family\'s own page is sent it: not the Host, not a neighbour, not a family nobody plays, one that has fled or gone, nor after the first period', () => {
  const world = running('first-days-whose');
  const family = world.households['hh-1'];
  assert.ok(view(world).firstDays);
  assert.equal(view(world, null, 'host').firstDays, undefined);
  assert.ok(!JSON.stringify(view(world, 'hh-2')).includes('firstDays'), 'another family\'s page was sent the list');
  assert.equal(world.households['hh-2'].firstDays, undefined, 'a family nobody plays was given a list');
  for (const [set, undo] of [[() => { family.flight = { status: 'fled' }; }, () => { delete family.flight; }], [() => { family.absent = true; }, () => { delete family.absent; }], [() => { world.period = 2; }, () => { delete world.period; }]]) {
    set(); markFirstDays(world, family); assert.ok(!firstDaysOf(world), 'a list went to a family that should have none'); undo();
  }
  function firstDaysOf(state) { try { return view(state).firstDays; } catch { return undefined; } }
});

test('finished, it says so for a while and then is gone for good', () => {
  const world = running('first-days-finished');
  const family = world.households['hh-1'];
  family.firstDays.done = view(world).firstDays.items.slice();
  markFirstDays(world, family);
  const list = view(world).firstDays;
  assert.equal(list.next, null);
  assert.equal(firstDaysCard({ firstDays: list }).finished, true);
  world.minute += FINISHED_MINUTES + 1;
  assert.equal(view(world).firstDays, undefined);
});

test('an old class opens: no list saved, an old guided start still in the save, and only a mark that cannot be is refused', () => {
  const world = running('first-days-saves');
  const old = JSON.parse(JSON.stringify(world));
  delete old.households['hh-1'].firstDays;
  old.households['hh-1'].lesson = { step: 'plant', stopped: true };
  old.households['hh-1'].tipsSeen = ['resume', 'tent', 'order'];
  validateWorld(old);
  stepWorld(old);
  assert.ok(view(old).firstDays.done.includes('site'), 'a family well along found nothing ticked');
  assert.ok(!/"lesson"|"least"/.test(JSON.stringify(view(old))), 'the old guided start reached the page');
  for (const bad of [{ done: ['nonsense'] }, { done: ['site', 'site'] }, { done: [], fed: 'yes' }, []]) {
    old.households['hh-1'].firstDays = bad;
    assert.throws(() => validateWorld(old), /Invalid first days/);
  }
  assert.ok(!existsSync(new URL('../sim/lesson.mjs', import.meta.url)) && !existsSync(new URL('../public/lesson.js', import.meta.url)));
});

test('the card and "Show me": the count, the next thing, the person on the bar first, and never a job somebody is already at', () => {
  const world = { firstDays: { items: ['site', 'job', 'house', 'plant'], done: ['site'], next: 'plant' }, land: { house: {} } };
  const card = firstDaysCard(world);
  assert.deepEqual([card.done, card.of, card.next.id, card.finished], [1, 4, 'plant', false]);
  assert.equal(firstDaysCard({ ...world, role: 'host' }), null);
  const rows = [{ id: 'a', icons: [{ key: 'plant-field', can: false }] }, { id: 'b', icons: [{ key: 'plant-field', can: true, active: true }] }, { id: 'c', icons: [{ key: 'plant-field', can: true }] }];
  assert.deepEqual(showMe(world, 'plant', rows), { person: 'c', key: 'plant-field' });
  assert.equal(showMe(world, 'plant', rows.slice(0, 2)), null);
  assert.deepEqual(showMe({}, 'house', rows), { open: '#house-open' });
  assert.equal(showMe(world, 'site', rows), null);
});
