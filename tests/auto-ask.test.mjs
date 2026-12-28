// "What should Hiram keep doing?" (2026-12-28, the game review; sim/auto.mjs `autoJobs`, `giveJob`; public/auto-ask.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSettledWorld } from './support/settled.mjs';
import { applyAction, autoJobsFor, projectWorld } from '../sim/world.mjs';
import { asksForAJob } from '../public/auto-ask.js';

const running = seed => { const world = createSettledWorld(seed); world.status = 'running'; return world; };
const father = world => world.entities[world.households['hh-1'].principalId];
const seen = (world, id) => projectWorld(world, 'hh-1', 'student', { includeMap: false }).entities.find(one => one.id === id);
const choose = (world, id, chore) => applyAction(world, 'hh-1', { action: 'set-auto', entityId: id, auto: true, chore });

test('the jobs offered are work that repeats: what can be begun first, then the great works that must wait, each saying why', () => {
  const world = running('auto-ask-1'), { person, jobs } = autoJobsFor(world, 'hh-1', father(world).id);
  assert.equal(person.name, father(world).given || father(world).name);
  assert.ok(jobs.length >= 3, `only ${jobs.length} jobs were offered`);
  assert.equal(jobs[0].id, 'plant-field');
  world.households['hh-1'].resources.seed = 0;
  const short = autoJobsFor(world, 'hh-1', father(world).id).jobs;
  assert.deepEqual(short.filter(job => job.why).map(job => [job.id, job.why]), [['plant-field', 'Not enough seed.']]);
  assert.equal(short.at(-1).id, 'plant-field', 'a job that must wait stood before one that can be begun');
  assert.ok(jobs.every(job => !['hunt-land', 'practice', 'visit-shop'].includes(job.id)));
  assert.throws(() => autoJobsFor(world, 'hh-2', father(world).id), /one of your family/);
});

test('a job chosen puts them on auto and at it at once; a job not on the list leaves auto off', () => {
  const world = running('auto-ask-2'), man = father(world), job = autoJobsFor(world, 'hh-1', man.id).jobs.find(one => !one.why);
  assert.throws(() => choose(world, man.id, 'visit-shop'), /jobs listed/);
  assert.equal(man.auto, undefined, 'a refused job switched auto on');
  choose(world, man.id, job.id);
  assert.equal(man.auto, true); assert.equal(man.order.chore, job.id);
  assert.ok(man.chore, 'they stood about until the next tick');
  assert.match(seen(world, man.id).autoTask.says, /over and over/);
});

test('the page asks once: not for somebody with a job remembered, in the army, on the road east, or a small child', () => {
  const world = running('auto-ask-3'), man = father(world), view = { flight: null };
  assert.equal(asksForAJob(seen(world, man.id), view), true);
  choose(world, man.id, autoJobsFor(world, 'hh-1', man.id).jobs[0].id);
  assert.equal(asksForAJob(seen(world, man.id), view), false, 'it would ask to switch auto off');
  applyAction(world, 'hh-1', { action: 'set-auto', entityId: man.id, auto: false });
  assert.ok(seen(world, man.id).keeps, 'the page is not told a job is remembered');
  assert.equal(asksForAJob(seen(world, man.id), view), false, 'a remembered job is asked for again');
  const grown = { id: 'x', age: 30 };
  assert.equal(asksForAJob({ ...grown, service: { status: 'serving' } }, view), false);
  assert.equal(asksForAJob(grown, { flight: { status: 'fled' } }), false);
  assert.equal(asksForAJob(grown, { flight: { status: 'home' } }), true);
  assert.equal(asksForAJob({ id: 'x', age: 6 }, view), false);
});
