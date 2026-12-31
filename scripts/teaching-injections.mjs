// The regressions tests/teaching.test.mjs guards, injected one at a time (CLAUDE.md: "A new test is not evidence until it has failed").
// Each replaces one exact piece of a file, runs the tests, checks that the test written for it failed, and puts the file back.
//
// Run: npm run test:teaching-injections  → writes docs/evidence/teaching-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const FILES = ['tests/teaching.test.mjs'];
const T = { cards: 'the film is short', shots: 'a film shows the words', letter: "Travis's letter is whole", words: 'the words are found where', recap: 'a recap tells a family', talk: 'a talking point is offered', day: 'a day ends with a question', before: '"Previously" is told' };
const INJECTIONS = [
  { name: 'a shot names a claim HISTORY.md does not have', file: 'sim/how-we-got-here.mjs', from: "'HIST-TEX-1190'", to: "'HIST-TEX-9190'", expect: T.cards },
  { name: 'the page writes other words than the voice says', file: 'sim/how-we-got-here.mjs', from: 'Texas is part of Mexico.', to: 'Texas is Mexican now.', expect: T.cards },
  { name: 'the words run a shot behind', file: 'public/film.js', from: 'seconds >= shot.start', to: 'seconds > shot.start + 4', expect: T.shots },
  { name: 'the voice drops a sentence of the letter', file: 'sim/documents.mjs', from: 'our flag still waves proudly from the walls', to: 'our flag still waves', expect: T.letter },
  { name: 'a word is marked every time it stands', file: 'sim/glossary.mjs', from: 'if (!id || seen.has(id)) continue;', to: 'if (!id) continue;', expect: T.words },
  { name: 'a family is told another family\'s story', file: 'sim/recap.mjs', from: 'event.householdId === householdId && ', to: 'event.householdId && ', expect: T.recap },
  { name: 'a sealed thing is told in a recap', file: 'sim/recap.mjs', from: " && event.visibility !== 'sealed'", to: '', expect: T.recap },
  { name: 'news is told before it reached the family', file: 'sim/recap.mjs', from: ' && report.receivedMinute <= to', to: '', expect: T.recap },
  { name: 'a rumour is told as a thing known', file: 'sim/recap.mjs', from: "report.status !== 'rumor' && GREAT_NEWS", to: 'GREAT_NEWS', expect: T.recap },
  { name: 'the projector shows a family\'s private event', file: 'sim/recap.mjs', from: "event.visibility === 'public' && ", to: '', expect: T.recap },
  { name: 'a question tells what the families have not heard', file: 'sim/recap.mjs', from: 'const happened = (world, topic) => {', to: 'const happened = (world, topic) => { if (world.truth?.[topic]) return true;', expect: T.recap },
  { name: 'a talking point put away comes back', file: 'sim/talk.mjs', from: ' || put.includes(one.id)', to: '', expect: T.talk },
  { name: 'a talking point stands for ever', file: 'sim/talk.mjs', from: ' && now < momentOf(world, one.moment) + TALK_STANDS', to: '', expect: T.talk },
  { name: 'the Host\'s page is sent the answers', file: 'server/teaching.mjs', from: '? { answered:', to: '? { answers: open.answers, answered:', expect: T.day },
  { name: 'what a student typed is markup in the report', file: 'server/teaching.mjs', from: ".replace(/[&<>\"']/g,", to: '.replace(/[&]/g,', expect: T.day },
  { name: 'an answer is taken after the question closed', file: 'server/teaching.mjs', from: 'if (open) open.open = false;', to: '', expect: T.day },
  { name: 'the class plays on under the question', file: 'server/teaching.mjs', from: "if (s.world.status === 'running') s.world.status = 'paused';", to: '', expect: T.day },
  { name: 'stopping and opening again are two days', file: 'server/teaching.mjs', from: '  if (s.world.minute <= teaching.from) return;\n', to: '', expect: T.before },
  { name: 'an ordinary pause tells the last day again', file: 'server/teaching.mjs', from: ' && last && world.minute === teaching.from', to: ' && last', expect: T.before },
];

const failing = output => [...new Set([...output.matchAll(/^\s*✖ (.+?) \(\d/gm)].map(match => match[1].trim()).filter(name => !/^tests[\\/]/.test(name) && name !== 'failing tests:'))];
const run = () => { const result = spawnSync(process.execPath, ['--test', ...FILES], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }); return failing(`${result.stdout}${result.stderr}`); };

// Every pattern is checked before anything runs, so a stale one fails in a second rather than thirty injections in.
for (const injection of INJECTIONS) {
  const original = readFileSync(injection.file, 'utf8');
  if (!original.replace(/\r\n/g, '\n').includes(injection.from)) throw new Error(`Injection pattern not found in ${injection.file}: ${injection.name}`);
}
const clean = run();
if (clean.length) throw new Error(`The tests fail before anything is injected: ${clean.join('; ')}`);
const record = [];
for (const injection of INJECTIONS) {
  const original = readFileSync(injection.file, 'utf8');
  const crlf = original.includes('\r\n');
  const text = original.replace(/\r\n/g, '\n').replace(injection.from, injection.to);
  writeFileSync(injection.file, crlf ? text.replace(/\n/g, '\r\n') : text);
  let failed;
  try { failed = run(); } finally { writeFileSync(injection.file, original); }
  const caught = failed.some(name => name.includes(injection.expect));
  record.push({ name: injection.name, file: injection.file, expected: injection.expect, caught, failed });
  console.log(`${caught ? 'CAUGHT' : 'MISSED'} ${injection.name}${caught ? '' : ` (failed: ${failed.join('; ') || 'nothing'})`}`);
}
if (run().length) throw new Error('The tests fail after every file was put back');
mkdirSync('docs/evidence', { recursive: true });
writeFileSync('docs/evidence/teaching-injections.json', `${JSON.stringify({ record: 'teaching-injections', date: new Date().toISOString().slice(0, 10), files: FILES, caught: record.filter(one => one.caught).length, of: record.length, injections: record }, null, 2)}\n`);
console.log(`\n${record.filter(one => one.caught).length} of ${record.length} caught by the test written for them. Wrote docs/evidence/teaching-injections.json`);
