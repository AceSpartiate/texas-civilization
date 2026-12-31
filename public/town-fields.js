// A town's farmland (docs/BIOMES.md §5, HIST-TEX-098, FIC-GONZ-062): the irrigated fields round Béxar and the missions, and the ring of
// small fields round every other town, drawn as fields. Until 2026-12-31 this ground was scattered with pictures of a patch of furrows,
// each smaller than a tent, as the prairie is with bushes; and the whole siege of Béxar is fought on it.
//
// Long strips side by side, a lattice of the land's own (never the screen's), each worked its own way: in the winter of 1835 stubble, corn
// standing dry ("take corn only from fields east of the river", HIST-TEX-031), broken ground and fallow; young corn from March. Which strip
// is which is nobody's record: FIC-GONZ-062.
import { drawFieldSurface } from './field-surface.js';

/** A strip's size in miles, and a garden's: what fills the corners no strip fits, and the ring round a small town. */
export const STRIP = Object.freeze({ wide: .2, high: .1 }), GARDEN = Object.freeze({ wide: .075, high: .05 });
/** How wide a strip is on the screen when it begins to show, and when it is all there; and past which it is drawn afresh and not kept. */
const SHOW = [12, 22], KEEP_TO = 760, LOOKS = 3;
const hash = (a, b, c = 0) => { let n = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/** How a strip is worked: `null` is fallow, and is the grass's. */
export function strain(share, spring) {
  if (spring) return share < .5 ? 'young' : share < .66 ? 'bare' : share < .74 ? 'stubble' : null;
  return share < .36 ? 'stubble' : share < .5 ? 'dry' : share < .68 ? 'bare' : null;
}
/**
 * The strips and gardens in a box of the land: `{ left, top, right, bottom, work, look }` in miles. `open(x, y)` says whether a place is
 * the town's farmland and nothing else stands there; a strip is laid only where all of it is, asked
 * at every 116 feet: a road or a river's clear ground is wider than the gap between two askings is.
 */
export function townFieldsIn({ minX, minY, maxX, maxY }, open, spring = false) {
  const laid = [];
  const clear = (l, t, r, b) => { const across = Math.ceil((r - l) / .022), down = Math.ceil((b - t) / .022); for (let i = 0; i <= across; i++) for (let j = 0; j <= down; j++) if (!open(l + (r - l) * i / across, t + (b - t) * j / down)) return false; return true; };
  for (const [size, salt, chance] of [[STRIP, 1, 1], [GARDEN, 2, .5]]) {
    const { wide, high } = size, gap = high * .07;
    for (let j = Math.floor(minY / high); j <= Math.floor(maxY / high); j++) {
      const shift = hash(j, salt, 7) * wide; // each row of strips begins where it likes
      for (let i = Math.floor((minX - shift) / wide); i <= Math.floor((maxX - shift) / wide); i++) {
        if (hash(i, j, salt + 10) > chance) continue;
        const left = i * wide + shift + gap, top = j * high + gap, right = left + wide - gap * 2, bottom = top + high - gap * 2;
        if (!clear(left, top, right, bottom) || (salt === 2 && laid.some(one => one.salt === 1 && one.left < right && one.right > left && one.top < bottom && one.bottom > top))) continue;
        laid.push({ salt, left, top, right, bottom, work: strain(hash(i, j, salt), spring), look: Math.floor(hash(i, j, salt + 20) * LOOKS) });
      }
    }
  }
  return laid.sort((a, b) => a.top - b.top);
}

const kept = new Map(); let keptAt = '';
/** Draw them. `ready(sprite)` says whether a crop's picture is here. Returns whether a place, in miles, is in a worked strip. */
export function drawTownFields(ctx, camera, box, open, { spring = false, drawSprite, ready = () => false, makeCanvas } = {}) {
  const across = STRIP.wide * camera.scale, shown = Math.max(0, Math.min(1, (across - SHOW[0]) / (SHOW[1] - SHOW[0])));
  if (!shown) return Object.assign(() => false, { laid: 0 });
  // A strip whose corner is off the screen is still seen: whole strips past every side.
  const strips = townFieldsIn({ minX: box.minX - STRIP.wide, minY: box.minY - STRIP.high, maxX: box.maxX, maxY: box.maxY }, open, spring), worked = strips.filter(one => one.work);
  const SPRITES = { stubble: 'crop-stubble', dry: 'corn-dry', young: 'corn-young' }, at = `${camera.scale}|${Object.values(SPRITES).map(name => (ready(name) ? 1 : 0)).join('')}`;
  if (at !== keptAt) { kept.clear(); keptAt = at; }
  const was = ctx.globalAlpha; ctx.globalAlpha = was * shown;
  for (const one of worked) {
    const a = camera.toScreen({ x: one.left, y: one.top }), w = Math.round((one.right - one.left) * camera.scale), h = Math.round((one.bottom - one.top) * camera.scale), room = Math.ceil(camera.figure * .8) + 6;
    if (a.x > ctx.canvas.width + room || a.y > ctx.canvas.height + room || a.x + w < -room || a.y + h < -room) continue;
    const paint = (to, left, top) => drawFieldSurface(to, { left, top, right: left + w, bottom: top + h }, { identity: `town-${one.salt}-${one.look}`, growing: one.work === 'bare' ? null : { crop: 'corn', state: one.work }, figure: camera.figure, drawSprite });
    if (w > KEEP_TO) { paint(ctx, a.x, a.y); continue; }
    // The same few pictures laid again and again: one strip drawn is a few hundred strokes, and there are forty in a view.
    const key = `${one.salt}${one.look}${one.work}`; let picture = kept.get(key);
    if (!picture) { picture = makeCanvas(w + room * 2, h + room * 2); paint(picture.getContext('2d'), room, room); kept.set(key, picture); }
    const x = Math.round(a.x) - room, y = Math.round(a.y) - room;
    ctx.drawImage(picture, x, y);
  }
  ctx.globalAlpha = was;
  return Object.assign((x, y) => worked.some(one => x > one.left && x < one.right && y > one.top && y < one.bottom), { laid: worked.length });
}
