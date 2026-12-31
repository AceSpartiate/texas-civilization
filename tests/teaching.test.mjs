// What the game teaches (docs/TEACHING.md, 2026-12-28, the game review): the film before Start, "Previously", the question that ends a
// day and the report, Travis's letter, the words to tap and the talking points. Each test was shown to fail with its rule taken out
// (scripts/teaching-injections.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClassroom } from '../server/app.mjs';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { momentOf } from '../sim/directors.mjs';
import { DOCUMENTS } from '../sim/documents.mjs';
import { GLOSSARY, wordsIn } from '../sim/glossary.mjs';
import { HOW_WE_GOT_HERE } from '../sim/how-we-got-here.mjs';
import { ASK, LEFT_OUT, PLAN } from '../server/teacher-sheet.mjs';
import { classRecap, familyRecap, openingLine, questionsFor, workLine } from '../sim/recap.mjs';
import { TALK, TALK_STANDS, talkNow } from '../sim/talk.mjs';
import { breakDay, teachingView } from '../server/teaching.mjs';
import { shotAt, walkers } from '../public/film.js';

const history = readFileSync('HISTORY.md', 'utf8');
const words = text => text.trim().split(/\s+/).length;

test('the film is short, tells of slavery, Native nations and Mexico\'s side, and every shot has its claim, its picture and its time', () => {
  const cut = JSON.parse(readFileSync('public/assets/films/how-we-got-here.json', 'utf8'));
  const shown = HOW_WE_GOT_HERE.filter(shot => shot.id !== 'family');
  assert.ok(cut.length <= 110, `${cut.length} seconds is too long to sit through`);
  let last = -1;
  for (const shot of shown) {
    for (const sentence of shot.say.split(/(?<=[.!?])\s+/)) assert.ok(words(sentence) <= 24, `too long to read off a wall: ${sentence}`);
    assert.ok(shot.claims.length); for (const claim of shot.claims) assert.match(history, new RegExp(`\\*\\*${claim}\\*\\*`), `${claim} is not in HISTORY.md`);
    assert.ok(shot.shows && shot.years, `${shot.id} says nothing to somebody who cannot see it`);
    assert.ok(cut.shots[shot.id] > last, `${shot.id} has no time of its own in the film`); last = cut.shots[shot.id];
    assert.equal(cut.said[shot.id], shot.say, `the voice in the film says other words over ${shot.id} than the page writes: narrate and cut it again (docs/FILMS.md)`);
  }
  assert.deepEqual(Object.keys(cut.shots), shown.map(shot => shot.id));
  assert.equal(HOW_WE_GOT_HERE.at(-1).id, 'family', 'the film does not end on the family');
  const all = shown.map(shot => shot.say).join(' ');
  for (const said of [/enslaved/, /Comanche/, /Karankawa/, /Cherokee/, /Tejanos/, /Austin/, /1830/, /Zacatecas/, /Santa Anna/, /cannon/]) assert.match(all, said);
});

test('a film shows the words of the moment it is at, and the family walks grown people first with the baby in the wagon', () => {
  const shots = [{ id: 'a', start: 0 }, { id: 'b', start: 4 }, { id: 'c', start: 9 }];
  assert.deepEqual([0, 3.9, 4, 20].map(at => shotAt(shots, at).id), ['a', 'a', 'b', 'c']);
  const family = [{ id: 'baby', role: 'son', age: 1 }, { id: 'girl', role: 'daughter', age: 8 }, { id: 'ma', role: 'mother', age: 30, sex: 'female' }, { id: 'boy', role: 'son', age: 15 }, { id: 'pa', role: 'father', age: 33, sex: 'male' }];
  assert.deepEqual(walkers(family).map(({ id, band, sex }) => [id, band, sex]), [['pa', 'adult', 'male'], ['ma', 'adult', 'female'], ['boy', 'youth', 'male'], ['girl', 'child', 'female']]);
});

test('Travis\'s letter is whole, and what is read aloud says the same words', () => {
  const letter = DOCUMENTS['travis-letter'];
  for (const phrase of ['I shall never surrender or retreat', 'our flag still waves proudly from the walls', 'Victory or Death', 'a thousand or more of the Mexicans']) assert.ok(letter.lines.join(' ').includes(phrase), phrase);
  const plain = text => text.toLowerCase().replace(/&/g, 'and').replace(/\b24\b/g, 'twenty-four').replace(/[^a-z\s-]/g, '').replace(/\s+/g, ' ').trim();
  assert.ok(plain(letter.said.join(' ')).includes(plain(letter.lines.join(' '))), 'the voice reads other words than the page shows');
});

test('the words are found where they stand, once each, and never inside another word or as another meaning', () => {
  assert.ok(GLOSSARY.length >= 30);
  for (const word of GLOSSARY) { assert.ok(word.spanish && words(word.means) <= 16, word.id); assert.deepEqual(wordsIn(`the ${word.name} here`).map(one => one.id), [word.id], `${word.name} is not found by its own name`); }
  const found = text => wordsIn(text).map(({ id, start, end }) => [id, text.slice(start, end)]);
  assert.deepEqual(found('Tejanos at the presidio, and other Tejanos.'), [['tejano', 'Tejanos'], ['presidio', 'presidio']]);
  assert.deepEqual(found('The Runaway Scrape'), [['scrape', 'Runaway Scrape']]);
  assert.deepEqual(found('a real fight for 1 real'), [['real', 'real']]);
  assert.equal(wordsIn('a real fight for 1 real')[0].start, 19);
  assert.deepEqual(found('unrealistic colleagues admissions'), []);
});

/** A world with only what a recap reads. */
function told() {
  const event = (minute, type, text, extra = {}) => ({ id: `e${minute}${type}`, minute, type, text, importance: 3, visibility: 'private', ...extra });
  return {
    director: { arrival: true }, truth: {}, minute: 5000,
    events: [
      event(100, 'milestone', 'The volunteers chose Stephen F. Austin to command them. Then it rained.', { visibility: 'public' }),
      event(150, 'property', 'The house is built.  It has one room.', { householdId: 'hh-1' }),
      event(200, 'consequence', 'The secret glory of the family is told.', { householdId: 'hh-1', visibility: 'sealed' }),
      event(210, 'property', 'The cabin of the other family is finished.', { householdId: 'hh-2' }),
      event(250, 'milestone', 'The oldest son of this family went away in anger.', { householdId: 'hh-1' }),
      event(900, 'property', 'The well is dug and there is water.', { householdId: 'hh-1' }),
    ],
    knowledge: { households: { 'hh-1': {
      'alamo-fall': { text: 'Two riders say it.', status: 'confirmed', receivedMinute: 300 },
      'san-jacinto': { text: 'It is over.', status: 'confirmed', receivedMinute: 2000 },
      'goliad-massacre': { text: 'It is said the prisoners were shot at Goliad.', status: 'rumor', receivedMinute: 310 },
    } } },
  };
}
test('a recap tells a family its own story and only the news that has reached it, and the class only what is public', () => {
  const world = told(), family = familyRecap(world, 'hh-1', 0, 500).map(line => line.text);
  assert.deepEqual(family, ['The house is built.  It has one room.', 'Word came: The Alamo fell on March 6. Nearly every defender was killed.', 'It is said the prisoners were shot at Goliad.'].filter(line => family.includes(line)));
  assert.ok(family.some(line => line.includes('Alamo fell')));
  assert.ok(!family.some(line => /glory|other family|San Jacinto|well is dug/.test(line)), family.join(' | '));
  assert.ok(!family.some(line => line.startsWith('Word came: Fannin’s men')), 'a rumour was told as a thing known');
  assert.deepEqual(classRecap(world, 0, 500).map(line => line.text), ['The volunteers chose Stephen F. Austin to command them.']);
  assert.equal(openingLine('Word from Béxar. The army has come into the town at last.'), 'The army has come into the town at last.');
  assert.equal(questionsFor(world).length, 3);
  // The questions stand on the projector: a thing is asked about only once at least half the families have heard of it.
  const asked = questionsFor(world).join(' '); assert.match(asked, /San Jacinto/);
  world.truth = { 'san-jacinto': true, 'alamo-fall': true }; for (const id of ['hh-2', 'hh-3']) world.knowledge.households[id] = {};
  assert.doesNotMatch(questionsFor(world).join(' '), /San Jacinto|Alamo|Goliad/, 'the projector told what the families had not heard');
});

test('a talking point is offered as its moment passes, for two days, once, and never before the families could know', () => {
  const world = { map: { source: 'x' }, status: 'running', director: { arrival: true } };
  for (const one of TALK) {
    const at = momentOf(world, one.moment); assert.ok(Number.isFinite(at), one.moment);
    assert.notEqual(talkNow({ ...world, minute: at - 1 })?.id, one.id);
    assert.equal(talkNow({ ...world, minute: at })?.id, one.id);
    assert.equal(talkNow({ ...world, minute: at }, [one.id]), null);
    assert.notEqual(talkNow({ ...world, minute: at + TALK_STANDS })?.id, one.id);
  }
  assert.ok(momentOf(world, TALK.find(one => one.id === 'goliad').moment) >= momentOf(world, 'massacre-word'));
  assert.equal(talkNow({ ...world, status: 'ended', minute: momentOf(world, 'victory-word') }), null);
});

test('a day ends with a question only the teacher can ask, answers only the report shows, and the next opens with "Previously"', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'texas-teaching-')), savePath = join(dir, 'save.json');
  const options = { seed: 'teaching', playerCount: 5, savePath, tickMs: 60, worldFactory: createGonzalesWorld };
  let app = createClassroom(options);
  try {
    let port = await app.listen(0, '127.0.0.1');
    const call = async (path, data, cookie) => { const answer = await fetch(`http://127.0.0.1:${port}${path}`, { method: data ? 'POST' : 'GET', headers: { ...(data && { 'Content-Type': 'application/json' }), ...(cookie && { Cookie: cookie }) }, body: data && JSON.stringify(data) }); const text = await answer.text(); return { status: answer.status, text, body: text.startsWith('{') ? JSON.parse(text) : null, cookie: answer.headers.get('set-cookie')?.split(';')[0] }; };
    const sam = await call('/api/join', { name: 'Sam <b>', code: app.state.sessionCode }), ana = await call('/api/join', { name: 'Ana', code: app.state.sessionCode });
    const host = await call('/api/host', { key: app.state.hostKey });
    let serial = 0; const order = (action, extra, cookie = host.cookie) => call('/api/command', { id: `teaching-${++serial}`, action, ...extra }, cookie);
    const seen = async who => (await call('/api/state', null, who.cookie)).body.teaching;
    assert.equal(await seen(host), undefined, 'the lobby has no day');
    assert.equal((await order('start', { anyway: true })).status, 200);
    assert.equal((await order('ask-question', { question: 'Mine?!' }, sam.cookie)).status, 400, 'a student asked the class');
    assert.equal((await order('ask-question', { question: 'Why did your family come?' })).status, 200);
    assert.equal((await call('/api/state', null, host.cookie)).body.world.status, 'paused', 'the class did not stop for the question');
    const question = (await seen(sam)).question;
    assert.equal(question.text, 'Why did your family come?');
    assert.equal((await call('/api/answer', { question: question.id, text: 'For land <script>x</script>' }, sam.cookie)).status, 200);
    assert.equal((await call('/api/answer', { question: question.id, text: '   ' }, ana.cookie)).status, 400);
    assert.equal((await call('/api/answer', { question: question.id, text: 'x' }, host.cookie)).status, 403);
    const shown = await seen(host);
    assert.deepEqual([shown.question.answered, shown.question.of], [1, 2]);
    for (const who of [host, ana]) assert.ok(!(await call('/api/state', null, who.cookie)).text.includes('For land'), 'an answer went to a page');
    assert.equal((await seen(sam)).question.answer, 'For land <script>x</script>');
    // The report: the teacher's alone, with the names and the answers, and nothing a student typed is markup.
    assert.equal((await call('/api/class-report', null, sam.cookie)).status, 403);
    const report = await call('/api/class-report', null, host.cookie);
    // The teacher's sheet carries answers: the teacher's alone too.
    assert.equal((await call('/api/teacher-sheet', null, sam.cookie)).status, 403, 'a student opened the sheet with the answers');
    assert.ok((await call('/api/teacher-sheet', null, host.cookie)).text.includes('what to listen for'));
    assert.equal(report.status, 200);
    assert.ok(report.text.includes('For land &lt;script&gt;') && report.text.includes('Sam &lt;b&gt;') && report.text.includes('No answer.'));
    assert.ok(!report.text.includes('<script>x'));
    // Resume closes it; an answer after that is refused.
    assert.equal((await order('resume')).status, 200);
    assert.equal((await seen(sam))?.question, undefined);
    assert.equal((await call('/api/answer', { question: question.id, text: 'late' }, ana.cookie)).status, 400);
    // The class moves, stops for today, and is opened again: one day's break, told back.
    for (let n = 0; n < 100 && app.state.world.minute < 60; n++) await new Promise(done => setTimeout(done, 50));
    await order('pause'); assert.ok(app.state.world.minute > 0, 'the class never moved');
    assert.equal((await order('stop-for-today')).status, 200);
    assert.equal(app.state.teaching.day, 2); assert.equal(app.state.teaching.days.length, 1);
    await app.close(); app = createClassroom(options); port = await app.listen(0, '127.0.0.1');
    assert.equal(app.state.teaching.days.length, 1, 'one break was counted twice');
    assert.equal(app.state.teaching.asked[0].answers[sam.body.world.householdId].text, 'For land <script>x</script>', 'the answer was not kept');
    const day = await call('/api/class-report?day=1', null, host.cookie); assert.ok(day.text.includes('day 1') && day.text.includes('For land'));
  } finally { await app.close?.(); rmSync(dir, { recursive: true, force: true }); }
});

test('"Previously" is told while the class stands still, to each page its own, even for a class saved before there were days', () => {
  const world = { ...told(), status: 'paused', map: { source: 'x' }, households: {} }, s = { world, clients: {} };
  const student = { role: 'student', householdId: 'hh-1' }, host = { role: 'host' };
  breakDay(s);
  assert.equal(s.teaching.days.length, 1, 'a class with no days of its own was not told its story');
  assert.ok(teachingView(s, student).previously.lines.some(line => line.text.includes('The well is dug')));
  assert.ok(teachingView(s, host).previously.lines.every(line => !/house|well/.test(line.text)), 'a family\'s story went to the projector');
  breakDay(s); assert.equal(s.teaching.days.length, 1, 'a class that had not moved was given another day');
  world.status = 'running'; assert.equal(teachingView(s, student), null);
  world.status = 'paused'; world.minute += 20; assert.equal(teachingView(s, student), null, 'an ordinary pause told it again');
  world.status = 'lobby'; assert.equal(teachingView(s, host), null);
});

test('a family opening the class again reads what its own people did, added up in one line, and none of its errands one at a time', () => {
  const event = (minute, text, more = {}) => ({ minute, householdId: 'hh-1', visibility: 'household', type: 'property', importance: 2, text, ...more });
  const world = { minute: 5000, knowledge: { households: { 'hh-1': {} } }, events: [
    event(100, 'Ann Hall put in corn on one plot.'), event(200, 'Ann Hall put in cotton on one plot.'), event(300, 'Will Hall split rails and fenced the ten acres beside the house. The stock are out of that crop now.'),
    event(400, 'Will Hall brought in 8 food. 2 seed kept back for the next planting: 2 of the corn.'), event(450, 'Ann Hall brought in 4 cotton. 3 seed kept back.'),
    event(500, 'Ann Hall sold 4 cotton at the store and brought home 8 reales.', { type: 'consequence', coin: 8 }), event(600, 'Will Hall brought down a bear: 5 food came home, and the skin.', { type: 'hunt-kill' }),
    event(700, 'Ann Hall could carry 5 food home and left 1 behind.', { type: 'consequence' }), event(800, 'The house is built: a round-log pen and a stick-and-mud chimney.', { importance: 3 }),
    event(900, 'Somebody else sold 9 cotton at the store and brought home 18 reales.', { householdId: 'hh-2', coin: 18 }), event(4000, 'Ann Hall sold 1 cotton at the store and brought home 2 reales.', { type: 'consequence', coin: 2 }),
  ] };
  assert.equal(workLine(world, 'hh-1', 0, 1000), 'Your family planted 2 times, built 1 fence, brought in 8 food and 4 cotton, shot 1 animal for meat and earned 8 reales at the store.');
  assert.equal(workLine(world, 'hh-1', 1000, 2000), null, 'a day with no work was given a line for it');
  const lines = familyRecap(world, 'hh-1', 0, 1000);
  assert.equal(lines[0].date, 'Your work');
  assert.deepEqual(lines.slice(1).map(line => line.text), ['The house is built: a round-log pen and a stick-and-mud chimney.']);
});

test('the teacher\'s sheet says the days as the teacher\'s guide does, and claims nothing HISTORY.md does not', () => {
  const guide = readFileSync(new URL('../TEACHER.md', import.meta.url), 'utf8'), history = readFileSync(new URL('../HISTORY.md', import.meta.url), 'utf8');
  for (const [column, days] of [[1, '8'], [2, '5'], [3, '3']]) {
    const cells = guide.match(new RegExp(`^\\| \\*\\*${days}\\*\\*[^|]*\\|([^|]+)\\|([^|]+)\\|([^|]+)\\|`, 'm')).slice(1).map(cell => cell.trim());
    assert.deepEqual(PLAN.map(row => row[column]), cells, `the sheet's ${days} days differ from the guide's`);
  }
  for (const one of [...ASK, ...LEFT_OUT]) { assert.ok(one.claims.length); for (const claim of one.claims) assert.ok(history.includes(`**${claim}**`), `${claim} is not in HISTORY.md`); }
});
