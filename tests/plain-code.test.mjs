// The page's code is sent without its comments (server/plain-code.mjs, docs/PERFORMANCE_LOAD.md, 2026-12-29), and is the same code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withoutComments } from '../server/plain-code.mjs';
import { fileFacts } from '../server/delivery.mjs';

test('comments go; whatever only looks like one stays, and every line keeps its number', () => {
  const keeps = [
    "const a = 'http://x//y'; // gone", 'const b = "/* not */"; /* gone */', 'const c = `// not ${ d /* gone */ } /* not */`;', "const e = /\\/\\/[/*]/g; // gone",
    'const f = g / 2; // gone', "const h = x => /[//]/.test(x) // gone", 'const i = `${ j({ k: `//${l}` }) } // not`;', "return /'/ // gone", 'const m = (n) / 2 / 3; /* gone', '   gone */ const o = 1;',
    "const p = [/`/, '`']; // gone", 'const q = "\\"// not";',
  ];
  const text = keeps.join('\n'), out = withoutComments(text);
  assert.doesNotMatch(out, /gone/);
  assert.equal((out.match(/not/g) || []).length, (text.match(/not/g) || []).length);
  assert.equal(out.split('\n').length, text.split('\n').length);
  assert.equal(out.split('\n')[9], ' const o = 1;');
  assert.equal(withoutComments('return/* gone */x'), 'return x', 'two words were run together');
  for (const broken of ["const a = 'no end // x", 'const a = `no end // x', '/* no end', 'if (a) { // x']) assert.equal(withoutComments(broken), broken, 'text it could not read to its end was cut');
});

test('every script the page may load still parses without its comments, line for line', () => {
  let before = 0, after = 0;
  for (const folder of ['../public/', '../sim/']) for (const name of readdirSync(new URL(folder, import.meta.url)).filter(one => /\.m?js$/.test(one))) {
    const text = readFileSync(new URL(folder + name, import.meta.url), 'utf8'), out = withoutComments(text);
    before += text.length; after += out.length;
    assert.equal(out.split('\n').length, text.split('\n').length, `${name}: lines moved`);
    assert.doesNotThrow(() => stripTypeScriptTypes(out), `${name} no longer parses`);
  }
  assert.ok(after < before * .72, `only ${Math.round((1 - after / before) * 100)}% of the page's code went`);
});

test('the server sends a script so, and a style sheet and a picture\'s bytes as they are', () => {
  const folder = mkdtempSync(join(tmpdir(), 'plain-'));
  try {
    for (const name of ['a.js', 'a.mjs', 'a.css', 'a.json']) writeFileSync(join(folder, name), '/* said */ x');
    const sent = name => fileFacts(join(folder, name), { keep: true }).content.toString();
    assert.deepEqual(['a.js', 'a.mjs', 'a.css', 'a.json'].map(sent), ['  x', '  x', '/* said */ x', '/* said */ x']);
    assert.equal(readFileSync(join(folder, 'a.js'), 'utf8'), '/* said */ x', 'the file itself was changed');
  } finally { rmSync(folder, { recursive: true, force: true }); }
  assert.ok(fileFacts(fileURLToPath(new URL('../public/app.js', import.meta.url)), { keep: true }).zipped().length < 200000, 'app.js is sent with its comments');
});
