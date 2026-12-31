// A town after it was burned (docs/SCRAPE.md §4a, 2026-12-31): which picture stands for each of its houses. Until then the towns the
// Runaway Scrape burned - Gonzales, Goliad, San Felipe, Harrisburg - stood whole on every map to the end of the war, their shops open,
// a day after the Rumor Mill said they were ashes. The pictures are the library's own houses burned (`burned-town`, painted locally).
// What is burned, and which page may know it, is the server's (`burnedTowns`, sim/advance.mjs `burnedTownsFor`); this only draws.

// Stone, brick, water, ground marks and trees do not burn, and the churches and the presidio stood ("only the church is standing").
const STANDS = /church|chapel|^alamo|^brick|barrack|cannon|survey|raft|skiff|oak|pecan|fort-|stockade/;
const LOG_HOUSE = /^house-(round|hewn)|cabin-wide|trading-house|hotel|court-room/, FRAME = /frame|timber|hall|mill|residence/;
/** The one house left standing at Harrisburg ("all but one house", `HIST-TEX-595`), by its building's place in the town's list. */
const SPARED = Object.freeze({ harrisburg: 'house-dog-run' });

/**
 * The picture and how tall it is beside the building it replaces: `null` for a thing that stands as it was. `hand`: a town the record
 * says was plundered and wrecked rather than fired (Bastrop, `HIST-TEX-598`) is broken, not charred.
 */
export function burnedPicture(sprite, townId = '', wrecked = false) {
  if (!sprite || STANDS.test(sprite) || SPARED[townId] === sprite) return null;
  if (wrecked) return { sprite: 'cabin-ruin', tall: 1 };
  // An open shed leaves only its ashes.
  if (/shed-open/.test(sprite)) return { sprite: 'clearing-ash', tall: .4 };
  if (/dog-run/.test(sprite)) return { sprite: 'burned-dog-run', tall: 1 };
  if (/jacal/.test(sprite)) return { sprite: 'burned-jacal', tall: .66 };
  if (/adobe|stone/.test(sprite)) return { sprite: 'burned-stone-house', tall: 1 };
  if (FRAME.test(sprite)) return { sprite: 'burned-frame', tall: 1 };
  return { sprite: LOG_HOUSE.test(sprite) ? 'burned-log-house' : 'burned-cabin', tall: 1 };
}
/** Whether this page knows the town burned, and how: `{ wrecked }` or null. */
export const burnedTown = (world, siteId) => (world?.burnedTowns || []).find(one => one.siteId === siteId) || null;
