// Bays, lakes and the Gulf (owner, 2026-12-29; docs/LIGHT.md §4). The land's own outline of them follows the cells of the survey it was
// cut from, a quarter mile to a step, so close in a bay was a blue diamond with ruled sides. Its shore is rounded here, in the drawing
// only, and its bank, its shallows and its deep are public/water-body.js's, one with the rivers'. No DOM: tested in node (tests/open-water.test.mjs).

/** A side longer than this, in miles, is not a shore but the edge of the surveyed box, and keeps its corners. */
export const SHORE_MILES = 4;

/**
 * The rings as one path on the context, every corner of the shore rounded through the middles of its two sides. Rounding never moves
 * the shore further than a corner is from the line across it: a quarter of a step or so. `shore` leaves out the box's own edges, for a stroke.
 */
export function tracePath(ctx, rings, { longest = Infinity, shore = false } = {}) {
  for (const ring of rings) {
    const n = ring.length; if (n < 3) continue;
    const at = i => ring[(i % n + n) % n], mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), long = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) > longest;
    const start = mid(at(-1), at(0)); ctx.moveTo(start.x, start.y);
    for (let i = 0; i < n; i++) {
      const before = at(i - 1), corner = at(i), after = at(i + 1), end = mid(corner, after), edgeIn = long(before, corner), edgeOut = long(corner, after);
      if (edgeIn || edgeOut) { if (shore && edgeIn) ctx.moveTo(corner.x, corner.y); else ctx.lineTo(corner.x, corner.y); if (shore && edgeOut) ctx.moveTo(end.x, end.y); else ctx.lineTo(end.x, end.y); }
      else ctx.quadraticCurveTo(corner.x, corner.y, end.x, end.y);
    }
    if (!shore) ctx.closePath();
  }
}

/**
 * A ring without the stretches of it that lie wholly past one side of a box, `a` its top left and `b` its bottom right in the ring's own units: a
 * bay's shore is thousands of points and a view shows a few of them. A run past the left goes to the points at its two ends, still past the left,
 * so nothing in the box is moved.
 */
export function inSight(ring, a, b) {
  const side = p => (p.x < a.x ? 1 : 0) | (p.x > b.x ? 2 : 0) | (p.y < a.y ? 4 : 0) | (p.y > b.y ? 8 : 0), n = ring.length, kept = [ring[0]];
  // The one side the whole of a run is past, from the last point kept: a run that goes round a corner of the box keeps the point it turns at.
  let past = side(ring[0]), here = side(ring[1 % n]);
  for (let i = 1; i < n; i++) { const next = side(ring[(i + 1) % n]), all = past & here & next; if (all) past = all; else { kept.push(ring[i]); past = here; } here = next; }
  return kept.length > 2 ? kept : ring;
}

/** Keep what is drawn next off the open water: `waters` are its pieces, each its rings on the screen. The caller saves and restores. */
export function clipToLand(ctx, waters, { longest = Infinity } = {}) {
  const { width, height } = ctx.canvas;
  for (const rings of waters) { ctx.beginPath(); ctx.rect(-10, -10, width + 20, height + 20); tracePath(ctx, rings, { longest }); ctx.clip('evenodd'); }
}

/** Whether a point is in the water these rings bound: an island is a ring within a ring. Every ring in the point's own units. */
export function inOpenWater(x, y, rings) {
  let inside = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

const tests = new WeakMap(), BAND = 16, REACH = 2000;
/**
 * The same question asked many times of the pieces in view, `waters`, their rings on the screen: `(x, y) => boolean`. The sides are sorted
 * once by the rows they cross, so a point is held against the few on its own row and not a whole coast. Further than `REACH` pixels
 * above or below the screen nothing is asked, and nothing is water.
 */
export function waterTest(waters) {
  let test = tests.get(waters); if (test) return test;
  const rows = waters.map(rings => {
    const row = new Map();
    for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i], b = ring[j], low = Math.floor(Math.max(-REACH, Math.min(a.y, b.y)) / BAND), high = Math.floor(Math.min(REACH, Math.max(a.y, b.y)) / BAND);
      if (a.y !== b.y) for (let k = low; k <= high; k++) { const at = row.get(k); if (at) at.push(a, b); else row.set(k, [a, b]); }
    }
    return row;
  });
  test = (x, y) => rows.some(row => {
    const sides = row.get(Math.floor(y / BAND)); if (!sides || Math.abs(y) > REACH) return false;
    let inside = false;
    for (let i = 0; i < sides.length; i += 2) { const a = sides[i], b = sides[i + 1]; if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside; }
    return inside;
  });
  tests.set(waters, test); return test;
}
