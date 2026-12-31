// The open country's grass (docs/LIGHT.md §4; owner, 2026-12-29, the last of the five passes: "the same few tufts dotted evenly").
//
// A prairie is not one lawn with tufts set out on it. It stands in drifts: tall and tawny on the deep ground, short and thin on the
// poor, with the soil showing through in places, and in spring sown with flowers. One field of slow noise over the land says which
// stands where - never the camera, so nothing moves as a student does - and everything here is read off it: the tall grass, the thin
// ground, the flowers, and how thickly the map's own tufts are scattered (public/app.js `drawGroundDetail`).
//
// Drawn into the kept ground under everything else. No imports, so it can be tested (tests/sward.test.mjs).

/** How many pixels of the screen one step of the field covers. */
export const STEP = 12;
/** The most a patch's own piece of ground is across on the screen; it is never less than half this. */
const PATCH = 104;
/** How far up the grass a class of ground is, 0 to 1 (public/ground-classes.js); a class not named here is prairie. */
export const SWARD = Object.freeze({ prairie: .85, 'tallgrass-prairie': 1, 'coastal-prairie': 1, 'mixedgrass-prairie': .75, savanna: .85, 'salt-prairie': .5, 'mesquite-savanna': .65, brush: .45, chaparral: .35, 'hill-country': .5, 'cross-timbers': .6, marsh: .35, longleaf: .5, floodplain: .55, 'live-oak': .6, pine: .3, fields: .15, sand: .12, desert: .12, 'cypress-swamp': .1, thicket: .2, canebrake: .3, water: 0 });
export const TONES = Object.freeze({ tall: ['#a99a52', '#c2b069', '#7f8a43', '#8f9a4d', '#6d7a3b'], thin: ['#b7a878', '#a4966a', '#c6b98c'] });
/** Spring on the prairie: what comes up together, blue in one place and red or yellow in another. */
export const BLOOMS = Object.freeze([['#5566b0', '#6f80c6', '#e6e6ee'], ['#c9532f', '#dd7440', '#e3a04b'], ['#dcb437', '#ecd060', '#f1ead2']]);
/** How many days from the first of March 1836 the flowers take to come out. */
export const BLOOM_DAYS = 24;

const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const soft = t => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
/** How strongly a wave this many pixels long is felt: not where it would be a speckle, nor where it is wider than the screen. */
const felt = pixels => soft((pixels - 46) / 90) * (1 - soft((pixels - 900) / 900));

/**
 * The field over the view, -1 to 1, a value every `STEP` pixels: `{ columns, rows, values }`. Waves of the land's own - each half as
 * long as the last, from three miles to a few rods - of which those that suit the zoom are felt, so a drift keeps its place while the
 * camera comes down to it. Each wave is rolled once at its own corners and laid between them, not rolled at every step.
 * The values stand on a lattice of the land's, not the screen's (2026-12-31): `x0`, `y0` is where the first lies on the screen, `BEYOND` steps
 * outside it. On the screen's own, a bush at the edge of a drift came and went as the map was dragged, and so did a tree at the view's edge.
 */
const BEYOND = Math.ceil(PATCH * 1.05 / STEP) + 1;
export function swardField(width, height, scale, toWorld, salt = 0) {
  const columns = Math.ceil(width / STEP) + 2 + BEYOND * 2, rows = Math.ceil(height / STEP) + 2 + BEYOND * 2, values = new Float32Array(columns * rows), from = toWorld({ x: 0, y: 0 });
  const firstX = Math.floor(from.x * scale / STEP) - BEYOND, firstY = Math.floor(from.y * scale / STEP) - BEYOND, x0 = firstX * STEP - from.x * scale, y0 = firstY * STEP - from.y * scale;
  let weight = 0;
  for (let wave = 0; wave < 10; wave++) {
    const miles = 3.2 / 2 ** wave, power = felt(miles * scale); if (power <= 0) continue; weight += power;
    // Each wave lies turned from the last, so none of them shows the squares it was rolled on.
    const turn = wave * 1.1 + .5, cos = Math.cos(turn) / miles, sin = Math.sin(turn) / miles, by = STEP / scale, kept = new Map();
    const corner = (i, j) => { const key = i * 65536 + j; let value = kept.get(key); if (value === undefined) kept.set(key, value = hash(i + wave * 37 + salt, j + wave * 91 - salt)); return value; };
    let i = NaN, j = NaN, p = 0, q = 0, r = 0, t = 0;
    for (let row = 0, at = 0; row < rows; row++) for (let column = 0; column < columns; column++, at++) {
      const wx = (firstX + column) * by, wy = (firstY + row) * by, x = wx * cos - wy * sin, y = wx * sin + wy * cos, left = Math.floor(x), top = Math.floor(y);
      if (left !== i || top !== j) { i = left; j = top; p = corner(i, j); q = corner(i + 1, j); r = corner(i, j + 1); t = corner(i + 1, j + 1); }
      const dx = x - i, dy = y - j, u = dx * dx * (3 - 2 * dx), v = dy * dy * (3 - 2 * dy); values[at] += power * ((p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + t * u) * v);
    }
  }
  // Several waves laid together keep near the middle; drawn out again, so there are thick places and bare ones at every zoom.
  if (weight > 0) for (let i = 0; i < values.length; i++) values[i] = Math.max(-1, Math.min(1, (values[i] / weight - .5) * 4));
  return { columns, rows, values, x0, y0 };
}
/** How thickly things are scattered at a place on the screen: twice as many in the drifts, a third on the thin ground. */
const stepAt = ({ columns, rows, x0, y0 }, x, y) => Math.max(0, Math.min(rows - 1, Math.round((y - y0) / STEP))) * columns + Math.max(0, Math.min(columns - 1, Math.round((x - x0) / STEP)));
export function thickness(field, x, y) {
  const v = field.values[stepAt(field, x, y)];
  return v > 0 ? 1 + v * 1.1 : 1 + v * .7;
}
/** How far the prairie is in flower, 0 to 1 in quarters, `minute` from the first of March 1836: nothing in autumn or winter. */
export const inFlower = minute => Math.round(soft(minute / (BLOOM_DAYS * 1440)) * 4) / 4;

const stamps = new Map(), cuts = new Map();
let makeCanvas = (width, height) => { const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; return canvas; };
/** For a test: what a stamp is drawn on. */
export function useSwardCanvas(maker) { makeCanvas = maker; stamps.clear(); cuts.clear(); }
const SIZE = 192, LOOKS = 5;
/**
 * One patch of ground, painted once and laid many times: thick in the middle and thinning to nothing, lopsided, on a soft wash of its
 * own colour. `kind` is `tall`, `thin` or a bloom's number.
 */
function stampOf(kind, look) {
  const key = `${kind}${look}`; if (stamps.has(key)) return stamps.get(key);
  const canvas = makeCanvas(SIZE, SIZE), ctx = canvas.getContext('2d'), half = SIZE / 2; let n = 0; const salt = look * 17.3 + String(kind).charCodeAt(1 % String(kind).length) * 3.1, roll = () => hash(++n * 1.37, salt);
  const lobes = Array.from({ length: 5 }, (_, i) => { const turn = roll() * 6.283, far = i ? 26 + roll() * 22 : 0; return { x: half + Math.cos(turn) * far, y: half + Math.sin(turn) * far * .8, r: 26 + roll() * 16 }; });
  const somewhere = () => { const lobe = lobes[Math.floor(roll() * 5)], turn = roll() * 6.283, far = lobe.r * Math.sqrt(roll()) * (.75 + roll() * .55); return { x: lobe.x + Math.cos(turn) * far, y: lobe.y + Math.sin(turn) * far * .85 }; };
  const wash = (rgb, alpha) => { for (const { x, y, r } of lobes) { const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.25); g.addColorStop(0, `rgba(${rgb},${alpha})`); g.addColorStop(.5, `rgba(${rgb},${alpha * .6})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, SIZE, SIZE); } };
  ctx.lineCap = 'round';
  if (kind === 'tall') {
    wash('128,126,62', .2);
    const tufts = Array.from({ length: 330 }, () => ({ ...somewhere(), tall: 6 + roll() * 9, colour: TONES.tall[Math.floor(roll() * TONES.tall.length)], lean: (roll() - .3) * 6 })).sort((p, q) => p.y - q.y);
    for (const t of tufts) {
      ctx.globalAlpha = .72; ctx.strokeStyle = t.colour; ctx.lineWidth = .75; ctx.beginPath();
      for (const fan of [-3.6, -1.5, .3, 2, 4]) { ctx.moveTo(t.x + fan * .25, t.y); ctx.quadraticCurveTo(t.x + fan * .45, t.y - t.tall * .7, t.x + fan + t.lean, t.y - t.tall * (1.05 - Math.abs(fan - .3) * .09)); } ctx.stroke();
    }
  } else if (kind === 'thin') {
    wash('186,164,112', .34);
    for (let i = 0; i < 240; i++) { const { x, y } = somewhere(), r = .7 + roll() * 1.8; ctx.globalAlpha = .5; ctx.fillStyle = TONES.thin[Math.floor(roll() * 3)]; ctx.beginPath(); ctx.ellipse(x, y, r * 1.8, r * .8, 0, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = .55; ctx.lineWidth = 1; ctx.strokeStyle = '#8b8a50'; ctx.beginPath(); for (let i = 0; i < 60; i++) { const { x, y } = somewhere(), tall = 3 + roll() * 3; ctx.moveTo(x, y); ctx.lineTo(x - 1.6, y - tall); ctx.moveTo(x, y); ctx.lineTo(x + 1.8, y - tall * .9); } ctx.stroke();
  } else {
    ctx.globalAlpha = .5; ctx.strokeStyle = '#66803f'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 90; i++) { const { x, y } = somewhere(); ctx.moveTo(x, y + 3); ctx.lineTo(x + (roll() - .5) * 3, y - 2); } ctx.stroke();
    for (let i = 0; i < 260; i++) { const { x, y } = somewhere(), r = .55 + roll() * .75; ctx.globalAlpha = .85; ctx.fillStyle = BLOOMS[kind][Math.floor(roll() * roll() * 3)]; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.2, 0, 0, 6.283); ctx.fill(); }
  }
  stamps.set(key, canvas); return canvas;
}

/**
 * Lay the open country's grass. `grown` is how much of it the class of ground about a place in the world carries (`SWARD`), or nothing
 * for prairie everywhere; `flowers` how far the season has brought them on (`inFlower`). Returns the field, for the scatter to stand on.
 * The patches lie on a grid of the land's own that halves as the camera comes in, one handing over to the next, each patch a little out
 * of its place and one of five looks and sizes.
 */
export function drawSward(ctx, { scale, toWorld, toScreen }, { shown = 1, flowers = 0, grown = null } = {}) {
  const { width, height } = ctx.canvas, field = swardField(width, height, scale, toWorld); field.laid = { tall: 0, thin: 0, bloom: 0 }; if (!(shown > 0)) return field;
  const { values } = field, kinds = flowers > 0 ? swardField(width, height, scale, toWorld, 411).values : null, was = ctx.globalAlpha;
  const exact = Math.log2(PATCH / scale), base = Math.floor(exact), over = soft((exact - base - .3) / .4), pad = PATCH * 1.05, a = toWorld({ x: -pad, y: -pad }), b = toWorld({ x: width + pad, y: height + pad });
  // Each look is cut to the one size it is drawn at, once a zoom, and laid on whole pixels: a picture resized as it is laid costs a canvas
  // without graphics acceleration several times one that is not (public/ground-texture.js `layPrairie`).
  const lay = (kind, look, at, across, alpha) => {
    if (alpha < .06) return; field.laid[typeof kind === 'number' ? 'bloom' : kind]++;
    const wide = Math.round(across * (1.4 + look * .17)), high = Math.round(wide * .86), key = `${kind}${look}`; let cut = cuts.get(key);
    if (cut?.width !== wide) { cut = makeCanvas(wide, high); const c = cut.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(stampOf(kind, look), 0, 0, wide, high); cuts.set(key, cut); }
    ctx.globalAlpha = was * shown * Math.min(1, alpha); ctx.drawImage(cut, Math.round(at.x - wide / 2), Math.round(at.y - high / 2));
  };
  for (const [level, share] of [[base, 1 - over], [base + 1, over]]) {
    if (share < .05) continue; const cell = 2 ** level;
    for (let cy = Math.floor(a.y / cell); cy <= Math.floor(b.y / cell); cy++) for (let cx = Math.floor(a.x / cell); cx <= Math.floor(b.x / cell); cx++) {
      const one = hash(cx * 1.13 + level * 7, cy * 1.71), two = hash(cx * 2.31 + 5, cy * 1.19 + level * 3), world = { x: (cx + one) * cell, y: (cy + two) * cell }, at = toScreen(world);
      const i = stepAt(field, at.x, at.y), v = values[i], look = Math.floor(one * 997) % LOOKS, wide = cell * scale;
      const carries = share * (grown ? grown(world, cell) : 1);
      if (v < -.22) lay('thin', look, at, wide, soft((-v - .22) / .4) * .7 * carries); else if (v > .02) lay('tall', look, at, wide, (.25 + .75 * soft((v - .02) / .5)) * carries);
      if (!kinds || v < -.4) continue;
      // Each colour has its own country and gives way to plain grass before the next begins.
      const k = kinds[i], kind = k > .3 ? 0 : k < -.32 ? 1 : Math.abs(k) < .13 ? 2 : -1, strong = kind === 0 ? k - .3 : kind === 1 ? -k - .32 : .13 - Math.abs(k);
      if (kind >= 0) lay(kind, (look + 1) % LOOKS, { x: at.x + 9, y: at.y + 6 }, wide, (.45 + .55 * soft(strong / .25)) * flowers * carries);
    }
  }
  ctx.globalAlpha = was;
  return field;
}
