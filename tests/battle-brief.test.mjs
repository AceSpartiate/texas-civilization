// The short words under a fight, and the class view cleared for it (2026-12-28, the game review; docs/BATTLES.md §18): one line a
// class can read before it changes, saying nothing its caption does not, with the whole account behind "How do we know?".
import test from 'node:test';
import assert from 'node:assert/strict';
import { ENGAGEMENTS } from '../sim/battle-stage.mjs';
import { BRIEF_KEYS, FIGHT_SOURCES, briefOf } from '../sim/battle-brief.mjs';
import { crowdedOut, roomForWords } from '../public/fight-words.js';
import { createCinema, CINEMA } from '../public/battle-cinema.js';

const phases = Object.values(ENGAGEMENTS).flatMap(fight => fight.phases.map(phase => ({ fight, phase, key: `${fight.id}/${phase.id}` })));
const words = text => text.split(/\s+/).filter(Boolean).length;

test('every phase of every fight has short words, no longer than a class reads before they change, and none is written for a phase that is not there', () => {
  assert.ok(phases.length > 100);
  for (const { fight, phase, key } of phases) {
    const brief = briefOf(fight.id, phase);
    assert.ok(brief, `${key} says nothing`);
    assert.ok(words(brief) <= 21, `${key} is ${words(brief)} words: ${brief}`);
    assert.match(brief, /[.!?”"]$/, `${key} is cut short: ${brief}`);
  }
  const known = new Set(phases.map(one => one.key));
  assert.deepEqual(BRIEF_KEYS.filter(key => !known.has(key)), []);
  for (const fight of Object.values(ENGAGEMENTS)) assert.ok(FIGHT_SOURCES[fight.id]?.length, `${fight.id} does not say where its account comes from`);
});

test('a story told later is still called one in the short words, and a year or a number in them is in the caption too', () => {
  const said = key => { const [id, phase] = key.split('/'); return briefOf(id, ENGAGEMENTS[id].phases.find(one => one.id === phase)); };
  assert.match(said('alamo/the-line'), /story told many years later/);
  assert.match(said('alamo/the-line'), /doubt/);
  assert.match(said('san-jacinto/waiting'), /disputed story/);
  for (const { fight, phase, key } of phases) for (const year of briefOf(fight.id, phase).match(/\b1[78]\d\d\b/g) || []) assert.ok(phase.caption.includes(year), `${key} gives a year its caption does not: ${year}`);
});

test('the strip stands clear of the page: between the side columns, beside a box in the corner, and over a bar along the foot', () => {
  const frame = { left: 0, top: 0, right: 1366, bottom: 768, width: 1366, height: 768 };
  const place = (boxes, height = 70) => { const at = roomForWords(frame, boxes, height), foot = frame.bottom - at.bottom; return { left: at.left, right: at.left + at.width, top: foot - height, bottom: foot }; };
  const clear = (one, box) => one.right <= box.left || one.left >= box.right || one.bottom <= box.top || one.top >= box.bottom;
  const bare = place([]);
  assert.ok(bare.bottom > 740 && bare.right <= 1366 && bare.left >= 0);
  const bar = { left: 0, right: 1366, top: 700, bottom: 768 }, corner = { left: 10, right: 390, top: 600, bottom: 695 }, side = { left: 0, right: 300, top: 60, bottom: 700 };
  for (const boxes of [[bar], [corner], [bar, corner], [side], [side, bar]]) {
    const at = place(boxes);
    for (const box of boxes) assert.ok(clear(at, box), `${JSON.stringify(at)} stands on ${JSON.stringify(box)}`);
    assert.ok(at.right - at.left >= 300, 'no room was left to read in');
  }
  assert.ok(place([corner]).top > 600, 'the strip rose over a corner box it had room beside');
});

test('the strip waits while an open card and a tip leave it no room, and stands where only the page itself is narrow', () => {
  const frame = { left: 0, top: 0, right: 1024, bottom: 768, width: 1024, height: 768 };
  const faces = { left: 10, right: 305, top: 200, bottom: 660 }, card = { left: 380, right: 650, top: 420, bottom: 640 }, tip = { left: 658, right: 1010, top: 510, bottom: 632 };
  assert.equal(crowdedOut(frame, [faces], [card, tip]), true);
  assert.equal(crowdedOut(frame, [faces], []), false);
  assert.equal(crowdedOut(frame, [faces, { left: 420, right: 1010, top: 60, bottom: 700 }], [card]), false, 'a page too narrow by itself lost its line for good');
});

test('the Alamo\'s film opens on the fort with a quarter of the smoke, which comes up as the shot ends; another fight keeps its field', () => {
  const field = { cx: 10, cy: 10, scale: 100 }, open = { cx: 11, cy: 9, scale: 200 };
  const film = extra => {
    const cinema = createCinema({ mode: 'host' }), input = { focus: true, battleId: 'x', field, open: null, members: [], live: true, firing: true, running: true, ended: false, reduced: false, current: field, home: null, liftPx: 0, ...extra };
    let now = 0;
    while (cinema.state !== 'establish' && now < 20000) { cinema.update(input, now); now += 50; }
    const from = now, seen = [];
    while (cinema.state === 'establish' && now < 40000) { seen.push({ t: now - from, view: cinema.view(now), smoke: cinema.smoke(now) }); cinema.update(input, now); now += 50; }
    return { seen, after: cinema.view(now) };
  };
  const fort = film({ open }), plain = film({});
  assert.ok(fort.seen.length > 100, 'the opening shot was not held');
  assert.equal(fort.seen[0].smoke, CINEMA.openSmoke);
  assert.equal(fort.seen[Math.floor(fort.seen.length / 2)].smoke, CINEMA.openSmoke);
  assert.ok(fort.seen.at(-1).smoke > .95, 'the smoke did not come back');
  assert.ok(Math.abs(fort.seen.at(-1).view.scale - 200) < 3 && Math.abs(fort.after.cx - 11) < .5, 'it does not end on the fort');
  assert.ok(Math.abs(plain.seen.at(-1).view.scale - 100) < 3, 'another fight no longer ends on its field');
});
