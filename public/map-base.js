// What the map can keep between frames instead of drawing again (docs/PERFORMANCE_RENDER.md).
//
// Everything under the people - relief, woods, scattered ground, water, roads, fields, the town's ground - changes only when a
// snapshot arrives, the camera moves, the canvas is resized, or art or a woods tile lands. The animation loop repaints the
// map twelve times a second so people walk; it was repainting all of that too, and on a throttled laptop that was the whole
// of the main thread. `public/app.js` draws the ground once into a canvas of its own and lays it down each frame.
//
// Kept in its own file with no browser imports so the decisions can be tested (tests/map-base.test.mjs).

/**
 * Whether the ground drawn for one key can be laid down for another. Keys are short arrays compared item by item with
 * `Object.is`, so a snapshot's world object counts as changed when a new one arrives even if it looks the same.
 */
export function sameLayerKey(kept, wanted) {
  if (!kept || !wanted || kept.length !== wanted.length) return false;
  for (let i = 0; i < kept.length; i++) if (!Object.is(kept[i], wanted[i])) return false;
  return true;
}

/**
 * **The ground under a moving camera** (2026-12-30, docs/PERFORMANCE_RENDER.md "Slid, not drawn again"). The film of a fight and a camera
 * following somebody move a little on every frame, and each move drew the whole country again: a Watch of San Jacinto on a slowed computer
 * drew twice a second. A camera that has moved on two frames running is given a ground with a margin round it (`MARGIN` of the screen on each
 * side), and one the page itself is moving (`camera.film`, `camera.following`) on the first; that one is slid under the people, and stretched
 * by no more than `STRETCH` (`FILM_STRETCH` for a film, which moves in and out all through a fight), for as long as it covers the screen. A camera that has stood still for `SETTLE_MS` is given the ground drawn for
 * exactly where it stands, as every still view always was; one whose ground is only slid, and so as sharp as a new one, after `REST_MS`: a
 * film's camera that stops and starts would else pay for three grounds each time.
 */
export const MARGIN = 0.22, STRETCH = 0.07, FILM_STRETCH = 0.16, SETTLE_MS = 200, REST_MS = 2500;
/** How long a camera has to have stood still before a ground laid like this is drawn afresh. */
export const settleMs = lay => lay.ratio === 1 ? REST_MS : SETTLE_MS;
/** Where a ground drawn for one camera lies on the screen of another: its corner, and how much it is stretched. */
export function layGround(at, camera, view) {
  const ratio = camera.scale / at.scale, w = view.width / 2, h = view.height / 2;
  const x = w - (w + at.margin.x) * ratio + (at.cx - camera.cx) * camera.scale, y = h - (h + at.margin.y) * ratio + (at.cy - camera.cy) * camera.scale;
  // Unstretched it goes down on whole pixels, as sharp as it was drawn.
  return ratio === 1 ? { ratio, x: Math.round(x), y: Math.round(y) } : { ratio, x, y };
}
/** Whether a ground laid there covers the whole screen, stretched no further than it may be. */
export function covers(lay, at, view, stretch = STRETCH) {
  return Math.abs(lay.ratio - 1) <= stretch && lay.x <= 0 && lay.y <= 0
    && lay.x + (view.width + at.margin.x * 2) * lay.ratio >= view.width && lay.y + (view.height + at.margin.y * 2) * lay.ratio >= view.height;
}
/**
 * What to do about the ground this frame. `kept` is the ground kept (`from`, everything it was drawn from but the camera, and `at`, the
 * camera and margin it was drawn with) and what is remembered of the camera between frames; `from` and `camera` are this frame's.
 * Returns `{ draw, margin, lay }`: draw it again with that margin, or lay down the one kept.
 */
export function groundPlan(kept, from, camera, view, now) {
  const last = kept.seen, moved = Boolean(last) && (last.cx !== camera.cx || last.cy !== camera.cy || last.scale !== camera.scale);
  const run = moved ? last.run + 1 : 0, movedAt = moved ? now : last?.movedAt ?? -Infinity;
  kept.seen = { cx: camera.cx, cy: camera.cy, scale: camera.scale, run, movedAt };
  const none = { x: 0, y: 0 }, margin = run >= (camera.film || camera.following ? 1 : 2) ? { x: Math.round(view.width * MARGIN), y: Math.round(view.height * MARGIN) } : none;
  if (!kept.at || !sameLayerKey(kept.from, from)) return { draw: true, margin };
  // Within half a pixel is where it stands: a ground painted beside a kept one is drawn for a camera nudged to whole pixels (`groundReuse`).
  const lay = layGround(kept.at, camera, view), exact = !kept.at.margin.x && kept.at.scale === camera.scale && lay.x === 0 && lay.y === 0;
  // Nowhere on it has changed (`groundReuse`'s `fresh`); a change off the edge of it is no change.
  const changed = kept.fresh?.length > 0;
  if (exact && !changed) return { draw: false, margin: none, lay };
  // Moving, or only just come to rest: the one kept, while it reaches. A ground with no margin reaches nowhere.
  if (!changed && kept.at.margin.x && now - movedAt < settleMs(lay) && covers(lay, kept.at, view, camera.film ? FILM_STRETCH : STRETCH)) return { draw: false, margin: kept.at.margin, lay };
  return { draw: true, margin, reuse: groundReuse(kept, camera, view, margin) };
}
/**
 * **Only what has come into view** (2026-12-31, docs/PERFORMANCE_RENDER.md "Only what has come into view"). A camera that has moved and not
 * zoomed still has most of its new ground in the old one: letting go of a dragged map drew the whole country again, a freeze of half a second
 * on a slowed computer. Where at least `REUSE_LEAST` of the new ground is in the kept one, that part is copied and the rest is painted beside
 * it. The copy goes down on whole pixels, so the new ground is drawn for a camera nudged by less than half a pixel (`at`), which keeps old
 * and new meeting exactly however many times it is done. Returns `{ x, y, at, nudge, rects }`: where the old ground goes in the new one, the
 * camera it is drawn for, how far that is from the one asked for, and the rectangles still to paint; null to draw the whole of it.
 *
 * `kept.fresh` is where the woods have changed on the land since the kept ground was drawn, as boxes in miles (public/woods-view.js): the tiles
 * that come after a map is dragged used to draw the whole country again as well, two and three times for one drag.
 */
export const REUSE_LEAST = 0.35;
export function groundReuse(kept, camera, view, margin) {
  if (!kept.at || kept.at.scale !== camera.scale) return null;
  const old = kept.at, lay = layGround(old, camera, view), x = lay.x + margin.x, y = lay.y + margin.y;
  const w = view.width + margin.x * 2, h = view.height + margin.y * 2;
  const left = Math.max(0, x), top = Math.max(0, y), right = Math.min(w, x + view.width + old.margin.x * 2), bottom = Math.min(h, y + view.height + old.margin.y * 2);
  if (right <= left || bottom <= top || (right - left) * (bottom - top) < w * h * REUSE_LEAST) return null;
  const at = { cx: old.cx - (x + old.margin.x - margin.x) / camera.scale, cy: old.cy - (y + old.margin.y - margin.y) / camera.scale, scale: camera.scale, margin };
  const rects = [{ x: 0, y: 0, w, h: top }, { x: 0, y: bottom, w, h: h - bottom }, { x: 0, y: top, w: left, h: bottom - top }, { x: right, y: top, w: w - right, h: bottom - top }].filter(r => r.w > 0 && r.h > 0);
  // What stands at the foot of a changed place reaches up out of it, and its shadow to the side.
  const pad = (camera.figure || 0) * 5 + 4, across = mile => view.width / 2 + margin.x + (mile - at.cx) * at.scale, down = mile => view.height / 2 + margin.y + (mile - at.cy) * at.scale;
  for (const box of kept.fresh || []) {
    const x0 = Math.max(0, Math.floor(across(box.minX) - pad)), y0 = Math.max(0, Math.floor(down(box.minY) - pad)), x1 = Math.min(w, Math.ceil(across(box.maxX) + pad)), y1 = Math.min(h, Math.ceil(down(box.maxY) + pad));
    if (x1 > x0 && y1 > y0 && !rects.some(r => x0 >= r.x && y0 >= r.y && x1 <= r.x + r.w && y1 <= r.y + r.h)) rects.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  }
  if (rects.reduce((sum, r) => sum + r.w * r.h, 0) > w * h * (1 - REUSE_LEAST)) return null;
  return { x, y, at, nudge: { x: (camera.cx - at.cx) * camera.scale, y: (camera.cy - at.cy) * camera.scale }, rects };
}
/** The camera of a ground with a margin: the same country at the same size, its corner that much further out. */
export function withMargin(camera, margin, nudge = null, at = camera) {
  if (nudge) return withMargin({ ...camera, cx: at.cx, cy: at.cy, toScreen: p => { const q = camera.toScreen(p); return { x: q.x + nudge.x, y: q.y + nudge.y }; }, toWorld: s => camera.toWorld({ x: s.x - nudge.x, y: s.y - nudge.y }) }, margin);
  return { ...camera, margin, toScreen: p => { const at = camera.toScreen(p); return { x: at.x + margin.x, y: at.y + margin.y }; }, toWorld: s => camera.toWorld({ x: s.x - margin.x, y: s.y - margin.y }) };
}

/**
 * How many miles the screen itself spans, the longer way: not the ground's own canvas, which has a margin while the camera moves. By the canvas,
 * the grass and the bushes were thinned the moment the map moved, and stayed thin where that ground was kept (2026-12-31, the farm proof's audit).
 */
export const screenMiles = (camera, canvas) => Math.max(canvas.width - 2 * (camera.margin?.x || 0), canvas.height - 2 * (camera.margin?.y || 0)) / camera.scale;

/**
 * What in a snapshot the kept ground is drawn from, as one string: the ground is drawn again when this changes, and not when
 * only people move, the clock turns or the story grows (2026-09-18, docs/PERFORMANCE_RENDER.md "Redrawn only when it
 * changed"). Until then every snapshot - and every click, which renders one - drew the whole country again.
 *
 * Read from what public/app.js's ground draws: the family's own land (its plots and their work, fences and crop, its grant,
 * its lane, the site being chosen) and field, or on the Host's map every family's; the ground somebody is on the way to
 * survey; and whether the class's woods are the land's. The map itself, the camera, the canvas, art and woods tiles are keyed
 * or invalidated apart. Kept for each snapshot, so the frames between snapshots pay nothing for it.
 * ceiling: a new thing drawn into the ground must be added here, or it goes stale until the camera moves; the ground audit
 * (`window.__groundAudit` in public/app.js) is what finds one.
 */
const groundOfWorld = new WeakMap();
export function groundInputs(world) {
  if (!world || typeof world !== 'object') return '';
  let kept = groundOfWorld.get(world);
  if (kept !== undefined) return kept;
  const host = world.role === 'host';
  // The family's paths and its yard are drawn in the ground too (owner, 2026-10-02; sim/land-paths.mjs).
  const landOf = land => land ? [land.plots || null, land.grant || null, land.lane || null, land.choosingSite ?? null, land.paths || null, land.yard || null] : null;
  const lands = host
    ? Object.entries(world.overview?.lands || {}).sort(([a], [b]) => a.localeCompare(b)).map(([id, land]) => [id, land.homeSiteId || null, land.field || null, landOf(land)])
    : [[world.householdId || null, world.household?.homeSiteId || null, world.household?.field || null, landOf(world.land)]];
  const surveys = ((host ? world.others : world.entities) || []).filter(person => person.chore?.id === 'survey-plot' && person.chore.plot)
    .map(person => [person.chore.plot.x, person.chore.plot.y]);
  kept = JSON.stringify([world.role || null, world.map?.woods || null, lands, surveys]);
  groundOfWorld.set(world, kept);
  return kept;
}

/**
 * The drawing state the people and buildings used to inherit from the ground drawn before them in the same context. The
 * ground is now drawn into another context, so its last state is carried across each frame and nothing drawn on top of it
 * can look different for having lost, say, the roads' round line caps.
 */
export const INHERITED_STATE = ['fillStyle', 'strokeStyle', 'lineWidth', 'lineCap', 'lineJoin', 'miterLimit', 'font', 'textAlign', 'textBaseline', 'globalAlpha', 'globalCompositeOperation', 'imageSmoothingEnabled', 'lineDashOffset'];
export function readDrawState(ctx) {
  const state = {};
  for (const key of INHERITED_STATE) state[key] = ctx[key];
  state.lineDash = ctx.getLineDash ? ctx.getLineDash() : [];
  return state;
}
export function applyDrawState(ctx, state) {
  if (!state) return;
  for (const key of INHERITED_STATE) if (ctx[key] !== state[key]) ctx[key] = state[key];
  ctx.setLineDash?.(state.lineDash);
}

/**
 * The pieces of a polyline that could come within `reach` of a box, as index pairs into `points`. A course with thousands
 * of points crossing the whole colonies is measured against only the few segments near the view; any segment that could be
 * within `reach` of a point in the box has a bounding box that meets the box grown by `reach`, so the nearest distance to
 * anything in the box is unchanged.
 */
export function segmentsNear(points, box, reach) {
  const kept = [];
  const minX = box.minX - reach, maxX = box.maxX + reach, minY = box.minY - reach, maxY = box.maxY + reach;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    if (Math.max(a.x, b.x) < minX || Math.min(a.x, b.x) > maxX || Math.max(a.y, b.y) < minY || Math.min(a.y, b.y) > maxY) continue;
    kept.push(i);
  }
  return kept;
}

/** The distance from a point to the nearest of the chosen segments (each `i` joins points[i - 1] to points[i]). */
export function distanceToSegments(p, points, indices) {
  let best = Infinity;
  for (const i of indices) {
    const a = points[i - 1], b = points[i], dx = b.x - a.x, dy = b.y - a.y, length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / length)) : 0;
    best = Math.min(best, Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t)));
  }
  return best;
}

/**
 * `(x, y, off) => distanceToSegments({ x, y }, points, indices) < off`, for a line asked about thousands of times in one drawing of the ground:
 * boxes round every eight pieces, and round every eight of those, so that only the stretch beside the place is measured. Every tree and bush
 * asked every piece of the river until 2026-12-31, and one drawing of a wooded farm by the Guadalupe stood still for seconds.
 */
export function nearLine(points, indices) {
  let level = indices.map(i => { const a = points[i - 1], b = points[i]; return { a, dx: b.x - a.x, dy: b.y - a.y, minX: Math.min(a.x, b.x), maxX: Math.max(a.x, b.x), minY: Math.min(a.y, b.y), maxY: Math.max(a.y, b.y) }; });
  while (level.length > 8) {
    const up = [];
    for (let i = 0; i < level.length; i += 8) {
      const inside = level.slice(i, i + 8), box = { inside, minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
      for (const one of inside) { box.minX = Math.min(box.minX, one.minX); box.maxX = Math.max(box.maxX, one.maxX); box.minY = Math.min(box.minY, one.minY); box.maxY = Math.max(box.maxY, one.maxY); }
      up.push(box);
    }
    level = up;
  }
  const any = (list, x, y, off) => {
    for (const one of list) {
      if (x < one.minX - off || x > one.maxX + off || y < one.minY - off || y > one.maxY + off) continue;
      if (one.inside) { if (any(one.inside, x, y, off)) return true; continue; }
      const { a, dx, dy } = one, length = dx * dx + dy * dy, t = length ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / length)) : 0;
      if (Math.hypot(x - (a.x + dx * t), y - (a.y + dy * t)) < off) return true;
    }
    return false;
  };
  return (x, y, off) => any(level, x, y, off);
}

/**
 * Where a family's lane goes over drawn water with no crossing of the map's there: each place its line meets a water
 * course's line, `{ x, y, a, b, kind, name }` in map miles (`a`-`b` the stretch of water it meets, for which way the ford
 * lies across it). The lane is dealt per class (sim/colonies-region.mjs, sim/homesite.mjs) over the easiest ground to the
 * road, kept off the big rivers and "wading the smaller watercourses, as the roads wade them" - but the roads' wades are
 * the map's fords (docs/MAP_ACCURACY.md §10) and a lane's had nothing, so the page drew a brown track straight over the
 * water (owner, 2026-09-24). The page draws a ford at each of these, the same mark a road's ford is.
 *
 * `courses` are `{ points, kind, name }` in map miles, the water as it is drawn: the class's creeks, and the land's rivers
 * at their finest level. `crossings` are the map's own crossings where each is drawn; a meeting within `clear` of one is
 * that crossing's, and meetings of one water closer than `apart` along the lane are one wade.
 */
export function wadesOf(line, courses, crossings = [], { clear = 0.25, apart = 0.1 } = {}) {
  if (!(line?.length > 1)) return [];
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of line) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); }
  const wades = [];
  for (const course of courses) {
    const points = course.points;
    if (!(points?.length > 1)) continue;
    for (let j = 1; j < points.length; j++) {
      const c = points[j - 1], d = points[j];
      if (Math.max(c.x, d.x) < minX || Math.min(c.x, d.x) > maxX || Math.max(c.y, d.y) < minY || Math.min(c.y, d.y) > maxY) continue;
      const sx = d.x - c.x, sy = d.y - c.y;
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1], b = line[i], rx = b.x - a.x, ry = b.y - a.y, den = rx * sy - ry * sx;
        if (!den) continue;
        const t = ((c.x - a.x) * sy - (c.y - a.y) * sx) / den, u = ((c.x - a.x) * ry - (c.y - a.y) * rx) / den;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        const at = { x: a.x + rx * t, y: a.y + ry * t };
        if (crossings.some(p => Math.hypot(p.x - at.x, p.y - at.y) < clear)) continue;
        if (wades.some(w => w.name === (course.name ?? null) && Math.hypot(w.x - at.x, w.y - at.y) < apart)) continue;
        wades.push({ x: at.x, y: at.y, a: c, b: d, kind: course.kind, name: course.name ?? null });
      }
    }
  }
  return wades;
}

/**
 * Set a node's text only when it differs. Assigning `textContent` replaces the node's children even with the same words,
 * which the drawing loop did twelve times a second to five nodes: a DOM mutation and a style and layout pass each time.
 *
 * And when it does differ, the words are changed **in place**: a node holding one text node keeps that text node, and only
 * its words change. `textContent =` throws the old text node away and adds a new one, which the family panel did every
 * time a baby went from napping to crawling to asleep, a line of work changed, or the "!"'s countdown ticked a second - on
 * twenty rows, most of what the panel added to the page in a quiet stretch (2026-09-29; scripts/family-commands-browser-proof.mjs
 * counts the nodes added: kept and changed in place, not rebuilt). Only an empty node, or one holding more than words, is
 * given a new text node. `null` is the empty line.
 */
export function setText(node, text) {
  const words = text == null ? '' : String(text);
  if (!node || node.textContent === words) return false;
  const only = node.childNodes?.length === 1 && node.firstChild?.nodeType === 3 ? node.firstChild : null;
  if (only && words) only.data = words;
  else node.textContent = words;
  return true;
}

/**
 * How many canvas pixels to draw the map at for each CSS pixel. The screen's own density, up to 2, as before - but never
 * more pixels in all than `budget`, about a 1080p frame. A Chromebook with a 1.5 or 2 density screen was drawing the whole
 * map, every frame, at up to 4.8 million pixels; at the budget it is 2.1 million, a little softer and less than half the
 * work. Never below 1, so a plain screen is untouched.
 * ceiling: one budget for every machine; measuring the frame time and choosing the density from it is the way out.
 */
export const CANVAS_PIXEL_BUDGET = 1920 * 1100;
export function canvasRatio(cssWidth, cssHeight, density, budget = CANVAS_PIXEL_BUDGET) {
  const wanted = Math.min(2, density || 1), area = cssWidth * cssHeight;
  if (!(area > 0)) return wanted;
  return Math.max(Math.min(1, wanted), Math.min(wanted, Math.sqrt(budget / area)));
}

// ------------------------------------------------------------------------------------------------ level of detail
//
// Owner, 2026-09-17: "Rivers and forests pop in and out of their places during zoom. their shapes and sizes change too."
// Every detail band here hands over across a range of zoom instead of at one number, and nothing that is shown at one zoom
// moves when the zoom changes: it only fades.

/** 0 at `from`, 1 at `to`, straight between; `from` may be above `to` for something that fades as the value grows. */
export function ramp(value, from, to) {
  if (from === to) return value >= to ? 1 : 0;
  return Math.max(0, Math.min(1, (value - from) / (to - from)));
}

/**
 * How wide water is drawn, in pixels: its true width in the map's miles at this scale, never thinner than `floor` pixels.
 * The two meet smoothly (`hypot`), so a river narrows steadily as the camera pulls back and settles on a line, instead of
 * holding one width across a hundred-fold of zoom - the old floor was tied to the figure size and drew a river eighteen
 * pixels wide at every zoom below a county, which read as a lake, then as a tangle, as the map filled around it.
 */
export function waterWidth(miles, scale, floor) {
  return Math.hypot(miles * scale, floor);
}
export const WATER = Object.freeze({ river: Object.freeze({ miles: 0.05, floor: 3 }), creek: Object.freeze({ miles: 0.012, floor: 1.4 }) });
/** Creeks are detail: they fade in as the camera comes down to a colony, where rivers alone are the map. */
export const creekOpacity = scale => ramp(scale, 6, 14);

/**
 * The ground's scattered tufts, rocks, scrub and oaks, as levels of a grid that doubles: level 0 cells are `finest` miles,
 * level 1 cells twice that, and so on up to `top`. Every cell of every level may hold one thing, at a place fixed by the
 * cell alone. A view draws its finest level so that about `across` cells span it, fades in the level below as the camera
 * comes closer, and always draws every coarser level - so a thing on screen stays exactly where it is as the camera comes
 * in, and new things fade in between; pulling back, the finest fade out. The old scatter re-rolled every cell at each
 * doubling and thinned with a density that changed with every wheel step, so the prairie reshuffled as the student zoomed.
 */
export function scatterLevels(viewMiles, { finest = 0.01, across = 48, top = 16 } = {}) {
  const exact = Math.log2(Math.max(1e-9, viewMiles) / (across * finest));
  const full = Math.max(0, Math.ceil(exact));
  const levels = [];
  for (let level = Math.min(top, full); level <= top; level++) levels.push({ level, cell: finest * 2 ** level, alpha: 1 });
  const fading = full - 1, alpha = full - exact;
  if (fading >= 0 && alpha > 0.02) levels.unshift({ level: fading, cell: finest * 2 ** fading, alpha: Math.min(1, alpha) });
  return levels;
}

/**
 * A grid of cells as a smooth picture: each cell `upscale` pixels a side, blurred about a cell wide (two box passes each way,
 * which is close to a smooth bell), so a patch of timber or a class of ground has a soft edge instead of a staircase of
 * squares. `colourAt(column, row)` gives `[r, g, b, alpha 0-1]` or null. Returns `{ width, height, data }`, RGBA with straight
 * alpha, for `ImageData`. Blurred with alpha premultiplied, so a colour does not bleed grey into the empty cells around it.
 * The picture is laid down scaled and smoothed (bilinear), so it stays the same shape at every zoom.
 */
export function smoothCover(columns, rows, colourAt, { upscale = 4, radius = upscale >> 1 } = {}) {
  const width = columns * upscale, height = rows * upscale, size = width * height;
  const channels = [new Float32Array(size), new Float32Array(size), new Float32Array(size), new Float32Array(size)];
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    const colour = colourAt(column, row);
    if (!colour || !(colour[3] > 0)) continue;
    const a = colour[3];
    for (let dy = 0; dy < upscale; dy++) for (let dx = 0; dx < upscale; dx++) {
      const at = (row * upscale + dy) * width + column * upscale + dx;
      channels[0][at] = colour[0] * a; channels[1][at] = colour[1] * a; channels[2][at] = colour[2] * a; channels[3][at] = a;
    }
  }
  if (radius > 0) {
    const scratch = new Float32Array(Math.max(width, height));
    const pass = (channel, length, count, step, stride) => {
      const span = radius * 2 + 1;
      for (let line = 0; line < count; line++) {
        const start = line * stride;
        let sum = 0;
        // Edges are held (the nearest cell repeats), so a picture's border does not fade to nothing.
        for (let i = -radius; i <= radius; i++) sum += channel[start + Math.min(length - 1, Math.max(0, i)) * step];
        for (let i = 0; i < length; i++) {
          scratch[i] = sum / span;
          sum += channel[start + Math.min(length - 1, i + radius + 1) * step] - channel[start + Math.max(0, i - radius) * step];
        }
        for (let i = 0; i < length; i++) channel[start + i * step] = scratch[i];
      }
    };
    for (const channel of channels) for (let round = 0; round < 2; round++) { pass(channel, width, height, 1, width); pass(channel, height, width, width, 1); }
  }
  const data = new Uint8ClampedArray(size * 4);
  for (let i = 0; i < size; i++) {
    const a = channels[3][i];
    if (a <= 0.002) continue;
    data[i * 4] = channels[0][i] / a; data[i * 4 + 1] = channels[1][i] / a; data[i * 4 + 2] = channels[2][i] / a; data[i * 4 + 3] = a * 255;
  }
  return { width, height, data };
}

/** A number in [0, 1) fixed by a level, a cell and a salt. */
export function cellHash(level, cx, cy, salt = 0) {
  let value = Math.imul(cx ^ 0x27d4eb2f, 0x165667b1) ^ Math.imul(cy ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(level + 1, 0x632be5ab) ^ Math.imul(salt + 1, 0x5bd1e995);
  value = Math.imul(value ^ (value >>> 13), 0x2c1b3c6d);
  value = Math.imul(value ^ (value >>> 15), 0x297a2d39);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

/** What one cell of one level holds: where in the cell (0-1 each way), the roll that decides whether anything does, and the kind's share. */
export function scatterItem(level, cx, cy) {
  return { roll: cellHash(level, cx, cy, 1), jx: cellHash(level, cx, cy, 2), jy: cellHash(level, cx, cy, 3), share: cellHash(level, cx, cy, 4) };
}

/**
 * A land grid's two pictures as RGBA data: `wash`, each cell its class's colour, and `shade`, the hillshade (128 is level
 * ground; darker faces a shadow, brighter faces a light, docs/MAP_ACCURACY.md §6.2). `grid` is `{ columns, rows, cells,
 * shade }` as public/land-levels.js decodes it; `palette[classIndex]` is `[r, g, b, alpha]` or null. Pure and free of the
 * page, so the same pictures are made by the page or by public/land-worker.js, and a test can hold them to each other.
 */
export function landPictureData(grid, palette, upscale) {
  const wash = smoothCover(grid.columns, grid.rows, (column, row) => palette[grid.cells[row * grid.columns + column]] || null, { upscale });
  const shade = grid.shade ? smoothCover(grid.columns, grid.rows, (column, row) => {
    const i = row * grid.columns + column, value = grid.shade[i];
    if (!grid.cells[i] || value === 128) return null;
    return value < 128 ? [38, 46, 30, Math.min(.45, (128 - value) / 128 * .9)] : [255, 250, 226, Math.min(.3, (value - 128) / 127 * .6)];
  }, { upscale }) : null;
  return { wash, shade };
}

/**
 * A view with a hole cut out of it, as the rectangles left: above the hole, below it, and either side of it between. The
 * country outside the colonies' box is a picture with nothing in the middle, where the box is drawn (docs/MAP_ACCURACY.md §8);
 * laying down only these parts of it keeps a view of the box from paying for the empty middle. The rectangles never overlap,
 * and with the hole they cover the view. Each is `{ minX, minY, maxX, maxY }`; none is empty. No hole: the view.
 */
export function aroundHole(view, hole) {
  if (!hole || hole.maxX <= view.minX || hole.minX >= view.maxX || hole.maxY <= view.minY || hole.minY >= view.maxY) return [view];
  const top = Math.max(view.minY, hole.minY), bottom = Math.min(view.maxY, hole.maxY);
  return [
    { minX: view.minX, maxX: view.maxX, minY: view.minY, maxY: top },
    { minX: view.minX, maxX: view.maxX, minY: bottom, maxY: view.maxY },
    { minX: view.minX, maxX: Math.min(view.maxX, hole.minX), minY: top, maxY: bottom },
    { minX: Math.max(view.minX, hole.maxX), maxX: view.maxX, minY: top, maxY: bottom },
  ].filter(rect => rect.maxX > rect.minX && rect.maxY > rect.minY);
}

/** How far a land grid's picture is scaled up: as much as keeps it under about a million and a half pixels. */
export const landUpscale = grid => { const cells = grid.columns * grid.rows; return cells * 16 <= 1.5e6 ? 4 : cells * 4 <= 1.5e6 ? 2 : 1; };

/**
 * Whether the server has somebody away on the road: gone, and with no point on the map to draw them at.
 *
 * This is read, never decided. Between 2026-09-17 and 2026-09-21 the page worked out for itself which travellers were too
 * fast to watch, out of a position the server had already sent it - and it hid only the long middle of such a journey, so
 * at four or twelve hours a tick a student watched the figure appear, jump the whole two-and-a-half-mile window in one
 * step, and vanish. The rule is now the server's, and covers the whole journey (sim/sight.mjs `tooFastToFollow`,
 * `FIC-GONZ-230`): somebody away arrives here with no `location` at all, which is why every drawing filter tests for one.
 */
export const away = entity => Boolean(entity?.travel?.away);
