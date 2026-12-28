// A student who is here and has given no order for ten minutes of play is said so on the Host's class panel (2026-12-28, the game
// review; docs/HOST_PAGE.md §2.20): counted while the class runs, never while it is paused, gone with their next order, and never sent
// to a student.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';

test('a student here with no order for the time is flagged to the Host alone, not in a pause, and an order clears it', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'texas-quiet-'));
  const app = createClassroom({ seed: 'quiet', playerCount: 5, savePath: join(dir, 'save.json'), tickMs: 20, quietMs: 900, worldFactory: createGonzalesWorld });
  const stop = new AbortController();
  try {
    const port = await app.listen(0, '127.0.0.1');
    const call = async (path, data, cookie) => { const answer = await fetch(`http://127.0.0.1:${port}${path}`, { method: data ? 'POST' : 'GET', headers: { ...(data && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }) }, body: data && JSON.stringify(data) }); return { status: answer.status, body: await answer.json(), cookie: answer.headers.get('set-cookie')?.split(';')[0] }; };
    const sam = await call('/api/join', { name: 'Sam', code: app.state.sessionCode }), ana = await call('/api/join', { name: 'Ana', code: app.state.sessionCode });
    const host = await call('/api/host', { key: app.state.hostKey }), id = sam.body.world.householdId, other = ana.body.world.householdId;
    // Sam's page is open; Ana's is not, so Ana is gone and never "quiet".
    const stream = await fetch(`http://127.0.0.1:${port}/api/events`, { headers: { Cookie: sam.cookie }, signal: stop.signal }); void stream.body.getReader().read();
    const quiet = async () => (await call('/api/state', null, host.cookie)).body.presence.quiet || {};
    const wait = ms => new Promise(done => setTimeout(done, ms));
    const until = async (test, ms = 30000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await test()) return true; await wait(40); } return false; };
    await wait(1100);
    assert.deepEqual(await quiet(), {}, 'flagged in the lobby');
    assert.equal((await call('/api/command', { id: 'quiet-start', action: 'start', anyway: true }, host.cookie)).status, 200);
    assert.ok(await until(async () => (await quiet())[id] >= 1), 'a student who gave no order was not flagged');
    assert.equal((await quiet())[other], undefined, 'a student whose page is closed was called quiet');
    assert.equal((await call('/api/state', null, sam.cookie)).body.presence, undefined, 'a student was sent it');
    const name = await call('/api/command', { id: 'quiet-order', action: 'rename', surname: 'Reyes' }, sam.cookie);
    assert.equal(name.status, 200, name.body.error);
    assert.equal((await quiet())[id], undefined, 'an order did not clear it');
    assert.equal((await call('/api/command', { id: 'quiet-pause', action: 'pause' }, host.cookie)).status, 200);
    await wait(1300);
    assert.equal((await quiet())[id], undefined, 'flagged in a pause');
    assert.equal((await call('/api/command', { id: 'quiet-resume', action: 'resume' }, host.cookie)).status, 200);
    await wait(60);
    assert.equal((await quiet())[id], undefined, 'the pause was counted');
  } finally { stop.abort(); await app.close?.(); rmSync(dir, { recursive: true, force: true }); }
});
