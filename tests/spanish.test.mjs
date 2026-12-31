// Help in Spanish (public/spanish.js, public/spanish-words.js; docs/SPANISH_HELP.md): what the screen teaches by has its Spanish, and a line
// reworded in English cannot quietly lose it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SPANISH_LINES, SPANISH_PATTERNS } from '../public/spanish-words.js';
import { spanishOf } from '../public/spanish.js';
import { TIPS } from '../public/tips.js';
import { ITEMS } from '../public/first-days.js';
import { ORDER_NAMES, PANEL_SUMMARIES } from '../public/family-panel.js';
import { CHORES } from '../sim/chores.mjs';

const words = { lines: SPANISH_LINES, patterns: SPANISH_PATTERNS.map(([pattern, spanish]) => [new RegExp(pattern, 'u'), spanish]) };
const es = text => spanishOf(text, words);
const without = lines => lines.filter(line => !es(line));

test('every tip, every First days step, every job and what each job is has its Spanish', () => {
  assert.deepEqual(without(Object.values(TIPS)), [], 'tips');
  const worlds = [{ land: { arriving: true } }, { land: {} }, { land: { house: {} } }, { land: {}, work: { a: [{ id: 'harvest-field', can: true }, { id: 'clear-plot', can: true }] } }];
  assert.deepEqual(without(Object.values(ITEMS).flatMap(item => [item.name, ...worlds.map(world => item.how(world))])), [], 'First days');
  assert.deepEqual(without([...Object.values(CHORES).map(chore => chore.name), ...Object.values(ORDER_NAMES)]), [], 'job names');
  assert.deepEqual(without(Object.values(PANEL_SUMMARIES)), [], 'what each job is');
});

test('a button named in the Spanish is named as it is written on the button, in English', () => {
  for (const [english, spanish] of Object.entries(SPANISH_LINES)) {
    const named = [...english.matchAll(/“([^”]+)”/g)].map(match => match[1]);
    for (const [, name] of spanish.matchAll(/“([^”]+)”/g)) assert.ok(named.includes(name), `“${name}” is not in the English of: ${english}`);
  }
});

test('a line with a name or a number keeps them, and a line nobody has put into Spanish has none', () => {
  assert.equal(es('Pick a house for 17'), 'Elige una casa para 17');
  assert.equal(es('What should Ana María keep doing?'), '¿Qué debe seguir haciendo Ana María?');
  assert.equal(es('Reuben Proofwright is too young to be sent.'), 'Reuben Proofwright es muy joven para ir.');
  assert.equal(es('50 logs · 1 day · beds for 4'), '50 troncos · 1 día de trabajo · camas para 4');
  assert.equal(es('106 logs · 2½ days · beds for 8'), '106 troncos · 2½ días de trabajo · camas para 8');
  assert.equal(es('  Plant   the field '), 'Sembrar el campo', 'however the page has spaced it');
  for (const line of ['Something nobody wrote', '', '17', 'constructor', 'toString']) assert.equal(es(line), null, line);
});

test('nothing is said twice in English, or left with a hole in it', () => {
  for (const [english, spanish] of [...Object.entries(SPANISH_LINES), ...SPANISH_PATTERNS]) {
    assert.ok(spanish.length > 1 && spanish !== english, english);
    const caught = (english.match(/\((?!\?)/g) || []).length;
    if (/^\^/.test(english)) for (const [, n] of spanish.matchAll(/\$(\d)/g)) assert.ok(Number(n) <= caught, `${english} catches only ${caught}`);
  }
  // Said to one student, as a teacher in Texas would: never "vosotros", and never "usted" for a child.
  for (const spanish of Object.values(SPANISH_LINES)) assert.doesNotMatch(spanish, /\b(vosotros|vuestr[oa]s?|usted|ustedes|coged?|ordenador)\b/i, spanish);
});
