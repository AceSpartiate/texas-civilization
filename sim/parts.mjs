// The parts of a tick, by name, so that a fault in one of them can be found and left out and the class goes on (the study of 2026-12-30,
// its eighth: "a class cannot be lost"; docs/RECOVERY.md *A fault in the game itself*).
//
// Until 2026-12-31 anything that threw anywhere in a tick paused the whole class, and Resume threw again: the same class, the same minute,
// the same fault. Now the server (server/app.mjs `stepped`) is told which part threw - and, in a part that goes family by family, whose turn
// it was - puts the class back to before the tick, as it always did, and makes the tick again without that family's turn, or without
// that part. Nothing here is in the world or its save: a class with no fault steps exactly as it did.
//
// `ceiling:` what is left out is a whole turn of a part, for a few ticks. A fault in the director leaves the war's news and battles
// waiting for as long as it lasts, for the whole class; the Host is told, and can go back to an earlier copy.

let skip = new Set(), at = null, failed = null, check = null;

/** One named part of the tick. */
export function part(name, run) {
  if (skip.has(name)) return undefined;
  at = name;
  try {
    const value = run();
    if (check) { at = name; check(); }
    return value;
  } catch (error) { failed ??= at; throw error; }
}
/** The families, one at a time, each its own part (`work:hh-3`): one whose turn is being left out is passed over. */
export function* eachFamily(world, name) {
  const whole = at;
  for (const household of Object.values(world.households)) {
    const key = `${name}:${household.id}`;
    if (skip.has(key)) continue;
    at = key;
    yield household;
  }
  at = whole;
}
/**
 * `run`, leaving out `without`; what it throws carries the part it was thrown in (`error.part`). With `checked`, every part is followed by
 * that check, to find which one leaves a world the rules refuse: slow, so only once a world has been refused.
 */
export function inParts(run, { without = [], checked = null } = {}) {
  skip = new Set(without); failed = null; at = null; check = checked;
  try { return run(); }
  catch (error) { if (failed && error && typeof error === 'object') error.part = failed; throw error; }
  finally { skip = new Set(); check = null; at = null; }
}
