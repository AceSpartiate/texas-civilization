// The panels of a worm-rail fence along a line, for a farm's fence (public/app.js `fencePanels`) and a town's enclosure
// (public/town-art.js). The panels stand up out of the ground and zigzag along the line as a worm fence is laid (owner, 2026-12-30): each
// picture is slanted along its own panel and keeps its uprights upright. A side running away from the camera zigzags wider, or its panels
// would be seen edge on and read as a bramble.

/**
 * `points` on the screen, the first `sides` sides of them (the last side goes back to the first point); `wide` a panel's width drawn;
 * `gap` over 1 leaves gaps, for a broken fence. Returns `{ x, y, dx, dy, k }`, furthest first: the middle of each panel's foot, the way it
 * runs, and how much its picture is stretched along it so that each meets the next.
 */
export function wormPanels(points, sides, wide, gap = 1) {
  const panels = [];
  for (let i = 0; i < sides; i++) {
    const a = points[i], b = points[(i + 1) % points.length], length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length < 1) continue;
    const ux = (b.x - a.x) / length, uy = (b.y - a.y) / length, worm = .3 + .65 * Math.abs(uy);
    const count = Math.max(2, Math.round(length / (wide * Math.cos(worm) * gap)));
    const step = length / count;
    for (let n = 0; n < count; n++) {
      const turn = n % 2 ? -worm : worm, dx = ux * Math.cos(turn) - uy * Math.sin(turn), dy = uy * Math.cos(turn) + ux * Math.sin(turn);
      panels.push({ x: a.x + ux * step * (n + .5), y: a.y + uy * step * (n + .5), dx, dy, k: gap > 1 ? 1 : step / Math.cos(worm) / wide });
    }
  }
  return panels.sort((p, q) => p.y - q.y);
}
/** One panel, `draw(tall)` drawing the picture standing on 0, 0. */
export function drawPanel(ctx, panel, draw) {
  ctx.save(); ctx.transform(panel.dx * panel.k, panel.dy * panel.k, 0, 1, panel.x, panel.y);
  draw(); ctx.restore();
}
