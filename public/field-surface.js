// Field surfaces are native canvas art, drawn from the already-permitted field state.
// All variation is rooted in plot identity, never screen position or the render clock.
const layouts = new Map();
let grain = null;
function soilGrain(ctx) {
  if (grain) return grain;
  grain = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(256, 256) : ctx.canvas.ownerDocument.createElement('canvas');
  grain.width = grain.height = 256;
  const g = grain.getContext('2d'), pixels = g.createImageData(256, 256);
  let seed = 1735;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const light = seed >>> 31;
    pixels.data[i] = light ? 238 : 43; pixels.data[i + 1] = light ? 213 : 32; pixels.data[i + 2] = light ? 157 : 20;
    pixels.data[i + 3] = ((seed >>> 17) & 127) * .3;
  }
  g.putImageData(pixels, 0, 0);
  return grain;
}
export function fieldLayout(identity = 'field') {
  const key = String(identity);
  if (layouts.has(key)) return layouts.get(key);
  let seed = 2166136261;
  for (const letter of key) seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619) >>> 0;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  // A slow wave round the field and a quicker one on it, both of this plot: a side that a plough made and no surveyor did.
  const wave = Array.from({ length: 5 }, (_, n) => ({ turns: [2, 3, 5, 9, 14][n], by: [.012, .011, .008, .005, .004][n], from: random() * Math.PI * 2 }));
  const wander = t => wave.reduce((sum, w) => sum + w.by * Math.sin(t * Math.PI * 2 * w.turns + w.from), 0);
  const edge = Array.from({ length: 112 }, (_, i) => {
    // Round a square with its corners turned, in from the survey by a few hundredths, and in and out as the wave goes.
    const t = i / 112, turn = t * Math.PI * 2, x = Math.cos(turn), y = Math.sin(turn), out = 1 / (Math.abs(x) ** 7 + Math.abs(y) ** 7) ** (1 / 7), reach = Math.min(.492, .457 + wander(t) + (random() - .5) * .005);
    return [.5 + x * out * reach, .5 + y * out * reach];
  });
  const clods = Array.from({ length: 220 }, () => ({ x: random(), y: random(), size: .0015 + random() * .005, light: random() > .55 }));
  // The rows lie along one another, all bent the one way as the team went, each a little of its own.
  const bow = (random() - .5) * .03, sway = random() * Math.PI * 2;
  const rows = Array.from({ length: 14 }, (_, row) => { const own = (random() - .5) * .008, start = .055 + random() * .045, end = .945 - random() * .045, y = .1 + row * .0615 + own; return { y, start, end, at: x => y + bow * Math.sin(x * Math.PI) + .006 * Math.sin(x * 7 + sway + row * .35) }; });
  // Thriving here and poor there: where the crop is thin the plants are small, and one in a dozen never came up.
  const poor = Array.from({ length: 4 }, () => ({ x: random(), y: random(), wide: .1 + random() * .14 }));
  const vigour = (x, y) => 1 - .42 * Math.max(0, ...poor.map(at => 1 - Math.hypot(x - at.x, y - at.y) / at.wide));
  const plants = rows.flatMap((row, r) => {
    const out = []; for (let x = row.start + .012 + random() * .03; x < row.end - .008; x += .044 + random() * .031) {
      const well = vigour(x, row.y); if (random() < .07 + (1 - well) * .5) continue;
      out.push({ x, y: row.at(x) + (random() - .5) * .012, size: well * (.74 + random() * .46), variant: (r + out.length) % 3, flip: random() > .5 });
    }
    return out;
  }).sort((a, b) => a.y - b.y);
  // Grass and weeds come in from the sides, thick at the edge and few in the middle of it.
  const weeds = Array.from({ length: 150 }, (_, i) => { const [x, y] = edge[Math.floor(random() * edge.length)], into = i < 118 ? (random() - .35) * .07 : random() * .8; return { x: x + (.5 - x) * into + (random() - .5) * .02, y: y + (.5 - y) * into + (random() - .5) * .02, tall: .6 + random() * .8, dry: random() > .68 }; });
  const result = { edge, clods, rows, plants, weeds };
  // A long classroom can survey arbitrarily many plots without growing this cache forever.
  if (layouts.size >= 256) layouts.delete(layouts.keys().next().value);
  layouts.set(key, result);
  return result;
}

/** The pieces of the roads (`{ points, width }` on the screen) that run through a field's rectangle, for `inRoad`. */
export function roadsThrough(roads, { left, top, right, bottom }) {
  return roads.flatMap(({ points, width }) => points.slice(1).map((b, i) => ({ a: points[i], b, clear: width * .78 })).filter(({ a, b, clear }) => Math.max(a.x, b.x) > left - clear && Math.min(a.x, b.x) < right + clear && Math.max(a.y, b.y) > top - clear && Math.min(a.y, b.y) < bottom + clear));
}
/** Whether a place on the screen is in a road or on its worn verge, where nobody plants. */
export const inRoad = (x, y, pieces) => pieces.some(({ a, b, clear }) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l)) : 0; return Math.hypot(x - a.x - t * dx, y - a.y - t * dy) < clear; });

/** `roads` are the ways through it (`roadsThrough`): the crop stops short of them. Rough margins stay inside the surveyed rectangle. This does not change acreage or hit testing. */
export function drawFieldSurface(ctx, bounds, { identity, growing = null, figure = 24, drawSprite = () => false, clearing = false, roads = [] } = {}) {
  const { left, top, right, bottom } = bounds, w = right - left, h = bottom - top;
  if (!(w > 0 && h > 0)) return;
  const detail = Math.min(w, h), layout = fieldLayout(identity);
  const trace = () => {
    ctx.beginPath();
    layout.edge.forEach(([x, y], i) => i ? ctx.lineTo(left + x * w, top + y * h) : ctx.moveTo(left + x * w, top + y * h));
    ctx.closePath();
  };
  ctx.save();
  // Worn into the grass and not cut out of it: broken ground thinning outward, and no line round it.
  trace(); ctx.lineJoin = 'round'; const was = ctx.globalAlpha;
  ctx.strokeStyle = '#857b4a'; for (const [wide, alpha] of detail > 18 ? [[.075, .16], [.05, .2], [.028, .3], [.012, .4]] : [[.05, .35]]) { ctx.globalAlpha = was * alpha; ctx.lineWidth = Math.max(1, detail * wide); ctx.stroke(); }
  ctx.globalAlpha = was;
  const soil = ctx.createLinearGradient(left, top, right, bottom);
  soil.addColorStop(0, '#a18758'); soil.addColorStop(.45, '#947448'); soil.addColorStop(1, '#80633e');
  ctx.fillStyle = soil; ctx.fill(); ctx.clip();
  if (detail > 18) {
    // Broad patches break up the uniform fill before small clods and the plough ridges.
    for (let i = 0; i < 24; i++) {
      const c = layout.clods[i];
      ctx.fillStyle = c.light ? '#c0a37018' : '#513d2615';
      ctx.beginPath(); ctx.ellipse(left + c.x * w, top + c.y * h, w * .10, h * .035, -.12, 0, Math.PI * 2); ctx.fill();
    }
    if (!clearing) for (const row of layout.rows) {
      const line = offset => { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const x = row.start + (row.end - row.start) * i / 10; ctx[i ? 'lineTo' : 'moveTo'](left + x * w, top + row.at(x) * h + offset); } };
      ctx.lineCap = 'round';
      line(-h * .005); ctx.strokeStyle = '#b49a622b'; ctx.lineWidth = Math.max(1, h * .035); ctx.stroke();
      line(0); ctx.strokeStyle = '#62472f70'; ctx.lineWidth = Math.max(.7, h * .011); ctx.stroke();
      line(-h * .008); ctx.strokeStyle = '#c2a16a88'; ctx.lineWidth = Math.max(.5, h * .004); ctx.stroke();
      line(h * .009); ctx.strokeStyle = '#73523244'; ctx.lineWidth = Math.max(.5, h * .004); ctx.stroke();
    }
    if (detail > 60) ctx.drawImage(soilGrain(ctx), left, top, w, h);
    for (const c of layout.clods) {
      ctx.fillStyle = c.light ? '#dac08b55' : '#48372255';
      ctx.beginPath(); ctx.ellipse(left + c.x * w, top + c.y * h, Math.max(.35, w * c.size), Math.max(.25, h * c.size * .45), -.2, 0, Math.PI * 2); ctx.fill();
    }
    if (growing && growing.state !== 'bare' && !clearing) {
      const ripe = growing.state === 'ripe', cotton = growing.crop === 'cotton';
      // A town's strips in winter (public/town-fields.js): corn left standing dry, and what is left where it was cut.
      const old = growing.state === 'dry' || growing.state === 'stubble', cut = growing.state === 'stubble';
      const crop = cut ? 'crop-stubble' : `${growing.crop}-${old ? 'dry' : ripe ? 'mature' : 'young'}`;
      if (old) { ctx.fillStyle = cut ? 'rgba(214,184,112,.3)' : 'rgba(186,146,74,.3)'; ctx.fillRect(left, top, w, h); }
      // A ripe plot catches the eye among green ones (owner, 2026-09-30, each plot its own crop): a wash of its colour, corn gold and
      // cotton white, under the plants, so a field of both reads plot by plot at any zoom.
      if (ripe) { ctx.fillStyle = cotton ? 'rgba(246,240,222,.22)' : 'rgba(221,178,64,.32)'; ctx.fillRect(left, top, w, h); }
      const height = Math.min(figure * (cut ? .3 : ripe || old ? .8 : .55), detail * (cut ? .045 : ripe || old ? .078 : .055));
      if (detail < 70) {
        // At settlement scale, resolve rows instead of hundreds of subpixel leaves.
        ctx.strokeStyle = old ? (cut ? '#cdb06c' : '#a98748') : ripe ? (cotton ? '#dcd9ab' : '#829049') : '#637b3e';
        ctx.lineWidth = Math.max(.6, h * .022);
        for (const row of layout.rows) {
          ctx.beginPath(); for (let i = 0; i <= 6; i++) { const x = row.start + (row.end - row.start) * i / 6; ctx[i ? 'lineTo' : 'moveTo'](left + x * w, top + row.at(x) * h); } ctx.stroke();
        }
      } else {
      // At close range use the game's existing crop art; fine rows still read as plants when zoomed out.
      for (const p of layout.plants) {
        const x = left + p.x * w, y = top + p.y * h, size = height * p.size;
        if (roads.length && inRoad(x, y, roads)) continue;
        ctx.fillStyle = '#3b39234d'; ctx.beginPath(); ctx.ellipse(x + size * .1, y, size * .28, size * .10, 0, 0, Math.PI * 2); ctx.fill();
        if (size > 7 && drawSprite(ctx, crop, x, y, size, { flip: p.flip })) continue;
        if (old) { ctx.strokeStyle = cut ? '#cfae66' : '#a3803f'; ctx.lineWidth = Math.max(.7, size * .16); ctx.beginPath(); ctx.moveTo(x - size * .2, y); ctx.lineTo(x - size * .16, y - size * .7); ctx.moveTo(x + size * .15, y); ctx.lineTo(x + size * .24, y - size * .85); ctx.stroke(); continue; }
        ctx.strokeStyle = ripe && !cotton ? '#798441' : '#3f6334'; ctx.lineWidth = Math.max(.7, size * .12);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - size * .8); ctx.stroke();
        ctx.fillStyle = ripe && !cotton ? '#9da457' : '#779747';
        ctx.beginPath(); ctx.ellipse(x - size * .18, y - size * .4, size * .3, size * .11, .5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + size * .18, y - size * .58, size * .3, size * .11, -.5, 0, Math.PI * 2); ctx.fill();
        if (ripe) {
          ctx.fillStyle = cotton ? '#eee2bd' : '#d3b15e';
          ctx.beginPath(); ctx.ellipse(x, y - size * .75, size * (cotton ? .23 : .08), size * .18, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
      }
    }
  }
  ctx.restore();
  // Grass and weeds growing in at the sides and here and there among the rows: two strokes of the brush, one green and one dry.
  if (detail > 35) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = Math.max(.55, detail * .0034);
    for (const dry of [false, true]) {
      ctx.strokeStyle = dry ? '#a3a05c' : '#5d7a3e'; ctx.beginPath();
      for (const weed of layout.weeds) {
        if (weed.dry !== dry) continue;
        const x = left + weed.x * w, y = top + weed.y * h, tall = detail * .02 * weed.tall;
        ctx.moveTo(x, y); ctx.lineTo(x - tall * .55, y - tall * .7); ctx.moveTo(x, y); ctx.lineTo(x + tall * .08, y - tall); ctx.moveTo(x, y); ctx.lineTo(x + tall * .6, y - tall * .62);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}
