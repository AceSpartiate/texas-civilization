// Every road, lane and street in view, and the squares they cross, as one body of trodden ground (owner, 2026-12-29: "Go through all 5",
// the second of them; docs/LIGHT.md §4). Each way was laid over the last in strokes of its own, with a tile turned to each piece: the
// ruts broke at every bend, two streets met like sticks laid on each other, and a street that ended ran out in a spike. Now their shapes
// are filled together in one ground, so a crossing is one place; the ruts are drawn along the way itself and die out where others cross.
// The verge is a blur of the same shape (as public/water-body.js). Into the kept ground only.
//
// ceiling: the inner corners of a crossing are rounded by the soft verge and not by the shape; fillets as the water's mouths have are the way out.
import { curveThrough, visibleSegments } from './curve.js';
import { curvePoints } from './weather-art.js';
import { SMALL, blurred, layer, tinted } from './water-body.js';
import { groundPattern } from './ground-texture.js';

export const TROD = Object.freeze({ verge: '#ac9f71', edge: '#c2ac7d', dirt: '#d1bc8f', rut: '#806d49', light: '#ecdcb4', grass: '#8c9a5b' });
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
/** Smooth noise over the plane, -1 to 1, the same everywhere for ever. In whole numbers and not by sines: a view of roads asks it ten thousand times. */
const corner = (i, j) => { let n = Math.imul(i, 0x165667b1) ^ Math.imul(j, 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 15), 0x297a2d39); return ((n ^ (n >>> 13)) >>> 0) / 2147483647.5 - 1; };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return (corner(i, j) * (1 - s) + corner(i + 1, j) * s) * (1 - t) + (corner(i, j + 1) * (1 - s) + corner(i + 1, j + 1) * s) * t;
}

/** A surveyed street's line with its corners turned over `round` pixels, and nothing else of it moved. */
export function turned(points, round) {
  if (points.length < 3) return points;
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1], p = points[i], b = points[i + 1], la = Math.hypot(a.x - p.x, a.y - p.y), lb = Math.hypot(b.x - p.x, b.y - p.y), r = Math.min(round, la / 2, lb / 2);
    if (!(r > .5)) { out.push(p); continue; }
    const from = { x: p.x + (a.x - p.x) * r / la, y: p.y + (a.y - p.y) * r / la }, to = { x: p.x + (b.x - p.x) * r / lb, y: p.y + (b.y - p.y) * r / lb };
    for (let n = 0; n <= 5; n++) { const t = n / 5, u = 1 - t; out.push({ x: u * u * from.x + 2 * u * t * p.x + t * t * to.x, y: u * u * from.y + 2 * u * t * p.y + t * t * to.y }); }
  }
  out.push(points.at(-1)); return out;
}

/**
 * Where a road comes to open water at a ferry and where it leaves it (owner, 2026-12-30: "Stop at the banks"): `{ a, b, from, to }`, the two
 * landings and how far along the road each is, or null for a road that does not come by the ferry (`at`) or meets no water there. `wet(x, y)`
 * says whether a place is water; everything in the road's own units. The water is the one stretch by the ferry, within `reach` along the road.
 */
export function landings(points, at, wet, reach) {
  let along = 0, best = null; const legs = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], long = Math.hypot(b.x - a.x, b.y - a.y); if (!long) continue;
    const t = Math.max(0, Math.min(1, ((at.x - a.x) * (b.x - a.x) + (at.y - a.y) * (b.y - a.y)) / (long * long))), away = Math.hypot(at.x - a.x - (b.x - a.x) * t, at.y - a.y - (b.y - a.y) * t);
    if (!best || away < best.away) best = { away, along: along + long * t };
    legs.push({ a, b, long, start: along }); along += long;
  }
  if (!best || best.away > reach / 4) return null;
  const point = d => { const leg = legs.find(leg => d <= leg.start + leg.long) || legs.at(-1), t = Math.max(0, Math.min(1, (d - leg.start) / leg.long)); return { x: leg.a.x + (leg.b.x - leg.a.x) * t, y: leg.a.y + (leg.b.y - leg.a.y) * t }; };
  const in_ = d => { const p = point(d); return wet(p.x, p.y); }, step = reach / 160;
  let from = null, to = null;
  for (let d = Math.max(0, best.along - reach); d <= Math.min(along, best.along + reach); d += step) if (in_(d)) { from ??= d; to = d; }
  if (from === null || from === 0 || to + step > along) return null;
  const bank = (dry, sunk) => { for (let i = 0; i < 12; i++) { const mid = (dry + sunk) / 2; if (in_(mid)) sunk = mid; else dry = mid; } return dry; };
  from = bank(Math.max(0, from - step), from); to = bank(to + step, to);
  return { a: point(from), b: point(to), from, to };
}

const NEAR = 64;
/** A way's pieces as drawn, by each square of the screen they come within a square of: what a point beside it has to be measured against. */
export function pieces(runs) {
  const near = new Map();
  for (const run of runs) for (let i = 0; i < run.length - 1; i += 4) {
    const a = run[i], b = run[Math.min(run.length - 1, i + 4)], piece = [a, b];
    for (let x = Math.floor(Math.min(a.x, b.x) / NEAR) - 1; x <= Math.floor(Math.max(a.x, b.x) / NEAR) + 1; x++) for (let y = Math.floor(Math.min(a.y, b.y) / NEAR) - 1; y <= Math.floor(Math.max(a.y, b.y) / NEAR) + 1; y++) { const k = x * 4096 + y; let list = near.get(k); if (!list) near.set(k, list = []); list.push(piece); }
  }
  return near;
}

/** The stretches of a line that can be seen, in even steps: each a run of `{ x, y, tx, ty, along }`, `along` pixels from the way's own start. */
export function stretches(line, step, width, height, pad) {
  const runs = []; let run = null, along = 0, last = null;
  const put = p => { if (!run) runs.push(run = []); run.push(p); };
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], length = Math.hypot(b.x - a.x, b.y - a.y); if (!length) continue;
    const tx = (b.x - a.x) / length, ty = (b.y - a.y) / length;
    if (Math.max(a.x, b.x) < -pad || Math.min(a.x, b.x) > width + pad || Math.max(a.y, b.y) < -pad || Math.min(a.y, b.y) > height + pad) { run = null; along += length; last = null; continue; }
    if (!last) { put({ x: a.x, y: a.y, tx, ty, along }); last = along; }
    for (let d = last + step - along; d < length; d += step) {
      const x = a.x + tx * d, y = a.y + ty * d; last = along + d;
      if (x < -pad || y < -pad || x > width + pad || y > height + pad) { run = null; continue; }
      put({ x, y, tx, ty, along: last });
    }
    along += length;
    if (i === line.length - 1 && run) put({ x: b.x, y: b.y, tx, ty, along });
  }
  for (const each of runs) for (let i = 1; i < each.length - 1; i++) { const x = each[i + 1].x - each[i - 1].x, y = each[i + 1].y - each[i - 1].y, l = Math.hypot(x, y) || 1; each[i].tx = x / l; each[i].ty = y / l; }
  for (const each of runs) each.whole = along;
  return runs.filter(each => each.length > 1);
}

/** The two sides of a run, wandering a little by the place: `[left, right]`. On the inside of a tight bend a side is held to the bend's middle. */
export function sides(run, width, place, share = 1) {
  const left = [], right = [];
  run.forEach((p, i) => {
    const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)], turn = Math.atan2(a.tx * b.ty - a.ty * b.tx, a.tx * b.tx + a.ty * b.ty), bend = Math.abs(turn) > 1e-4 ? Math.hypot(b.x - a.x, b.y - a.y) / Math.abs(turn) * .95 : Infinity, q = place(p);
    // Kept with the point: a way is outlined three times, each its own share wider.
    const wander = salt => 1 + .16 * noise(q.x / .019 + salt, q.y / .019) + (width > 9 ? .12 * noise(q.x / .007, q.y / .007 + salt) : 0), [a0, a1] = p.wander ||= [wander(0), wander(53)];
    const l = Math.min(turn > 0 ? bend : Infinity, width * .5 * share * a0), r = Math.min(turn < 0 ? bend : Infinity, width * .5 * share * a1);
    left.push({ x: p.x - p.ty * l, y: p.y + p.tx * l }); right.push({ x: p.x + p.ty * r, y: p.y - p.tx * r });
  });
  return [left, right];
}

const nearest = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)) : 0; return { x: a.x + t * dx, y: a.y + t * dy }; };
const apart = (p, a, b) => { const q = nearest(p, a, b); return Math.hypot(p.x - q.x, p.y - q.y); };
const within = (p, ring) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) if ((ring[i].y > p.y) !== (ring[j].y > p.y) && p.x < (ring[j].x - ring[i].x) * (p.y - ring[i].y) / (ring[j].y - ring[i].y) + ring[i].x) on = !on; return on; };
/**
 * How far a point is from the nearest edge of any way but its own, in pixels, below nothing inside one; the squares count as ways. A road
 * and a street are often the one way drawn twice: where another runs along with this one, only the ways before it in the list count, so
 * one of them keeps its ruts.
 */
export function clearOf(p, own, ways, squares = []) {
  let near = Infinity, before = true;
  for (const way of ways) {
    if (way === own) { before = false; continue; }
    if (way.faint) continue;
    // Only the pieces of it by this place, looked up by the square of the screen (`pieces`).
    const by = way.near.get(Math.floor(p.x / NEAR) * 4096 + Math.floor(p.y / NEAR)); if (!by) continue;
    for (const [a, b] of by) {
      const away = apart(p, a, b) - way.width / 2; if (away >= near) continue;
      const long = Math.hypot(b.x - a.x, b.y - a.y); if (!before && p.tx !== undefined && long && Math.abs(p.tx * (b.y - a.y) - p.ty * (b.x - a.x)) / long < .34) continue;
      near = away;
    }
  }
  for (const ring of squares) if (within(p, ring)) return -1;
  return near;
}

/** A square's edge as feet have left it: its corners rounded and its sides wandering, by the place, a few feet either way. */
export function wornRing(points, place, round, by) {
  const closed = turned([mid(points.at(-1), points[0]), ...points, mid(points.at(-1), points[0])], round), out = [];
  let area = 0; points.forEach((p, i) => { const q = points[(i + 1) % points.length]; area += p.x * q.y - q.x * p.y; });
  for (let i = 1; i < closed.length; i++) { const a = closed[i - 1], b = closed[i], l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(l / 9)); for (let k = 0; k < n; k++) out.push({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n, nx: (b.y - a.y) / (l || 1), ny: (a.x - b.x) / (l || 1) }); }
  const moved = out.map(p => { const q = place(p), n = by * (noise(q.x / .016, q.y / .016 + 9) + .5 * noise(q.x / .006 + 4, q.y / .006)); return { x: p.x + p.nx * n, y: p.y + p.ny * n }; });
  // Wound as the ways are, so where the two overlap they add and never cancel.
  return area < 0 ? moved : moved.reverse();
}
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** How much country one patch of grass in a town's square takes, in miles (about a hundred and eighty feet). */
export const PATCH = .034;
/**
 * Where grass stands in the middle of a square, where nobody walks: `[{ x, y, r }]` on the screen, always the same by the place. None near a way
 * (`clear(point)`, pixels), a door or the square's own edge. A square drawn three times its survey was one bare floor of the same footprints,
 * as wide as the screen (seen at Liberty, 2026-12-31).
 */
export function grassIn(ring, { scale, origin, clear = () => Infinity, doors = [], W = Infinity, H = Infinity }) {
  const cell = PATCH * scale, out = []; if (cell < 14) return out;
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity; for (const p of ring) { left = Math.min(left, p.x); right = Math.max(right, p.x); top = Math.min(top, p.y); bottom = Math.max(bottom, p.y); }
  left = Math.max(left, -cell); right = Math.min(right, W + cell); top = Math.max(top, -cell); bottom = Math.min(bottom, H + cell);
  for (let i = Math.floor((left - origin.x) / cell); i <= (right - origin.x) / cell; i++) for (let j = Math.floor((top - origin.y) / cell); j <= (bottom - origin.y) / cell; j++) {
    if (hash(i + .3, j + .7) > .55 + .5 * noise(i / 3.1, j / 3.1)) continue;
    const p = { x: origin.x + (i + hash(i, j)) * cell, y: origin.y + (j + hash(j, i + 9)) * cell }, r = cell * (.26 + .34 * hash(i + 5, j + 2));
    if (!within(p, ring) || clear(p) < r + cell * .1) continue;
    if (doors.some(door => Math.hypot((p.x - door.x) / (door.wide * 1.3 + r), (p.y - door.y) / (door.high * 1.6 + r)) < 1)) continue;
    let edge = Infinity; for (let k = 0; k < ring.length; k++) edge = Math.min(edge, apart(p, ring[k], ring[(k + 1) % ring.length])); if (edge < r) continue;
    out.push({ x: p.x, y: p.y, r });
  }
  return out;
}

/** Under this many pixels across the widest road in view is drawn as a thread. */
export const THREAD = 5;
function threads(ctx, ways, W, H) {
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
  const seen = ways.filter(way => way.points?.length > 1).map(way => ({ ...way, seen: visibleSegments(way.points, W, H, 20) })).filter(way => way.seen.count);
  for (const [colour, share] of [[TROD.verge, 1.55], [TROD.edge, 1.2], [TROD.dirt, 1]]) for (const way of seen) { ctx.strokeStyle = colour; ctx.lineWidth = way.width * share; curveThrough(ctx, way.points, way.seen.segments); ctx.stroke(); }
  ctx.restore(); return false;
}

/**
 * Lay the ground. `ways` are `{ points, width, kind: 'road' | 'street', faint }` and `squares` rings of points, both on the screen, `faint` for one that is only worn thin; `aprons`
 * the trodden ground at doors, `{ x, y, wide, high }`. `scale` is pixels a mile, `origin` the world's own origin on the screen, `tile` the
 * dirt's tile in pixels, `wet(point)` whether a place on the screen is water, which no footway crosses. Returns whether it was laid in the painted tile.
 */
export function drawTrodden(ctx, { ways, squares = [], aprons = [], scale, origin = { x: 0, y: 0 }, tile = 64, wet = null }) {
  const W = ctx.canvas.width, H = ctx.canvas.height; let across = 0; for (const way of ways) across = Math.max(across, way.width || 0);
  // A thread on a wide map has no verge or rut to see: three plain strokes, as it always was.
  if (across < THREAD && !squares.length && !aprons.length) return threads(ctx, ways, W, H);
  const place = p => ({ x: (p.x - origin.x) / scale, y: (p.y - origin.y) / scale }), laid = [];
  for (const way of ways) {
    if (!(way.points?.length > 1) || !(way.width > 0)) continue;
    // Not looked at closer where no part of it can be on the screen: most of a colony's roads are not. A curve stays within its points' own box, near enough.
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity; for (const p of way.points) { left = Math.min(left, p.x); right = Math.max(right, p.x); top = Math.min(top, p.y); bottom = Math.max(bottom, p.y); }
    const room = way.width * 1.5 + 12 + Math.max(right - left, bottom - top) * .1; if (right < -room || left > W + room || bottom < -room || top > H + room) continue;
    const line = way.kind === 'street' ? turned(way.points, way.width * 1.1) : curvePoints(way.points, 12), runs = stretches(line, Math.max(5, way.width * .32), W, H, way.width * 1.5 + 12);
    if (runs.length) laid.push({ ...way, line, runs, near: pieces(runs) });
  }
  const rings = squares.filter(ring => { const xs = ring.map(p => p.x), ys = ring.map(p => p.y); return Math.max(...xs) > -20 && Math.min(...xs) < W + 20 && Math.max(...ys) > -20 && Math.min(...ys) < H + 20; });
  const all = rings.map(ring => Object.assign(wornRing(ring, place, Math.max(4, scale * .008), Math.min(14, scale * .0045)), { faint: ring.faint })), worn = all.filter(ring => !ring.faint), doors = aprons.filter(a => a.x > -a.wide && a.x < W + a.wide && a.y > -a.high && a.y < H + a.high);
  if (!laid.length && !all.length && !doors.length) return false;
  // Where a street simply ends, in no other way and no square: its last stretch goes out into the grass.
  for (const way of laid) {
    way.fade = [0, 0];
    if (way.kind === 'street' && !way.faint) [way.line[0], way.line.at(-1)].forEach((end, i) => { if (clearOf(end, way, laid, rings) > way.width * .3) way.fade[i] = Math.min(way.width * 5, way.runs[0].whole * .4); });
    way.parts = [];
    for (const run of way.runs) {
      const strength = p => { let s = 1; if (way.fade[0]) s = Math.min(s, p.along / way.fade[0]); if (way.fade[1]) s = Math.min(s, (run.whole - p.along) / way.fade[1]); return s; };
      // In bands of strength, each running into the next by a step.
      let from = 0; const band = p => Math.min(4, Math.floor(strength(p) * 5));
      for (let i = 1; i <= run.length; i++) if (i === run.length || band(run[i]) !== band(run[from])) { const part = run.slice(from, Math.min(run.length, i + 1)); if (part.length > 1) way.parts.push({ run: part, strength: [.12, .3, .52, .78, 1][band(run[from])], first: from === 0, last: i === run.length }); from = i; }
    }
  }
  const outline = (to, { width }, { run, first, last }, share = 1) => {
    const [left, right] = sides(run, width, place, share), a = run[0], b = run.at(-1), r = width / 2 * share;
    left.forEach((p, i) => i ? to.lineTo(p.x, p.y) : to.moveTo(p.x, p.y));
    if (last) to.arc(b.x, b.y, r, Math.atan2(b.tx, -b.ty), Math.atan2(-b.tx, b.ty), true);
    for (let i = right.length - 1; i >= 0; i--) to.lineTo(right[i].x, right[i].y);
    if (first) to.arc(a.x, a.y, r, Math.atan2(-a.tx, a.ty), Math.atan2(a.tx, -a.ty), true);
    to.closePath();
  };
  const ringPath = (to, ring) => { ring.forEach((p, i) => i ? to.lineTo(p.x, p.y) : to.moveTo(p.x, p.y)); to.closePath(); };
  const base = ctx.globalAlpha, widest = Math.max(4, ...laid.map(way => way.width)), whole = laid.flatMap(way => way.faint ? [] : way.parts.filter(p => p.strength === 1).map(p => [way, p])), going = laid.flatMap(way => way.faint ? way.parts.map(p => [way, { ...p, strength: .15 }]) : way.parts.filter(p => p.strength < 1).map(p => [way, p]));
  // The worn verge: the same shape, wider and soft.
  const small = layer(10, Math.ceil(W / SMALL), Math.ceil(H / SMALL)); small.scale(1 / SMALL, 1 / SMALL); small.fillStyle = '#000';
  small.beginPath(); for (const [way, part] of whole) outline(small, way, part, 1.45); for (const ring of worn) ringPath(small, ring); small.fill();
  for (const [way, part] of going) { small.globalAlpha = part.strength; small.beginPath(); outline(small, way, part, 1.3); small.fill(); }
  for (const ring of all) if (ring.faint) { small.globalAlpha = .4; small.beginPath(); ringPath(small, ring); small.fill(); }
  // A footway from each door to the nearest way or square, where that is a few steps off.
  small.strokeStyle = '#000'; small.lineCap = 'round';
  for (const door of doors) {
    let near = door.wide * 3.2, to = null; for (const way of laid) { if (way.faint) continue; for (const run of way.runs) for (let i = 4; i < run.length; i += 4) { const a = run[i - 4], b = run[i], q = nearest(door, a, b), off = Math.hypot(q.x - door.x, q.y - door.y); if (off < near) { near = off; to = q; } } }
    if (!to || near < door.high || (wet && Array.from({ length: Math.ceil(near / 6) }, (_, i) => (i + 1) / Math.ceil(near / 6)).some(t => wet({ x: door.x + (to.x - door.x) * t, y: door.y + (to.y - door.y) * t })))) continue;
    const bow = (hash(Math.round(place(door).x * 900), Math.round(place(door).y * 900)) - .5) * near * .3; small.globalAlpha = .85; small.lineWidth = Math.max(SMALL, door.wide * .4); small.beginPath(); small.moveTo(door.x, door.y);
    small.quadraticCurveTo((door.x + to.x) / 2 - (to.y - door.y) / near * bow, (door.y + to.y) / 2 + (to.x - door.x) / near * bow, to.x, to.y); small.stroke();
  }
  for (const door of doors) { small.globalAlpha = door.strength ?? .95; small.beginPath(); small.ellipse(door.x, door.y, door.wide, door.high, 0, 0, Math.PI * 2); small.fill(); }
  // The grass left standing in the squares: holes in the dirt and its verge, through which the country itself is seen.
  let grass = null; const patches = worn.flatMap(ring => grassIn(ring, { scale, origin, clear: p => clearOf(p, null, laid), doors, W, H }));
  if (patches.length) {
    const spots = layer(13, small.canvas.width, small.canvas.height); spots.scale(1 / SMALL, 1 / SMALL); spots.fillStyle = '#000';
    for (const p of patches) for (let k = 0; k < 5; k++) { const turn = hash(p.x - origin.x + k, k) * 6.28, off = k ? p.r * .55 : 0; spots.beginPath(); spots.ellipse(p.x + Math.cos(turn) * off, p.y + Math.sin(turn) * off * .7, p.r * (k ? .5 : .85), p.r * (k ? .42 : .62), 0, 0, Math.PI * 2); spots.fill(); }
    grass = blurred(14, spots.canvas, Math.max(3, Math.min(12, PATCH * scale * .05))).canvas;
    small.globalAlpha = 1; small.globalCompositeOperation = 'destination-out'; small.setTransform(1, 0, 0, 1, 0, 0); small.drawImage(grass, 0, 0); small.globalCompositeOperation = 'source-over';
  }
  const soft = Math.max(3, Math.min(15, widest * .3)), verge = layer(12, small.canvas.width, small.canvas.height);
  // The two softnesses put together small, so only one picture is stretched over the screen.
  verge.globalAlpha = .72; verge.drawImage(tinted(blurred(11, small.canvas, soft), TROD.verge), 0, 0); verge.globalAlpha = .62; verge.drawImage(tinted(blurred(11, small.canvas, soft * .4), TROD.edge), 0, 0);
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
  ctx.globalAlpha = base; ctx.drawImage(verge.canvas, 0, 0, verge.canvas.width * SMALL, verge.canvas.height * SMALL);
  // The dirt: every way and every square in one fill.
  const pattern = groundPattern(ctx, 'street', tile, origin); ctx.fillStyle = pattern || TROD.dirt;
  ctx.globalAlpha = base; ctx.beginPath(); for (const [way, part] of whole) outline(ctx, way, part); if (!grass) for (const ring of worn) ringPath(ctx, ring); ctx.fill();
  if (grass) {
    const floor = layer(15, W, H); floor.fillStyle = groundPattern(floor, 'street', tile, origin) || TROD.dirt; floor.beginPath(); for (const ring of worn) ringPath(floor, ring); floor.fill();
    floor.globalCompositeOperation = 'destination-out'; floor.drawImage(grass, 0, 0, grass.width * SMALL, grass.height * SMALL); floor.globalCompositeOperation = 'source-over'; ctx.drawImage(floor.canvas, 0, 0);
  }
  for (const [way, part] of going) { ctx.globalAlpha = base * part.strength; ctx.beginPath(); outline(ctx, way, part); ctx.fill(); }
  // The ruts, where nothing else crosses.
  for (const way of laid) {
    const shown = Math.min(1, (way.width - 5) / 5) * (way.kind === 'street' ? .62 : 1); if (way.faint || !(shown > 0)) continue;
    const w = way.width, runs = [];
    for (const { run, strength } of way.parts) { if (strength < .5) continue; let open = null, free = true; for (let i = 0; i < run.length; i++) { const p = run[i]; if (i % 2 === 0) free = clearOf(p, way, laid, rings) > w * .1; if (free) { if (!open) runs.push(open = []); open.push(p); } else open = null; } }
    const trace = (run, side, cut, shift = 0) => { if (run.length <= cut * 2 + 1) return; for (let i = cut; i < run.length - cut; i++) { const p = run[i], n = side < 0 ? 0 : 1; p.rut ||= [-1, 1].map(which => { const q = place(p); return which * (.235 + .05 * noise(q.x / .03 + which, q.y / .03)); }); const off = w * p.rut[n] + shift; const x = p.x - p.ty * off, y = p.y + p.tx * off; i === cut ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } };
    for (const [colour, alpha, wide, cut, shift] of [[TROD.rut, .16, .17, 0, 0], [TROD.rut, .24, .085, 2, 0], [TROD.rut, .22, .04, 4, 0], [TROD.light, .4, .035, 3, w * .075]]) {
      ctx.globalAlpha = base * alpha * shown; ctx.strokeStyle = colour; ctx.lineWidth = Math.max(.6, w * wide); ctx.beginPath(); for (const run of runs) for (const side of [-1, 1]) trace(run, side, cut, shift); ctx.stroke();
    }
    // Grass down the middle of a road and creeping in at its sides, and the scuffs of hooves, by the place.
    ctx.lineWidth = Math.max(.7, w * .05);
    for (const [colour, alpha, test, at] of [[TROD.grass, .5, .42, 0], [TROD.rut, .3, .5, .12], [TROD.grass, .55, .5, .5]]) {
      if (colour === TROD.grass && at === 0 && way.kind === 'street') continue;
      ctx.globalAlpha = base * alpha * Math.min(1, (w - 5) / 8); ctx.strokeStyle = colour; ctx.beginPath();
      for (const run of runs) for (const p of run) { const q = place(p), kx = Math.round(q.x * 900), ky = Math.round(q.y * 900), n = hash(kx + at * 50, ky); if (n > test) continue; const side = hash(kx, ky + 5) > .5 ? 1 : -1, off = side * w * (at + (hash(kx + 3, ky) - .5) * .12), l = w * (.05 + .1 * hash(kx, ky + 8)), x = p.x - p.ty * off, y = p.y + p.tx * off; ctx.moveTo(x - p.tx * l, y - p.ty * l); ctx.lineTo(x + p.tx * l, y + p.ty * l); }
      ctx.stroke();
    }
  }
  ctx.restore(); ctx.globalAlpha = base;
  return Boolean(pattern);
}

/**
 * Where a road goes over the water **as both are drawn**: `{ x, y, way, across, slant }`, the crossing of a way and a course nearest to `near` and no
 * further than `reach`, the road's own angle there, the angle straight over the water, and how much longer the road's way over is than the
 * straight one (1 for a square crossing). Null when none is so near. In whatever unit the points are in. A ford and a bridge lay at the place
 * the map gives them, a little off the creek the zoom draws and turned square to it: Vince's bridge lay beside its road (2026-12-31).
 */
export function roadOverWater(ways, courses, near, reach) {
  let best = null;
  for (const way of ways) for (let i = 1; i < way.length; i++) {
    const a = way[i - 1], b = way[i], rx = b.x - a.x, ry = b.y - a.y;
    if (Math.min(a.x, b.x) > near.x + reach || Math.max(a.x, b.x) < near.x - reach || Math.min(a.y, b.y) > near.y + reach || Math.max(a.y, b.y) < near.y - reach) continue;
    for (const course of courses) for (let j = 1; j < course.length; j++) {
      const c = course[j - 1], d = course[j], sx = d.x - c.x, sy = d.y - c.y, cross = rx * sy - ry * sx;
      if (!cross) continue;
      const t = ((c.x - a.x) * sy - (c.y - a.y) * sx) / cross, u = ((c.x - a.x) * ry - (c.y - a.y) * rx) / cross;
      if (t < 0 || t > 1 || u < 0 || u > 1) continue;
      const x = a.x + rx * t, y = a.y + ry * t, off = Math.hypot(x - near.x, y - near.y);
      if (off > reach || (best && off >= best.off)) continue;
      const sine = Math.abs(cross) / (Math.hypot(rx, ry) * Math.hypot(sx, sy));
      best = { x, y, off, way: Math.atan2(ry, rx), across: Math.atan2(sy, sx) + Math.PI / 2, slant: 1 / Math.max(.45, sine) };
    }
  }
  return best && { x: best.x, y: best.y, way: best.way, across: best.across, slant: best.slant };
}
