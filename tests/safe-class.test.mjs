// A class cannot be lost (the study of 2026-12-30, its eighth; docs/RECOVERY.md): a fault in one family's turn is left out and everybody
// else's day goes on; a fault nobody can place still stops the class; the teacher can go back to a copy; and a hungry family is said
// days before anybody dies.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { LEFT_OUT_LONGEST, LEFT_OUT_TICKS, partWords, steadyTicks } from '../server/steady.mjs';
import { copiesOf, keepBackup } from '../server/storage.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { familiesOverview } from '../sim/host.mjs';
import { eachFamily, inParts, part } from '../sim/parts.mjs';
import { stepWorld, validateWorld } from '../sim/world.mjs';
import { familyRows, hungerView, steadyView } from '../public/live-page.js';

const quiet = async run => { const { error, log } = console; console.error = console.log = () => {}; try { return await run(); } finally { Object.assign(console, { error, log }); } };
/** A family whose work throws: work of its own that no part of the game can carry on. */
const broken = (world, id) => { const person = world.entities[world.households[id].members[0]]; Object.defineProperty(person, 'chore', { enumerable: true, configurable: true, get() { throw new Error('a fault in this family'); } }); return person; };

test('a fault names the part it was in, and in a part that goes family by family, whose turn it was', () => {
  const world = { households: { a: { id: 'a' }, b: { id: 'b' }, c: { id: 'c' } } }, seen = [];
  const work = () => { for (const household of eachFamily(world, 'work')) { if (household.id === 'b') throw new Error('b'); seen.push(household.id); } };
  assert.throws(() => inParts(() => { part('first', () => {}); part('work', work); }), error => error.part === 'work:b');
  seen.length = 0;
  inParts(() => part('work', work), { without: ['work:b'] });
  assert.deepEqual(seen, ['a', 'c'], 'the other families did not have their turn');
  assert.throws(() => part('work', work), 'something was still left out after the tick was made');
  assert.throws(() => inParts(() => { part('one', () => {}); part('two', () => { world.bad = true; }); part('three', () => {}); }, { checked: () => { if (world.bad) throw new Error('refused'); } }), error => error.part === 'two');
});

test('the class makes its tick without the part that failed, tries it again later, and stops only when no part can be found', async () => quiet(() => {
  const steady = steadyTicks(); let bad = true; const made = [];
  const step = without => { if (bad && !without.includes('x')) throw Object.assign(new Error('x'), { part: 'x' }); made.push(without.length); };
  assert.deepEqual(steady.run(step), ['x']);
  for (let n = 0; n < LEFT_OUT_TICKS; n++) assert.deepEqual(steady.run(step), [], `tried again after ${n} ticks`);
  assert.deepEqual(steady.now, []);
  assert.deepEqual(steady.run(step), ['x'], 'it was never tried again');
  let waited = 0; while (steady.now.length) { steady.run(step); waited++; }
  assert.equal(waited, LEFT_OUT_TICKS * 2, 'a fault that stays is tried as often as a new one');
  bad = false; made.length = 0;
  for (let n = 0; n < LEFT_OUT_LONGEST; n++) steady.run(step);
  assert.ok(made.every(count => count === 0) && !steady.now.length, 'a part that works again is still left out');
  assert.throws(() => steady.run(() => { throw new Error('nowhere'); }));
  let tries = 0;
  assert.throws(() => steady.run(() => { tries++; throw Object.assign(new Error('disk'), { status: 503, part: 'x' }); }), /disk/);
  assert.equal(tries, 1, 'a disk that refuses was written to again and again');
}));

test('one family’s broken day costs that family alone: everybody else’s goes on, and the Host is told whose', async () => quiet(() => {
  const world = createGonzalesWorld('safe', 5); world.status = 'running';
  const untouched = structuredClone(world);
  const clean = structuredClone(world); for (let n = 0; n < 3; n++) stepWorld(clean);
  assert.deepEqual((() => { const same = untouched; for (let n = 0; n < 3; n++) inParts(() => stepWorld(same)); return same; })(), clean, 'a class with no fault steps differently');
  const steady = steadyTicks(), person = broken(world, 'hh-2');
  // As the server makes it: from the class before the tick each time, the fault with it.
  const tick = () => steady.run((without, checked) => inParts(() => stepWorld(world), { without, checked: checked ? () => validateWorld(world) : null }));
  const out = tick();
  assert.ok(out.length && out.every(name => name.endsWith(':hh-2') || name.endsWith(`:${person.id}`) || !name.includes(':')), out.join());
  assert.ok(out.some(name => name === 'advanceChores:hh-2'), `the family whose turn it was is not named (${out.join()})`);
  assert.equal(partWords(world, 'advanceChores:hh-2'), partWords(world, `progressTravel:${person.id}`));
  assert.match(partWords(world, 'advanceChores:hh-2'), /family/); assert.doesNotMatch(partWords(world, 'advanceChores:hh-2'), /family family/);
  assert.match(steadyView({ setAside: ['the Hall family'] }), /the Hall family/);
}));

test('a class with a fault in it goes on in the server, and the Host is told', async () => quiet(async () => {
  let faults = 0;
  const app = createClassroom({ seed: 'safe', playerCount: 5, tickMs: 30, worldFactory: (seed, count) => {
    const world = createGonzalesWorld(seed, count);
    // Survives being read back from its own text, as a real fault in a saved class does: a road east with nowhere to go.
    world.households['hh-2'].flight = { status: 'fled' };
    return world;
  } });
  try {
    const port = await app.listen(0, '127.0.0.1');
    const call = async (path, data, cookie) => { const answer = await fetch(`http://127.0.0.1:${port}${path}`, { method: data ? 'POST' : 'GET', headers: { ...(data && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }) }, ...(data && { body: JSON.stringify(data) }) }); return { status: answer.status, cookie: answer.headers.getSetCookie?.().map(one => one.split(';')[0]).join('; '), body: await answer.json() }; };
    const host = await call('/api/host', { key: app.state.hostKey });
    await call('/api/command', { id: 'safe-class-1', action: 'start', anyway: true }, host.cookie);
    for (let n = 0; n < 200 && app.state.world.tick < 5; n++) await new Promise(done => setTimeout(done, 30));
    assert.ok(app.state.world.tick >= 5, 'the class stopped');
    const page = (await call('/api/state', null, host.cookie)).body;
    assert.equal(page.fault, null); faults = page.setAside?.length || 0;
  } finally { await app.close(); }
  assert.ok(faults > 0, 'the Host was not told of the fault');
}));

test('a page that cannot be made is left as it was, and every other page still gets the class', async () => quiet(async () => {
  let spoiled = false;
  const app = createClassroom({ seed: 'page', playerCount: 5, tickMs: 30, worldFactory: (seed, count) => {
    const world = createGonzalesWorld(seed, count), household = world.households['hh-1']; let real = household.resources;
    // Only while this family's page is being made, so that the class itself has no fault in it.
    Object.defineProperty(household, 'resources', { enumerable: true, configurable: true, get() { if (spoiled && /projectPage/.test(new Error().stack)) throw new Error('this page cannot be made'); return real; }, set(value) { real = value; } });
    return world;
  } });
  try {
    const port = await app.listen(0, '127.0.0.1');
    const call = async (path, data, cookie) => { const answer = await fetch(`http://127.0.0.1:${port}${path}`, { method: data ? 'POST' : 'GET', headers: { ...(data && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }) }, ...(data && { body: JSON.stringify(data) }) }); return { status: answer.status, cookie: answer.headers.getSetCookie?.().map(one => one.split(';')[0]).join('; '), body: await answer.json() }; };
    const sam = await call('/api/join', { name: 'Sam', code: app.state.sessionCode }), ana = await call('/api/join', { name: 'Ana', code: app.state.sessionCode });
    const host = await call('/api/host', { key: app.state.hostKey });
    // Every page open, as they stay all class: Sam's first, so the others are sent after the one that cannot be made.
    const got = { sam: 0, ana: 0, host: 0 };
    for (const [who, cookie] of [['sam', sam.cookie], ['ana', ana.cookie], ['host', host.cookie]]) { const live = await fetch(`http://127.0.0.1:${port}/api/events`, { headers: { Cookie: cookie } }); (async () => { try { for await (const chunk of live.body) got[who] += Buffer.from(chunk).toString().split('\ndata: ').length - 1; } catch { /* the server closed */ } })(); }
    assert.equal((await call('/api/command', { id: 'safe-class-2', action: 'start', anyway: true }, host.cookie)).status, 200);
    await new Promise(done => setTimeout(done, 200)); spoiled = true; const from = { ...got }, tick = app.state.world.tick;
    for (let n = 0; n < 200 && app.state.world.tick < tick + 5; n++) await new Promise(done => setTimeout(done, 30));
    spoiled = false;
    assert.ok(app.state.world.tick >= tick + 5, 'one page stopped the class');
    assert.ok(got.sam <= from.sam + 1, 'the spoiled page was made: this test proves nothing');
    assert.ok(got.ana > from.ana + 2, 'the pages after it were not sent');
  } finally { await app.close(); }
}));

test('a teacher goes back to a copy: the class as it was, paused, what it was kept, and what students wrote kept', async () => quiet(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'texas-back-')), savePath = join(dir, 'classroom.json');
  const app = createClassroom({ seed: 'back', playerCount: 5, tickMs: 40, savePath, saveWithinMs: 10, worldFactory: createGonzalesWorld });
  try {
    const port = await app.listen(0, '127.0.0.1');
    const call = async (path, data, cookie) => { const answer = await fetch(`http://127.0.0.1:${port}${path}`, { method: data ? 'POST' : 'GET', headers: { ...(data && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }) }, ...(data && { body: JSON.stringify(data) }) }); return { status: answer.status, cookie: answer.headers.getSetCookie?.().map(one => one.split(';')[0]).join('; '), body: await answer.json() }; };
    const sam = await call('/api/join', { name: 'Sam', code: app.state.sessionCode });
    const host = await call('/api/host', { key: app.state.hostKey });
    let serial = 0; const order = (action, extra, cookie = host.cookie) => call('/api/command', { id: `go-back-test-${++serial}`, action, ...extra }, cookie);
    await order('start', { anyway: true });
    for (let n = 0; n < 200 && !copiesOf(savePath, app.state.sessionId).length; n++) await new Promise(done => setTimeout(done, 30));
    await order('pause');
    // The first copy was made in the lobby; five minutes on another is, and stands first.
    const kept = JSON.parse(readFileSync(savePath, 'utf8')); kept.world.status = 'running'; keepBackup(savePath, JSON.stringify(kept));
    const then = app.state.world.minute;
    await order('resume');
    for (let n = 0; n < 200 && app.state.world.minute < then + 200; n++) await new Promise(done => setTimeout(done, 30));
    assert.match((await order('go-back', { copy: 1 })).body.error, /Pause/, 'a class was taken back while it ran');
    await order('ask-question', { question: 'What happened today?' });
    await call('/api/answer', { question: app.state.teaching.asked[0].id, text: 'We planted corn.' }, sam.cookie);
    const before = (await call('/api/state', null, host.cookie)).body;
    assert.equal(before.copies[0].copy, 1);
    assert.equal((await call('/api/state', null, sam.cookie)).body.copies, undefined, 'a student was sent the copies');
    assert.equal((await order('go-back', { copy: 1 }, sam.cookie)).status, 400, 'a student took the class back');
    assert.equal((await order('go-back', { copy: 3 })).status, 400, 'a copy that is not there was opened');
    assert.equal((await order('go-back', { copy: 1 })).status, 200);
    assert.equal(app.state.world.minute, then); assert.equal(app.state.world.status, 'paused');
    assert.ok(app.state.revision > before.revision, 'a page would think the class older than what it shows');
    assert.equal(app.state.teaching.asked[0].answers[sam.body.world.householdId].text, 'We planted corn.');
    const after = (await call('/api/state', null, sam.cookie)).body; assert.equal(after.wentBack, 1); assert.equal(after.world.minute, then);
    assert.ok(readdirSync(join(dir, 'archive')).some(name => name.includes('before-going-back')), 'the class as it was is gone');
    await order('resume');
    for (let n = 0; n < 200 && app.state.world.minute <= then; n++) await new Promise(done => setTimeout(done, 30));
    assert.ok(app.state.world.minute > then, 'the class does not go on');
    assert.equal((await call('/api/state', null, host.cookie)).body.wentBackTo, undefined);
    // Another class's copies are never offered.
    keepBackup(savePath, JSON.stringify({ sessionId: 'another', world: {} }));
    assert.ok(copiesOf(savePath, app.state.sessionId).every(one => one.copy > 1));
    assert.ok(!existsSync(join(dir, 'faults.log')));
  } finally { await app.close(); rmSync(dir, { recursive: true, force: true }); }
}));

test('a computer that cannot keep up runs the class slower, and only as a real server', async () => quiet(async () => {
  for (const easePace of [true, false]) {
    const app = createClassroom({ seed: 'slow', playerCount: 30, tickMs: 10, easePace, worldFactory: createGonzalesWorld });
    try {
      const port = await app.listen(0, '127.0.0.1');
      const join = await fetch(`http://127.0.0.1:${port}/api/host`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: app.state.hostKey }) });
      const cookie = join.headers.getSetCookie().map(one => one.split(';')[0]).join('; ');
      await fetch(`http://127.0.0.1:${port}/api/command`, { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ id: 'safe-class-3', action: 'start', anyway: true }) });
      for (let n = 0; n < 200 && app.state.world.tick < 12; n++) await new Promise(done => setTimeout(done, 30));
      const page = await (await fetch(`http://127.0.0.1:${port}/api/state`, { headers: { Cookie: cookie } })).json();
      assert.equal(app.pace, 10, 'the teacher’s own pace was changed');
      if (easePace) { assert.ok(app.tickEvery >= 250, `a tick that cannot be made in ten milliseconds still comes every ${app.tickEvery}`); assert.equal(page.eased, true); assert.match(steadyView(page), /slower/); }
      else { assert.equal(app.tickEvery, 10); assert.equal(page.eased, undefined); }
    } finally { await app.close(); }
  }
}));

test('a family going hungry is marked for the teacher while it can still be helped, and only one a student is playing', () => {
  const world = createGonzalesWorld('hungry', 5), [one, two] = Object.values(world.households);
  one.played = true; world.entities[one.members[1]].hunger = { debt: 11, stage: 'starving' }; world.entities[two.members[0]].hunger = { debt: 11, stage: 'starving' };
  const live = { families: familiesOverview(world) };
  assert.equal(live.families[0].hunger, 'starving'); assert.equal(live.families[1].hunger, undefined, 'a family nobody plays is the teacher’s worry');
  assert.equal(familyRows(live, null)[0].hunger, 'starving');
  assert.match(hungerView(live), /^Starving: /);
  world.entities[one.members[1]].hunger.stage = 'hungry';
  assert.equal(hungerView({ families: familiesOverview(world) }), '', 'a short day is cried over the whole class');
});
