// How many class days a game takes, and where a class is in it: what the Host's page tells the teacher before Start and at
// any time after (owner, 2026-09-28, by multiple choice on class length: "Plan for several class days" - keep the pacing,
// make stopping and resuming smooth and clear, and tell the teacher up front how many class days a game takes at each pace).
//
// The pace changes only how long a tick takes (server/app.mjs `PACES`), so a game is some hours of real time and the class days
// follow from the pace. The hours are measured, not worked out: a fight is held to the time it takes to watch, and a question's
// five minutes are real minutes, so half the tick is not half the time. `MEASURED` is whole classes of 16 families stepped to the
// ending at five speeds, the families mixed as a class is - some answer everything, some one thing at a time, some nothing.
//
// Since 2026-12-30 the Host asks the teacher "How many class days do you have?" and sets the pace from the answer
// (`paceForDays`; the study's sixth: "ask the teacher how many class days they have, and set the pace").
//
// ceiling: two seeds a speed, measured in process on one computer; a real class sits somewhere near it and the page says "about".
// Re-measure (docs/HOST_PAGE.md §2.11) if the calendar's holds or a fight's floor change, and change these numbers.
import { momentOf } from '../sim/directors.mjs';
import { periodOf } from '../sim/periods.mjs';

/**
 * Real minutes each period takes, by milliseconds a tick: [the quicker of the classes measured, the slower].
 */
export const MEASURED = Object.freeze({
  2000: { 1: [36, 38], 2: [15, 15], 3: [30, 34] },
  3500: { 1: [54, 57], 2: [21, 21], 3: [42, 46] },
  5000: { 1: [75, 81], 2: [28, 28], 3: [57, 58] },
  7000: { 1: [101, 110], 2: [38, 38], 3: [76, 77] },
  9500: { 1: [135, 150], 2: [51, 51], 3: [98, 99] },
});
const SPEEDS = Object.keys(MEASURED).map(Number).sort((a, b) => a - b);
/** The speeds the days are chosen between: the slowest is the honest walk (`PACES.study`). */
export const FASTEST_MS = SPEEDS[0], SLOWEST_MS = SPEEDS.at(-1);
/** Faster than this, the page says that students will have little time to read. */
export const HURRIED_MS = 3000;
/** The real minutes a period takes at a speed, [low, high]: read between the two measured speeds either side of it. */
export function periodMinutes(period, ms) {
  const at = Math.min(SPEEDS.at(-1), Math.max(SPEEDS[0], ms)), above = SPEEDS.find(speed => speed >= at), below = SPEEDS.findLast(speed => speed <= at);
  const part = above === below ? 0 : (at - below) / (above - below), scale = ms / at;
  return [0, 1].map(end => (MEASURED[below][period][end] + (MEASURED[above][period][end] - MEASURED[below][period][end]) * part) * scale);
}
/**
 * Minutes of play in a class day: a 45 to 50 minute class period less the minutes spent opening Chromebooks and logging in
 * (the classroom audit's "5-10 minutes of logging in each day").
 */
export const PLAY_MINUTES_A_DAY = 40;
/** The first day also joins and makes the families before Start (the classroom audit: "a lobby of about 10-15 minutes"). */
export const LOBBY_MINUTES = 15;
const NAMES = Object.freeze({ 1: 'the autumn of 1835', 2: 'the winter of 1836', 3: 'the spring of 1836' });

/** Where each period starts and stops on this class's own clock (sim/directors.mjs TIMELINE, sim/periods.mjs). */
function bounds(world, period) {
  if (period === 1) return [0, momentOf(world, 'bexar-end')];
  if (period === 2) return [momentOf(world, 'winter-opens'), momentOf(world, 'alamo-end')];
  return [momentOf(world, 'scrape-opens'), momentOf(world, 'scrape-end')];
}
/** How far through its period's calendar a class is, 0 to 1. */
export function periodShare(world) {
  const period = periodOf(world);
  if (world.status === 'lobby') return 0;
  const [from, to] = bounds(world, period);
  return Math.min(1, Math.max(0, ((world.minute || 0) - from) / Math.max(1, to - from)));
}
/** Real minutes to class days, as a range a teacher can plan with: [fewest, most], never under one. */
const days = minutes => Math.max(1, minutes / PLAY_MINUTES_A_DAY);
const range = minutes => minutes.map(value => Math.round(days(value)));

/** The real minutes from a period's part to the ending at a speed, [low, high]. `part` is what is left of the first of them. */
function minutesFrom(from, part, ms) {
  const total = [0, 0];
  for (let each = from; each <= 3; each++) periodMinutes(each, ms).forEach((value, end) => { total[end] += value * (each === from ? part : 1); });
  return total;
}
/** The real minutes this class has left at a speed, [low, high], the joining in them while it is in the lobby. */
function minutesLeft(world, ms) {
  const period = periodOf(world);
  if (world.status === 'ended' && period === 3) return [0, 0];
  return minutesFrom(period, 1 - periodShare(world), ms).map(value => value + (world.status === 'lobby' ? LOBBY_MINUTES : 0));
}
const middle = ([low, high]) => (low + high) / 2;
/** The class days a class has left at a speed, to the nearest whole one. */
const daysLeft = (world, ms) => Math.max(1, Math.round(middle(minutesLeft(world, ms)) / PLAY_MINUTES_A_DAY));
/** The class days a teacher can choose now: from the fastest speed to the slowest. */
export function dayChoices(world) {
  if (!world?.map?.source || middle(minutesLeft(world, SLOWEST_MS)) === 0) return [];
  const fewest = Math.max(1, Math.ceil(middle(minutesLeft(world, FASTEST_MS)) / PLAY_MINUTES_A_DAY - 0.5)), most = daysLeft(world, SLOWEST_MS);
  return Array.from({ length: most - fewest + 1 }, (_, i) => fewest + i);
}
/** The milliseconds a tick that finishes this class in about `wanted` more class days, or null when it cannot be done. */
export function paceForDays(world, wanted) {
  if (!dayChoices(world).includes(wanted)) return null;
  let low = FASTEST_MS, high = SLOWEST_MS;
  const target = wanted * PLAY_MINUTES_A_DAY;
  // The most days there are is the slowest speed, and the least the fastest, though neither may come to a whole number of days.
  if (middle(minutesLeft(world, high)) <= target) return high;
  if (middle(minutesLeft(world, low)) >= target) return low;
  while (high - low > 50) { const mid = (low + high) / 2; if (middle(minutesLeft(world, mid)) < target) low = mid; else high = mid; }
  return Math.round((low + high) / 100) * 50;
}

/**
 * The schedule the Host's page shows. `pace` is the class's own milliseconds a tick. Null for a class on the invented Gonzales
 * country, which is the one afternoon and has no periods.
 *
 * - `left`: the class days from here to the ending at this pace, as a range; before Start, the whole game.
 * - `choices`: how many days the teacher may ask for, and `now`, the one this pace comes to.
 * - `period`, `periods`, `season`, `share`: where the class is.
 */
export function classSchedule(world, pace) {
  if (!world?.map?.source) return null;
  const period = periodOf(world), minutes = minutesLeft(world, pace), done = minutes[1] === 0, choices = dayChoices(world);
  return {
    period, periods: 3, season: NAMES[period], share: Math.round(periodShare(world) * 100) / 100,
    playMinutesADay: PLAY_MINUTES_A_DAY,
    left: { minutes: minutes.map(Math.round), days: done ? [0, 0] : range(minutes) },
    hurried: !done && pace < HURRIED_MS,
    choices, now: done ? null : Math.min(choices.at(-1), Math.max(choices[0], daysLeft(world, pace))),
  };
}
