// A town after it was burned (docs/SCRAPE.md §4a, 2026-12-31): who may be shown it, that nobody keeps shop in it, and which picture stands for
// each house. And Houston's army on its road east rather than at the next camp the moment it marches (sim/houston.mjs `houstonOnMap`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { projectWorld } from '../sim/world.mjs';
import { burnedTownsFor, emptyTowns } from '../sim/advance.mjs';
import { advanceTown } from '../sim/town.mjs';
import { tradesAt } from '../sim/shops.mjs';
import { errandOffers } from '../sim/errands.mjs';
import { establishTruth, learn } from '../sim/knowledge.mjs';
import { campClock, houstonOnMap } from '../sim/houston.mjs';
import { on } from '../sim/people.mjs';
import { TOWN_LAYOUTS } from '../sim/town-layouts.mjs';
import { burnedPicture } from '../public/burned-town.js';

const world = () => createGonzalesWorld('burned-1', 8, { map: 'colonies' });
const at = (w, ...day) => { w.minute = on(1836, ...day) + campClock(w); return w; };

test('a burned town is known to the Host at once and to a family only by its word', () => {
  const w = at(world(), 3, 31);
  assert.deepEqual(burnedTownsFor(w, null, 'host').map(one => one.siteId).sort(), ['goliad', 'gonzales', 'refugio', 'san-felipe']);
  assert.deepEqual(burnedTownsFor(w, 'hh-1', 'student'), [], 'a family was shown a town burned that nobody has told it of');
  establishTruth(w, { id: 'burned:san-felipe', text: 'San Felipe is burned.', siteId: 'san-felipe' });
  learn(w, 'hh-1', 'burned:san-felipe', { status: 'unconfirmed' });
  assert.deepEqual(burnedTownsFor(w, 'hh-1', 'student'), [{ siteId: 'san-felipe' }]);
  assert.deepEqual(projectWorld(w, 'hh-1').burnedTowns, [{ siteId: 'san-felipe' }]);
  assert.equal(projectWorld(w, 'hh-2').burnedTowns, undefined);
  assert.deepEqual(burnedTownsFor(at(w, 4, 11), null, 'host').find(one => one.siteId === 'mina'), { siteId: 'mina', wrecked: true }, 'Bastrop was wrecked, not fired');
});

test('nobody keeps shop in a burned town, nobody is seen there, and the errand says why', () => {
  const w = at(world(), 3, 30, 9);
  advanceTown(w);
  assert.ok(tradesAt(w, 'san-felipe').includes('store'), 'no shops there the hour before the fire');
  at(w, 3, 30, 11); advanceTown(w);
  assert.deepEqual(tradesAt(w, 'san-felipe'), []);
  assert.ok(tradesAt(w, 'columbia').length, 'the towns that never burned were shut too');
  const seen = projectWorld(w, null, { role: 'host' });
  const people = JSON.stringify(seen.overview ?? seen);
  assert.ok(!people.includes('"town-store-san-felipe","name"'), 'the storekeeper still stands in the ashes');
  const household = Object.values(w.households)[0]; household.settlementId = 'san-felipe';
  const offers = errandOffers(w, household, w.entities[household.principalId]);
  assert.deepEqual(offers.lines, []);
  assert.match(offers.closed, /San Felipe.* was burned\./);
  assert.ok(emptyTowns(w).has('gonzales') && !emptyTowns(w).has('columbia'));
});

test('every house of a burned town has a picture that is there, and what does not burn stands', () => {
  const { frames } = JSON.parse(readFileSync(new URL('../public/assets/frontier-v1/atlas.json', import.meta.url), 'utf8'));
  for (const town of ['san-felipe', 'harrisburg', 'goliad', 'refugio']) for (const { sprite } of TOWN_LAYOUTS[town].buildings) {
    const gone = burnedPicture(sprite, town);
    if (gone) assert.ok(frames[gone.sprite], `${sprite} in ${town} burns to ${gone.sprite}, which is not in the atlas`);
  }
  for (const stands of ['chapel', 'roofless-church-shell', 'alamo-wall-corner', 'cannon-iron-e', 'pecan', 'survey-stake']) assert.equal(burnedPicture(stands, 'goliad'), null, stands);
  assert.equal(TOWN_LAYOUTS.harrisburg.buildings.filter(one => /house|cabin|frame|timber|trading|store|mill/.test(one.sprite) && !burnedPicture(one.sprite, 'harrisburg')).length, 1, 'all but one house');
  assert.equal(burnedPicture('cabin-small', 'mina', true).sprite, 'cabin-ruin');
  assert.ok(existsSync(new URL('../public/assets/frontier-v1/atlases/burned-town.png', import.meta.url)));
});

test('Houston’s army is on the road to Harrisburg while Santa Anna is in it', () => {
  const w = world(), harrisburg = w.map.sites.harrisburg, off = () => { const spot = houstonOnMap(w); return Math.hypot(spot.x - harrisburg.x, spot.y - harrisburg.y); };
  at(w, 4, 17, 13);
  assert.ok(off() > 15, `an hour out, and ${off()} miles from Harrisburg`);
  assert.match(houstonOnMap(w).place, /on the road to Harrisburg/);
  const early = off(); at(w, 4, 18, 9);
  assert.ok(off() < early && off() > 3);
  at(w, 4, 18, 19);
  assert.equal(off(), 0); assert.equal(houstonOnMap(w).place, harrisburg.name);
});
