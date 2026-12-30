// Does leaving before the order cost lives, and do the shorter waits at the rivers mend it (owner, 2026-12-28; docs/SCRAPE.md §19)?
// The same class at the opening of the spring, run each way with the computer playing every family: going on the order; going on the
// news with the full wait (`early-1`), half of it (`early-.5`), and half with the camp kept apart from the crowd (`early-.5apart`).
// The arms set the wait themselves, so the study stands whatever `EARLY_CROSSING_SHARE` is.
// Run: node scripts/early-leaving-study.mjs "$PWD" 18 6     (about a quarter of an hour; six classes, six workers: five minutes)
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { pathToFileURL } from 'node:url';
const ARMS = ['order', 'early-1', 'early-.5', 'early-.5apart'];
if (isMainThread) {
  const [tree, n, w] = [process.argv[2], +process.argv[3], +process.argv[4]], queue = Array.from({ length: n }, (_, i) => `ew-${i}`), rows = []; let done_ = 0;
  await Promise.all(Array.from({ length: Math.min(w, n) }, () => new Promise(done => {
    const one = new Worker(new URL(import.meta.url), { workerData: { tree } });
    const next = () => { const seed = queue.shift(); if (seed) one.postMessage(seed); else { one.terminate(); done(); } };
    one.on('message', m => { rows.push(...m); console.log(`class ${++done_} of ${n}`); next(); }); one.on('error', e => { console.log('ERR', e.stack); done(); }); next();
  })));
  const mean = a => a.reduce((s, v) => s + v, 0) / (a.length || 1), by = arm => rows.filter(r => r.arm === arm), base = new Map(by('order').map(r => [r.id, r]));
  for (const zone of [null, true, false]) for (const arm of ARMS) {
    const l = by(arm).filter(r => (zone === null || r.zone === zone) && r.went); const d = l.map(r => r.dead - base.get(r.id).dead);
    console.log(`zone=${zone}`.padEnd(11), arm.padEnd(10), 'n', l.length, 'dead', mean(l.map(r => r.dead)).toFixed(2), 'captured', mean(l.map(r => r.captured)).toFixed(2), 'diff', mean(d).toFixed(2), 'se', (Math.sqrt(mean(d.map(x => (x - mean(d)) ** 2)) / (d.length || 1))).toFixed(2), 'wait h', mean(l.map(r => r.wait)).toFixed(0), 'crossings', mean(l.map(r => r.crossings)).toFixed(1), 'road d', mean(l.map(r => r.road)).toFixed(1), 'refuge d', mean(l.map(r => r.refuge)).toFixed(1), 'home d', mean(l.map(r => r.home)).toFixed(1), 'left', mean(l.map(r => r.left)).toFixed(1), 'glory', mean(l.map(r => r.glory)).toFixed(1));
  }
  const why = {}; for (const r of rows) for (const c of r.causes) { (why[r.arm] ??= {})[c] = (why[r.arm][c] || 0) + 1; } console.log(JSON.stringify(why, null, 1));
} else {
  const load = p => import(pathToFileURL(`${workerData.tree}/${p}`).href);
  const { createGonzalesWorld } = await load('sim/gonzales.mjs'), { rollFamily, stepWorld, applyAction } = await load('sim/world.mjs'), { beginSecondPeriod, beginThirdPeriod } = await load('sim/periods.mjs');
  const { packFlight, earlyProjection } = await load('sim/scrape.mjs'), { farmFate } = await load('sim/advance.mjs'), { mainPersonId } = await load('sim/family.mjs'), { familyEnding } = await load('sim/ending.mjs');
  const finish = world => { for (let t = 0; t < 12000 && !world.director.complete && world.status === 'running'; t++) stepWorld(world); };
  parentPort.on('message', seed => {
    const w0 = createGonzalesWorld(seed, 16, { map: 'colonies', neighbours: true, starts: true });
    for (const h of Object.values(w0.households)) rollFamily(w0, h);
    w0.status = 'running'; finish(w0); beginSecondPeriod(w0); w0.status = 'running'; finish(w0); beginThirdPeriod(w0); w0.status = 'running';
    const out = [];
    const everEarly = new Set();
    for (const arm of ['early-1', 'early-.5', 'early-.5apart', 'order']) {
      const world = structuredClone(w0), share = arm === 'order' ? null : parseFloat(arm.slice(6)), apart = arm.endsWith('apart'), T = {};
      for (const h of Object.values(world.households)) T[h.id] = { wait: 0, crossings: 0, road: 0, refuge: 0, home: 0, left: 0, d0: new Set(h.members.filter(id => ['dead', 'captured'].includes(world.entities[id].health?.condition))) };
      const start = world.minute;
      for (let t = 0; t < 12000 && !world.director.complete && world.status === 'running'; t++) {
        const before = world.minute; stepWorld(world); const days = (world.minute - before) / 1440;
        for (const h of Object.values(world.households)) {
          const k = T[h.id], f = h.flight;
          if (share !== null && !f) { const card = earlyProjection(world, h); if (card?.refuges?.length) { const { take, refuge } = packFlight(card); const main = mainPersonId(world, h);
            for (const id of [main, ...h.members]) { try { applyAction(world, h.id, { action: 'flee', entityId: id, take, refuge }); everEarly.add(`${seed}/${h.id}`); k.left = (world.minute - start) / 1440; break; } catch { /* another hand */ } } } }
          if (!f) { k.home += days; continue; }
          if (f.crossing) { if (f.crossing.siteId !== k.at) { k.at = f.crossing.siteId; k.crossings++; if (f.early && share !== null) { const helpSick = h.members.some(id => world.entities[id].health?.condition === 'sick' && (world.entities[id].age ?? 99) < 10) ? .5 : 1; f.crossing.until = world.minute + 18 * 60 * Math.min(share, helpSick); } } k.wait += days * 24; }
          // Since 2026-12-30 the game gives an early family its own ground (`ownGround`): `apart` is the game's rule, the others are without it.
          if (!apart && f.early) delete f.apart;
          if (f.status === 'fled') { k.fled = true; k.road += days; if (!k.left) k.left = (world.minute - start) / 1440; } else if (f.status === 'refuged') k.refuge += days; else k.home += days;
        }
      }
      for (const h of Object.values(world.households)) { const k = T[h.id], id = `${seed}/${h.id}`, gone = h.members.map(m => world.entities[m]).filter(p => !k.d0.has(p.id)), dead = gone.filter(p => p.health?.condition === 'dead');
        let glory = 0; try { glory = familyEnding(world, h)?.glory ?? h.glory ?? 0; } catch { glory = h.glory ?? 0; }
        out.push({ arm, id, went: everEarly.has(id), zone: Boolean(farmFate(world, h)), dead: dead.length, captured: gone.filter(p => p.health?.condition === 'captured').length, causes: dead.map(p => p.health.illness || p.health.cause || p.health.disease || 'other'), ...k, d0: undefined, glory: typeof glory === 'number' ? glory : 0 }); }
    }
    parentPort.postMessage(out);
  });
}
