// More room on a small screen (owner, 2026-12-30: yes to the study's fifth suggestion; docs/FAMILY_PANEL.md, amendment 2026-12-30 "clear
// space"): words only over somebody in the picture, and never the same words out of two mouths. The column's foot is held in
// tests/family-column.test.mjs and the six works in tests/short-bar.test.mjs; the page itself in `npm run test:clear-screen`.
// Every one was seen failing against the mistake it guards: `npm run test:clear-screen-injections`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { speechLayout } from '../public/speech.js';
import { talkLines } from '../sim/childhood.mjs';

test('somebody off the edge of the picture is not heard, and somebody in it is', () => {
  const size = { width: 1366, height: 633, now: 1000 };
  for (const [name, x, y] of [['above', 600, -30], ['below', 600, 700], ['left', -20, 300], ['right', 1400, 300]]) {
    const spot = speechLayout(size).place({ id: `off-${name}`, x, y, w: 160, h: 40, left: x - 80, top: y - 60 });
    assert.equal(spot, null, `words stood on the screen for somebody off it, ${name}`);
  }
  assert.ok(speechLayout(size).place({ id: 'in', x: 600, y: 300, w: 160, h: 40, left: 520, top: 240 }), 'somebody in the picture said nothing');
});

test('two children talking at once never say the same words, nor are given the same answer', () => {
  let ticks = 0;
  for (let tick = 0; tick < 400; tick++) {
    const entities = { mother: { id: 'mother', name: 'Ann Reed', given: 'Ann', sex: 'female', age: 34, kind: 'person', kin: { role: 'mother' } }, father: { id: 'father', name: 'Tom Reed', given: 'Tom', sex: 'male', age: 36, kind: 'person', kin: { role: 'father' } } };
    const members = ['mother', 'father'];
    for (const [i, id] of ['a', 'b', 'c', 'd'].entries()) {
      entities[id] = { id, name: `${id} Reed`, given: id, sex: 'male', age: 5 + i, kind: 'person', kin: { role: 'son' }, talk: { withId: i % 2 ? 'father' : 'mother', phase: 'talking', since: 0, from: 0 } };
      members.push(id);
    }
    const lines = talkLines({ seed: 'two-mouths', tick, entities, households: {} }, { id: 'hh', members });
    assert.equal(lines.length, 8, 'a child or a grown-up went quiet');
    const said = lines.map(line => line.text);
    assert.equal(new Set(said).size, said.length, `the same words twice at tick ${tick}: ${said.join(' | ')}`);
    ticks++;
  }
  assert.equal(ticks, 400);
});
