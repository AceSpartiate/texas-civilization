// All the water in view as one body (owner, 2026-12-29: "Do you see how the river doesn't seem to flow naturally from/through the
// lakes and ponds?", and of the first answer "Looks better, but not good enough"; docs/LIGHT.md §4). The rivers, the creeks and the
// bays, lakes and ponds they run through are laid down as one shape, and everything a reader sees of water - its damp bank, its sand,
// the shallows, the deep, the shade under the near bank - is worked out from how far a place is from the edge of that one shape. So there
// is no line where a river meets a lake: the bank turns the corner, and a wide place is deep and a narrow one shallow.
//
// The distance is a blur of the shape, at a quarter of the size: soft, cheap, and never the rings of a bath. Into the kept ground only.
// ceiling: a browser with no canvas `filter` gets the shape halved again and again in place of the blur, coarser and near enough.
import { SHORE_MILES, tracePath, waterTest } from './open-water.js';
import { curveThrough } from './curve.js';
import { WATER_HIGH, WATER_SHUT, curvePoints, smoothStep } from './weather-art.js';

/** The deep, the shallows, the rim, and a river in flood: muddy, and still water beside the grass and the roads. */
export const WATER_TONES = Object.freeze({ deep: '#3f7686', shallow: '#72a3a0', rim: '#b9d6c0', silt: '#64745a', shade: '#173c42', sand: '#c4b183', damp: '#4b5a34' });

const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
/** Smooth noise over the plane, -1 to 1, the same everywhere for ever. */
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return 2 * ((hash(i, j) * (1 - s) + hash(i + 1, j) * s) * (1 - t) + (hash(i, j + 1) * (1 - s) + hash(i + 1, j + 1) * s) * t) - 1;
}

/** How far a shore may be drawn from the survey's own, in miles: less than a tenth of the quarter-mile step it was cut to. */
export const SHORE_WANDER = 0.036;
const shores = new WeakMap();
/**
 * A ring of the land's own, in miles, with the wander of a real shore: rounded through the middles of its sides as `tracePath` does, and
 * moved in and out a little by a noise that belongs to the place, so it never moves as the camera does. A side longer than a shore keeps straight.
 */
export function naturalShore(ring) {
  let out = shores.get(ring); if (out) return out;
  out = []; const n = ring.length, at = i => ring[(i % n + n) % n], mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (let i = 0; i < n; i++) {
    const before = at(i - 1), corner = at(i), after = at(i + 1);
    if (far(before, corner) > SHORE_MILES || far(corner, after) > SHORE_MILES) { out.push(corner); continue; }
    const a = mid(before, corner), b = mid(corner, after), steps = Math.max(1, Math.min(10, Math.ceil((far(a, corner) + far(corner, b)) / .035)));
    for (let s = 0; s < steps; s++) {
      const t = s / steps, u = 1 - t, x = u * u * a.x + 2 * u * t * corner.x + t * t * b.x, y = u * u * a.y + 2 * u * t * corner.y + t * t * b.y;
      const reach = Math.min(1, far(before, after) / .2), wide = .62 * noise(x / .13, y / .13) + .38 * noise(x / .05 + 9, y / .05);
      out.push({ x: x + SHORE_WANDER * reach * wide, y: y + SHORE_WANDER * reach * (.62 * noise(x / .13 + 40, y / .13) + .38 * noise(x / .05, y / .05 + 70)) });
    }
  }
  shores.set(ring, out); return out;
}

/** How full a river is drawn for its level: its share of its own width, and how muddy it runs, 0 to 1. */
export function floodOf(water) {
  if (!(water > WATER_HIGH * .75)) return { wide: 1, silt: 0, over: 0 };
  const rise = smoothStep(WATER_HIGH * .75, 1, water), over = smoothStep(WATER_SHUT - .08, Math.min(1, WATER_SHUT + .1), water);
  return { wide: 1.08 + rise * .45 + over * 1.6, silt: Math.min(1, .6 + rise * .7), over };
}

/**
 * A course's water as an outline: its curve, a little wider here and narrower there. `inside(x, y)` says what is open water, `place` gives
 * a point's place in miles. `wet` says which of its points lie in open water, and `mouths` where it comes to the shore, in or out.
 */
export function courseOutline(points, width, { inside = () => false, place = p => p } = {}) {
  const bed = curvePoints(points, 12), wet = bed.map(p => inside(p.x, p.y)), left = [], right = [], mouths = [];
  for (let i = 0; i < bed.length; i++) {
    const p = bed[i], a = bed[Math.max(0, i - 1)], b = bed[Math.min(bed.length - 1, i + 1)], length = Math.hypot(b.x - a.x, b.y - a.y) || 1, tx = (b.x - a.x) / length, ty = (b.y - a.y) / length, q = place(p);
    // On the inside of a bend tighter than the water is wide a bank would fold over itself: it is held to the bend's own middle.
    const ux = p.x - a.x, uy = p.y - a.y, vx = b.x - p.x, vy = b.y - p.y, turn = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy), bend = Math.abs(turn) > 1e-6 ? length / 2 / Math.abs(turn) * .9 : Infinity;
    const l = Math.min(turn > 0 ? bend : Infinity, width * .5 * (1 + .2 * noise(q.x / .06, q.y / .06))), r = Math.min(turn < 0 ? bend : Infinity, width * .5 * (1 + .2 * noise(q.x / .06 + 31, q.y / .06)));
    left.push({ x: p.x - ty * l, y: p.y + tx * l }); right.push({ x: p.x + ty * r, y: p.y - tx * r });
    if (i && wet[i] !== wet[i - 1]) mouths.push({ x: p.x, y: p.y, at: i, landward: wet[i] ? -1 : 1 });
  }
  return { bed, wet, left, right, mouths };
}

/** The place `far` along a line of points from its point `from`, one way (`step` 1 or -1); round a ring if `ring`. */
function walk(line, from, step, far, ring = false) {
  let i = from, gone = 0;
  for (let n = 0; n < line.length - 1; n++) {
    let k = i + step; if (ring) k = (k + line.length) % line.length; else if (k < 0 || k >= line.length) break;
    const long = Math.hypot(line[k].x - line[i].x, line[k].y - line[i].y);
    if (gone + long >= far) { const t = (far - gone) / long; return { x: line[i].x + (line[k].x - line[i].x) * t, y: line[i].y + (line[k].y - line[i].y) * t }; }
    gone += long; i = k;
  }
  return line[i];
}
/**
 * The corners where a river's two banks meet a shore, each as `{ middle, corner, bank, shore }`: rounded off between a place up the bank and a
 * place along the shore, a river opens into a lake as one bends a pipe, not as one saws it.
 */
export function mouthCorners({ left, right, mouths }, waters, inside, round) {
  const corners = [];
  for (const mouth of mouths) {
    // Each bank's own place on the shore, a little before or after the middle's.
    const met = [left, right].map(bank => {
      for (let n = 0; n < 60; n++) for (const i of [mouth.at + n, mouth.at - n]) if (i > 0 && i < bank.length && inside(bank[i].x, bank[i].y) !== inside(bank[i - 1].x, bank[i - 1].y)) return { bank, at: i, corner: { x: (bank[i].x + bank[i - 1].x) / 2, y: (bank[i].y + bank[i - 1].y) / 2 } };
      return null;
    });
    if (!met[0] || !met[1]) continue;
    met.forEach(({ bank, at, corner }, side) => {
      const landward = inside(bank[at].x, bank[at].y) ? -1 : 1, other = met[1 - side].corner;
      let best = Infinity, ring = null, from = 0; for (const rings of waters) for (const each of rings) for (let i = 0; i < each.length; i++) { const d = Math.abs(each[i].x - corner.x) + Math.abs(each[i].y - corner.y); if (d < best) { best = d; ring = each; from = i; } }
      if (!ring || best > round * 3) return;
      // Along the shore the way that leaves the river, which is the way that leaves its other bank.
      const ways = [walk(ring, from, 1, round, true), walk(ring, from, -1, round, true)], off = p => Math.hypot(p.x - other.x, p.y - other.y);
      corners.push({ middle: { x: mouth.x, y: mouth.y }, corner, bank: walk(bank, landward < 0 ? at - 1 : at, landward, round * 1.5), shore: off(ways[0]) > off(ways[1]) ? ways[0] : ways[1] });
    });
  }
  return corners;
}

/**
 * Reeds and stones along the water's edge, in clumps: at most one to a piece of ground, chosen by where it is, so they stay as the camera
 * moves; none where a river's edge runs out into a lake. `plant(name, x, y, height, flip)` draws one with its foot there.
 */
function plantBank(waters, edges, { inside, place, figure, plant, width, height }) {
  const taken = new Set(), spots = [], grid = .022;
  const shore = (line, river) => { for (const p of line) {
    if (p.x < -40 || p.y < -40 || p.x > width + 40 || p.y > height + 40) continue;
    const q = place(p), i = Math.floor(q.x / grid), j = Math.floor(q.y / grid), key = i + ':' + j; if (taken.has(key)) continue; taken.add(key);
    const luck = hash(i * 1.7, j * 2.3), clump = noise(q.x / .11 + 17, q.y / .11); if (luck > .16 + .5 * clump) continue;
    if (river ? inside(p.x, p.y) : edges.some(edge => edge.some(e => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) < figure * .8))) continue;
    spots.push({ ...p, name: hash(i, j) > .8 ? 'rocks' : 'reeds', tall: figure * (.42 + .3 * hash(j, i)), flip: hash(i + 3, j) > .5 });
  } };
  for (const rings of waters) for (const ring of rings) shore(ring, false);
  for (const edge of edges) shore(edge, true);
  for (const { name, x, y, tall, flip } of spots.sort((a, b) => a.y - b.y).slice(0, 160)) plant(name, x, y + tall * .25, name === 'rocks' ? tall * .55 : tall, flip);
}

/** The light and dark of small waves, one tile laid over all the water. */
const TILE = 256; let waves = null;
function waveTile() {
  if (waves) return waves;
  waves = document.createElement('canvas'); waves.width = waves.height = TILE; const ctx = waves.getContext('2d'), image = ctx.createImageData(TILE, TILE);
  // Every octave wraps at the tile's edge, so no seam shows.
  const wrap = (x, y, nx, ny, seed) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), h = (a, b) => hash((a + nx) % nx + seed, (b + ny) % ny + seed * 3); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; };
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    // Long low ripples lying across the wind, small ones on them, and wide patches where the wind is and is not on the water.
    const bend = wrap(x / 64, y / 64, 4, 4, 5) * 10, long = wrap(x / 42.667, (y + bend) / 8, 6, 32, 11), small = wrap((x + bend) / 18.286, y / 3.556, 14, 72, 23), patch = wrap(x / 85.333, y / 64, 3, 4, 41);
    const ripple = long * .55 + small * .45, light = smoothStep(.56, .86, ripple) * (.18 + .5 * patch), dark = smoothStep(.46, .16, ripple) * .3 + smoothStep(.5, .15, patch) * .12, i = (y * TILE + x) * 4;
    const on = light > dark; image.data[i] = on ? 214 : 20; image.data[i + 1] = on ? 234 : 62; image.data[i + 2] = on ? 226 : 76; image.data[i + 3] = 255 * Math.min(1, on ? light : dark);
  }
  ctx.putImageData(image, 0, 0); return waves;
}

export const SMALL = 4;
const PAD = 64, layers = [];
export function layer(i, width, height) {
  const canvas = layers[i] ||= document.createElement('canvas');
  if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
  const ctx = canvas.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.clearRect(0, 0, width, height);
  return ctx;
}
/** `from` blurred by `r` pixels of the screen onto a small layer; both small. */
export function blurred(i, from, r) {
  const ctx = layer(i, from.width, from.height);
  if ('filter' in ctx) { ctx.filter = `blur(${Math.max(.3, r / SMALL).toFixed(2)}px)`; ctx.drawImage(from, 0, 0); ctx.filter = 'none'; }
  else { const s = Math.max(1, r / SMALL * 1.6), w = Math.max(1, Math.round(from.width / s)), h = Math.max(1, Math.round(from.height / s)), half = layer(7, w, h); half.drawImage(from, 0, 0, w, h); ctx.drawImage(half.canvas, 0, 0, from.width, from.height); }
  return ctx;
}
/** The whole layer in one colour, by how much of `shape` is there (or, `out`, is not). */
export function tinted(ctx, colour, out = false) {
  ctx.globalCompositeOperation = out ? 'source-out' : 'source-in'; ctx.fillStyle = colour; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.globalCompositeOperation = 'source-over'; return ctx.canvas;
}

/**
 * Draw the water. `waters` are the pieces of open water, each its rings on the screen; `courses` are the rivers and creeks,
 * `{ points, width, shown, water }` on the screen, `water` the level there, 0 to 1. `scale` is pixels a mile, `origin` the screen point of the
 * world's own origin. Returns the picture of the water alone and where it goes, for laying over a road it has drowned; null with none.
 */
export function drawWaterBody(ctx, { waters, courses, scale, origin, figure = 0, plant = null }) {
  if (!waters.length && !courses.length) return null;
  const W = ctx.canvas.width + PAD * 2, H = ctx.canvas.height + PAD * 2, w = Math.ceil(W / SMALL), h = Math.ceil(H / SMALL), T = WATER_TONES;
  const inside = waterTest(waters), place = p => ({ x: (p.x - origin.x) / scale, y: (p.y - origin.y) / scale });
  const body = layer(0, W, H); body.translate(PAD, PAD); body.fillStyle = body.strokeStyle = '#000'; body.lineCap = body.lineJoin = 'round';
  for (const rings of waters) { body.beginPath(); tracePath(body, rings, { longest: SHORE_MILES * scale }); body.fill('evenodd'); }
  let widest = 0; const drawn = [], edges = [];
  for (const course of courses) {
    const flood = floodOf(course.water), width = course.width * flood.wide; if (!(course.points?.length > 1)) continue;
    body.globalAlpha = course.shown ?? 1; widest = Math.max(widest, width);
    // Too narrow to see its banks: the curve itself, and no outline worked out for it.
    if (width < 5) { curveThrough(body, course.points); body.lineWidth = width; body.stroke(); if (flood.silt) drawn.push({ points: course.points, width, over: flood.over, silt: flood.silt * (course.shown ?? 1) }); continue; }
    const outline = courseOutline(course.points, width, { inside, place }), { bed, wet, left, right, mouths } = outline;
    body.beginPath(); bed.forEach((p, i) => i ? body.lineTo(p.x, p.y) : body.moveTo(p.x, p.y)); body.lineWidth = width * .84; body.stroke();
    // Piece by piece and always the same way round, so a bend that folds the outline over itself leaves no hole in it.
    body.beginPath(); left.forEach((p, i) => i ? body.lineTo(p.x, p.y) : body.moveTo(p.x, p.y)); for (let i = right.length; i--;) body.lineTo(right[i].x, right[i].y); body.closePath(); body.fill('nonzero');
    for (const { middle, corner, bank, shore } of mouthCorners(outline, waters, inside, width * 1.5)) {
      body.beginPath(); body.moveTo(middle.x, middle.y); body.lineTo(bank.x, bank.y); body.quadraticCurveTo(corner.x, corner.y, shore.x, shore.y); body.closePath(); body.fill(); body.lineWidth = 2; body.stroke();
    }
    if (plant && figure > 12 && width >= 10) edges.push(left, right);
    if (flood.silt) drawn.push({ bed, wet, mouths, width, over: flood.over, silt: flood.silt * (course.shown ?? 1) });
  }
  body.globalAlpha = 1;
  const shape = layer(1, w, h); shape.imageSmoothingQuality = 'high'; shape.drawImage(body.canvas, 0, 0, w, h); shape.imageSmoothingQuality = 'low';
  const lay = (to, picture, alpha, dx = 0, dy = 0) => { to.globalAlpha = alpha; to.drawImage(picture, dx, dy, w * SMALL, h * SMALL); };
  const near = Math.min(1, scale / 260), deep = Math.max(3, Math.min(46, scale * .12)), anchored = pattern => { pattern.setTransform(new DOMMatrix([1, 0, 0, 1, PAD + origin.x % TILE, PAD + origin.y % TILE])); return pattern; };
  // The bank: the grass darker where it is damp, then the sand, neither of one width nor with an edge.
  const was = ctx.globalAlpha; ctx.save();
  if (scale > 10) {
    // Put together small and stretched over the screen once.
    const bank = layer(8, w, h); bank.globalAlpha = .62 * Math.min(1, (scale - 10) / 40); bank.drawImage(tinted(blurred(2, shape.canvas, 5 + 15 * near), T.damp), 0, 0);
    const sand = tinted(blurred(2, shape.canvas, 2 + 5 * near), T.sand); for (const alpha of [near, .8 * near]) { bank.globalAlpha = alpha; bank.drawImage(sand, 0, 0); }
    lay(ctx, bank.canvas, was, -PAD, -PAD);
  }
  // The water's colours on a small layer: the deep everywhere, and the shallows laid back over it by how much land is near. All of it is
  // soft, so it is laid into the shape once, whole; only the shape's own edge is sharp.
  const tone = layer(4, w, h); tone.fillStyle = T.deep; tone.fillRect(0, 0, w, h);
  const wash = (picture, alpha, dx = 0, dy = 0) => { tone.globalAlpha = alpha; tone.drawImage(picture, dx / SMALL, dy / SMALL); };
  const shallow = tinted(blurred(2, shape.canvas, deep), T.shallow, true); wash(shallow, .25 + .7 * near); wash(shallow, .4 * near);
  if (drawn.length) {
    const mud = layer(3, w, h); mud.scale(1 / SMALL, 1 / SMALL); mud.translate(PAD, PAD); mud.strokeStyle = T.silt; mud.lineCap = mud.lineJoin = 'round';
    // Thick in the river; where it runs out into open water it spreads and thins in a cloud from the mouth, never in a stripe across.
    for (const { points, bed, wet, mouths = [], width, over, silt } of drawn) {
      // A thread of a river far out is muddied only a little: all of it mud, it is a grey road.
      mud.globalAlpha = silt * (.35 + .65 * smoothStep(4, 14, width)); mud.lineWidth = width * 1.9; let down = false;
      if (points) { curveThrough(mud, points); mud.stroke(); continue; }
      mud.beginPath(); bed.forEach((p, i) => { if (wet[i] && wet[i - 1] !== false && wet[i + 1] !== false) { down = false; return; } down ? mud.lineTo(p.x, p.y) : mud.moveTo(p.x, p.y); down = true; }); mud.stroke();
      for (const { x, y } of mouths) {
        const reach = width * (6.5 - 2 * over), cloud = mud.createRadialGradient(x, y, 0, x, y, reach);
        for (const [at, alpha] of [[0, 1], [.16, .86], [.32, .62], [.5, .36], [.7, .15], [.86, .05], [1, 0]]) cloud.addColorStop(at, T.silt + Math.round(alpha * 255).toString(16).padStart(2, '0'));
        mud.fillStyle = cloud; mud.fillRect(x - reach, y - reach, reach * 2, reach * 2);
      }
    }
    wash(blurred(2, mud.canvas, Math.max(2, widest * .3)).canvas, .86);
  }
  // The near bank stands between the water and the sun, and the far one is where the light catches the edge.
  if (scale > 40) { const close = 2 + 4 * near; wash(tinted(blurred(2, shape.canvas, close), T.shade, true), .42 * near, close * .7, close); wash(tinted(blurred(2, shape.canvas, close), T.rim, true), .5 * near, -close * .5, -close * .7); }
  body.setTransform(1, 0, 0, 1, 0, 0); body.globalCompositeOperation = 'source-in'; lay(body, tone.canvas, 1);
  if (near > .3) { body.globalCompositeOperation = 'source-atop'; body.globalAlpha = .7 * near; body.fillStyle = anchored(body.createPattern(waveTile(), 'repeat')); body.fillRect(0, 0, W, H); }
  body.globalAlpha = 1; body.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = was; ctx.drawImage(body.canvas, -PAD, -PAD); ctx.restore();
  if (plant && figure > 12) plantBank(waters, edges, { inside, place, figure, plant, width: ctx.canvas.width, height: ctx.canvas.height });
  return { canvas: body.canvas, x: -PAD, y: -PAD };
}
