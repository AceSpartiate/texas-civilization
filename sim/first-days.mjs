// "First days": the checklist a new student is given (owner, 2026-12-30, by multiple choice: "Yes, as the new tutorial" - it ticks
// itself, locks nothing, and the old suspended tutorial is removed). docs/FIRST_DAYS.md.
//
// **What it is.** Eight or nine things a family does first, in the order they usually come. The student may do them in any order, or
// none: nothing here refuses an order, holds a clock or changes an outcome. Each ticks when the world says it has happened, and stays
// ticked. It replaces `sim/lesson.mjs` (2026-09-21 to 2026-12-30), a guided start that held a gate and was switched off by the owner.
//
// **What the server holds** is only what a page cannot keep honestly: which have been done (`household.firstDays`), so a reload, a second
// Chromebook or a rejoin shows the same ticks. The words are the page's (public/first-days.js), as a tip's are.
//
// No save version moved: a class saved without the field has done nothing yet as far as the list knows, and every item but the food and
// the trade is read from the world, so a family well along finds those ticked at once.
//
// Invented entire (FIC-GONZ-1252): a list of chores makes no historical claim.
import { choosing } from './homesite.mjs';
import { houseSettled } from './houses.mjs';
import { barePlots, clearedPlots, plotsOf, ripePlots, sownPlots } from './fields.mjs';

/** How long the finished list stands, saying so, before it goes: three hours of 1835 (sim/clock.mjs). */
export const FINISHED_MINUTES = 180;

const settled = household => !household.arriving && !choosing(household);
/** Bare ground whose state has changed since the founding is ground planted and brought in (`changedTick` starts at 0). */
const harvested = household => (household.field?.state ?? 'bare') === 'bare' && (household.field?.changedTick ?? 0) > 0;
const people = (world, household) => household.members.map(id => world.entities[id]).filter(Boolean);

/**
 * The list, in the order the page shows it. `done` reads the world. `ready` says whether it can be worked at now: a crop that is still
 * growing is not something to do, so the page points past it. `for` leaves out what a family does not need (a well beside a creek).
 */
export const FIRST_DAYS = Object.freeze([
  { id: 'site', done: (world, household) => settled(household) },
  { id: 'job', done: (world, household) => settled(household) && people(world, household).some(one => one.chore) },
  { id: 'house', done: (world, household) => houseSettled(household) },
  // Food that came in, whoever brought it and however: a hunt, the store, the creek or the crop. Watched (`watchFood`), not read.
  { id: 'food', done: (world, household) => household.firstDays?.fed === true },
  { id: 'plant', done: (world, household) => sownPlots(household).length > 0 || harvested(household), ready: (world, household) => barePlots(household).length > 0 },
  // Something bought, sold or paid for at a counter in town: written down where the counter does it (`noteTrade`, sim/errands.mjs).
  { id: 'trade', done: (world, household) => household.firstDays?.traded === true },
  { id: 'harvest', done: (world, household) => harvested(household), ready: (world, household) => ripePlots(household).length > 0 },
  { id: 'clear', done: (world, household) => clearedPlots(household).length > 1, ready: (world, household) => plotsOf(world, household).length > 0 },
  { id: 'well', done: (world, household) => household.well === true, for: household => household.site?.needsWell === true },
]);
export const FIRST_DAY_IDS = Object.freeze(FIRST_DAYS.map(item => item.id));

const itemsFor = household => FIRST_DAYS.filter(item => !item.for || item.for(household) || household.firstDays?.done?.includes(item.id));

/**
 * Whether this family has a list now: a student's own family, in the first period, once the class is running and until it leaves home.
 * A family whose student has gone keeps its ticks and is read again if they come back.
 */
const listed = (world, household) => Boolean(household?.played) && !household.absent && world.status !== 'lobby' && !household.flight && (world.period || 1) === 1;

/**
 * Notice food coming in. It only counts once the family is on its land, so unloading the wagon is not a meal found; and it
 * counts from the least there has been, so an evening's eating between two looks does not hide a deer.
 */
function watchFood(household, state) {
  if (state.fed || !settled(household)) return;
  const food = household.resources?.food ?? 0;
  if (state.least === undefined || food < state.least) state.least = food;
  else if (food > state.least + 0.5) { state.fed = true; delete state.least; }
}
/** A trade made at a counter in town (sim/errands.mjs), whatever was bought, sold or paid for. */
export function noteTrade(household) { if (household?.firstDays) household.firstDays.traded = true; }

/** One family's list, read against the world: after every tick and every order. Ticks are only ever added. */
export function markFirstDays(world, household) {
  if (!listed(world, household)) return;
  const state = household.firstDays ??= { done: [] };
  watchFood(household, state);
  for (const item of itemsFor(household)) if (!state.done.includes(item.id) && item.done(world, household)) state.done.push(item.id);
  if (state.at === undefined && itemsFor(household).every(item => state.done.includes(item.id))) state.at = world.minute;
}
export function markAllFirstDays(world) { for (const household of Object.values(world.households)) markFirstDays(world, household); }

/**
 * The list as the family's own page is sent it, or null: the ids in order, which are done, and the one to point at - the first not done
 * that can be worked at now, or the first not done when none can. No words: they are the page's.
 */
export function firstDaysProjection(world, household) {
  if (!listed(world, household)) return null;
  // Between Start and the first tick nothing has been marked yet: read what the world shows, so the list is up with the map.
  const { done, at } = household.firstDays || { done: itemsFor(household).filter(item => item.done(world, household)).map(item => item.id) };
  if (at !== undefined && world.minute - at > FINISHED_MINUTES) return null;
  const items = itemsFor(household), left = items.filter(item => !done.includes(item.id));
  const next = left.find(item => !item.ready || item.ready(world, household)) || left[0];
  return { items: items.map(item => item.id), done: items.filter(item => done.includes(item.id)).map(item => item.id), next: next?.id || null };
}

/** A stored list that cannot be: an item nobody wrote or one ticked twice, or a mark that is not one. */
export function firstDaysInvalid(household) {
  const state = household.firstDays;
  if (state === undefined) return null;
  if (typeof state !== 'object' || state === null || !Array.isArray(state.done) || state.done.some(id => !FIRST_DAY_IDS.includes(id)) || new Set(state.done).size !== state.done.length) return 'Invalid first days';
  if (['fed', 'traded'].some(mark => state[mark] !== undefined && state[mark] !== true)) return 'Invalid first days';
  if (['at', 'least'].some(mark => state[mark] !== undefined && !Number.isFinite(state[mark]))) return 'Invalid first days';
  return null;
}
