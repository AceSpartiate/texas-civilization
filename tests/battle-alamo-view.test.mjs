// The Alamo drawn by the one renderer (public/battle-view.js), from the engine's own projection of sim/battles/alamo.mjs, on
// a canvas that records what is drawn: the garrison along its walls, the guns and their canister, the named people where the
// record puts them, the ladders, the night, and a family's own man going down at his post and lying still (docs/BATTLES.md
// §7). Each test is proved by an injection that fails it and no other in this file (scripts/battle-injections.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { boxesMeet } from '../public/speech.js';
import { createBattleView, layoutSide, regularity } from '../public/battle-view.js';
import { militaryNotices } from '../public/military-attention.js';
import { phaseOffset, projectBattle } from '../sim/battle-stage.mjs';
import { ALAMO } from '../sim/battles/alamo.mjs';

function fakeContext() {
  const calls = [];
  const noop = name => (...args) => { calls.push([name, ...args]); };
  const ctx = new Proxy({ calls, globalAlpha: 1, fillStyle: '', measureText: text => ({ width: String(text).length * 6 }), createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }) }, {
    get(target, key) { return key in target ? target[key] : noop(key); },
    set(target, key, value) { if (key === 'fillStyle') target.calls.push(['fillStyle', value]); target[key] = value; return true; },
  });
  return ctx;
}
function fakeArt() {
  const drawn = [];
  return {
    drawn,
    animated: (ctx, clip, x, y, size, seed, options) => { drawn.push({ clip, x, y, size, seed, ...options }); return size; },
    drawSprite: (ctx, sprite, x, y, size, options) => { drawn.push({ sprite, x, y, size, ...options }); return size; },
    miniPerson: () => {},
  };
}
// Béxar at the map's origin; the compound 0.3 miles east. A camera at the compound's scale.
const camera = { toScreen: p => ({ x: 683 + (p.x - 0.33) * 2600, y: 384 + (p.y + 0.11) * 2600 }), figure: 40, scale: 2600 };
const world = minute => ({ minute, map: { sites: { bexar: { x: 0, y: 0 } } }, battles: { alamo: { id: 'alamo', start: 0, participants: {}, alerted: {}, told: {}, heard: {} } } });
const at = (phase, into = 0) => phaseOffset(ALAMO, phase) + into;
const alamo = (minute, options = {}) => projectBattle(world(minute), 'alamo', options);
/** Frames at 60 a second for `seconds`, the clock moving `perTick` minutes each `tickMs`. */
function run(view, art, from, { seconds, perTick = 2, tickMs = 1000, options = {}, t0 = 0 }) {
  let last = null, ctx = null;
  for (let t = t0; t < t0 + seconds * 1000; t += 1000 / 60) {
    ctx = fakeContext();
    last = view.draw(ctx, alamo(from + Math.floor((t - t0) / tickMs) * perTick, options), { camera, time: t, now: t, tickMs, wind: { x: 0.3, y: 0 }, bounds: { width: 1366, height: 768 } });
  }
  return { last, ctx };
}

test('the garrison stands along its walls, evenly, each wall facing out over itself, and a family\'s man takes one place on it', () => {
  const battle = alamo(at('day-24', 100));
  const north = battle.groups.find(group => group.id === 'north'), west = battle.groups.find(group => group.id === 'west');
  assert.ok(north && west, 'the walls are not drawn as parts of the garrison');
  assert.ok(north.facing.y < -0.9 && west.facing.x < -0.9, 'a wall does not face out over itself');
  const slots = layoutSide(north);
  assert.equal(slots.length, north.drawn);
  const spanned = Math.max(...slots.map(slot => slot.across)) - Math.min(...slots.map(slot => slot.across));
  assert.ok(Math.abs(spanned - north.spread.width) < 1e-9, `the north wall's men do not stand along its length: ${spanned}`);
  assert.ok(regularity(slots.map(slot => ({ x: slot.across, y: slot.along }))) < 0.1, 'the men on the wall do not stand evenly');
  // The Mexican lines outside are loose parties, not a wall.
  assert.ok(battle.groups.filter(group => group.side === 'mexican').every(group => group.style !== 'wall'));
});

test('Seguín rides out on his own animated horse at the Alamo', () => {
  const art = fakeArt(), view = createBattleView(art);
  const south = alamo(at('night-25', 170)).people.find(one => one.id === 'seguin');
  const east = alamo(at('night-25', 190)).people.find(one => one.id === 'seguin');
  assert.equal(south.heading, 'south');
  assert.equal(east.heading, 'east');
  run(view, art, at('night-25', 170), { seconds: 2, perTick: 2 });
  assert.ok(art.drawn.some(one => one.clip === 'seguin-mounted-walk-s'));
  art.drawn.length = 0;
  run(view, art, at('night-25', 190), { seconds: 2, perTick: 2 });
  assert.ok(art.drawn.some(one => one.clip === 'seguin-mounted-walk-e'));
});

// Astra's waist-up riflemen over the parapet (2026-10-12, `alamo-parapet-service`), wired 2026-10-25 (batch W of
// docs/ART_PLAN_LOCAL_2026-10-25.md): each wall's sampled men drawn from the waist up with the waist on the wall's top, the wall's
// own height in public/alamo-layout.js drawn as the compound is, out over their own wall, on the musket's clock. Before, the full
// standing volunteer fired on the wall's line.
test('the garrison fires over its parapets from the waist up, the waist on each wall\'s top, out over its own wall', async () => {
  const { PARAPET_AT, parapetLift } = await import('../public/battle-view.js');
  const { ALAMO_DRAWN_HEIGHT } = await import('../public/alamo-layout.js');
  // About a man high at the camera Watch frames the fort with, a man standing for 100 feet of ground (owner, 2026-12-30).
  const wallToMan = 10 * ALAMO_DRAWN_HEIGHT / 100;
  assert.ok(wallToMan >= 0.75 && wallToMan <= 1.1, `a ten-foot wall is drawn ${wallToMan} of a man`);
  assert.match(readFileSync(new URL('../public/bexar-art.js', import.meta.url), 'utf8'), /wall\.height\*ALAMO_DRAWN_HEIGHT\*ppf/, 'the walls are not drawn at the height the men stand on');
  const art = fakeArt(), view = createBattleView(art);
  const { last } = run(view, art, at('repulse', 2), { seconds: 24, perTick: 0 });
  const battle = alamo(at('repulse', 2));
  const parapet = art.drawn.filter(one => /^volunteer-parapet-/.test(one.sprite || ''));
  for (const [wall, heading, feet] of [['north', 'n', 10], ['west', 'w', 12.5], ['south', 's', 10], ['palisade', 's', 8]]) {
    const group = battle.groups.find(one => one.id === wall), lift = parapetLift(feet, camera);
    assert.ok(Math.abs(lift - feet * ALAMO_DRAWN_HEIGHT * camera.scale / 5280) < 1e-9);
    const centre = camera.toScreen(group), near = parapet.filter(one => one.sprite.startsWith(`volunteer-parapet-${heading}-`) && Math.abs(one.x - centre.x) <= group.spread.width * camera.scale / 2 + 40 && Math.abs(one.y + lift - centre.y) < 40);
    assert.ok(near.length, `nobody drawn over the ${wall} wall facing ${heading}`);
  }
  // Every part of the load is drawn over a run of the fight: aimed, fired, loading and the ramrod.
  for (const part of ['aim', 'fire', 'load', 'ramrod']) assert.ok(parapet.some(one => one.sprite.endsWith(`-${part}`)), `nobody drawn at the ${part}`);
  assert.ok(parapet.every(one => one.flip === false), 'a parapet man is mirrored');
  assert.ok(last.parapet.n > 0 && last.parapet.w > 0 && last.parapet.s > 0, `the view does not report the men over the walls: ${JSON.stringify(last.parapet)}`);
  // The church's gunners on their platform are not drawn over a parapet.
  assert.ok(!parapet.some(one => /-e-/.test(one.sprite)), 'somebody fires over a parapet facing east (the church)');
  // As a student sees them (fixed 2026-10-25, "fix the alamo wall defenders"): each waist on the top of the very wall he fires
  // over - the north wall and the palisade run aslant, and the parts' points (sim/battles/alamo.mjs `ALAMO_FEET`) stand yards
  // inside the walls, where the standing men were drawn - never sunk into its face or floating over the plaza; drawn at the
  // standing volunteer's scale; and far enough apart along his wall that two men never run together into one brown band.
  const { ALAMO_FEET, ALAMO_PLAN_ORIGIN } = await import('../sim/battles/alamo.mjs');
  const { ALAMO_LAYOUT } = await import('../public/alamo-layout.js');
  for (const [part, where] of Object.entries({ north: 'north-wall', west: 'west-wall', southwest: 'sw-battery', south: 'south-wall', palisade: 'palisade' }))
    assert.deepEqual(PARAPET_AT[part], ALAMO_FEET[where], `the page's copy of where the ${part} part stands has parted from the battle's`);
  const wallOf = id => ALAMO_LAYOUT.walls.find(one => one.id === id);
  const runs = { north: [wallOf('north-0').a, wallOf('north-11').b, 10], west: [wallOf('west-perimeter').a, wallOf('west-perimeter').b, 12.5],
    southwest: [wallOf('west-perimeter-south').a, wallOf('west-perimeter-south').b, 7], south: [wallOf('south-perimeter').a, wallOf('south-perimeter').b, 10],
    palisade: [wallOf('palisade-south').a, wallOf('palisade-south').b, 8] };
  const screen = feet => camera.toScreen({ x: ALAMO_PLAN_ORIGIN.x + feet.x / 5280, y: ALAMO_PLAN_ORIGIN.y + feet.y / 5280 });
  const off = (p, a, b) => { const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2))); return Math.hypot(p.x - a.x - t * (b.x - a.x), p.y - a.y - t * (b.y - a.y)); };
  const figurePx = Math.min(60, camera.figure * 0.95), frame = new Set(), men = [];
  // Each man once, at his post, not every frame of the run.
  for (const one of [...art.drawn].reverse().filter(one => /^volunteer-parapet-/.test(one.sprite || ''))) { const key = `${one.x.toFixed(1)},${one.y.toFixed(1)}`; if (!frame.has(key)) { frame.add(key); men.push(one); } }
  assert.ok(men.length >= 8, `only ${men.length} men drawn over the parapets`);
  const onWall = {};
  for (const man of men) {
    // Which wall's top his waist is on: his waist put back down by that wall's drawn height lies on its line.
    const [part, miss] = Object.entries(runs).map(([id, [a, b, feet]]) => [id, off({ x: man.x, y: man.y + parapetLift(feet, camera) }, screen(a), screen(b))]).sort((x, y) => x[1] - y[1])[0];
    assert.ok(miss < 1.5, `a man over the parapet (${man.sprite}) has his waist ${miss.toFixed(1)} px off the top of the nearest wall (the ${part})`);
    // At the standing volunteer's scale: her 150 pixels hat to waist against his 277.
    assert.ok(Math.abs(man.size - figurePx * 150 / 277) < 1e-6, `a man over the parapet drawn ${man.size.toFixed(1)} px, not ${(figurePx * 150 / 277).toFixed(1)}`);
    (onWall[part] ||= []).push(man);
  }
  for (const part of ['north', 'west', 'south', 'palisade']) assert.ok(onWall[part]?.length, `nobody on the top of the ${part} wall`);
  for (const [part, list] of Object.entries(onWall)) for (const [i, a] of list.entries()) for (const b of list.slice(i + 1)) {
    const apart = Math.hypot(a.x - b.x, a.y - b.y);
    assert.ok(apart >= a.size * 1.2 - 0.5, `two men on the ${part} wall are drawn ${apart.toFixed(1)} px apart, less than a body (${a.size.toFixed(1)} px) and a fifth`);
  }
});

test('the guns fire each dated shot once, the defenders\' canister throws a cone of smoke, and the batteries bombard all day', () => {
  const art = fakeArt(), view = createBattleView(art);
  const { last } = run(view, art, at('repulse'), { seconds: 12, perTick: 2 });
  assert.ok(last.gunShotsBy['north-gun'] >= 3, `the north battery fired ${last.gunShotsBy['north-gun']} canister`);
  assert.ok(last.gunShotsBy.eighteen >= 1, 'the 18-pounder did not fire');
  assert.ok(last.smoke >= 30, `the canister left only ${last.smoke} puffs`);
  assert.ok(art.drawn.some(one => one.clip === 'canister-burst'), 'the canister shot lacked its authored smoke-and-dust cone');
  assert.ok(art.drawn.some(one => one.clip === 'cannon-18pdr-e-recoil' || one.clip === 'cannon-18pdr-w-recoil'), 'the 18-pounder used a generic field gun');
  assert.ok(art.drawn.some(one=>/^cannon-alamo-north-[ew]-recoil$/.test(one.clip||'')),'north battery uses its own gun');
  assert.ok(art.drawn.some(one=>/^cannon-alamo-church-[ew]-recoil$/.test(one.clip||'')),'church battery uses its own gun');
  assert.ok(art.drawn.find(one=>/^cannon-18pdr-[ew]-recoil$/.test(one.clip||'')).size>art.drawn.find(one=>/^cannon-alamo-north-[ew]-recoil$/.test(one.clip||'')).size,'18-pounder must remain larger than the north gun');
  assert.ok(art.drawn.some(one=>one.clip==='travis-battery-fire-n'),'Travis aims north in his own loading/firing sequence');
  assert.ok(art.drawn.some(one=>/^lancer-upright-(march|idle)-[ens]$/.test(one.clip||'')),'staged Alamo cavalry keep their upright lances');
  assert.ok(art.drawn.some(one => one.clip === 'volunteer-gun-ram' || one.clip === 'volunteer-gun-fire'), 'no crew served the defenders\' guns');
  // A day of the siege: the Mexican batteries at work, and their crews are regulars.
  const artDay = fakeArt(), day = createBattleView(artDay);
  const siege = run(day, artDay, at('day-26'), { seconds: 20, perTick: 240, tickMs: 9500 }).last;
  assert.ok(Object.keys(siege.gunShotsBy).some(id => id.startsWith('battery-')), `no battery fired on a siege day: ${JSON.stringify(siege.gunShotsBy)}`);
  assert.ok(artDay.drawn.some(one => /^cannon-siege-battery-/.test(one.sprite || one.clip || '')), 'the Mexican battery used a generic field gun');
  assert.ok(artDay.drawn.filter(one => one.clip === 'canister-burst').every(one => !/battery-/.test(one.seed)), 'a Mexican siege battery was mistaken for canister');
  assert.ok(artDay.drawn.some(one => one.clip === 'regular-gun-ram' || one.clip === 'regular-gun-fire'), 'the batteries have no Mexican crews');
});

test('a family\'s man at his post fires until the moment he falls, then goes down and lies still, and never fires again', () => {
  const art = fakeArt(), view = createBattleView(art);
  const man = { id: 'p-1', kind: 'person' };
  const fell = at('north-wall', 4);
  // The engine's one path for a person's fate at its moment (`fates`, as the Alamo's director stages them), and the wall he
  // stands on (`units`), whose fire he fires with.
  const options = { members: [man.id], fates: { [man.id]: { fate: 'killed', minute: fell } }, units: { [man.id]: 'north' } };
  const poses = [];
  for (let t = 0; t < 26000; t += 1000 / 30) {
    const minute = at('repulse') + Math.floor(t / 1000) * 2;
    view.draw(fakeContext(), alamo(minute, options), { camera, time: t, now: t, tickMs: 1000, bounds: { width: 1366, height: 768 } });
    view.memberDrawn(man.id, { x: 0.33, y: -0.11 }, 40);
    poses.push({ minute, pose: view.memberPose(man, t) });
  }
  const before = poses.filter(one => one.minute < fell), after = poses.filter(one => one.minute > fell + 6); // a fall takes seconds since 2026-09-30 (§16.1)
  assert.ok(before.some(one => one.pose.clip === 'volunteer-fire-reload'), 'he did not fire before he fell');
  assert.ok(before.every(one => !/idle/.test(one.pose.clip || '')), 'he stood idle at his post while the wall was attacked');
  assert.ok(before.every(one => !one.pose.fallen), 'he was drawn falling before his moment');
  assert.ok(poses.some(one => one.pose.sprite === 'volunteer-injured'), 'he was not seen going down');
  assert.ok(after.length && after.every(one => one.pose.sprite === 'volunteer-reclining' && !one.pose.clip), 'he did not lie still after he fell');
  assert.ok(view.evidence.memberFalls.some(one => one.id === man.id && one.fate === 'killed'));
});

test('Travis falls at the north battery; Joe fires from cover, hides when found, then comes out', () => {
  const art = fakeArt(), view = createBattleView(art);
  const { last } = run(view, art, at('alarm'), { seconds: 5, perTick: 1 });
  // Travis running to the north battery; since 2026-09-26 the rest of the famous garrison at their posts too (sim/people.mjs).
  for (const name of ['Travis', 'Joe', 'Crockett', 'Bowie']) assert.ok(last.people.some(one => one.name === name), `${name} is not drawn at the alarm`);
  assert.ok(last.linesShown.includes('al-travis'), 'Travis\'s words were not drawn over him');
  const fall = run(view, art, at('repulse'), { seconds: 6, perTick: 2, t0: 6000 }).last;
  assert.ok(fall.people.find(one => one.name === 'Travis')?.fell, 'Travis did not fall in the repulse');
  const artRooms = fakeArt(), rooms = createBattleView(artRooms);
  run(rooms, artRooms, at('rooms'), { seconds: 2, perTick: 2 });
  assert.ok(artRooms.drawn.some(one => one.clip === 'joe-fire-door'), 'Joe was not drawn firing from cover');
  const artHiding = fakeArt(), hiding = createBattleView(artHiding);
  run(hiding, artHiding, at('end'), { seconds: 2, perTick: 2 });
  assert.ok(artHiding.drawn.some(one => one.clip === 'joe-hide'), 'Joe was not drawn hiding when found');
  const artEnd = fakeArt(), end = createBattleView(artEnd);
  const said = run(end, artEnd, at('end', 5), { seconds: 12, perTick: 1 }).last;
  assert.ok(artEnd.drawn.some(one => one.clip === 'joe-emerge'), 'Joe was not drawn coming out');
  assert.ok(said.linesShown.includes('e-joe'), 'Joe\'s own words were not drawn');
});

test('the columns carry ladders, climb the north wall on them, and the assault is fought in the dark until the dawn comes up', () => {
  const artAdvance = fakeArt(), advance = createBattleView(artAdvance);
  run(advance, artAdvance, at('advance'), { seconds: 1, perTick: 2 });
  assert.ok(artAdvance.drawn.some(one => one.clip === 'ladder-carried-e'), 'the columns did not carry the dedicated ladder art');
  assert.ok(!artAdvance.drawn.some(one => one.clip === 'regular-climb'), 'a soldier climbed before reaching the wall');
  const art = fakeArt(), view = createBattleView(art);
  const { ctx } = run(view, art, at('north-wall'), { seconds: 4, perTick: 2 });
  assert.ok(art.drawn.some(one => one.clip === 'regular-climb'), 'nobody was drawn climbing a ladder');
  assert.ok(art.drawn.some(one => one.sprite === 'ladder-set-e' || one.sprite === 'ladder-set-w'), 'no ladder was set against the wall');
  // The dark is Astra's grade (2026-10-12, public/alamo-battle-art.js `drawAlamoGrade`), eased in screen time; Claude's
  // `night-grade` is not laid over it.
  assert.ok(ctx.calls.some(call => call[0] === 'fillStyle' && /rgba\(14,20,44,0\.[1-9]/.test(call[1])), 'the assault before dawn was drawn in daylight');
  assert.ok(!art.drawn.some(one => /-grade$/.test(one.sprite || '')), "Claude's grade is laid over Astra's at the Alamo");
  const washed = fakeArt(), plain = washed.drawSprite;
  washed.drawSprite = (c, sprite, ...rest) => (sprite.endsWith('-grade') ? 0 : plain(c, sprite, ...rest));
  const { ctx: washCtx } = run(createBattleView(washed), washed, at('north-wall'), { seconds: 1, perTick: 2 });
  assert.ok(washCtx.calls.find(call => call[0] === 'fillStyle' && /rgba\(14,20,44/.test(call[1])), 'without its grade the assault before dawn was drawn in daylight');
  assert.ok(ctx, 'ran');
  const artDay = fakeArt(), day = createBattleView(artDay);
  const noon = run(day, artDay, at('day-26', 300), { seconds: 1 }).ctx;
  assert.ok(!noon.calls.some(call => call[0] === 'fillStyle' && /rgba\(14,20,44/.test(call[1])) && !artDay.drawn.some(one => /-grade$/.test(one.sprite || '')), 'a siege day was drawn dark');
  assert.ok(alamo(at('advance')).light > alamo(at('end', 25)).light, 'the dawn did not come up through the assault');
});

test('the red flag of no quarter flies over Béxar as a plain red field, never as the Come and Take It flag', () => {
  const art = fakeArt(), view = createBattleView(art);
  run(view, art, at('red-flag', 30), { seconds: 1, perTick: 20 });
  assert.ok(art.drawn.some(one => one.clip === 'flag-red-wind'), 'the red flag did not use its own waving sheet');
  assert.ok(!art.drawn.some(one => one.clip === 'flag-come-and-take-it-wind'), 'the Alamo was drawn with the Gonzales flag');
  assert.equal(alamo(at('red-flag', 30)).flag.kind, 'red');
});

test('the huts burn with a distant animated plume only after the fire begins', () => {
  const art = fakeArt(), view = createBattleView(art);
  run(view, art, at('huts', 20), { seconds: 1 });
  assert.ok(!art.drawn.some(one => one.clip === 'smoke-column-far-rise'), 'smoke began before the huts burned');
  art.drawn.length = 0;
  run(view, art, at('huts', 70), { seconds: 1, t0: 1000 });
  assert.ok(art.drawn.some(one => one.clip === 'smoke-column-far-rise'), 'the burning huts did not draw their distant plume');
});

test('the storming\'s card goes up over the quiet reminder that somebody is inside, and not over a question', () => {
  const world = {
    role: 'student', householdId: 'hh-1', request: null, encounter: null,
    entities: [{ id: 'p-1', name: 'Asa Tuttle', given: 'Asa', householdId: 'hh-1', health: { condition: 'well' }, service: { besieged: true, status: 'serving' } }],
    battleAlert: { id: 'battle:alamo:assault:hh-1', entityId: 'p-1', title: 'The walls are stormed', text: "At Asa Tuttle's side: they're at the walls!", field: { x: 1, y: 1 } },
  };
  const kinds = militaryNotices(world).map(notice => notice.kind);
  assert.ok(kinds.includes('battle'), `the storming's card was held back by the reminder: ${kinds}`);
  world.entities[0].service.courier = 'open';
  assert.ok(!militaryNotices(world).some(notice => notice.kind === 'battle'), 'the card went up over an open question');
});

test("the assault's words never lie on one another, no more than five are up at once, and Travis's are not lost for want of room", () => {
  const art = fakeArt(), view = createBattleView(art);
  let most = 0, met = 0; const said = new Set();
  // The whole of the alarm and the repulse on the page: every rounded box is a bubble's, as drawSpeech draws it.
  for (let t = 0; t < 40000; t += 1000 / 15) {
    const boxes = [], ctx = fakeContext();
    ctx.roundRect = (x, y, w, h) => boxes.push({ x, y, w, h });
    ctx.measureText = text => ({ width: String(text).length * 6.4 });
    view.draw(ctx, alamo(at('alarm') + Math.floor(t / 1000)), { camera, time: t, now: t, tickMs: 1000, bounds: { width: 1366, height: 768 } });
    most = Math.max(most, boxes.length);
    for (let i = 0; i < boxes.length; i++) for (let j = 0; j < i; j++) if (boxesMeet(boxes[i], boxes[j])) met++;
    for (const id of view.evidence.linesShown) said.add(id);
  }
  assert.equal(met, 0, `${met} pairs of bubbles were drawn one on the other`);
  assert.ok(most >= 2 && most <= 5, `${most} bubbles at once`);
  assert.ok(said.has('al-travis'));
});
