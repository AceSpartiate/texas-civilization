// How many class days a game takes, where a class is in it, and the pace set from the days a teacher has (owner, 2026-09-28,
// "Plan for several class days"; the study of 2026-12-30, "ask the teacher how many class days they have, and set the pace").
// Each test was seen failing under the injection scripts/class-days-injections.mjs names for it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createGonzalesWorld } from '../sim/gonzales.mjs';
import { momentOf } from '../sim/directors.mjs';
import { createClassroom, PACES } from '../server/app.mjs';
import { LOBBY_MINUTES, MEASURED, classSchedule, dayChoices, paceForDays, periodMinutes, PLAY_MINUTES_A_DAY } from '../server/class-days.mjs';
import { DISCUSSION } from '../sim/ending.mjs';

const lobby = () => createGonzalesWorld('days', 5, { map: 'colonies', neighbours: true });

test('a whole game is about eight class days at Study and is read off what was measured, a fight and a question at their own length', () => {
  const world = lobby(), schedule = classSchedule(world, PACES.study);
  assert.deepEqual([schedule.period, schedule.periods, schedule.share, schedule.playMinutesADay], [1, 3, 0, PLAY_MINUTES_A_DAY]);
  // 284 to 300 minutes of play and fifteen to join: 7.5 to 7.9 class days of forty minutes.
  assert.deepEqual(schedule.left, { minutes: [299, 315], days: [7, 8] });
  assert.equal(schedule.now, 8);
  assert.deepEqual(periodMinutes(1, 9500), [...MEASURED[9500][1]]);
  assert.deepEqual(periodMinutes(1, 4250), [64.5, 69], 'between two speeds measured');
  // Half the tick is more than half the time, all the way down: what is held in real minutes does not shrink.
  for (const period of [1, 2, 3]) for (const [slow, fast] of [[9500, 5000], [7000, 3500], [5000, 2000]]) assert.ok(periodMinutes(period, fast)[0] / periodMinutes(period, slow)[0] >= fast / slow);
});

test('the teacher says how many class days there are, and the pace is the one that comes to it', () => {
  const world = lobby();
  assert.deepEqual(dayChoices(world), [2, 3, 4, 5, 6, 7, 8]);
  let before = 0;
  for (const wanted of dayChoices(world)) {
    const pace = paceForDays(world, wanted), schedule = classSchedule(world, pace);
    assert.ok(Number.isInteger(pace) && pace > before && pace <= PACES.study, `${wanted} days at ${pace}`);
    assert.equal(schedule.now, wanted, `${wanted} class days asked for and ${schedule.now} shown`);
    assert.ok(Math.abs((schedule.left.minutes[0] + schedule.left.minutes[1]) / 2 - wanted * PLAY_MINUTES_A_DAY) <= 20, `${wanted} days: ${schedule.left.minutes}`);
    before = pace;
  }
  assert.equal(classSchedule(world, paceForDays(world, 2)).hurried, true);
  assert.equal(classSchedule(world, paceForDays(world, 4)).hurried, false);
  for (const wrong of [0, 1, 9, 2.5, '4', null, undefined]) assert.equal(paceForDays(world, wrong), null, String(wrong));
});

test('where the class is: halfway through the autumn leaves half the first period and both others, and the days are asked again from there', () => {
  const world = lobby();
  world.status = 'running';
  world.minute = Math.round(momentOf(world, 'bexar-end') / 2);
  const schedule = classSchedule(world, PACES.study);
  assert.equal(schedule.season, 'the autumn of 1835');
  assert.ok(Math.abs(schedule.share - 0.5) <= 0.01, `share ${schedule.share}`);
  assert.ok(Math.abs(schedule.left.minutes[0] - (135 / 2 + 51 + 98)) <= 2, `${schedule.left.minutes}`);
  assert.deepEqual(dayChoices(world), [2, 3, 4, 5, 6]);
  assert.ok(paceForDays(world, 4) > paceForDays(lobby(), 4), 'four more days from halfway is no slower than four for the whole game');
  // The first period over, waiting for the teacher's Continue: nothing of it is left.
  world.status = 'ended'; world.minute = momentOf(world, 'bexar-end');
  world.director.milestones['bexar-end'] = true;
  assert.equal(classSchedule(world, PACES.study).share, 1);
  // The spring's ending: nothing left at all, and nothing to choose.
  world.period = 3; world.minute = momentOf(world, 'scrape-end');
  const over = classSchedule(world, PACES.study);
  assert.deepEqual([over.left.days, over.choices, over.now], [[0, 0], [], null]);
  // The invented Gonzales country is one afternoon with no periods, and says nothing.
  assert.equal(classSchedule(createGonzalesWorld('days-slice', 5), PACES.study), null);
});

test('the Host is sent the schedule before Start and after, and a student is not', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'texas-days-'));
  const app = createClassroom({ seed: 'days-host', savePath: join(dir, 'class.json'), tickMs: 10000, playerCount: 5, worldFactory: (seed, count) => createGonzalesWorld(seed, count, { map: 'colonies', neighbours: true }) });
  try {
    const host = app.snapshot({ role: 'host' });
    assert.equal(host.schedule.playMinutesADay, 40);
    assert.equal(host.classSize, 5);
    const student = app.snapshot({ role: 'student', householdId: 'hh-1' });
    assert.equal(student.schedule, undefined);
    assert.equal(student.seats, undefined, 'nor who else could be given a family');
  } finally { await app.close(); rmSync(dir, { recursive: true, force: true }); }
});

test('the teacher\'s README no longer says a class is one afternoon of 54 minutes', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.doesNotMatch(readme, /54 minutes|prototype of one afternoon/);
  assert.match(readme, /class days/);
});

test('the teacher\'s guide ships, and its class days are the Host page\'s (design audit S3)', () => {
  const guide = readFileSync(new URL('../TEACHER.md', import.meta.url), 'utf8');
  // Each row of the table: the days asked for, and what the pace they set makes of each period, to the nearest half day.
  const world = lobby(), rows = guide.split(/\r?\n/).map(line => line.match(/^\| \*\*(\d+)\*\*[^|]*\| ([\d½]+) \| ([\d½]+) \| ([\d½]+) \|$/)).filter(Boolean);
  const half = text => (Number.parseInt(text, 10) || 0) + (text.includes('½') ? 0.5 : 0);
  assert.equal(rows.length, 3, 'TEACHER.md has no table of class days');
  for (const [line, wanted, ...parts] of rows) {
    const pace = paceForDays(world, Number(wanted));
    assert.ok(pace, `TEACHER.md offers ${wanted} days, and the Host page does not`);
    for (const period of [1, 2, 3]) {
      const [low, high] = periodMinutes(period, pace), days = ((low + high) / 2 + (period === 1 ? LOBBY_MINUTES : 0)) / PLAY_MINUTES_A_DAY;
      assert.ok(Math.abs(half(parts[period - 1]) - days) <= 0.36, `${line}: period ${period} is ${days.toFixed(2)} days`);
    }
  }
  // The words on the Host's own buttons, and the debrief's standing questions, as the game has them.
  for (const words of ['Stop for today', 'End Game', 'Pause', 'Resume', 'Continue this class', 'Recover a student', 'I was already in this class', 'For the class']) assert.ok(guide.includes(words), `TEACHER.md does not say "${words}"`);
  for (const question of DISCUSSION) assert.ok(guide.includes(question), `TEACHER.md is missing the debrief question "${question}"`);
  // In the package, beside the README (scripts/package.ps1), and in the delta proof's copy of it.
  for (const script of ['package.ps1', 'verify-delta-update.ps1']) assert.match(readFileSync(new URL(`../scripts/${script}`, import.meta.url), 'utf8'), /'README\.md', 'TEACHER\.md'/, `${script} does not ship TEACHER.md`);
});
