// The wood and brass on the panels (docs/PANEL_FRAMES.md, 2026-12-28).
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../public/style.css', import.meta.url), 'utf8');
const asked = [...new Set([...css.matchAll(/url\('?(assets\/ui\/[^')]+)'?\)/g)].map(match => match[1]))];

test('every picture the panels ask for is here, and together they are small', () => {
  assert.deepEqual(asked.toSorted(), ['assets/ui/boards.webp', 'assets/ui/frame.webp', 'assets/ui/lip.webp']);
  const bytes = asked.reduce((sum, path) => sum + statSync(new URL(`../public/${path}`, import.meta.url)).size, 0);
  assert.ok(bytes < 40 * 1024, `${bytes} bytes of panel pictures on a Chromebook's first page`);
});

test('a panel on boards has a dark colour under them, so its light letters can be read before the picture comes', () => {
  const rule = css.match(/([^{}]*)\{background-color:(#[0-9a-f]{6});background-image:url\('assets\/ui\/boards\.webp'\)/);
  assert.ok(rule, 'no dark colour under the boards');
  const [r, g, b] = [1, 3, 5].map(at => parseInt(rule[2].slice(at, at + 2), 16));
  assert.ok(Math.max(r, g, b) < 0x40, `${rule[2]} is too light under light letters`);
});
