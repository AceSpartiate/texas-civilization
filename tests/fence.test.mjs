// A town's rail enclosure is one fence, however wide the town's lots are drawn (public/fence.js; seen broken at Velasco, 2026-12-31).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wormPanels } from '../public/fence.js';

test('the panels of a worm fence meet all along the line, however long it is', () => {
  for (const length of [200, 640, 1900]) for (const way of [[1, 0], [0, 1]]) {
    const wide = 80, line = [{ x: 0, y: 0 }, { x: way[0] * length, y: way[1] * length }], panels = wormPanels(line, 1, wide);
    const along = p => Math.abs(p.dx * way[0] + p.dy * way[1]) * p.k * wide;
    assert.ok(Math.abs(panels.reduce((sum, p) => sum + along(p), 0) - length) < 1, `${length} long, the panels cover ${panels.reduce((sum, p) => sum + along(p), 0)}`);
  }
  assert.equal(wormPanels([{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 300, y: 300 }], 2, 80).length > 4, true);
});

test('a town\'s rail fence is laid by it', () => {
  assert.match(readFileSync(new URL('../public/town-art.js', import.meta.url), 'utf8'), /wall\.sprite === 'fence-rail'[\s\S]{0,400}wormPanels\(/);
});
