// Local sprite and animation library. Everything here is presentation-only: callers
// own the clock and the ground position. No function reads or changes simulation state.
// A missing atlas always returns 0, preserving the caller's procedural fallback.
const BASE = '/assets/frontier-v1/';
import { recolourPersonFrame, paletteKey } from './person-palette.js';
import { namePrefixes, standinWithheld } from './art-subjects.js';
import { tintSemanticFrame, removeSocketPixels, semanticDefaults } from './semantic-rig.js';
// stand-in: docs/ART_REQUESTS.md, "Claude-drawn stand-ins (replace with Astra's)". A second, separate library of frames
// Claude drew for requests Astra has not delivered (scripts/build-claude-standins.mjs). Its sheets carry absolute image
// paths and every entry `madeBy: "claude"`; a frame of the same name in Astra's atlas always wins, so her delivery
// replaces a stand-in the moment it is registered - and no Claude frame of a subject she has drawn is taken at all
// (public/art-subjects.js, `mergeStandins`). Missing or unreadable, it changes nothing.
const STANDIN_MANIFEST = '/assets/claude-standins/atlas.json';
/** Where the WebPs are (scripts/build-webp.mjs `WEBP_DIR`), and a sheet's path under /assets/: Astra's are relative to her library. */
const WEBP_BASE = '/assets/webp/';
/**
 * Every sheet but the older cast's is also here at half its size, a quarter of the pixels (scripts/build-webp.mjs `HALF_DIR`, 2026-12-31).
 * On a Chromebook's map a figure is drawn at a tenth to a third of the size it was painted, so the half is asked for first and is all that
 * most sheets ever need; a drawing larger than half asks for the whole sheet, and has the half until it comes. A student's first minute
 * went from 47 MB to what docs/PERFORMANCE_LOAD.md says, and a sheet held unpacked from 6 MB to 1.5.
 * The server sends the whole sheet where no half was made, so what came is known by its width: `image.k`, its size against the painted one.
 */
const HALF_BASE = `${WEBP_BASE}half/`;
/** Sheets something has been drawn from, or asked for, at more than half their size. */
const wholeWanted = new Set();
const sheetPath = source => (source.startsWith('/') ? source : BASE + source).replace(/^\/assets\//, '');
const CORE_SHEETS = ['nature', 'buildings', 'transport'];
const MOTIONS = new Set(['none', 'sway', 'breathe', 'rock', 'recoil', 'drift', 'pulse']);
const art = { status: 'idle', frames: {}, sheets: {}, images: {}, clips: {} };
let manifestPending = null;
const sheetPending = new Map();
const listeners = new Set();

/** Repaint notifications include later lazy sheets. Returns an unsubscribe function. */
export function onArtReady(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function artStatus() { return art.status; }
export function hasSprite(name) {
  const frame = art.frames[name];
  if (frame && !art.images[frame.sheet]) missing?.add(frame.sheet);
  return Boolean(frame && art.images[frame.sheet]);
}

/** Each listener is told the status and the sheet that has just arrived. */
function notifyReady(sheet) {
  for (const listener of listeners) listener(art.status, sheet);
}
/**
 * The sheets a drawing asked about and did not have (`watchMissing`): what the map's kept ground was drawn without, so that
 * only the arrival of one of those draws the ground again (public/app.js `redrawForArrival`).
 *
 * Every arriving sheet used to throw the kept ground away, and in the first seconds of a class, or when the famous people are
 * sent, a dozen sheets land at once, so the first frames that drew them drew the whole ground again too (30-55 ms of it here).
 * Measured 2026-09-29 at the Alamo (`window.__mapDraws`; HANDOFF.md): the Host's first frame with the famous people went from
 * 45-52 ms to 32-37 ms, and a student's first draws from 500-570 ms in all to about 400.
 * Asked about means drawn (`drawSprite`) or asked after (`hasSprite`, `clipReady`, `spriteReady`), so a ground that drew a
 * fallback because a sheet was not there still wants it. Before the manifests have been read nothing can be named, and the
 * answer is null: anything that arrives may be wanted.
 */
let missing = null, manifestsRead = false, groundNoting = null;
/** `added`: the drawing is painted beside a kept one (`paintOnly`), whose sheets are still in use. */
export function watchMissing(added = false) {
  const noted = manifestsRead ? new Set() : null;
  const used = groundNoting = new Set();
  missing = noted;
  return () => {
    if (missing === noted) missing = null;
    if (groundNoting === used) { groundNoting = null; groundSheets = added && groundSheets ? new Set([...groundSheets, ...used]) : used; }
    return noted;
  };
}
/**
 * A sheet, decoded before anything draws it (docs/PERFORMANCE_LOAD.md). Fetched as bytes and made an ImageBitmap, the
 * picture is decoded off the main thread; an <img> drawn to a canvas is decoded on the main thread at its first draw,
 * a stall of a tenth of a second or more per sheet on a Chromebook. A browser without createImageBitmap uses <img>.
 * ceiling: a bitmap holds its decoded pixels (about 6 MB a 1254-pixel sheet) for as long as the page is open, where the
 * browser may drop an <img>'s decode under memory pressure. `letSheetsGo` below closes the ones a page has stopped using.
 * Measured 2026-09-29 (Chrome tracing, HANDOFF.md): the accelerated canvas still prepares each bitmap on the main thread the
 * first time a canvas draws it (GpuImageDecodeCache, about 5-10 ms a large sheet), so a frame that draws a dozen new sheets
 * pays for all of them. Preparing each sheet ahead, as it arrives, was tried and not kept: it took a third off that frame but
 * doubled the steady frames' 95th percentile in the battle view (10 to 20-30 ms), most likely the browser throwing out
 * pictures it was using to keep the ones prepared. `img.decode()` was worse: an <img> on the canvas paid again at its second draw.
 */
/**
 * How many sheets come down at once (2026-12-28). There was no limit, and a page's first minute asks for fifty: they filled every
 * connection a browser opens to one server, so on a slow classroom Wi-Fi a student's own order - joining, naming the family - sat
 * behind pictures. Measured at 3 Mbps: joining 18.5 s with no limit, 0.1 s at two; naming 19-41 s, then 1.5 s. The rest wait
 * their turn (`waitingSheets`), and the next one started is one something on the screen is still asking for (`WANTED_MS`), so a
 * page that has moved on to a battle is not kept waiting for the town it has left.
 */
export const SHEETS_AT_ONCE = 2;
const WANTED_MS = 1000;
let sheetsOnTheWire = 0;
const waitingSheets = new Map();
/** The sheets asked for by name (`loadArt`), which are never let go of. */
const keptSheets = new Set();
const nowMs = () => globalThis.performance?.now?.() ?? Date.now();
/** Resolves when this sheet may be fetched; `leaveQueue` lets the next one in. `held`: asked for by name, so always wanted. */
function takeTurn(name, held) {
  if (sheetsOnTheWire < SHEETS_AT_ONCE) { sheetsOnTheWire++; return Promise.resolve(); }
  return new Promise(resolve => waitingSheets.set(name, { resolve, held, asked: nowMs() }));
}
function leaveQueue() {
  sheetsOnTheWire--;
  if (!waitingSheets.size) return;
  const now = nowMs();
  let next = null;
  for (const [name, one] of waitingSheets) if (one.held || now - one.asked < WANTED_MS) { next = name; break; }
  next ??= waitingSheets.keys().next().value;
  const { resolve } = waitingSheets.get(next);
  waitingSheets.delete(next);
  sheetsOnTheWire++;
  resolve();
}
async function loadImage(source) {
  if (typeof fetch === 'function' && typeof createImageBitmap === 'function') {
    try {
      const response = await fetch(source);
      return response.ok ? await createImageBitmap(await response.blob()) : null;
    } catch { return null; }
  }
  return new Promise(resolve => {
    if (typeof Image !== 'function') { resolve(null); return; }
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = source;
  });
}
async function readManifest(name) {
  try {
    const response = await fetch(name.startsWith('/') ? name : BASE + name);
    return response.ok ? await response.json() : null;
  } catch { return null; }
}
/**
 * Add the Claude-drawn stand-ins behind Astra's frames: hers keep their names, theirs fill the gaps. The same for clips
 * (2026-09-28): a Claude clip is taken only where her animation.json has none of that name, and only while every frame it
 * names is still a Claude frame - once one of hers has taken a frame's name, a half-hers, half-Claude cycle would be drawn,
 * so the Claude clip steps aside and the caller falls back as it would with no clip at all.
 */
/**
 * And by subject (owner, 2026-09-29, public/art-subjects.js): a Claude frame of anything Astra has drawn - her rust, her girl,
 * her wagon, her Castrillón, her pine - under any name is not taken at all, so the page asks for Claude's pose, finds none, and
 * draws hers as it did before Claude's art. The same name was never enough: `rust-chop` and `girl-play-run` are names she has
 * not used, and Claude's frames under them were drawn in place of her figure. What was held back, and why, is `withheldStandins`.
 */
const withheld = new Map();
export function withheldStandins() { return new Map(withheld); }
function mergeStandins(standins) {
  if (!standins?.sheets || !standins.frames) return;
  const hers = namePrefixes(Object.keys(art.frames));
  withheld.clear();
  for (const [name, sheet] of Object.entries(standins.sheets)) if (!art.sheets[name]) art.sheets[name] = sheet;
  for (const [name, frame] of Object.entries(standins.frames)) {
    if (art.frames[name] || !art.sheets[frame.sheet]) continue;
    const why = standinWithheld(name, hers);
    if (why) withheld.set(name, why); else art.frames[name] = frame;
  }
  for (const [name, clip] of Object.entries(standins.clips || {})) {
    if (art.clips[name] || !Array.isArray(clip.frames)) continue;
    if (clip.frames.every(frame => art.frames[frame.sprite] && art.frames[frame.sprite] === standins.frames[frame.sprite])) art.clips[name] = clip;
  }
}
function ensureManifests() {
  if (!manifestPending) {
    art.status = 'loading';
    manifestPending = (async () => {
      const [atlas, animation, standins] = await Promise.all([readManifest('atlas.json'), readManifest('animation.json'), readManifest(STANDIN_MANIFEST)]);
      art.frames = atlas?.frames || {};
      art.sheets = atlas?.sheets || {};
      art.clips = animation?.clips || {};
      mergeStandins(standins);
      manifestsRead = true;
      if (!atlas) art.status = 'unavailable';
      return Boolean(atlas);
    })();
  }
  return manifestPending;
}
/**
 * The sheets a page has stopped drawing are let go of once it holds more than this many bytes of them (2026-12-29, docs/PERFORMANCE_LOAD.md).
 * Every sheet drawn was kept for as long as the page was open, at about 6 MB each unpacked: over a whole game 960 MB on a student's page and 1.2 GB
 * on the Host's, where a school Chromebook has 4 GB for everything. Longest unused first, never one drawn or asked after in the last ten seconds
 * (`SHEET_REST_MS`; four at twice the limit), nor one the kept ground was drawn with, nor the core few. A sheet wanted again comes from the browser's own store, not
 * over the Wi-Fi (server/delivery.mjs pins it for a year), and what it draws is missing for the moment that takes, as at its first arrival.
 * ceiling: the limit bends to whatever the screen is using, so a battle that draws from more than this holds more than this.
 */
const SHEET_BYTES = 192 * 1024 * 1024, SHEET_REST_MS = 10000, SHEET_REST_PRESSED_MS = 4000;
let groundSheets = new Set(), sheetsLetGo = 0;
const weightOf = image => (image.width || 0) * (image.height || 0) * 4;
/** The picture of a sheet about to be drawn from, and the note that it was. */
function sheetFor(name) {
  const image = art.images[name];
  if (image) { image.usedAt = nowMs(); groundNoting?.add(name); }
  return image;
}
let sweeping = null;
function letSheetsGo(now = nowMs()) {
  const all = Object.entries(art.images);
  let held = all.reduce((sum, [, image]) => sum + weightOf(image), 0);
  if (held <= SHEET_BYTES) return;
  for (const [name, image] of all.sort((a, b) => a[1].usedAt - b[1].usedAt)) {
    if (held <= SHEET_BYTES || now - image.usedAt < (held > SHEET_BYTES * 2 ? SHEET_REST_PRESSED_MS : SHEET_REST_MS)) break;
    if (keptSheets.has(name) || groundSheets.has(name)) continue;
    held -= weightOf(image); sheetsLetGo++;
    delete art.images[name]; sheetPending.delete(name); wholeWanted.delete(name); image.close?.();
  }
  // Still over, with some only lately put down: looked at again when they have rested.
  if (held > SHEET_BYTES && !sweeping) { sweeping = setTimeout(() => { sweeping = null; letSheetsGo(); }, SHEET_REST_PRESSED_MS); sweeping?.unref?.(); }
}
/** What is held, for the proofs. */
export const sheetsHeld = () => {
  const images = Object.values(art.images), now = nowMs();
  return { sheets: images.length, bytes: images.reduce((sum, one) => sum + weightOf(one), 0), letGo: sheetsLetGo, limit: SHEET_BYTES,
    lately: images.filter(one => now - one.usedAt < SHEET_REST_PRESSED_MS).reduce((sum, one) => sum + weightOf(one), 0) };
};
/** How many different sheets have been drawn at least once: the proofs' mark of a draw that used a sheet for the first time. */
const drawnSheets = new Set();
export const sheetsFirstDrawn = () => drawnSheets.size;
/** How many sheets are on their way now: the flashback's recorder waits for none before it draws a frame (public/flashback.js). */
let sheetsLoading = 0;
export const sheetsInFlight = () => sheetsLoading;
/**
 * A sheet that could not be fetched or decoded is asked for again, further apart each time (2026-09-29). Until then the first
 * failure was kept for the life of the page, so one request lost to a Wi-Fi roam, a server restart the page lived through
 * (public/reconnect.js) or a filter on a school Chromebook left every picture from that sheet out until a reload: in How We
 * Look every choice drawn from the second cast sheet was a plain backdrop (the owner, v2026.09.29.1: "multiple choices in the
 * character creator screens are just solid colors"). Between tries the failure is still shared, so a map drawing the missing
 * sheet sixty times a second asks once. `ceiling:` it tries for as long as the page is open, one request per sheet every
 * 30 seconds at most; a sheet the manifest names and the server never has would do better to be dropped after a few tries.
 */
const RETRY_SHEET_MS = [1000, 2000, 4000, 8000, 15000, 30000];
const sheetFailures = new Map();
function retrySheet(name) {
  const tries = sheetFailures.get(name) || 0;
  sheetFailures.set(name, tries + 1);
  const timer = setTimeout(() => { sheetPending.delete(name); requestSheet(name); }, RETRY_SHEET_MS[Math.min(tries, RETRY_SHEET_MS.length - 1)]);
  timer?.unref?.(); // in node (the tests) a retry never holds the process open
}
/** `whole`: at its own size, where otherwise half would do. */
function requestSheet(name, held = false, whole = false) {
  if (!art.sheets[name]) return Promise.resolve(null);
  if (held) keptSheets.add(name);
  // Said while it still waits its turn, or before it is asked for, and only the whole sheet comes; said once the half is here, that is
  // asked for as a sheet let go of is, and the half is drawn meanwhile.
  if (whole && !wholeWanted.has(name)) { wholeWanted.add(name); if (art.images[name]?.k < 1) sheetPending.delete(name); }
  const waiting = waitingSheets.get(name);
  if (waiting) { waiting.asked = nowMs(); if (held) waiting.held = true; }
  if (!sheetPending.has(name)) {
    sheetsLoading++;
    sheetPending.set(name, (async () => {
      const { image: source, sha256 } = art.sheets[name];
      // The manifest's own hash of the sheet pins the URL: the server lets the browser keep a pinned sheet for a year, so a
      // class's second day - or a reload - downloads no art at all, and a changed sheet has a new URL (server/delivery.mjs).
      const pin = typeof sha256 === 'string' && /^[0-9a-f]{64}$/.test(sha256) ? `?v=${sha256.slice(0, 16)}` : '';
      // The WebP made from the sheet (owner, 2026-09-29, triage D14 "All to WebP"; scripts/build-webp.mjs): the same picture at
      // the same size, so every frame's rectangle holds, at about a third of the bytes - lossless for a sheet whose people are
      // recoloured (public/person-palette.js reads their pixels). Pinned by the PNG master's hash, which is what the manifest
      // records. The server sends the PNG where no current WebP was made (server/delivery.mjs `pictureFor`).
      await takeTurn(name, held);
      let image = null;
      const half = !wholeWanted.has(name);
      try { image = await loadImage(`${half ? HALF_BASE : WEBP_BASE}${sheetPath(source).replace(/\.png$/, '.webp')}${pin}`); } finally { leaveQueue(); }
      sheetsLoading--;
      if (image) {
        image.usedAt = nowMs(); image.k = half && image.width < art.sheets[name].width * .75 ? .5 : 1;
        // Asked for whole while the half was on its way: the next drawing that size asks again.
        if (image.k < 1) wholeWanted.delete(name);
        const was = art.images[name]; art.images[name] = image; if (was && was !== image) was.close?.(); sheetFailures.delete(name); letSheetsGo();
      } else retrySheet(name);
      art.status = Object.keys(art.images).length ? 'ready' : 'unavailable';
      notifyReady(name);
      return image;
    })());
  }
  return sheetPending.get(name);
}

/**
 * Normal play fetches only the core scenery and transport sheets before it is asked (the first cast's sheet too until 2026-12-31).
 * drawSprite/drawClip request a missing sheet on first use. The developer catalog uses
 * loadArt({ all: true }); a caller may also explicitly preload { sheets: ['military'] }.
 * Concurrent calls share manifest and sheet requests, including failed requests.
 */
export async function loadArt({ all = false, sheets = [] } = {}) {
  if (!await ensureManifests()) return art;
  const wanted = all ? Object.keys(art.sheets) : [...CORE_SHEETS, ...sheets];
  // The core sheets come at half like any other; what a caller names, it wants as painted.
  await Promise.all([...new Set(wanted)].filter(name => art.sheets[name]).map(name => requestSheet(name, true, all || sheets.includes(name))));
  art.status = Object.keys(art.images).length ? 'ready' : 'unavailable';
  return art;
}

/** Draw a frame by its ground anchor. Height refers to the pose family's logical
 * reference height; tightly cropped poses do not resize the person between frames.
 * Returns its screen width, or 0 for a fallback.
 *
 * `lean` bends the frame about its own ground anchor - a shear, so the foot stays where it was put and the top goes over,
 * which is what a tree in a wind does and what a rotation would not do. It is the norther's (public/weather-art.js
 * `windLean`), and it is undone exactly: the inverse shear composes back to the identity in whole numbers. Nothing calls
 * it for a person; a figure leaning in the wind would be animation, not weather. */
const personPaletteCache = new Map();
/**
 * How much the coloured frames kept may hold, in bytes of pixels (2026-12-28). It was a count, 320 frames, set when the class had
 * fewer figures: the Host's map and San Jacinto now want about a thousand, so every frame drawn threw out one wanted next and the
 * page coloured the same people over and over (about 80% of a processor core in both). A frame kept for a drawing half its size or
 * less is kept at half size, a quarter of the memory, so three times the frames fit in little more than the 65 MB they held.
 */
const PERSON_PALETTE_BYTES = 96 * 1024 * 1024;
let paletteBytes = 0;
function keepColoured(key, canvas) {
  const old = personPaletteCache.get(key);
  if (old) { paletteBytes -= old.width * old.height * 4; personPaletteCache.delete(key); }
  personPaletteCache.set(key, canvas); paletteBytes += canvas.width * canvas.height * 4;
  while (paletteBytes > PERSON_PALETTE_BYTES && personPaletteCache.size > 1) {
    const [oldest, dropped] = personPaletteCache.entries().next().value;
    paletteBytes -= dropped.width * dropped.height * 4; personPaletteCache.delete(oldest);
  }
}
/** What is kept, for the proofs. */
export const colouredFrames = () => ({ frames: personPaletteCache.size, bytes: paletteBytes, limit: PERSON_PALETTE_BYTES });
/**
 * A person's frame in their own colours, coloured ahead and in the browser's idle time where it can be.
 *
 * Colouring a frame costs 2-6 ms (public/person-palette.js: the frame's parts, then every pixel), once per frame and palette.
 * Measured 2026-10-04 at the Alamo before the siege (scripts/famous-people-browser-proof.mjs, `window.__mapDraws` and a CPU
 * profile of the Host): the Host's map coloured 163 frames in its first seconds, about 630 ms of colouring, where on 2026-09-29
 * it coloured 51 in 86 ms. Then every family's people stood at rest there; now they walk about their work, and each step of each
 * direction of a walk, in each family's colours, is a frame to colour. When a tick set several families walking at once, one
 * animation frame coloured a dozen of them and took 45-90 ms against a median of 7.
 *
 * Now (1) a frame coloured for the first time sends the rest of its clip's frames in that palette (the same name but for the
 * frame number: `smallchild-walk-e-1` sends `-2`, `-3`...) to be coloured while the browser is idle, which on the Host's map
 * is three quarters of the time; and (2) one drawing colours at most COLOUR_BUDGET_MS of frames. A frame past that budget whose
 * clip has already been drawn in that palette is drawn as the last frame drawn of it, and coloured in the next idle moment.
 * A clip never drawn in that palette is coloured at once whatever the budget: nothing is ever drawn in the wrong colours.
 * ceiling: a person in a crowd that starts moving at once may hold the step before for a drawing or two; colouring the parts at
 * build time (a parts mask beside each sheet) would make every frame cheap, if the hold is ever seen.
 */
const COLOUR_BUDGET_MS = 6;
const heldColour = new Map(), colourAhead = new Map(), warmed = new Set();
let colourSpent = 0, budgetArmed = false, idleAsked = false, stems = null;
const stemOf = name => name.replace(/-\d+$/, '');
function framesOfStem(stem) {
  if (!stems) {
    if (!manifestsRead) return [];
    stems = new Map();
    for (const name of Object.keys(art.frames)) { const own = stemOf(name); if (own !== name) (stems.get(own) || stems.set(own, []).get(own)).push(name); }
  }
  return stems.get(stem) || [];
}
function colourFrame(image, frame, name, appearance, key, small = false) {
  let canvas = document.createElement('canvas');
  // Whole pixels of the half sheet, from the one the frame begins in to the one it ends in: a half pixel off would mix the flat colours
  // the recolouring reads. `at` is where that stands in the frame's own measures, so a walk does not shake by a pixel from step to step.
  const k = image.k ?? 1, left = Math.floor(frame.x * k), top = Math.floor(frame.y * k), dx = left / k - frame.x, dy = top / k - frame.y;
  const wide = Math.ceil((frame.x + frame.w) * k) - left, high = Math.ceil((frame.y + frame.h) * k) - top;
  canvas.width = wide; canvas.height = high;
  const paint = canvas.getContext('2d', { willReadFrequently: true });
  paint.drawImage(image, left, top, wide, high, 0, 0, wide, high);
  const pixels = paint.getImageData(0, 0, wide, high);
  if(frame.semantic)tintSemanticFrame(pixels,appearance,{neutralClothing:frame.neutralClothing,outfit:Boolean(frame.outfit),socket:frame.socket&&frame.socket.map((at,i)=>(at-[dx,dy][i])*k),socketPixels:frame.socketPixels&&frame.socketPixels*k*k,grain:k,...(frame.fixedTint?{fixedTint:frame.fixedTint,body:false}:{cloth:appearance.cloth,unit:(frame.logicalHeight||frame.h)*k/26})});else if(frame.socketOnly)removeSocketPixels(pixels);else recolourPersonFrame(pixels, name, appearance);
  paint.putImageData(pixels, 0, 0);
  if (k < 1) { canvas.small = true; canvas.at = [dx, dy, wide / k, high / k]; }
  else if (small) {
    const half = document.createElement('canvas');
    half.width = Math.ceil(frame.w / 2); half.height = Math.ceil(frame.h / 2);
    const shrink = half.getContext('2d');
    shrink.imageSmoothingQuality = 'high';
    shrink.drawImage(canvas, 0, 0, half.width, half.height);
    canvas = half; canvas.small = true;
  }
  keepColoured(key, canvas);
  const palette = paletteKey(appearance), stem = stemOf(name);
  if (!warmed.has(`${stem}:${palette}`)) {
    warmed.add(`${stem}:${palette}`);
    for (const other of framesOfStem(stem)) if (other !== name) colourAhead.set(`${other}:${palette}`, { name: other, appearance, small });
    askIdle();
  }
  return canvas;
}
/** Colour what is waiting while the browser has nothing else to do; the next drawing finds it ready. */
function askIdle() {
  if (idleAsked || !colourAhead.size) return;
  idleAsked = true;
  const idle = globalThis.requestIdleCallback || (work => setTimeout(() => work({ timeRemaining: () => 8 }), 16));
  idle(deadline => {
    idleAsked = false;
    for (const [key, { name, appearance, small }] of colourAhead) {
      if (deadline.timeRemaining() < 4) break;
      colourAhead.delete(key);
      const frame = art.frames[name], image = frame && sheetFor(frame.sheet);
      const kept = personPaletteCache.get(key);
      if (image && (!kept || (kept.small && !small && image.k === 1))) colourFrame(image, frame, name, appearance, key, small);
    }
    askIdle();
  });
}
/** The coloured picture to draw for this frame and the frame whose measures it has: itself, or the clip's last drawn (above). */
function appearanceFrame(image, frame, name, appearance, small = false) {
  const palette = paletteKey(appearance), key = `${name}:${palette}`, hold = `${stemOf(name)}:${palette}`;
  let canvas = personPaletteCache.get(key);
  // Kept at half size for a drawing far off, and now drawn close: coloured again at its own size.
  if (canvas?.small && !small && !(image.k < 1)) canvas = null;
  if (canvas) { personPaletteCache.delete(key); personPaletteCache.set(key, canvas); }
  else {
    if (!budgetArmed) { budgetArmed = true; colourSpent = 0; queueMicrotask(() => { budgetArmed = false; }); }
    const held = heldColour.get(hold);
    if (held && colourSpent >= COLOUR_BUDGET_MS) {
      colourAhead.delete(key); colourAhead.set(key, { name, appearance, small });
      askIdle();
      return held;
    }
    const began = performance.now();
    canvas = colourFrame(image, frame, name, appearance, key, small);
    colourSpent += performance.now() - began;
  }
  const drawn = { canvas, frame };
  heldColour.set(hold, drawn);
  return drawn;
}
/** The pixels on the canvas a drawing this high covers, whatever the canvas has been scaled by. */
function drawnPixels(ctx, height) {
  const m = ctx.getTransform?.();
  return m ? height * Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) : Infinity;
}
/**
 * Whether a drawing here cannot be seen, so its sheet is not worth asking for (2026-12-28). The map lays every town out whenever it
 * is close enough to draw one, on the screen or a hundred miles off it, and a student's first minute on their own land fetched every
 * town's buildings and the Alamo's rooms: twenty-five sheets, 9 MB. Asked only while a sheet is missing. Generous: a sprite is at most
 * about four times as wide as it is high.
 */
function offCanvas(ctx, x, y, height) {
  const m = ctx.canvas && ctx.getTransform?.();
  if (!m) return false;
  const px = m.a * x + m.c * y + m.e, py = m.b * x + m.d * y + m.f, reach = drawnPixels(ctx, height) * 4 + 64;
  return px < -reach || py < -reach || px > ctx.canvas.width + reach || py > ctx.canvas.height + reach;
}
/**
 * Whether a picture already here is about to be drawn where nobody can see it (2026-12-29): the same towns laid out a hundred miles off the
 * screen were drawn there too, every frame, and kept their sheets in use. Only a point plainly off is looked at twice, so a drawing on the screen, or
 * about a point the canvas has been moved to, costs one comparison.
 */
function plainlyOff(ctx, x, y, height) {
  const canvas = ctx.canvas, reach = height * 4 + 64;
  return Boolean(canvas) && (x < -reach || y < -reach || x > canvas.width + reach || y > canvas.height + reach) && offCanvas(ctx, x, y, height);
}
/**
 * The parts of a canvas being painted, when the rest of it is kept (2026-12-31; public/map-base.js `groundReuse`): a picture that reaches into
 * none of them is not drawn. The canvas is clipped to them as well, so this saves only the work. Null: all of it.
 */
let parts = null;
export function paintOnly(ctx, rects) { parts = ctx ? { ctx, rects } : null; }
/** Whether anything drawn in this box of an unturned canvas would be seen: on the canvas, and in a part of it being painted. */
export function paintsAt(ctx, left, top, right, bottom) {
  const on = r => right > r.x && bottom > r.y && left < r.x + r.w && top < r.y + r.h;
  return parts?.ctx === ctx ? parts.rects.some(on) : on({ x: 0, y: 0, w: ctx.canvas.width, h: ctx.canvas.height });
}
function outsideParts(ctx, frame, x, y, height, widthScale = 1) {
  if (!parts || parts.ctx !== ctx) return false;
  const m = ctx.getTransform(), px = m.a * x + m.c * y + m.e, py = m.b * x + m.d * y + m.f;
  // Its larger side and half as much again, every way: wherever it is anchored, with its shadow and the wind's bend.
  const reach = drawnPixels(ctx, Math.max(height, frame.w * height / (frame.logicalHeight || frame.h) * widthScale)) * 1.6 + 8;
  return !parts.rects.some(r => px > r.x - reach && px < r.x + r.w + reach && py > r.y - reach && py < r.y + r.h + reach);
}
/**
 * The shadow everything standing throws on the ground (public/light.js `SHADOW`; owner, 2026-12-29). `castShadows` turns it on for the
 * draws that follow, off with null, and returns what it was: `{ reach, flat, alpha, foot, least, seen, flame }`. `foot` is the screen y of
 * the thing being drawn: only a picture that stands there or a little below it (a figure's feet are under its point) throws one - not
 * a tool in a hand, a rider or a roof. `seen` is told each picture that stood and `flame` each fire, for the lamps. The silhouette of each picture is kept small, once: stretched back it is soft at the edge for nothing.
 */
let sun = null;
export function castShadows(options) { const was = sun; sun = options; return was; }
const SHADE_HEIGHT = 56, SHADES_KEPT = 500, shades = new Map();
// Pictures that lie on the ground, burn, drift or fly throw none, and neither do the marks.
const NO_SHADOW = /smoke|flash|fire|flame|splash|dust|fog|cloud|mark|glow|flies|rain|garden|field|crop|rows|plot|road|ford|crossing|ripple|water|river|blanket|bedroll|reclin|prone|fallen|dead|grave|tuft|grass|flower|scene|portrait|icon|tile|ground|goose|geese|bird|ember|spark|puff/;
// Room round the picture for what stands out of its frame: a rig's head on its neck, somebody carried.
const SHADE_ROOM = .45;
function shadeOf(name, frame) {
  let shade = shades.get(name);
  if (shade) return shade;
  const k = Math.min(1, SHADE_HEIGHT / frame.h), w = frame.w * k, h = frame.h * k, side = Math.ceil(h * .2) + 2, top = Math.ceil(h * SHADE_ROOM) + 2;
  const canvas = document.createElement('canvas'); canvas.width = Math.ceil(w) + side * 2; canvas.height = Math.ceil(h) + top + 4;
  const ctx = canvas.getContext('2d'), was = sun;
  sun = null;
  const drawn = drawSprite(ctx, name, side + w * frame.anchorX, top + h * frame.anchorY, (frame.logicalHeight || frame.h) * k);
  sun = was;
  if (!drawn) return null;
  ctx.globalCompositeOperation = 'source-in'; ctx.fillStyle = '#1d2417'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  shade = { canvas, w, h, side, top };
  if (shades.size >= SHADES_KEPT) shades.delete(shades.keys().next().value);
  shades.set(name, shade);
  return shade;
}
const FLAME = /^(campfire|fire-flicker|cookfire)/;
function throwShadow(ctx, name, frame, x, y, width, height, { flip = false, lean = 0, anchor = null } = {}) {
  if (sun.flame && FLAME.test(name)) sun.flame(x, y, height);
  const ax = anchor?.[0] ?? frame.anchorX, ay = anchor?.[1] ?? frame.anchorY;
  if (height < sun.least || ay < .7 || NO_SHADOW.test(name) || (sun.foot !== null && (y < sun.foot - height * .16 || y > sun.foot + height * .6))) return;
  sun.seen?.(name, x, y, width, height);
  if (sun.bare) return; // the lamps are noted, and nothing is laid (public/app.js, `pacing.plain`)
  const shade = shadeOf(name, frame), was = ctx.globalAlpha;
  if (!shade) return;
  ctx.globalAlpha = was * sun.alpha;
  // One step there and one back, where it was three: there are a hundred of these a frame.
  const side = flip ? -1 : 1, k = sun.reach + lean, up = 1 / sun.flat;
  ctx.transform(side, 0, -k, sun.flat, x, y);
  const px = width / shade.w, py = height / shade.h;
  ctx.drawImage(shade.canvas, -width * ax - shade.side * px, -height * ay - shade.top * py, shade.canvas.width * px, shade.canvas.height * py);
  ctx.transform(side, 0, side * k * up, up, -side * (x + k * y * up), -y * up);
  ctx.globalAlpha = was;
}
/**
 * A family figure's body in what they wear (owner, 2026-12-30): the same pose painted in the outfit, `rig-dress-<outfit>-<pose>`, with this
 * identity's head on its neck. Null where the outfit has no such pose, or its sheet is not here yet - asked for then - and the
 * figure is drawn as it was, never with no body.
 */
const dressed = new Map();
export function dressedFrame(frame, outfit) {
  const pose = frame.rig.source.replace(/^rig-body-adult-(?:fe)?male-/, '');
  if (pose === frame.rig.source) return null; // a child's clothes have no choice of outfit
  const name = `rig-dress-${outfit.replaceAll(' ', '-')}-${pose}`, body = art.frames[name];
  if (!body) return null;
  if (!art.images[body.sheet]) { requestSheet(body.sheet); return null; }
  const key = `${name}|${frame.rig.identity}`;
  let held = dressed.get(key);
  if (!held) dressed.set(key, held = { name, frame: { ...body, rig: frame.rig } });
  return held;
}
export function drawSprite(ctx, name, x, y, height, { flip = false, alpha = 1, anchor, lean = 0, appearance = null, widthScale = 1 } = {}) {
  let frame = art.frames[name];
  // Somebody with an outfit wears it in every pose it is painted in, and their old clothes until its sheet is here (`dressedFrame`).
  if (frame?.rig && appearance?.outfit) { const dress = dressedFrame(frame, appearance.outfit); if (dress) { name = dress.name; frame = dress.frame; } }
  if (frame && art.images[frame.sheet] && height > 0 && (plainlyOff(ctx, x, y, height) || outsideParts(ctx, frame, x, y, height, widthScale))) return frame.w * height / (frame.logicalHeight || frame.h) * widthScale;
  const image = frame && sheetFor(frame.sheet);
  const large = frame && drawnPixels(ctx, height) * 2 > (frame.logicalHeight || frame.h);
  if (!image || !(height > 0)) {
    if (frame && !image && !offCanvas(ctx, x, y, height)) { missing?.add(frame.sheet); requestSheet(frame.sheet, false, large); }
    return 0;
  }
  // Drawn from the half meanwhile, and noted: a kept ground drawn from it is drawn again when the whole is here (2026-12-31).
  if (large && image.k < 1) { missing?.add(frame.sheet); requestSheet(frame.sheet, false, true); }
  // A frame of Astra's family rig (2026-10-13) is a body with its head on the painted neck socket (`rig`), or one person carrying
  // another (`compound`): drawn only when every part's sheet is here, each asked for. Uncoloured, it wears its identity's own.
  const head = frame.rig && art.frames[frame.rig.head];
  if (frame.rig && (!head || !art.images[head.sheet])) { if (head) requestSheet(head.sheet); return 0; }
  const patient = frame.compound && art.frames[frame.compound.patient], patientHead = patient?.rig && art.frames[patient.rig.head];
  if (frame.compound && (!patient || !patientHead || !art.images[patient.sheet] || !art.images[patientHead.sheet])) {
    if (patient && !art.images[patient.sheet]) requestSheet(patient.sheet);
    if (patientHead && !art.images[patientHead.sheet]) requestSheet(patientHead.sheet);
    return 0;
  }
  if ((frame.semantic || frame.socketOnly) && !appearance) appearance = semanticDefaults(frame.rig?.identity || frame.compound?.identity || name.split('-rig-')[0]);
  drawnSheets.add(frame.sheet);
  let source = null;
  if (appearance && typeof document !== 'undefined') ({ canvas: source, frame } = appearanceFrame(image, frame, name, appearance, !large));
  const scale = height / (frame.logicalHeight || frame.h);
  const width = frame.w * scale * widthScale, drawnHeight = frame.h * scale;
  // Undone by hand rather than with save and restore: the map lays down hundreds of sprites a redraw, and save and restore
  // copy the whole drawing state each time (docs/PERFORMANCE_RENDER.md). Only the alpha and the transform are touched.
  const was = ctx.globalAlpha;
  if (alpha !== 1) ctx.globalAlpha = was * Math.max(0, Math.min(1, alpha));
  if (sun) throwShadow(ctx, name, art.frames[name], x, y, art.frames[name].w * height / (art.frames[name].logicalHeight || art.frames[name].h) * widthScale, art.frames[name].h * height / (art.frames[name].logicalHeight || art.frames[name].h), { flip, lean, anchor });
  // The parts of one picture - a head on its body, somebody carried - are its own and throw nothing more.
  const shone = sun; sun = null;
  ctx.translate(x, y);
  if (lean) ctx.transform(1, 0, lean, 1, 0, 0);
  if (flip) ctx.scale(-1, 1);
  if (source?.at) {
    const [dx, dy, w, h] = source.at, across = scale * widthScale;
    ctx.drawImage(source, -width * (anchor?.[0] ?? frame.anchorX) + dx * across, -drawnHeight * (anchor?.[1] ?? frame.anchorY) + dy * scale, w * across, h * scale);
  } else if (source) {
    ctx.drawImage(source, -width * (anchor?.[0] ?? frame.anchorX), -drawnHeight * (anchor?.[1] ?? frame.anchorY), width, drawnHeight);
  } else ctx.drawImage(image, frame.x * image.k, frame.y * image.k, frame.w * image.k, frame.h * image.k, -width * (anchor?.[0] ?? frame.anchorX), -drawnHeight * (anchor?.[1] ?? frame.anchorY), width, drawnHeight);
  if(head){
    const hx=(frame.socket[0]-frame.w*(anchor?.[0]??frame.anchorX))*scale*widthScale,hy=(frame.socket[1]-frame.h*(anchor?.[1]??frame.anchorY))*scale;
    ctx.translate(hx,hy);ctx.rotate(frame.rig.headAngle||0);
    drawSprite(ctx,frame.rig.head,0,0,height*frame.rig.headScale,{appearance,anchor:[head.socket[0]/head.w,head.socket[1]/head.h],flip:frame.rig.pose==='idle-w'});
    ctx.rotate(-(frame.rig.headAngle||0));ctx.translate(-hx,-hy);
  }
  if(patient){
    const px=(frame.socket[0]-frame.w*(anchor?.[0]??frame.anchorX))*scale*widthScale,py=(frame.socket[1]-frame.h*(anchor?.[1]??frame.anchorY))*scale;
    const mounted=frame.compound.kind==='living-mounted';
    const patientAnchor=mounted?[(patient.socket[0]-.15*patient.logicalHeight)/patient.w,(patient.socket[1]+.30*patient.logicalHeight)/patient.h]:[patient.socket[0]/patient.w,patient.anchorY];
    drawSprite(ctx,frame.compound.patient,px,py,height*frame.compound.patientScale,{appearance,anchor:patientAnchor});
  }
  if (flip) ctx.scale(-1, 1);
  if (lean) ctx.transform(1, 0, -lean, 1, 0, 0);
  ctx.translate(-x, -y);
  ctx.globalAlpha = was; sun = shone;
  return width;
}

/**
 * A frame's picture and rectangle, for a drawing that lays it as a pattern rather than as a sprite (public/ground-texture.js,
 * the roads' painted tiles), or null while its sheet has not arrived - asked for then, and noted as missing (`watchMissing`)
 * so its arrival draws the kept ground again.
 */
export function spriteImage(name) {
  const frame = art.frames[name], image = frame && sheetFor(frame.sheet);
  // A pattern is laid at whatever size its caller works out and is kept once it is made, so only the whole sheet will do.
  if (frame && image?.k !== 1) { missing?.add(frame.sheet); requestSheet(frame.sheet, false, true); return null; }
  if (!image) return null;
  drawnSheets.add(frame.sheet);
  // The painted pixels exactly (`audit.sourceBounds`), not the frame's two pixels of clear padding: a tile repeated with its
  // padding would draw a clear seam round every repeat.
  const [x, y, w, h] = frame.audit?.sourceBounds || [frame.x, frame.y, frame.w, frame.h];
  return { image, frame: { x, y, w, h } };
}
export function spriteNames() { return Object.keys(art.frames); }
export function spriteFrame(name) { return art.frames[name] ? { ...art.frames[name] } : null; }
export function sheetInfo() { return Object.fromEntries(Object.entries(art.sheets).map(([name, sheet]) => [name, { ...sheet }])); }
export function clipNames() { return Object.keys(art.clips); }
export function clipInfo(name) {
  const clip = art.clips[name];
  return clip ? structuredClone(clip) : null;
}
/**
 * Whether this clip can be drawn right now - and if it cannot because its sheet has not arrived, asking for the sheet.
 *
 * `hasSprite` only reports, and `drawSprite` asks only when something tries to draw. A caller that has to choose its whole
 * layout before it draws anything (public/app.js `drawSeated` chooses between one painted horse-and-rider and the old
 * rider-over-horse composite) would otherwise never ask, and so would never be able to answer yes.
 */
export function clipReady(name) {
  const sprite = art.clips[name]?.frames?.[0]?.sprite;
  return typeof sprite === 'string' && spriteReady(sprite);
}
/**
 * Whether this sprite can be drawn right now - and if its sheet has not arrived, asking for it, as clipReady does for a clip.
 * For a page that knows before it draws what it will need (public/famous-view.js amousArt: a famous person sent onto the
 * map), so the sheet is on its way before the first frame that wants it.
 * A frame of Astra's family rig (2026-10-13) is ready only with its head (`rig.head`) and, for one person carrying another,
 * the person carried (`compound.patient`): each is asked for too.
 */
export function spriteReady(name) { return readyWith(name, new Set()); }
// One argument only: `sprites.forEach(spriteReady)` (public/app.js) passes an index second.
function readyWith(name, seen) {
  if (seen.has(name)) return false;
  seen.add(name);
  const frame = art.frames[name];
  if (!frame) return false;
  // Asked after is wanted: let go of, it would only be fetched again at once.
  let ready = Boolean(sheetFor(frame.sheet));
  if (!ready) { missing?.add(frame.sheet); requestSheet(frame.sheet); }
  if (frame.rig) ready = readyWith(frame.rig.head, seen) && ready;
  if (frame.compound) ready = readyWith(frame.compound.patient, seen) && ready;
  return ready;
}
/**
 * `drawSprite` says whether it can draw a picture now, for a caller handed only `drawSprite` that has to choose its layout
 * before it draws (public/house-plot.js `penWalls`: a pen's rear walls, whose chimney is placed before anything is drawn).
 */
drawSprite.ready = spriteReady;
/** Whether this clip's own sheet is already here. Never asks for it (`clipReady` does): for a second choice drawn only while the first is on its way. */
export function clipHere(name) {
  const sprite = art.clips[name]?.frames?.[0]?.sprite, frame = art.frames[sprite];
  return Boolean(frame && art.images[frame.sheet]);
}
/** Whether the library has this clip at all, here yet or not. */
export const clipKnown = name => Boolean(art.frames[art.clips[name]?.frames?.[0]?.sprite]);
function neutralMotion() { return { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, alpha: 1 }; }
function clipDuration(clip) {
  if (!clip || !Array.isArray(clip.frames) || !clip.frames.length) return 0;
  let total = 0;
  for (const frame of clip.frames) {
    if (typeof frame.sprite !== 'string' || !frame.sprite || !Number.isFinite(frame.duration) || frame.duration <= 0) return 0;
    total += frame.duration;
  }
  return Number.isFinite(total) ? total : 0;
}
function motionAt(kind, progress) {
  const motion = neutralMotion();
  const wave = Math.sin(progress * Math.PI * 2);
  if (kind === 'sway') motion.rotation = wave * .026;
  else if (kind === 'breathe') { motion.scaleY = 1 + wave * .018; motion.scaleX = 1 - wave * .006; }
  else if (kind === 'rock') { motion.rotation = wave * .018; motion.y = -Math.abs(wave) * .006; }
  else if (kind === 'recoil') {
    const kick = progress < 1 / 3 ? Math.sin(progress * Math.PI * 3) : 0;
    motion.x = -kick * .08; // The carriage rolls back; the gun never stretches.
  } else if (kind === 'drift') { motion.x = wave * .025; motion.y = -Math.abs(wave) * .025; }
  else if (kind === 'pulse') {
    const pulse = (1 - Math.cos(progress * Math.PI * 2)) / 2;
    motion.scaleX = motion.scaleY = 1 + pulse * .025; motion.alpha = 1 - pulse * .15;
  }
  return motion;
}

/**
 * Pure time sampling. Frame durations are milliseconds, independent of repaint rate.
 * `duration` optionally sets the procedural motion cycle; it never retimes the frames.
 * A non-looping clip clamps to its last pose. Pause/reduced motion choose a stable first
 * pose and neutral transform. To freeze a particular frame, hold timeMs in the caller
 * instead. Motion x/y are fractions of the requested drawing height, rotation radians.
 */
export function sampleClip(clip, timeMs = 0, paused = false, reducedMotion = false) {
  const durationMs = clipDuration(clip);
  if (!durationMs) return null;
  const frozen = paused || reducedMotion;
  const elapsed = frozen ? 0 : (Number.isFinite(timeMs) ? Math.max(0, timeMs) : 0);
  const looping = clip.loop !== false;
  const at = looping ? elapsed % durationMs : Math.min(elapsed, durationMs);
  let frameIndex = clip.frames.length - 1, edge = 0;
  for (let index = 0; index < clip.frames.length; index++) {
    edge += clip.frames[index].duration;
    if (at < edge) { frameIndex = index; break; }
  }
  const motionDuration = Number.isFinite(clip.duration) && clip.duration > 0 ? clip.duration : durationMs;
  const motionProgress = looping ? (elapsed % motionDuration) / motionDuration : Math.min(1, elapsed / motionDuration);
  const kind = MOTIONS.has(clip.motion) ? clip.motion : 'none';
  return {
    sprite: clip.frames[frameIndex].sprite,
    frameIndex,
    timeMs: at,
    durationMs,
    progress: at / durationMs,
    ended: !looping && elapsed >= durationMs,
    motion: frozen ? neutralMotion() : motionAt(kind, motionProgress),
  };
}

function hashKey(key) {
  let hash = 0;
  for (const character of String(key)) hash = (Math.imul(hash, 31) + character.charCodeAt(0)) | 0;
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  return (hash ^ (hash >>> 16)) >>> 0;
}

/**
 * Draw a clip about the same ground anchor as a static sprite. The clock and a stable
 * optional entity seed come from the caller; neither Date nor simulation state is read.
 * Looping clips can be de-synchronised by seed. One-shots always begin at their start.
 */
export function drawClip(ctx, name, x, y, height, {
  timeMs = 0, seed = 0, paused = false, reducedMotion = false, flip = false, alpha = 1, lean = 0, appearance = null,
} = {}) {
  const clip = art.clips[name];
  const duration = clipDuration(clip);
  if (!duration || !(height > 0)) return 0;
  const offset = clip.loop !== false && seed !== 0 && seed !== '' && seed != null ? hashKey(seed) / 4294967296 * duration : 0;
  const sample = sampleClip(clip, timeMs + offset, paused, reducedMotion);
  if (!sample) return 0;
  // Off the screen, the clip is not moved, turned and drawn there: its width, as if it were (`plainlyOff`).
  const still = art.frames[sample.sprite];
  if (still && art.images[still.sheet] && (plainlyOff(ctx, x, y, height) || outsideParts(ctx, still, x, y, height * 1.5))) return still.w * height / (still.logicalHeight || still.h);
  const motion = sample.motion, shone = sun;
  // Its shadow from here, before the clip is moved and turned: thrown inside a flipped clip it would fall toward the sun.
  if (sun) {
    const frame = art.frames[sample.sprite];
    if (frame && art.images[frame.sheet]) { const k = height / (frame.logicalHeight || frame.h); throwShadow(ctx, sample.sprite, frame, x, y, frame.w * k, frame.h * k, { flip, lean }); }
    sun = null;
  }
  ctx.save();
  ctx.translate(x + motion.x * height * (flip ? -1 : 1) * (clip.recoilSign || 1), y + motion.y * height);
  // The wind's bend, about the clip's own ground anchor and before its own motion, so a swaying oak sways from where the
  // norther has already put it (public/weather-art.js `windLean`).
  if (lean) ctx.transform(1, 0, lean, 1, 0, 0);
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(motion.rotation);
  ctx.scale(motion.scaleX, motion.scaleY);
  const width = drawSprite(ctx, sample.sprite, 0, (clip.bodyOffsetY || 0) * height, height, { alpha: alpha * motion.alpha, appearance });
  // Rigs keep body/cargo separate from wheels. Parts use explicit local pivots;
  // rotating a complete wagon image would turn the occupants upside down.
  for (const part of clip.parts || []) {
    ctx.save(); ctx.translate(part.x * height, part.y * height);
    const spin = paused || reducedMotion ? 0 : timeMs / 1000 * (part.turnsPerSecond || 0) * Math.PI * 2;
    ctx.rotate(spin);
    drawSprite(ctx, part.sprite, 0, 0, part.height * height, { alpha, anchor: part.anchor });
    ctx.restore();
  }
  ctx.restore();
  // On again for whatever is drawn next: until 2026-12-31 the first swaying oak took the shadow of every tree and bush after it.
  sun = shone;
  return width * Math.abs(motion.scaleX);
}

/** Stable visual variety: a camera move never picks a different building or person. */
export function pickSprite(options, key) {
  if (!options.length) return undefined;
  // Keep the original signed-hash mapping so existing homes retain their appearance.
  let hash = 0;
  for (const character of String(key)) hash = (Math.imul(hash, 31) + character.charCodeAt(0)) | 0;
  return options[((hash % options.length) + options.length) % options.length];
}
