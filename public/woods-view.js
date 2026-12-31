// The woods on the family's map: docs/WOODS_AND_BUILDING.md §4.3, build step 2.
//
// The server works out the woods (sim/woods.mjs) and hands them over a tile at a time (`/api/woods`, sim/woods-view.mjs):
// a shade of timber a mile at a time when the map is zoomed out, which patches are timber at middle distance, and every
// tree close up. Tiles never change during a class, so each is fetched once and kept. A class that does not read its
// woods from the land gets 404s it never asks for: `woodsShown` is false and the map draws as it always has.

import { smoothCover } from './map-base.js';
import { bendPicture, sideHeight, youngGrowth } from './wood-edge.js';
import { canSmoothOffThread, smoothOffThread, toBitmap } from './smooth-worker.js';

/** Fetched tiles by class and key, and those on their way. */
const tiles = new Map();
const pending = new Set();
let classId = null;
/**
 * At most this many requests are out at once, each for up to `BATCH` tiles of one level (`/api/woods?tiles=`), so a fast pan
 * does not queue hundreds. One request a tile was 120-180 requests on every load of a class (docs/PERFORMANCE_LOAD.md).
 */
const IN_FLIGHT = 3;
export const BATCH = 48;
let inFlight = 0;
/** Close enough to draw every tree at full strength when the view covers no more than this many square miles. */
export const TREE_VIEW_SQUARE_MILES = 0.4;
/**
 * The zoom bands the woods hand over across (docs/PERFORMANCE_RENDER.md, "Zoom"). Each layer fades in or out across its
 * band rather than switching at one number, which is what made the woods pop in and out as a student zoomed (owner,
 * 2026-09-17). Trees fade in over `trees` (square miles in view); the patches hand over to the shade over `shade` (miles
 * across); the shade fades out over `shadeOut`, where the province's own cover belts are the woods.
 */
export const WOODS_BANDS = Object.freeze({ trees: [1, TREE_VIEW_SQUARE_MILES], shade: [8, 12], shadeOut: [90, 60] });
/** Under the trees the canopy is kept at this share of its strength, so a stand still reads as woods between its trunks. */
const CANOPY_UNDER_TREES = 0.45;
const band = (value, [from, to]) => Math.max(0, Math.min(1, (value - from) / (to - from)));
/**
 * How strongly each layer of the woods is drawn for a view `wide` miles across its wider side and `area` square miles:
 * `trees` every tree, `patches` the timber and brush canopy, `shade` the mile-by-mile share of timber. Pure, so the bands
 * can be held by a test (tests/map-base.test.mjs): no layer jumps between two neighbouring wheel steps.
 */
export function woodsLayers(wide, area) {
  const trees = band(area, WOODS_BANDS.trees);
  const shade = band(wide, WOODS_BANDS.shade);
  return { trees, patches: (1 - shade) * (1 - (1 - CANOPY_UNDER_TREES) * trees), shade: shade * band(wide, WOODS_BANDS.shadeOut) };
}

/**
 * Whether this class's map draws its woods from the land: the biomes of 1836 (every class since 2026-09-19), or the 2016 grid
 * a class of the week before was made on (sim/woods.mjs `woodsRule`).
 */
export const woodsShown = world => world?.map?.woods === 'biomes-1836' || world?.map?.woods === 'landfire-2016';

/** Which change to the woods the tiles were fetched at: a tree felled or logs hauled makes the close-up tiles stale. */
let revision = 0;
function reset(mapId, woodsRevision = 0) {
  if (mapId !== classId) { classId = mapId; tiles.clear(); pending.clear(); revision = woodsRevision; return; }
  if (woodsRevision === revision) return;
  revision = woodsRevision;
  // Only the trees change; the patches and the shade are the land's. A stale tile is kept on screen until its fresh one comes.
  for (const key of tiles.keys()) if (key.startsWith('trees:')) stale.add(key);
}
const stale = new Set();

/** The tile keys a box of the map needs at a level. */
function keysFor(level, size, box) {
  const keys = [];
  for (let ty = Math.floor(box.minY / size); ty <= Math.floor(box.maxY / size); ty++) {
    for (let tx = Math.floor(box.minX / size); tx <= Math.floor(box.maxX / size); tx++) keys.push({ key: `${level}:${tx}:${ty}`, tx, ty });
  }
  return keys;
}

function fetchTiles(level, size, box, onLoad) {
  const wanted = keysFor(level, size, box).filter(({ key }) => !((tiles.has(key) && !stale.has(key)) || pending.has(key)));
  for (let at = 0; at < wanted.length && inFlight < IN_FLIGHT; at += BATCH) {
    const group = wanted.slice(at, at + BATCH);
    for (const { key } of group) pending.add(key);
    inFlight++;
    const asked = classId;
    fetch(`/api/woods?level=${level}&tiles=${group.map(({ tx, ty }) => `${tx},${ty}`).join(';')}`)
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        inFlight--;
        if (asked !== classId) return;
        // A tile asked for again because a tree was felled somewhere in the class mostly comes back as it was: only a tile that
        // is new or different draws the ground again (2026-09-18, docs/PERFORMANCE_RENDER.md "Redrawn only when it changed").
        const changed = [];
        group.forEach(({ key, tx, ty }, index) => {
          const fresh = result?.tiles?.[index] || { empty: true }, kept = tiles.get(key);
          if (!kept || JSON.stringify(kept) !== JSON.stringify(fresh)) changed.push(roundTile(tx, ty, size));
          pending.delete(key); stale.delete(key); tiles.set(key, fresh);
        });
        arrivals[level] = (arrivals[level] || 0) + group.length;
        if (changed.length) onLoad(changed);
      })
      .catch(() => { inFlight--; if (asked === classId) for (const { key } of group) pending.delete(key); });
  }
}

/** The part of the map in view, in miles, and how wide it is: how wide the screen is, where the ground is drawn with a margin round it (`withMargin`), so that both show the same woods. */
function viewOf(camera, canvas, margin = 0) {
  const a = camera.toWorld({ x: 0, y: 0 }), b = camera.toWorld({ x: canvas.width, y: canvas.height });
  const pad = (b.x - a.x) * margin;
  const wide = b.x - a.x - (camera.margin ? 2 * camera.margin.x / camera.scale : 0), tall = b.y - a.y - (camera.margin ? 2 * camera.margin.y / camera.scale : 0);
  return { minX: a.x - pad, minY: a.y - pad, maxX: b.x + pad, maxY: b.y + pad, wide: Math.max(wide, tall), area: wide * tall };
}

/** How far round a tile what it holds can change the woods, in miles: the young growth reaching out of it, and a cell of smoothing. */
const ROUND_MILES = .13;
const roundTile = (tx, ty, size) => ({ minX: tx * size - ROUND_MILES, minY: ty * size - ROUND_MILES, maxX: (tx + 1) * size + ROUND_MILES, maxY: (ty + 1) * size + ROUND_MILES });
/**
 * Ask for whatever tiles the view needs now. `catalogue` is `/api/chores`' `woods`; `onLoad(boxes)` redraws, told where the woods are now
 * other than they were, in miles, so that the rest of the ground can be kept (public/map-base.js `groundReuse`).
 */
export function ensureWoods(world, camera, canvas, mapId, catalogue, onLoad, woodsRevision = 0) {
  if (!woodsShown(world) || !catalogue || !mapId) return;
  coverLanded = onLoad;
  reset(mapId, woodsRevision);
  const view = viewOf(camera, canvas, 0.15), layers = woodsLayersFor(camera, canvas);
  // Every layer a band draws is asked for, closest first: the trees are what a student zoomed in is looking at.
  if (layers.trees > 0) fetchTiles('trees', catalogue.tiles.trees, view, onLoad);
  if (layers.patches > 0) fetchTiles('patches', catalogue.tiles.patches, view, onLoad);
  if (layers.shade > 0) fetchTiles('shade', catalogue.tiles.shade, view, onLoad);
}

/** Whether the view is close enough for every tree at full strength, rather than scattered detail. */
export const treesInView = (camera, canvas) => viewOf(camera, canvas).area <= TREE_VIEW_SQUARE_MILES;
/** How strongly this view draws each layer of the woods (`woodsLayers`). */
export const woodsLayersFor = (camera, canvas) => { const view = viewOf(camera, canvas); return woodsLayers(view.wide, view.area); };

/**
 * Is this point timber, by the patches fetched: true, false, or null when its tile has not come yet.
 * `size` is the patch tile's miles.
 */
export function timberAt(x, y, size) {
  const tx = Math.floor(x / size), ty = Math.floor(y / size);
  const tile = tiles.get(`patches:${tx}:${ty}`);
  if (!tile) return null;
  if (tile.empty) return false;
  const across = Math.round(Math.sqrt(tile.cells.length));
  const column = Math.min(across - 1, Math.floor((x / size - tx) * across)), row = Math.min(across - 1, Math.floor((y / size - ty) * across));
  return tile.cells[row * across + column] === 't';
}

/** Every tree fetched that stands in view, back to front, as `{ x, y, kind, size }` in miles. */
export function treesVisible(camera, canvas, catalogue) {
  const view = viewOf(camera, canvas, 0.05), found = [];
  for (const { key } of keysFor('trees', catalogue.tiles.trees, view)) {
    for (const [x, y, kind, size] of tiles.get(key)?.trees || []) {
      if (x >= view.minX && x <= view.maxX && y >= view.minY && y <= view.maxY) found.push({ x, y, kind: catalogue.kinds[kind], size });
    }
  }
  return found.sort((a, b) => a.y - b.y);
}

/**
 * What stands in view as the ground draws it: every tree of `treesVisible` with `stands`, its height as a share of its own, and the young
 * growth round the woods' sides among them, marked `young` (public/wood-edge.js). Worked out once a tile and kept with it, the same
 * objects each time; again while any timber round it is still to come. In no order: the ground sorts all it draws.
 */
const growing = new WeakMap();
export function woodsStanding(camera, canvas, catalogue) {
  const view = viewOf(camera, canvas, 0.05), found = [];
  for (const { key } of keysFor('trees', catalogue.tiles.trees, view)) {
    const tile = tiles.get(key);
    if (!tile?.trees?.length) continue;
    let grown = growing.get(tile);
    if (!grown) {
      let whole = true;
      const timber = (x, y) => { const here = timberAt(x, y, catalogue.tiles.patches); if (here === null) whole = false; return here; };
      const own = tile.trees.map(([x, y, kind, size]) => ({ x, y, kind: catalogue.kinds[kind], size }));
      const young = youngGrowth(own, timber).map(tree => ({ ...tree, stands: tree.young }));
      for (const tree of own) tree.stands = sideHeight(tree, timber);
      grown = [...own, ...young];
      if (whole) growing.set(tile, grown);
    }
    for (const tree of grown) if (tree.x >= view.minX && tree.x <= view.maxX && tree.y >= view.minY && tree.y <= view.maxY) found.push(tree);
  }
  return found;
}

/**
 * Every tree fetched within `reach` miles of a place, as `{ x, y, kind, size }`: only the tiles under that square are read, so
 * asking it for each person on the land each frame costs a few hundred comparisons (public/app.js `treesInFront`).
 */
export function treesNear(at, reach, catalogue) {
  const box = { minX: at.x - reach, minY: at.y - reach, maxX: at.x + reach, maxY: at.y + reach }, found = [];
  for (const { key } of keysFor('trees', catalogue.tiles.trees, box)) {
    for (const [x, y, kind, size] of tiles.get(key)?.trees || []) {
      if (x >= box.minX && x <= box.maxX && y >= box.minY && y <= box.maxY) found.push({ x, y, kind: catalogue.kinds[kind], size });
    }
  }
  return found;
}

/**
 * The woods under the ground detail, as far as the view needs: the timber and brush patches as a canopy from close up to
 * the middle distance - kept faintly under the trees close in, so a stand reads as woods between its trunks - handing over
 * to the mile-by-mile shade of timber further out, which fades away where the province's cover belts take over.
 *
 * Each is laid down as one small picture of its cells, a pixel a cell, scaled up smoothly. The patches and the shade were
 * squares filled edge to edge, and a square of 330 feet or a mile drawn hard-edged is a checkerboard, not a wood; smoothed,
 * a stand has soft edges that stay put as the camera moves (owner, 2026-09-17).
 * `canopy(ctx)` gives the pattern of tree crowns laid in the timber, or null while its pictures are on their way (public/app.js `canopyPattern`).
 * ceiling: a tile that has not arrived is bare until it does, and then appears; fading tiles in as they land is the way out.
 */
export function drawWoodsCover(ctx, camera, canvas, catalogue, canopy = null) {
  const view = viewOf(camera, canvas), layers = woodsLayers(view.wide, view.area);
  const box = viewOf(camera, canvas, 0.05);
  if (layers.patches > 0.01) {
    // Stronger than the squares were (.55): smoothed, a narrow stand spreads its colour and would otherwise read paler than its trees.
    const colours = { t: [86, 116, 56, 0.7], b: [154, 148, 96, 0.35] };
    const size = catalogue.tiles.patches;
    const cover = coverRaster('patches', size, box, tile => Math.round(Math.sqrt(tile.cells.length)), (tile, across, column, row) => colours[tile.cells[row * across + column]]);
    if (cover) layRaster(ctx, camera, cover, size, layers.patches);
    // The crowns themselves, from where the trees are too small to be drawn one by one to where each is.
    const crowned = layers.patches * (1 - layers.trees);
    if (canopy && crowned > .02) {
      const mask = coverRaster('patches', size, box, tile => Math.round(Math.sqrt(tile.cells.length)), (tile, across, column, row) => tile.cells[row * across + column] === 't' ? [0, 0, 0, 1] : null, 'canopy', true);
      if (mask) layCanopy(ctx, camera, mask, size, crowned, canopy);
    }
  }
  if (layers.shade > 0.01) {
    const size = catalogue.tiles.shade;
    const cover = coverRaster('shade', size, box, () => size, (tile, across, column, row) => {
      const share = Number(tile.cells[row * across + column]);
      return share ? [93, 122, 60, 0.06 * share] : null;
    });
    if (cover) layRaster(ctx, camera, cover, size, layers.shade);
  }
}

/** What redraws the ground when a cover picture made off the main thread lands: the `onLoad` `ensureWoods` was last given. */
let coverLanded = null;
/** Tiles arrived, by level: a level's picture of the cover is made again from the tiles on hand when one of its own lands. */
const arrivals = {};
const rasters = new Map();
/**
 * The cells of every tile of a level in a box, a pixel each, as a canvas: `{ canvas, tx, ty, across }`. Made again only when
 * the tiles in the box or the tiles on hand change (`name` keeps two pictures of one level apart), so zooming within a box costs a scaled draw and nothing else.
 */
function coverRaster(level, size, box, acrossOf, colourOf, name = level, crisp = false) {
  const tx0 = Math.floor(box.minX / size), tx1 = Math.floor(box.maxX / size), ty0 = Math.floor(box.minY / size), ty1 = Math.floor(box.maxY / size);
  const key = `${classId}:${tx0}:${ty0}:${tx1}:${ty1}:${arrivals[level] || 0}`;
  const kept = rasters.get(name);
  if (kept?.key === key) return kept.cover;
  let across = 0;
  for (let ty = ty0; ty <= ty1 && !across; ty++) for (let tx = tx0; tx <= tx1 && !across; tx++) { const tile = tiles.get(`${level}:${tx}:${ty}`); if (tile?.cells) across = acrossOf(tile); }
  // Bent as a wood's edge wanders, by the cell of the whole map its corner is (public/wood-edge.js `bendPicture`).
  const bend = { column: tx0 * across, row: ty0 * across, crisp };
  // Off the main thread where the page can (public/smooth-worker.js): the picture on screen stays until the new one lands, then
  // the ground is drawn again. On a Chromebook-slow CPU smoothing it here was a task of about a third of a second each time.
  if (across && canSmoothOffThread()) {
    if (kept?.making === key) return kept.cover;
    const columns = (tx1 - tx0 + 1) * across, rows = (ty1 - ty0 + 1) * across;
    const upscale = columns * rows * 16 <= 1e6 ? 4 : 2;
    const colours = new Float32Array(columns * rows * 4), made = new Map();
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) made.set(`${tx}:${ty}`, { tx, ty, tile: tiles.get(`${level}:${tx}:${ty}`) });
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
      const tile = tiles.get(`${level}:${tx0 + Math.floor(column / across)}:${ty0 + Math.floor(row / across)}`);
      const colour = tile?.cells && acrossOf(tile) === across ? colourOf(tile, across, column % across, row % across) : null;
      if (colour) colours.set(colour, (row * columns + column) * 4);
    }
    rasters.set(name, { key: kept?.key, cover: kept?.cover || null, made: kept?.made, making: key });
    const asked = classId;
    smoothOffThread({ kind: 'cover', columns, rows, colours, upscale, bend }, [colours.buffer]).then(async ({ picture }) => {
      const bitmap = await toBitmap(picture);
      if (asked !== classId || rasters.get(name)?.making !== key) { bitmap?.close?.(); return; }
      const last = rasters.get(name);
      last?.cover?.canvas?.close?.();
      rasters.set(name, { key, made, cover: { canvas: bitmap, tx: tx0, ty: ty0, across: across * upscale } });
      // Where it shows other than the picture before it did; drawn at another fineness, everywhere.
      const alike = last?.made && last.cover?.across === across * upscale;
      coverLanded?.(alike ? [...made].filter(([at, one]) => !last.made.has(at) || last.made.get(at).tile !== one.tile).map(([, one]) => roundTile(one.tx, one.ty, size)) : undefined);
    });
    return kept?.cover || null;
  }
  let cover = null;
  if (across && typeof document !== 'undefined') {
    const columns = (tx1 - tx0 + 1) * across, rows = (ty1 - ty0 + 1) * across;
    // Four pixels a cell, smoothed about a cell wide; two for a wide view, so the picture stays under a million pixels.
    const upscale = columns * rows * 16 <= 1e6 ? 4 : 2;
    const smooth = bendPicture(smoothCover(columns, rows, (column, row) => {
      const tile = tiles.get(`${level}:${tx0 + Math.floor(column / across)}:${ty0 + Math.floor(row / across)}`);
      return tile?.cells && acrossOf(tile) === across ? colourOf(tile, across, column % across, row % across) : null;
    }, { upscale }), { upscale, ...bend });
    const canvas = kept?.cover?.canvas || document.createElement('canvas');
    canvas.width = smooth.width; canvas.height = smooth.height;
    canvas.getContext('2d').putImageData(new ImageData(smooth.data, smooth.width, smooth.height), 0, 0);
    cover = { canvas, tx: tx0, ty: ty0, across: across * upscale };
  }
  rasters.set(name, { key, cover });
  return cover;
}

/** A cover picture laid over the map where its tiles stand, smoothly scaled, at `alpha`. */
function layRaster(ctx, camera, { canvas, tx, ty, across }, size, alpha) {
  const a = camera.toScreen({ x: tx * size, y: ty * size });
  const b = camera.toScreen({ x: tx * size + canvas.width / across * size, y: ty * size + canvas.height / across * size });
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(canvas, a.x, a.y, b.x - a.x, b.y - a.y);
  ctx.restore();
}

let canopyLayer = null;
/** The crowns, a pattern across the screen, kept to the timber by its own bent picture. */
function layCanopy(ctx, camera, mask, size, alpha, canopy) {
  canopyLayer ??= document.createElement('canvas');
  const { width, height } = ctx.canvas; if (canopyLayer.width !== width || canopyLayer.height !== height) { canopyLayer.width = width; canopyLayer.height = height; }
  const layer = canopyLayer.getContext('2d'); layer.setTransform(1, 0, 0, 1, 0, 0); layer.globalAlpha = 1; layer.globalCompositeOperation = 'source-over'; layer.clearRect(0, 0, width, height);
  const pattern = canopy(layer); if (!pattern) return;
  layRaster(layer, camera, mask, size, 1);
  layer.globalCompositeOperation = 'source-in'; layer.fillStyle = pattern; layer.fillRect(0, 0, width, height);
  ctx.save(); ctx.globalAlpha *= alpha; ctx.drawImage(canopyLayer, 0, 0); ctx.restore();
}

/** Every stump in view, with the logs still lying at it, as `{ x, y, kind, left }`. */
export function stumpsVisible(camera, canvas, catalogue) {
  const view = viewOf(camera, canvas, 0.05), found = [];
  for (const { key } of keysFor('trees', catalogue.tiles.trees, view)) {
    for (const [x, y, kind, left] of tiles.get(key)?.stumps || []) {
      if (x >= view.minX && x <= view.maxX && y >= view.minY && y <= view.maxY) found.push({ x, y, kind: catalogue.kinds[kind], left });
    }
  }
  return found;
}

