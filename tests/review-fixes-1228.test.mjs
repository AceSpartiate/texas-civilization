// The game review's first fixes (2026-12-28): a student renamed or removed, a damaged save opened from its copy, Béxar's shops, who a
// family lost said in its story and on the Host's list, one best shot, and pictures that never hold up a student's order.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { backupPaths, keepBackup, openSave, readSave } from '../server/storage.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { errandFor, validateWorld } from '../sim/world.mjs';
import { BEXAR_PLACES, keeperId, tradesAt } from '../sim/shops.mjs';
import { BEXAR_LAYOUT, bexarToSite } from '../public/bexar-layout.js';
import { deathsLine, flightLine } from '../sim/ending-story.mjs';
import { bestShot, standing } from '../public/family-panel.js';
import { familyRows } from '../public/live-page.js';

const factory = (seed, players) => createGonzalesWorld(seed, players, { map: 'colonies', neighbours: true, starts: true });
async function classroom(options = {}) {
  const app = createClassroom({ seed: 'review-1228', playerCount: 8, tickMs: 10000, worldFactory: factory, ...options });
  const url = `http://127.0.0.1:${await app.listen(0, '127.0.0.1')}`;
  let n = 0;
  const post = (path, body, cookie) => fetch(url + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) }, body: JSON.stringify(body) });
  const host = (action, extra = {}) => post('/api/command', { id: `review-cmd-${++n}`, action, ...extra }, `tr_host_${app.state.sessionId}=${app.state.hostKey}`);
  const join = async name => {
    const answer = await post('/api/join', { code: app.state.sessionCode, name });
    return { status: answer.status, cookie: (answer.headers.get('set-cookie') || '').split(';')[0], body: await answer.json() };
  };
  return { app, url, host, join, post };
}
const householdOf = (app, name) => Object.values(app.state.clients).find(one => one.name === name)?.householdId;

test('the Host renames a student, and the name is refused where it is empty or another student\'s', async () => {
  const c = await classroom();
  try {
    await c.join('Rude Word'); await c.join('Ana G');
    const id = householdOf(c.app, 'Rude Word');
    assert.equal((await c.host('rename-student', { householdId: id, name: 'ana g' })).status, 400);
    assert.equal((await c.host('rename-student', { householdId: id, name: '   ' })).status, 400);
    assert.equal((await c.host('rename-student', { householdId: id, name: 'Ben T' })).status, 200);
    assert.equal(householdOf(c.app, 'Ben T'), id);
    assert.equal(householdOf(c.app, 'Rude Word'), undefined);
    const student = await c.join('Cy R');
    assert.notEqual((await c.post('/api/command', { id: 'student-tries-1', action: 'rename-student', householdId: id, name: 'X' }, student.cookie)).status, 200, 'a student renamed another');
    assert.equal(householdOf(c.app, 'Ben T'), id);
  } finally { await c.app.close(); }
});

test('a student removed in the lobby is signed out, and their seat is the family as it was dealt', async () => {
  const c = await classroom();
  try {
    const one = await c.join('Rude Word'), id = householdOf(c.app, 'Rude Word');
    const dealt = factory('review-1228', 8);
    const rolled = await c.post('/api/command', { id: 'roll-the-die-1', action: 'roll-family' }, one.cookie);
    assert.equal(rolled.status, 200, await rolled.text());
    assert.ok(c.app.state.world.households[id].roll, 'the family never rolled, so this proves nothing');
    const gone = await c.host('remove-student', { householdId: id });
    assert.equal(gone.status, 200, await gone.text());
    assert.equal(householdOf(c.app, 'Rude Word'), undefined);
    assert.deepEqual(c.app.state.world.households[id], dealt.households[id]);
    const mine = world => Object.values(world.entities).filter(entity => entity.householdId === id);
    assert.deepEqual(mine(c.app.state.world), mine(dealt));
    validateWorld(c.app.state.world);
    assert.equal((await fetch(`${c.url}/api/state`, { headers: { Cookie: one.cookie } })).status, 401, 'the removed student is still signed in');
    const next = await c.join('Dee L');
    assert.equal(next.status, 200); assert.equal(householdOf(c.app, 'Dee L'), id);
    assert.equal((await c.post('/api/command', { id: 'roll-the-die-2', action: 'roll-family' }, next.cookie)).status, 200, 'the next student could not roll');
  } finally { await c.app.close(); }
});

test('a student removed after Start leaves the family to the computer, and the next student may be given it', async () => {
  const c = await classroom({ playerCount: 5 });
  try {
    for (const name of ['A', 'B', 'C', 'D', 'E']) await c.join(name);
    await c.host('start');
    const id = householdOf(c.app, 'C');
    assert.equal((await c.join('Late')).status, 409, 'a full class took a sixth student');
    assert.equal((await c.host('remove-student', { householdId: id })).status, 200);
    assert.equal(c.app.state.world.households[id].absent, true);
    assert.equal((await c.join('Late')).status, 200);
    assert.equal(householdOf(c.app, 'Late'), id);
    assert.equal(c.app.state.world.households[id].absent, undefined);
    assert.equal(c.app.state.world.households[id].unseated, undefined);
  } finally { await c.app.close(); }
});

test('a damaged save is opened from its newest copy that reads, paused, and the damaged file is kept', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'review-save-')), savePath = join(dir, 'classroom.json');
  try {
    let c = await classroom({ savePath });
    await c.join('Ana'); await c.host('start');
    const session = c.app.state.sessionId;
    await c.app.close();
    assert.ok(existsSync(backupPaths(savePath)[0]), 'no copy was made while the class was played');
    writeFileSync(savePath, readFileSync(savePath, 'utf8').slice(0, 5000));
    c = await classroom({ savePath });
    assert.equal(c.app.state.sessionId, session);
    assert.notEqual(c.app.state.world.status, 'running');
    assert.ok(readdirSync(join(dir, 'archive')).some(name => /damaged/.test(name)));
    const seen = await (await fetch(`${c.url}/api/state`, { headers: { Cookie: `tr_host_${session}=${c.app.state.hostKey}` } })).json();
    assert.ok(seen.restoredSave?.savedAt, 'the Host is not told');
    await c.app.close();
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('three copies are kept, newest first, and a save from another build is refused, never replaced', () => {
  const dir = mkdtempSync(join(tmpdir(), 'review-copies-')), path = join(dir, 'classroom.json');
  try {
    for (const n of [1, 2, 3, 4]) keepBackup(path, JSON.stringify({ n }));
    assert.deepEqual(backupPaths(path).map(at => JSON.parse(readFileSync(at, 'utf8')).n), [4, 3, 2]);
    // With a copy that reads perfectly well waiting: another build's save is refused, not swapped for it.
    keepBackup(path, JSON.stringify({ saveVersion: 3, sessionId: 'abcdef123456', world: factory('review-1228', 5) }));
    writeFileSync(path, JSON.stringify({ saveVersion: 1 }));
    assert.throws(() => openSave(path), /Unsupported save version/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a family near Béxar can trade there, in a new class and in one saved before', () => {
  const world = factory('review-1228', 22);
  const family = Object.values(world.households).find(one => one.settlementId === 'bexar');
  assert.ok(family, 'no family was dealt to Béxar');
  assert.deepEqual(tradesAt(world, 'bexar').sort(), ['blacksmith', 'store']);
  for (const [trade, at] of Object.entries(BEXAR_PLACES)) {
    const drawn = bexarToSite(BEXAR_LAYOUT.buildings.find(one => one.id === at.building));
    assert.ok(Math.hypot(drawn.x - at.x, drawn.y - at.y) < .001, `${trade} is not at the door of its drawn house`);
  }
  assert.equal(world.map.shops.bexar.length, 3);
  assert.ok(errandFor(world, family.id, family.principalId).lines.some(line => line.trade === 'store'));
  validateWorld(world);
  const dir = mkdtempSync(join(tmpdir(), 'review-bexar-')), path = join(dir, 'old.json');
  try {
    delete world.map.shops.bexar; delete world.entities[keeperId('bexar', 'blacksmith')];
    for (const id of ['town-store-bexar', 'town-carpenter-bexar']) { world.entities[id].deals = world.entities[id].deals.filter(deal => !['store', 'carpenter'].includes(deal)); delete world.entities[id].shopSpot; }
    assert.deepEqual(tradesAt(world, 'bexar'), []);
    writeFileSync(path, JSON.stringify({ saveVersion: 3, world }));
    assert.deepEqual(tradesAt(readSave(path).world, 'bexar').sort(), ['blacksmith', 'store']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a family\'s story says who it lost and how, counted and never named', () => {
  const person = health => ({ kind: 'person', name: 'Secret Name', health });
  const world = list => ({ entities: Object.fromEntries(list.map((one, i) => [`p${i}`, person(one)])) });
  const house = n => ({ members: Array.from({ length: n }, (_, i) => `p${i}`) });
  const starved = { condition: 'dead', starved: true }, sick = { condition: 'dead', disease: 'flux' }, killed = { condition: 'dead' }, well = { condition: 'well' };
  assert.equal(deathsLine(world([well, well]), house(2)), null);
  assert.equal(deathsLine(world([starved, well]), house(2)), 'One of the family died of hunger.');
  assert.equal(deathsLine(world([starved, starved, sick, well]), house(4)), '3 of the family died: 2 of hunger and one of sickness.');
  assert.equal(deathsLine(world([starved, starved]), house(2)), '2 of the family died of hunger. Nobody was left alive at the end.');
  const gone = { ...world([starved, starved]), map: { sites: { w: { name: 'Washington' } } }, events: [], director: {} };
  const fled = { ...house(2), id: 'hh-1', flight: { status: 'refuged', refuge: 'w' } };
  assert.doesNotMatch(flightLine(gone, fled), /camped at/, 'a family with nobody alive is said to be camped');
  assert.match(flightLine({ ...gone, ...world([starved, well]) }, fled), /camped at Washington/);
  assert.doesNotMatch(deathsLine(world([killed, well]), house(2)), /Secret/);
});

test('the Host\'s list is told which children died of hunger', () => {
  const [row] = familyRows({ families: [{ id: 'hh-1', name: 'x', people: [], lost: 3, lostHunger: 2 }] }, null);
  assert.equal(row.lost, 3); assert.equal(row.lostHunger, 2);
});

test('one person is the best shot, and never a small child', () => {
  const one = (id, age, hunting) => ({ id, age, skills: { hunting }, health: { condition: 'well' } });
  const family = [one('baby', 1, 3), one('small', 4, 3), one('son', 15, 3), one('father', 40, 3), one('girl', 12, 2)];
  assert.equal(bestShot(family).id, 'father');
  assert.deepEqual(family.map(person => standing(person, family)), ['', '', 'a steady shot', 'the best shot on this land', 'a steady shot']);
});
