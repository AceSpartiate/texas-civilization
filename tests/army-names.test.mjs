// An army's name on the map keeps clear of the names already down (seen 2026-12-31 on the Host's screen: "Sesma's column · about 750"
// written across "Gonzales" and a family beside it).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { nameLine, namesDown } from '../public/army-view.js';

test('an army\'s name goes over the names already on the map', () => {
  const names = namesDown([{ name: 'Gonzales', y: 100, box: { x: 60, y: 86, w: 80, h: 18 } }, { name: 'Wiley', y: 108, box: { x: 150, y: 94, w: 90, h: 18 } }]);
  const y = nameLine(names, 20, 200, 104);
  assert.ok(y <= 85, `written at ${y}, across Gonzales at 100`);
  assert.equal(nameLine(namesDown([]), 20, 200, 104), 104, 'with nothing in its way it stays where it asked');
  assert.match(readFileSync(new URL('../public/app.js', import.meta.url), 'utf8'), /const armyNames = namesDown\(window\.__labelsDrawn\.drawn\)/, 'the page gives the armies the names it wrote');
});
