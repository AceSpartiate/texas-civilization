// A tick with a fault in it, made again without the part that failed (sim/parts.mjs; docs/RECOVERY.md *A fault in the game itself*). Kept out of
// server/app.mjs only because it is a thing of its own: which parts are being left out, for how long, and the words for them.
import { appendFileSync } from 'node:fs';
import { householdName } from '../sim/family.mjs';

/** How many parts one tick may leave out before the class is paused as it always was, and how long a part is left out before it is tried again. */
export const LEFT_OUT_MOST = 6, LEFT_OUT_TICKS = 12, LEFT_OUT_LONGEST = 192;
/** The parts the whole class waits on, in the teacher's words; any other whole part is "part of everyday life". */
const PART_WORDS = Object.freeze({ advanceDirectors: 'the news and the battles', advanceEncounters: 'the riders’ talks', advanceExpresses: 'the riders with news', advanceRelays: 'the riders with news', advanceChores: 'the families’ work', advanceRoutine: 'the families’ meals', advanceFlight: 'the road east' });

/** Whose, or what, a part is, in words for the Host's page: never what went wrong with it, which is in the log. */
export function partWords(world, name) {
  const id = name.split(':')[1], household = world.households[id] || world.households[world.entities[id]?.householdId];
  if (household) return householdName(world, household);
  return id ? 'a rider on the road' : PART_WORDS[name] || 'a part of everyday life';
}

/**
 * `step(without, checked)` makes one tick and throws if it cannot; the class is as it was before the tick whenever it has thrown.
 * `tick` is the class's own count of ticks. Returned: `run`, and `now`, the parts being left out.
 */
export function steadyTicks({ log = null } = {}) {
  let out = new Map();
  return {
    get now() { return [...out].filter(([, one]) => one.left > 0).map(([name]) => name); },
    clear() { out = new Map(); },
    run(step) {
      const without = new Set(this.now), fresh = [];
      for (let checked = false; ;) {
        try { step([...without], checked); break; }
        catch (error) {
          const part = error?.part;
          // Not the game's own fault (the disk), or nothing more to leave out: the class pauses, as before.
          if (error?.status === 503 || fresh.length >= LEFT_OUT_MOST) throw error;
          // The world was refused as a whole: once more with every part checked, to find which one spoils it.
          if (!part && !checked) { checked = true; continue; }
          if (!part || without.has(part)) throw error;
          without.add(part); fresh.push(part);
          console.error(`A fault in ${part} is left out and the class goes on:`, error);
          if (log) try { appendFileSync(log, `${new Date().toISOString()} ${part}\n${error.stack || error}\n\n`); } catch { /* the log is a help, never the reason a class stops */ }
        }
      }
      for (const [name, one] of out) if (one.left > 0) one.left -= 1; else if (!fresh.includes(name) && (one.clean = (one.clean || 0) + 1) > LEFT_OUT_TICKS) out.delete(name);
      // Longer each time it is still failing when it is tried again, so a fault that stays costs next to nothing.
      for (const name of fresh) { const span = Math.min(LEFT_OUT_LONGEST, (out.get(name)?.span || LEFT_OUT_TICKS / 2) * 2); out.set(name, { span, left: span }); }
      return fresh;
    },
  };
}
