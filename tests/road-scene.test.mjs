// The picture over the road card's words (public/road-scene.js, 2026-12-28; docs/ROAD_EAST.md), and the house's place not asked for
// while nobody is on the land to choose it (sim/homesite.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { roadSceneOf } from '../public/road-scene.js';
import { chooseRefusal, siteProjection } from '../sim/homesite.mjs';
import { spring } from './support/scrape-spring.mjs';

test('the road\'s picture is what the flight says the family is in, worst first, and nothing for a family that is home', () => {
  const name = extra => roadSceneOf({ status: 'fled', mode: 'wagon', weather: 'clear', ...extra })?.name;
  assert.equal(name({}), 'scene-road-prairie');
  assert.equal(name({ seen: { cover: 'timber' } }), 'scene-road-woods');
  assert.equal(name({ weather: 'rain' }), 'scene-road-mud');
  assert.equal(name({ bogged: {}, danger: { name: 'Sesma' } }), 'scene-road-mud');
  assert.equal(name({ waitingAt: 'Lynchburg', weather: 'rain' }), 'scene-ferry-wait');
  assert.equal(name({ camp: 'Dry out by the fire' }), 'scene-camp-rain');
  assert.equal(name({ status: 'refuged' }), 'scene-camp-rain');
  assert.equal(name({ danger: { name: 'Sesma' } }), 'scene-road-smoke');
  for (const status of ['ordered', 'stayed', 'returning', 'home']) assert.equal(name({ status }), undefined, `a family ${status} was shown the road`);
  assert.equal(roadSceneOf(null), null);
  // The wagon only where the family has one, and never in a camp or in the line at the river, whose painting has its own.
  assert.equal(roadSceneOf({ status: 'fled', mode: 'foot' }).wagon, false);
  assert.equal(roadSceneOf({ status: 'fled', mode: 'wagon', bogged: {} }).wagon, true);
  assert.equal(roadSceneOf({ status: 'fled', mode: 'wagon', waitingAt: 'Lynchburg' }).wagon, false);
});

test('every picture it names, and the one drawn until it comes, is in the library', () => {
  const frames = JSON.parse(readFileSync('public/assets/frontier-v1/atlas.json', 'utf8')).frames;
  for (const flight of [{}, { seen: { cover: 'timber' } }, { weather: 'rain' }, { bogged: {} }, { waitingAt: 'x' }, { camp: 'x' }, { danger: {} }]) {
    const scene = roadSceneOf({ status: 'fled', mode: 'wagon', ...flight });
    assert.ok(frames[scene.name], `${scene.name} is not in the library`);
    if (scene.spare) assert.ok(frames[scene.spare], `${scene.spare} is not in the library`);
  }
});

test('a family on the road east is not asked where its house will stand, and is asked again when it is home', () => {
  const world = spring(), household = world.households['hh-1'];
  world.status = 'running'; household.choosingSite = true; delete household.site; delete household.arriving;
  for (const status of ['fled', 'refuged', 'returning']) {
    household.flight = { status };
    assert.match(chooseRefusal(world, household), /road east/, `a family ${status} may choose`);
    const shown = siteProjection(world, household).choosingSite;
    assert.equal(shown.can, false); assert.equal(shown.away, true);
  }
  for (const flight of [undefined, { status: 'ordered' }, { status: 'home' }]) {
    household.flight = flight;
    assert.equal(chooseRefusal(world, household), null);
    assert.equal(siteProjection(world, household).choosingSite.away, undefined);
  }
});
