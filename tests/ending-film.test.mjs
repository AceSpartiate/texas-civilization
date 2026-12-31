// The ending's films and the last screen that opens on history (owner, 2026-12-30; sim/what-came-next.mjs, docs/FILMS.md). Each test was
// shown to fail with its rule taken out (scripts/ending-film-injections.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { ENDING_PARTS, ENDING_SHOTS, WHO_GAINED, endingFilm } from '../sim/what-came-next.mjs';
import { familyEnding, hostEnding, endingProjection } from '../sim/ending.mjs';
import { endingReading } from '../public/ending.js';
import { endedClass } from './support/ended-class.mjs';

const history = readFileSync('HISTORY.md', 'utf8');
const words = text => text.trim().split(/\s+/).length;
const ENDED = endedClass('ending-film-test', 5, { played: 2 });
const fresh = () => structuredClone(ENDED);
const kill = (world, ids) => { for (const id of ids) world.entities[id].health.condition = 'dead'; };

test('each kind of ending has its own part, and what came next is told to everybody last', () => {
  const plain = { over: true, left: true, dead: false, burned: false, land: 0 };
  assert.deepEqual(endingFilm(plain), ['home', 'next']);
  assert.deepEqual(endingFilm({ ...plain, burned: true, dead: true, land: 640 }), ['burned', 'lost', 'land', 'next']);
  assert.deepEqual(endingFilm({ ...plain, left: false, dead: true, burned: true, land: 640 }), ['nobody', 'next']);
  assert.deepEqual(endingFilm({ ...plain, over: false, dead: true }), ['next'], 'a class ended early was told how its spring ended');
});

test('the server picks a family\'s film from its own ending, and the room is shown only what came next', () => {
  const world = fresh(), id = 'hh-1', household = world.households[id];
  for (const one of household.members) if (world.entities[one].health) world.entities[one].health.condition = 'healthy';
  delete household.flight?.burned;
  const kinds = () => familyEnding(world, id).film;
  assert.equal(kinds().at(-1), 'next');
  assert.ok(!kinds().includes('lost') && !kinds().includes('nobody'), kinds().join());
  kill(world, household.members.slice(0, 1));
  assert.ok(kinds().includes('lost'), 'a family with somebody dead was not told so');
  household.flight = { ...(household.flight || {}), burned: world.minute - 5000 };
  assert.equal(kinds()[0], 'burned');
  kill(world, household.members);
  assert.deepEqual(kinds(), ['nobody', 'next']);
  assert.deepEqual(hostEnding(world).film, ['next']);
  const early = fresh(); early.minute = 200000;
  assert.deepEqual(familyEnding(early, id).film, ['next']);
  // Nothing of it goes out while the class runs.
  const running = fresh(); running.status = 'running';
  assert.deepEqual(endingProjection(running, id, 'student'), {});
});

test('what came next tells who lost as well as who won, in short sentences with their claims', () => {
  const next = ENDING_PARTS.next, all = next.map(shot => shot.say).join(' ');
  for (const said of [/San Jacinto/, /Republic of Texas/, /slavery/, /free Black people/, /Tejanos/, /Cherokee/, /United States and Mexico are at war/, /made up/]) assert.match(all, said);
  assert.match(ENDING_PARTS.land.map(shot => shot.say).join(' '), /Native families already live there/);
  for (const shot of ENDING_SHOTS) {
    for (const sentence of shot.say.split(/(?<=[.!?])\s+/)) assert.ok(words(sentence) <= 20, `too long to read off a wall: ${sentence}`);
    assert.ok(shot.shows, `${shot.id} says nothing to somebody who cannot see it`);
    for (const claim of shot.claims) assert.match(history, new RegExp(`\\*\\*${claim}\\*\\*`), `${claim} is not in HISTORY.md`);
  }
  for (const shot of next.slice(0, -1)) assert.ok(shot.claims.length, `${shot.id} names no claim`);
});

test('every part has its film in both copies the page may ask for, the same words in the voice as on the page, and all of it short', () => {
  let longest = 0;
  for (const [part, shots] of Object.entries(ENDING_PARTS)) {
    const at = `public/assets/films/ending-${part}`, cut = JSON.parse(readFileSync(`${at}.json`, 'utf8'));
    assert.ok(existsSync(`${at}.webp`) && existsSync(`${at}-student.webm`), `${part} has no picture`);
    assert.equal(existsSync(`${at}-host.webm`), part === 'next', 'the projector is only ever shown what came next');
    assert.ok(statSync(`${at}-student.webm`).size < 6e6, `${part} is too heavy for thirty Chromebooks at once`);
    assert.deepEqual(Object.keys(cut.shots), shots.map(shot => shot.id));
    for (const shot of shots) assert.equal(cut.said[shot.id], shot.say, `the voice says other words over ${shot.id}: narrate and cut it again (docs/FILMS.md)`);
    if (part !== 'nobody') longest += cut.length;
  }
  assert.ok(longest <= 125, `${longest.toFixed(0)} seconds is too long to sit through`);
});

test('the last screen reads the history before the sum', () => {
  const reading = endingReading(familyEnding(fresh(), 'hh-1'));
  assert.ok(reading.next.join(' ').includes(ENDING_PARTS.next[4].say) && reading.next.includes(WHO_GAINED[0]));
  const page = readFileSync('public/ending.js', 'utf8').replace(/\r\n/g, '\n'), view = page.slice(page.indexOf('function familyView'));
  assert.ok(view.indexOf('parts.push(story)') < view.indexOf('nextView(') && view.indexOf('nextView(') < view.indexOf('parts.push(count)'), 'the sum stands before the history');
});

test('between periods, a family with nobody left is told so, not where it "stands so far"', () => {
  const world = fresh(), id = 'hh-1', card = () => endingReading(endingProjection(world, id, 'student').ending.family).numbers.join(' ');
  for (const one of world.households[id].members) if (world.entities[one].health) world.entities[one].health.condition = 'healthy';
  world.period = 1; world.director.milestones['bexar-end'] = true;
  assert.match(card(), /where your family stands so far/);
  kill(world, world.households[id].members.filter(one => world.entities[one].health));
  assert.match(card(), /Nobody in your family is left on the farm\. .*watching your neighbours/);
  assert.doesNotMatch(card(), /stands so far/);
});
