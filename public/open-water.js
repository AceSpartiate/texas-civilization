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

/** Keep what is drawn next off the open water: `waters` are its pieces, each its rings on the screen. The caller saves and restores. */
export function clipToLand(ctx, waters, { longest = Infinity } = {}) {
  const { width, height } = ctx.canvas;
  for (const rings of waters) { ctx.beginPath(); ctx.rect(-10, -10, width + 20, height + 20); tracePath(ctx, rings, { longest }); ctx.clip('evenodd'); }
}

/** How much of a river is left, by how far into the open water it has come: each step is a stroke along the shore, none finer than can be seen. */
const fadeSteps = depth => Math.max(2, Math.min(8, Math.round(depth / 4)));
/**
 * The open water alone, all there `depth` pixels from the shore and nothing at it, onto an empty layer. Laid over a river it is lost
 * in the lake a little way in (owner, 2026-12-29: "the river doesn't seem to flow naturally from/through the lakes and ponds"), and
 * taken out of a layer (`destination-out`) it does the same to whatever is on it. An edge of the surveyed box is not a shore.
 */
export function drawOpenWaterOver(ctx, waters, scale, depth) {
  const longest = SHORE_MILES * scale, steps = fadeSteps(depth);
  for (const rings of waters) {
    ctx.save(); ctx.beginPath(); tracePath(ctx, rings, { longest }); ctx.clip('evenodd');
    drawOpenWater(ctx, rings, scale);
    ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); tracePath(ctx, rings, { longest, shore: true });
    // Widest first: what is left after the strokes over a place goes evenly from all of it at `depth` to none at the shore.
    for (let i = steps; i > 0; i--) { ctx.globalAlpha = 1 / i; ctx.lineWidth = 2 * depth * i / steps; ctx.stroke(); }
    ctx.restore();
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
