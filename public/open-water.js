// Bays, lakes and the Gulf (owner, 2026-12-29; docs/LIGHT.md §4). The land's own outline of them follows the cells of the survey it was
// cut from, a quarter mile to a step, so close in a bay was a blue diamond with ruled sides. Its shore is rounded here, in the drawing
// only, and given a bank, shallows and a line of foam as the rivers have. No DOM: tested in node (tests/open-water.test.mjs).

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

/** Whether a point is in the water these rings bound: an island is a ring within a ring. Every ring in the point's own units. */
export function inOpenWater(x, y, rings) {
  let inside = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a.y > y) !== (b.y > y) && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/**
 * One piece of open water, its rings already on the screen. `scale` is pixels a mile: far out it is a flat shape in the colour it always
 * was, and the bank and the shallows come up as it nears. Into the kept ground, so it costs nothing a frame.
 */
export function drawOpenWater(ctx, rings, scale) {
  const near = Math.max(0, Math.min(1, (scale - 24) / 60)), longest = near > 0 ? SHORE_MILES * scale : Infinity;
  const path = (shore = false) => { ctx.beginPath(); tracePath(ctx, rings, { longest, shore }); };
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  const edge = (colour, width, alpha) => { ctx.globalAlpha = alpha * near; ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke(); };
  const reach = Math.min(1, scale / 300);
  if (near > 0) { path(true); edge('#5c6a42', 34 * reach, .3); edge('#798666', 22 * reach, 1); edge('#b6aa7d', 13 * reach, 1); }
  ctx.globalAlpha = 1; ctx.fillStyle = '#8fb0bd'; path(); ctx.fill('evenodd');
  if (near > 0) {
    // The deep in the middle, then the shallows laid back over it from the shore, each stroke's outer half cut off by the water's own shape.
    ctx.globalAlpha = near; ctx.fillStyle = '#5a93a0'; ctx.fill('evenodd');
    ctx.save(); ctx.clip('evenodd'); path(true);
    for (const [colour, width] of [['#629aa3', 150], ['#6da3a6', 104], ['#7bada9', 66], ['#8fb9a8', 34]]) edge(colour, width * reach, .55);
    edge('#e3efdc', 5 * reach, .5);
    ctx.restore();
  }
  ctx.restore();
}
