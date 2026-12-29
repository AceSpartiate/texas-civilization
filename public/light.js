// The light on the country (owner, 2026-12-29: "Review the visuals for the game and improve them. AAA game studio levels of visuals and
// animation."; docs/LIGHT.md): the hour's colour over the whole scene, the shadow everything standing throws, and the lamps and fires
// that show once it is dark. Presentation only: nothing here reads or changes what a family knows, and names, marks and cards are drawn
// after it at full strength, so the dark never hides a fact.
//
// ceiling: the shadow falls one way and one length all day. Trees throw theirs into the kept ground (public/app.js `mapBase`), and a
// shadow that swung with the sun would draw the whole ground again every hour; the hour is told by the colour instead.

/** How a shadow lies: pushed to the right by `reach` of the thing's height, flattened to `flat` of it (the drawings are lit from the upper left). */
export const SHADOW = Object.freeze({ reach: 0.55, flat: 0.3, alpha: 0.24 });

/**
 * The hour's colour, laid over the scene by multiplying: white is broad day, which draws nothing. `dark` is how far the lamps show,
 * 0 to 1. Times are the clock hours of a Texas day between October and April, near enough: up about half past six, down about six.
 */
const HOURS = Object.freeze([
  [0, [126, 142, 196], 1], [4.8, [126, 142, 196], 1], [5.8, [176, 170, 204], .7], [6.8, [255, 218, 188], .2], [8, [255, 243, 226], 0],
  [9.5, [255, 255, 255], 0], [15.5, [255, 255, 255], 0], [17, [255, 241, 216], 0], [18, [255, 213, 174], .3], [18.9, [208, 176, 200], .75],
  [20, [140, 150, 200], 1], [24, [126, 142, 196], 1],
]);
const mix = (a, b, t) => a + (b - a) * t;
export const DAYLIGHT = Object.freeze({ r: 255, g: 255, b: 255, dark: 0 });
/**
 * Minutes since midnight-of-the-first-day, for anything that goes by the hour. A class that begins with the families arriving counts
 * its minutes from six in the morning of September 28 and any other from midnight (sim/clock.mjs `dateOf`).
 */
export const dayMinute = world => (world?.minute ?? 0) + (world?.arrivalClass ? 360 : 0);
/** The light at so many minutes past a midnight. */
export function lightAt(minute) {
  const hour = (((minute % 1440) + 1440) % 1440) / 60;
  const i = Math.max(1, HOURS.findIndex(([at]) => at >= hour)), [h0, c0, d0] = HOURS[i - 1], [h1, c1, d1] = HOURS[i];
  const t = h1 > h0 ? (hour - h0) / (h1 - h0) : 0;
  return { r: mix(c0[0], c1[0], t), g: mix(c0[1], c1[1], t), b: mix(c0[2], c1[2], t), dark: mix(d0, d1, t) };
}

/** Past this many minutes a tick the hour cannot be told by the light - a day would flicker by in seconds - and it stays broad day. */
export const LONGEST_LIT_TICK = 60;
/** The drawn light eases to the clock's: a tick is up to an hour, and a step that size in one frame would be seen. */
export function lightClock() {
  let shown = null, at = 0, minute = null, step = 0;
  return {
    /** Told each snapshot's minute; the step between two is how fast the calendar is going. */
    tick(next) { if (Number.isFinite(next) && next !== minute) { if (minute !== null && next > minute) step = next - minute; minute = next; } },
    now(ms, still = false) {
      const want = minute === null || step > LONGEST_LIT_TICK ? DAYLIGHT : lightAt(minute);
      if (!shown || still) { shown = { ...want }; at = ms; return shown; }
      const k = 1 - Math.exp(-Math.max(0, Math.min(1000, ms - at)) / 1600); at = ms;
      for (const key of ['r', 'g', 'b', 'dark']) shown[key] = mix(shown[key], want[key], k);
      return shown;
    },
  };
}
/**
 * Whether the windows of a place may show a light. A lit window says somebody is in, so it is only shown where this page already
 * knows that: a family's house with somebody at it whom the page was sent, and a town until the country fled in March 1836
 * (FIC-GONZ-1247) - after that too only where somebody is seen. `peopled` is the set of site ids with a person at them.
 */
export const TOWNS_DARK = '1836-03-10';
const TOWNS_DARK_MINUTE = (Date.parse(`${TOWNS_DARK}T00:00:00Z`) - Date.parse('1835-09-28T00:00:00Z')) / 60000;
export function windowsLit(world, site, peopled) {
  if (peopled.has(site.id)) return true;
  return (site.kind === 'town' || site.id === 'gonzales') && dayMinute(world) + (world?.arrivalClass ? 0 : 1440) < TOWNS_DARK_MINUTE;
}
/** The class's minutes from midnight on the first of March 1836, before it below nothing: for what the spring brings on (public/sward.js). */
export const springMinute = world => dayMinute(world) + (world?.arrivalClass ? 0 : 1440) - (Date.parse('1836-03-01T00:00:00Z') - Date.parse('1835-09-28T00:00:00Z')) / 60000;
export const isDay = light => light.r > 253 && light.g > 253 && light.b > 253;

let lampSprite = null;
/** One soft round glow, drawn once and stretched to every lamp and fire. */
function lamp() {
  if (lampSprite) return lampSprite;
  lampSprite = document.createElement('canvas'); lampSprite.width = lampSprite.height = 64;
  const ctx = lampSprite.getContext('2d'), fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  fill.addColorStop(0, 'rgba(255,196,104,.95)'); fill.addColorStop(.25, 'rgba(255,164,70,.5)'); fill.addColorStop(.6, 'rgba(240,120,40,.16)'); fill.addColorStop(1, 'rgba(220,100,30,0)');
  ctx.fillStyle = fill; ctx.fillRect(0, 0, 64, 64);
  return lampSprite;
}
/**
 * The hour laid over everything drawn so far, then the lamps and fires on top of it: `glows` are `{ x, y, r, fire }` in screen pixels.
 * A fire flickers and a window does not. Returns what was drawn, for the proofs.
 */
export function drawLight(ctx, light, glows, timeMs, { still = false } = {}) {
  const day = isDay(light);
  if (!day) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${Math.round(light.r)},${Math.round(light.g)},${Math.round(light.b)})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
  }
  let lit = 0;
  if (glows.length) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glows.forEach((glow, i) => {
      const flicker = glow.fire && !still ? .86 + .1 * Math.sin(timeMs / 90 + i * 2.1) + .06 * Math.sin(timeMs / 37 + i) : 1;
      if (glow.x < -glow.r || glow.y < -glow.r || glow.x > ctx.canvas.width + glow.r || glow.y > ctx.canvas.height + glow.r) return;
      // A fire warms the ground by day too, faintly; a window shows only as it gets dark.
      const alpha = (glow.fire ? .16 + .6 * light.dark : .62 * light.dark) * flicker;
      if (alpha < .03) return;
      const r = glow.r * (glow.fire ? .96 + .06 * flicker : 1);
      ctx.globalAlpha = alpha; ctx.drawImage(lamp(), glow.x - r, glow.y - r * .8, r * 2, r * 1.6); lit++;
    });
    ctx.restore();
  }
  return { day, lit, dark: +light.dark.toFixed(2), colour: [light.r, light.g, light.b].map(Math.round) };
}

let puffSprite = null, cloudSprite = null;
const soft = (size, stops) => {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d'), fill = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, colour] of stops) fill.addColorStop(at, colour);
  ctx.fillStyle = fill; ctx.fillRect(0, 0, size, size);
  return canvas;
};
/** How heavily a hearth smokes: most at the morning and evening cooking, a thread of it the rest of the day. */
export function hearthSmoke(minute) {
  const hour = (((minute % 1440) + 1440) % 1440) / 60, near = (at, wide) => Math.max(0, 1 - Math.abs(hour - at) / wide);
  return .35 + .65 * Math.max(near(7, 2), near(18.5, 2.5));
}
/** Smoke from the chimneys of the houses somebody is in: `{ x, y, size }` each, the top of a chimney. Leans the way the shadows do not. */
export function drawHearths(ctx, chimneys, minute, timeMs, { still = false, wind = .35 } = {}) {
  if (!chimneys.length) return 0;
  puffSprite ??= soft(32, [[0, 'rgba(232,228,218,.9)'], [.5, 'rgba(222,218,208,.42)'], [1, 'rgba(214,210,200,0)']]);
  const heavy = hearthSmoke(minute); let drawn = 0;
  ctx.save();
  for (const [i, stack] of chimneys.entries()) {
    if (stack.x < -60 || stack.y < -20 || stack.x > ctx.canvas.width + 60 || stack.y > ctx.canvas.height + 80) continue;
    for (let n = 0; n < 5; n++) {
      const t = ((still ? 0 : timeMs / 5200) + n / 5 + i * .37) % 1, r = Math.max(2, stack.size * (.08 + .26 * t));
      ctx.globalAlpha = heavy * .85 * Math.min(1, t * 6) * (1 - t);
      ctx.drawImage(puffSprite, stack.x + stack.size * (wind * t * t + .04 * Math.sin(t * 9 + i)) - r, stack.y - stack.size * 1.1 * t - r, r * 2, r * 2);
    }
    if (++drawn >= 24) break;
  }
  ctx.restore(); return drawn;
}
/**
 * The shadows of fair-weather clouds going over the country: a few great soft darknesses carried across it, pinned to the land and
 * not to the glass. `at` is the screen point of the world's origin. Only drawn where the page is drawing cheaply (public/app.js).
 */
export function drawCloudShadows(ctx, at, timeMs, strength = 1) {
  cloudSprite ??= soft(96, [[0, 'rgba(24,34,40,.95)'], [.45, 'rgba(24,34,40,.7)'], [1, 'rgba(24,34,40,0)']]);
  const W = ctx.canvas.width, H = ctx.canvas.height, spanX = W * 1.9, spanY = H * 1.7, wrap = (v, span) => ((v % span) + span) % span;
  ctx.save(); ctx.globalAlpha = .13 * strength;
  for (const [x, y, w, h, pace] of [[.1, .15, .62, .5, 1], [.55, .7, .8, .55, 1.12], [.8, .35, .5, .42, .9]]) {
    const wide = W * w, high = H * h;
    ctx.drawImage(cloudSprite, wrap(at.x + x * spanX + timeMs * .011 * pace, spanX) - W * .45, wrap(at.y + y * spanY + timeMs * .004 * pace, spanY) - H * .35, wide, high);
  }
  ctx.restore();
}
/** A few birds going over by day, about once a minute, wings beating, each with its shadow far below it. */
export function drawBirds(ctx, timeMs, figure) {
  const span = 52000, t = (timeMs % span) / 17000, flight = Math.floor(timeMs / span);
  if (t > 1) return 0;
  const W = ctx.canvas.width, H = ctx.canvas.height, east = flight % 2 === 0, lane = .15 + ((flight * .37) % .6), size = Math.max(4, Math.min(11, figure * .22));
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 6; i++) {
    const back = i ? Math.ceil(i / 2) * size * 3.4 : 0, side = i ? (i % 2 ? 1 : -1) * Math.ceil(i / 2) * size * 1.7 : 0;
    const along = -80 + (W + 260) * t - back, x = east ? along : W - along, y = H * lane - along * .06 + side + Math.sin(timeMs / 700 + i) * size * .4;
    const beat = Math.sin(timeMs / 95 + i * 1.3), glide = Math.sin(timeMs / 1900 + i) > .3 ? .35 : beat, wing = size * (.55 * glide);
    for (const [dx, dy, colour, alpha, wide] of [[size * 4, size * 9, '#1d2417', .13, size * .3], [0, 0, '#3a3128', .85, size * .24]]) {
      ctx.globalAlpha = alpha; ctx.strokeStyle = colour; ctx.lineWidth = wide; ctx.beginPath();
      ctx.moveTo(x + dx - size, y + dy - wing); ctx.quadraticCurveTo(x + dx - size * .4, y + dy - wing * .7 - size * .15, x + dx, y + dy);
      ctx.quadraticCurveTo(x + dx + size * .4, y + dy - wing * .7 - size * .15, x + dx + size, y + dy - wing); ctx.stroke();
    }
  }
  ctx.restore(); return 6;
}

// A steady value from 0 to 1 at a whole-numbered place, and smooth between them.
const grain = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
/** Smooth noise over the land, 0 to 1, pinned to the world: what clumps the grass and mottles the ground. */
export function landNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return mix(mix(grain(ix, iy), grain(ix + 1, iy), u), mix(grain(ix, iy + 1), grain(ix + 1, iy + 1), u), v);
}
/**
 * How much of the wild scatter stands here, about 1 on average: next to nothing on the bare stretches and near three times as much
 * in the thick patches, so the grass grows in drifts and not in a pattern. `cell` is the scatter's own spacing in miles.
 */
export const clump = (x, y, cell) => { const n = landNoise(x / (cell * 4.3), y / (cell * 4.3)); return n < .3 ? .08 : .08 + (n - .3) ** 2 * 11; };
let toneSprites = null;
/** The country's own light and dark, into the kept ground under everything: great soft patches of dry, green and damp grass. */
export function drawGroundTone(ctx, { toWorld, toScreen, scale }, width, height) {
  toneSprites ??= [['206,190,120', .5], ['74,98,52', .55], ['150,158,92', .5]].map(([rgb, a]) => soft(64, [[0, `rgba(${rgb},${a})`], [.55, `rgba(${rgb},${a * .55})`], [1, `rgba(${rgb},0)`]]));
  // Patches a third of a screen across at any zoom, from a grid that halves as the camera comes in, so they keep their places while it moves.
  const cell = 2 ** Math.round(Math.log2(190 / scale)), a = toWorld({ x: -260, y: -260 }), b = toWorld({ x: width + 260, y: height + 260 });
  let drawn = 0;
  ctx.save();
  for (let cy = Math.floor(a.y / cell); cy <= Math.ceil(b.y / cell); cy++) for (let cx = Math.floor(a.x / cell); cx <= Math.ceil(b.x / cell); cx++) {
    const roll = grain(cx * 1.7 + 9, cy * 2.3 + 4);
    if (roll < .3 || drawn >= 160) continue;
    const at = toScreen({ x: (cx + grain(cx, cy)) * cell, y: (cy + grain(cy + 50, cx)) * cell }), wide = cell * scale * (1.1 + roll * 1.5), high = wide * (.42 + .3 * grain(cx + 7, cy));
    ctx.globalAlpha = .2 + .28 * grain(cx + 3, cy + 8); ctx.drawImage(toneSprites[(cx * 7 + cy * 13 + 3000000) % 3], at.x - wide / 2, at.y - high / 2, wide, high); drawn++;
  }
  ctx.restore(); return drawn;
}
