// The weather, drawn. Owner, 2026-09-20: "Weather should be a visual thing... Players should see the weather. If
// implemented correctly, no text should be required." So there is no weather line, no label and no icon here, and there
// must never be one: everything this file knows it says in paint.
//
// What it draws, and why it is that and not something else, is `docs/WEATHER.md` - the dated record of 1835-36 and the
// model built from it. The five kinds of day are its §10.1 and the water level its §10.4. Three things in the record
// decided the pictures:
//
//   - A norther is the most Texan thing in the weather and it is a WIND, not a cold number. Gray, at San Felipe on
//     25 February 1836: "the wind chopped suddenly round to the north, and there commenced what is familiarly called in
//     this country a norther, by which is always understood a hard and cold blow from the north." Almonte at Béxar has
//     "clear" or "clear and pleasant" on every morning behind one. So: the grass and the trees lean, dust and leaves
//     stream north to south down the screen, the light goes thin and blue - and the sky goes HARD AND CLEAR, not grey.
//     A norther drawn as a grey day would be the popular image rather than the record.
//   - The Alamo siege was cold and clear, not cold and wet (§3.3). `norther` therefore carries no rain of its own.
//   - Fog is scenery and never knowledge. What a family may see is decided on the server (VISION.md, fog of war); a veil
//     on the page that hid a person, a house or a marker would be the client deciding. So the fog is laid down BEFORE
//     the figures, the houses, the markers and the names, and they are drawn at full strength over it.
//
// The contract this draws from is the snapshot's `world.weather`, and it adds nothing to it:
//   { day, bounds: { westOf, eastOf }, regions: { west|centre|east: { kind, water, wind: { from, force }, since } } }
// `kind` is one of `fair` `rain` `norther` `storm` `fog`; `water` is 0 ordinary to 1 in flood; `wind.from` is the bearing
// the wind comes FROM in radians, clockwise from north, so 0 is a norther; `since` is the minute the kind began.
// No weather in the snapshot draws nothing at all, which is the correct empty value for every class saved before it.
//
// How it stays cheap, measured in docs/PERFORMANCE_RENDER.md:
//   - Falling rain and driven dust are ONE pre-rendered tile each, laid as a pattern with a scrolling offset. A frame of
//     rain is one fillRect, not a particle system. The tiles are built once per kind and zoom band and kept.
//   - The wet ground, the cold light and the flat grey are single fills, and where the view straddles two regions they
//     are one linear gradient across the screen rather than three rectangles.
//   - The fog's shape, the high water and the lean on the trees live in the kept ground (public/map-base.js), so they
//     cost nothing on a frame that only moves people. The fog's veil is one drawImage whose alpha is the morning's.

// Relative, not '/curve.js' as the page's other modules write it: the same file under the same URL in the browser, and
// importable by the tests, which read this file directly.
import { curveThrough } from './curve.js';

export const KINDS = Object.freeze(['fair', 'rain', 'norther', 'storm', 'fog']);
export const REGIONS = Object.freeze(['west', 'centre', 'east']);

/**
 * How wide the hand-over between two weather regions is, in map miles.
 *
 * "Three different weathers on one map must not look like three rectangles" (owner, 2026-09-20). A region boundary is a
 * line on a map and nothing in the sky, so the country either side of it is mixed over this band: at the line itself the
 * two are half and half. Eighteen miles is about a day's travel and a twentieth of the map's width - wide enough that the
 * Host, looking at four hundred miles, sees rain thin out rather than stop, and narrow enough that a family, looking at
 * four, is in one weather.
 */
export const BLEND_MILES = 18;
/**
 * How long a new kind of day takes to come up, in minutes of 1835. A norther's wind chopped round in an hour - Almonte's
 * "A strong north wind commenced at nine at night" - and rain arrives over a morning. Ninety minutes is the compromise,
 * and it is what `since` is in the contract for.
 * ceiling: one fade for all five kinds. A norther arriving faster than rain is the way out, if the difference is missed.
 */
export const FADE_MINUTES = 90;

const clamp01 = value => Math.max(0, Math.min(1, value));
/** Smooth between 0 and 1 over [edge0, edge1], flat at both ends: the hand-over between regions, with no crease at the line. */
export function smoothStep(edge0, edge1, value) {
  if (edge0 === edge1) return value < edge0 ? 0 : 1;
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * How much of each region's weather is felt at a point `x` miles across the map. The three always sum to 1. Away from
 * both cut lines one region has all of it; at a cut line the two either side have half each.
 */
export function regionWeights(weather, x) {
  const westOf = weather?.bounds?.westOf, eastOf = weather?.bounds?.eastOf;
  if (!Number.isFinite(westOf) || !Number.isFinite(eastOf) || !Number.isFinite(x)) return { west: 0, centre: 1, east: 0 };
  const half = BLEND_MILES / 2;
  // `west` fades out across the first line, `east` fades in across the second, and the centre is whatever is left over.
  const west = 1 - smoothStep(westOf - half, westOf + half, x);
  const east = smoothStep(eastOf - half, eastOf + half, x);
  // Two lines closer together than the blend would overlap and give more than one; share what is left rather than clip.
  const over = west + east;
  if (over > 1) return { west: west / over, centre: 0, east: east / over };
  return { west, centre: 1 - over, east };
}

/** 0 while the kind is still arriving, 1 once it is fully up. Missing `since` (an old class, a written-in day) is fully up. */
export function sinceFade(region, minute) {
  if (!Number.isFinite(region?.since) || !Number.isFinite(minute)) return 1;
  return clamp01((minute - region.since) / FADE_MINUTES);
}

/**
 * How much fog is left at this hour. The record is exact about this and it is the one thing fog does over a morning:
 * Gray at San Felipe, 18 February 1836 - "this morning, like yesterday, was very foggy. Cleared off about 9 o'clock" -
 * and Bowie at Concepción, 28 October 1835, whose "heavy, dense fog" rose about 8 a.m. Full before seven, gone by ten,
 * and nothing in the afternoon.
 */
export const FOG_HOLDS = 7, FOG_GONE = 9.5;
/** `minute` is counted from a midnight (public/light.js `dayMinute`): a class's own minute counts from six in the morning. */
export function fogFade(minute) {
  if (!Number.isFinite(minute)) return 0;
  const hour = ((minute % 1440) + 1440) % 1440 / 60;
  if (hour >= FOG_GONE) return 0;
  if (hour <= FOG_HOLDS) return 1;
  return 1 - smoothStep(FOG_HOLDS, FOG_GONE, hour);
}

/** The screen vector a wind blows along: `from` is the bearing it comes from, clockwise from north, and north is up. */
export function windVector(wind) {
  const from = Number.isFinite(wind?.from) ? wind.from : 0;
  return { x: -Math.sin(from), y: Math.cos(from) };
}

/**
 * Everything the drawing needs at one point of the map, as weights from 0 to 1, with the three regions mixed and each
 * kind faded in from its `since`. Nothing here is a kind: a point between a raining region and a fair one is part rain,
 * which is what keeps the boundary from being a rectangle.
 *
 * `rain` and `storm` are how hard it is falling; `norther` how hard it blows; `fog` how thick the veil is before the
 * drawing thins it for the hour; `water` how high the rivers run; `wind` the screen vector to drive things along, its
 * length the force; `flat` how far the light has gone flat and grey; `cold` how far it has gone thin and blue.
 */
export function weatherMix(weather, x, minute, { fade = true } = {}) {
  const mix = { rain: 0, storm: 0, norther: 0, fog: 0, water: 0, wind: { x: 0, y: 0 }, flat: 0, cold: 0 };
  if (!weather?.regions) return mix;
  const weights = regionWeights(weather, x);
  for (const name of REGIONS) {
    const weight = weights[name], region = weather.regions[name];
    if (!(weight > 0) || !region) continue;
    // The water level is the state of the rivers, not of the sky: it is already days old by the time it matters and it
    // does not fade in with today's kind.
    mix.water += weight * clamp01(region.water || 0);
    // `fade: false` is for anything drawn into the KEPT ground, which is redrawn only when `weatherGroundKey` moves and
    // that key deliberately leaves `since` out. A fade in the ground would be drawn once, at the strength of the one
    // frame that drew it, and then stand there stale for the rest of the day - which is exactly what the ground audit
    // caught on 2026-09-20 (`window.__groundAudit`, scripts/farm-browser-proof.mjs), a whole-screen difference falling
    // tick by tick as the day came up. What fades is drawn on the page's own canvas, every frame.
    const up = weight * (fade ? sinceFade(region, minute) : 1);
    if (!(up > 0)) continue;
    const force = clamp01(region.wind?.force ?? (region.kind === 'norther' ? 1 : 0));
    const vector = windVector(region.wind);
    mix.wind.x += vector.x * force * up; mix.wind.y += vector.y * force * up;
    if (region.kind === 'rain') { mix.rain += up; mix.flat += up; }
    else if (region.kind === 'storm') { mix.storm += up; mix.rain += up; mix.flat += up; }
    else if (region.kind === 'norther') {
      mix.norther += up; mix.cold += up;
      // A norther's first day may carry its rain with it, and the record has one: 20 November 1835 at Béxar, Maverick's
      // "Thermometer 42° with rain and wind" (sim/weather.mjs `wet`, `FIC-GONZ-132`). Drawn as both at once - the driven
      // dust and the lean, with rain falling through them and the light half out - because that is what it was. Every
      // other day of a norther is clear, which is the record's own insistence (§3.3).
      if (region.wet) { mix.rain += up * 0.8; mix.flat += up * 0.55; }
    } else if (region.kind === 'fog') mix.fog += up;
  }
  return mix;
}

/**
 * How far a tree or a tuft leans, as the shear a drawing applies about its own base: 0 upright, positive leaning the way
 * the wind blows. Only the across-the-screen part of the wind bends anything - a wind blowing straight down the screen
 * out of the north is coming at the viewer and leans nothing sideways - so a norther, which is exactly that, is given
 * the lean its force earns anyway, out of the north and towards the reader.
 *
 * ceiling: one lean for the whole view, fixed while the ground is kept, so the trees hold a steady bend rather than
 * working in the gusts. Swaying trees drawn on each frame over the kept ground is the way out (public/app.js's own
 * ceiling on the oaks' wind says the same).
 */
export const MAX_LEAN = 0.44, LEAN_STEP = 0.18;
// The shear is now the LESSER wind's alone. Astra's gale poses landed on 2026-09-21
// (docs/ART_DELIVERY_2026-09-21-WEATHER-NORTHER.md) and a hard norther is drawn with them instead (`galePose` below); a
// storm, a rainy blow and the light air of a fair day still bend the library's own upright sprite about its foot, which
// is what the stand-in proved a wind has to do to be seen at all.
export function windLean(mix) {
  const force = Math.hypot(mix.wind.x, mix.wind.y);
  if (!(force > 0.02)) return 0;
  // Sideways where there is a sideways component; otherwise - and a norther is exactly that, blowing straight into the
  // page - a lean off to the right anyway. A tree on this map is drawn as an upright figure seen from the side, so a
  // lean across the page is the only bend that can read at all, and a norther that bent nothing would be a norther a
  // student could not see. `ceiling:` the lean is across the page where the wind is into it; a canopy pressed down and
  // foreshortened would be truer, and wants tree art drawn from above.
  const across = Math.abs(mix.wind.x) > 0.12 ? mix.wind.x : (mix.wind.y > 0 ? 0.85 : -0.85);
  // In steps, which the eye does not tell from a slide: the light air of a fair day bends nothing, and the wind going round a little from one
  // day to the next does not have the whole map drawn again (`weatherGroundKey`).
  return Math.round(clamp01(force) * MAX_LEAN * Math.max(-1, Math.min(1, across)) / LEAN_STEP) * LEAN_STEP;
}

/**
 * The painted gale, and where it takes over from the shear.
 *
 * Astra delivered five silhouettes of the country in a hard north wind on 2026-09-21: three trees driven over, a
 * flattened grass tuft and low streaming smoke (docs/ART_DELIVERY_2026-09-21-WEATHER-NORTHER.md). They are painted at one
 * strength - a gale, not a range of winds - so they are used where the wind IS that, and nowhere else. The delivery note
 * is explicit about it: "the renderer to choose the authored gale pose while continuing to derive local wind strength and
 * residual motion from simulation state."
 *
 * `galeForce` is the smaller of two things, and both have to be true for a pose that was painted for a norther:
 *   - how far the norther has arrived at this point (`mix.norther`, which is the region's weight times its fade, so a
 *     day coming up over an hour and a half comes up in the trees too, and a point half-way across the eighteen-mile
 *     blend counts half);
 *   - how hard the wind is blowing there (the mix's own vector, which a storm can raise as high as 0.7).
 * A storm is therefore never a gale, however hard it blows, because no norther is arriving: a tree driven flat under a
 * black sky and falling rain would be the wrong picture, and the lean the storm already gets is the right one.
 *
 * `GALE` sits below the 0.7 the east of the country blows in a norther (sim/weather.mjs: 1 in the west and centre, 0.7
 * in the east) and above what half a blend or half a fade can reach, so the whole of a norther's country takes the pose
 * and its edges hand back to the shear. The number is the game's own: `FIC-GONZ-201`.
 */
export const GALE = 0.62;
export function galeForce(mix) {
  return Math.min(clamp01(mix?.norther || 0), Math.hypot(mix?.wind?.x || 0, mix?.wind?.y || 0));
}
export function inGale(mix) { return galeForce(mix) >= GALE; }
/**
 * stand-in: docs/ART_REQUESTS.md, "Claude-drawn stand-ins (replace with Astra's)" - request 2026-09-20 - the country in a
 * norther, remaining marks. Astra painted gale poses for every standing tree of both colony sheets and every biome-tree size,
 * and the scrub and prickly pear (2026-10-07/08, `<upright>-gale-1`; docs/ART_DELIVERY_2026-10-07-CONIFER-GALE.md and
 * the deliveries after it), then the regional species, the colony hardwoods, the cottonwood and the sapling (2026-10-11). The
 * few marks the map scatters that she has not yet done keep the pose Claude made on 2026-09-28 by bending her own upright
 * painting (scripts/claude-art/areas/land-gale.mjs): `<upright>-wind` in the Claude library. A sheet that has not loaded
 * draws nothing, `drawSprite` returns 0, and every caller falls back to the sheared upright as before.
 */
const CLAUDE_GALE = Object.fromEntries(['marsh-cordgrass', 'dune-grass', 'thicket-thorn-1', 'thicket-thorn-2', 'palmetto', 'yucca']
  .map(upright => [upright, `${upright}-wind`]));
/**
 * The authored pose for an upright sprite: Astra's where she has painted one (the kept ground uses her first gale pose; her
 * clips are there for close animated views), and, behind them, Claude's for the rest the map scatters (above). A sprite with
 * neither keeps the shear at every strength of wind.
 *
 * The names collide with four one-frame `*-wind` CLIPS that predate the delivery and hold the upright sprite swaying
 * (public/assets/frontier-v1/animation.json). Frames and clips are separate tables in public/art.js, so `drawSprite`
 * takes the painted gale and `drawClip` the old sway; every caller here means the frame.
 */
export const GALE_POSES = Object.freeze({
  'tree-water-oak': 'tree-water-oak-gale-1',
  'tree-bur-oak': 'tree-bur-oak-gale-1',
  'tree-white-oak': 'tree-white-oak-gale-1',
  'tree-texas-oak': 'tree-texas-oak-gale-1',
  'tree-hickory': 'tree-hickory-gale-1',
  'tree-walnut': 'tree-walnut-gale-1',
  'tree-ash': 'tree-ash-gale-1',
  // Distinct regional species, 2026-10-11.
  'tree-anacua': 'tree-anacua-gale-1',
  'tree-texas-ebony': 'tree-texas-ebony-gale-1',
  'tree-water-tupelo': 'tree-water-tupelo-gale-1',
  'tree-cedar-elm': 'tree-cedar-elm-gale-1',
  'tree-black-willow': 'tree-black-willow-gale-1',
  'tree-black-willow-pole': 'tree-black-willow-pole-gale-1',
  // Final generic nature trees, 2026-10-11.
  cottonwood: 'cottonwood-gale-1',
  sapling: 'sapling-gale-1',
  // `weather-norther`, 2026-09-21.
  'oak-broad': 'oak-broad-wind',
  'oak-spreading': 'oak-spreading-wind',
  pecan: 'pecan-wind',
  'grass-tuft': 'grass-tuft-wind',
  // `biome-ground-bexar` the same day carried two more of exactly the same kind - "two cane clumps and a wind pose, tall
  // prairie grass and a wind pose" - so the canebrake and the tallgrass prairie go over in a norther with everything else.
  'grass-tall': 'grass-tall-wind',
  'cane-1': 'cane-wind',
  'cane-2': 'cane-wind',
  // Conifer gale poses at all three delivered sizes, 2026-10-07.
  'pine-loblolly-pole': 'pine-loblolly-pole-gale-1',
  'cedar-pole': 'cedar-pole-gale-1',
  'pine-loblolly-log': 'pine-loblolly-log-gale-1',
  'cedar-log': 'cedar-log-gale-1',
  'pine-loblolly-large': 'pine-loblolly-large-gale-1',
  'cedar-large': 'cedar-large-gale-1',
  // Remaining trees-colonies-1 hardwoods, all sizes, 2026-10-07.
  'mesquite-pole': 'mesquite-pole-gale-1',
  'live-oak-pole': 'live-oak-pole-gale-1',
  'elm-pole': 'elm-pole-gale-1',
  'mesquite-log': 'mesquite-log-gale-1',
  'live-oak-log': 'live-oak-log-gale-1',
  'elm-log': 'elm-log-gale-1',
  'mesquite-large': 'mesquite-large-gale-1',
  'live-oak-large': 'live-oak-large-gale-1',
  'elm-large': 'elm-large-gale-1',
  // Post oak and blackjack gale poses at all sizes, 2026-10-07.
  'post-oak-pole': 'post-oak-pole-gale-1',
  'blackjack-pole': 'blackjack-pole-gale-1',
  'post-oak-log': 'post-oak-log-gale-1',
  'blackjack-log': 'blackjack-log-gale-1',
  'post-oak-large': 'post-oak-large-gale-1',
  'blackjack-large': 'blackjack-large-gale-1',
  // Final second-sheet hardwood gale poses, 2026-10-07.
  'pecan-pole': 'pecan-pole-gale-1',
  'hackberry-pole': 'hackberry-pole-gale-1',
  'sweetgum-pole': 'sweetgum-pole-gale-1',
  'pecan-log': 'pecan-log-gale-1',
  'hackberry-log': 'hackberry-log-gale-1',
  'sweetgum-log': 'sweetgum-log-gale-1',
  'pecan-large': 'pecan-large-gale-1',
  'hackberry-large': 'hackberry-large-gale-1',
  'sweetgum-large': 'sweetgum-large-gale-1',
  // All thirteen delivered biome-tree sizes, 2026-10-08.
  'pine-shortleaf-pole': 'pine-shortleaf-pole-gale-1',
  'pine-shortleaf-log': 'pine-shortleaf-log-gale-1',
  'pine-shortleaf-large': 'pine-shortleaf-large-gale-1',
  'pine-longleaf-pole': 'pine-longleaf-pole-gale-1',
  'palm-sabal-pole': 'palm-sabal-pole-gale-1',
  'cypress-bald-pole': 'cypress-bald-pole-gale-1',
  'pine-longleaf-log': 'pine-longleaf-log-gale-1',
  'palm-sabal-log': 'palm-sabal-log-gale-1',
  'cypress-bald-log': 'cypress-bald-log-gale-1',
  'pine-longleaf-large': 'pine-longleaf-large-gale-1',
  'palm-sabal-large': 'palm-sabal-large-gale-1',
  'cypress-bald-large': 'cypress-bald-large-gale-1',
  'magnolia-log': 'magnolia-log-gale-1',
  'beech-log': 'beech-log-gale-1',
  'magnolia-large': 'magnolia-large-gale-1',
  'beech-large': 'beech-large-gale-1',
  // Basic ground-cover gale poses. The kept ground uses pose one; clips are
  // available for animated close views. Her `reeds-gale-1` is not bound: reeds are not in the scatter (only a battle's marsh
  // draws them, with their sway clip), and a pose for a sprite nothing scatters is a dead entry (tests/art-library.test.mjs).
  scrub: 'scrub-gale-1',
  'prickly-pear': 'prickly-pear-gale-1',
  // Claude's stand-ins for the marks Astra has not painted a gale pose for yet.
  ...CLAUDE_GALE,
});
/** The gale pose to draw this sprite as, or null to draw it upright and sheared by `windLean`. */
export function galePose(sprite, mix) {
  return inGale(mix) ? (GALE_POSES[sprite] || null) : null;
}
/** Draw an authored gale without double shear; unloaded art keeps the same upright identity and its wind lean. */
export function drawWeatherTree(ctx, sprite, x, y, height, mix, drawSprite) {
  const pose = galePose(sprite, mix);
  if (pose && drawSprite(ctx, pose, x, y, height)) return true;
  return Boolean(drawSprite(ctx, sprite, x, y, height, { lean: mix ? windLean(mix) : 0 }));
}
/** The smoke of a fire in a hard norther: lying flat and streaming, rather than rising. */
export const GALE_SMOKE = 'smoke-streaming';

/**
 * What of the weather is drawn into the kept ground, as one string: the high water on the rivers, the lean on the trees
 * and the fog's shape. The ground is drawn again when this changes (public/map-base.js `groundInputs`), so a day that
 * turns redraws it once and a day that holds costs nothing.
 *
 * Quantised deliberately, and what is drawn is quantised with it (`waterStep`, `LEAN_STEP`).
 *
 * And only what shows: until 2026-12-31 it held every region's kind and wind, so the ground was drawn again each morning of the
 * winter because the light air had gone round, or because it rained two hundred miles off: about a second's stop on a slow computer.
 * `left` to `right` is the country in the view, in miles; without them, all of it. The rain itself and the wet earth are the page's, every frame.
 */
export function weatherGroundKey(weather, left = -Infinity, right = Infinity) {
  if (!weather?.regions) return '';
  const westOf = weather.bounds?.westOf ?? 0, eastOf = weather.bounds?.eastOf ?? 0, half = BLEND_MILES / 2;
  const reaches = { west: left < westOf + half, centre: right > westOf - half && left < eastOf + half, east: right > eastOf - half };
  const parts = REGIONS.map(name => {
    const region = weather.regions[name];
    if (!region || !reaches[name]) return '';
    const high = Math.round(waterStep(clamp01(region.water || 0)) * 100);
    const vector = windVector(region.wind), force = clamp01(region.wind?.force ?? (region.kind === 'norther' ? 1 : 0));
    const mix = { norther: region.kind === 'norther' ? 1 : 0, wind: { x: vector.x * force, y: vector.y * force } };
    const lean = Math.round(windLean(mix) / LEAN_STEP), air = `${lean || ''}${inGale(mix) ? 'g' : ''}${region.kind === 'fog' ? 'f' : ''}`;
    return air || high ? `${air}:${high || ''}` : '';
  });
  return parts.some(Boolean) ? [Math.round(westOf), Math.round(eastOf), ...parts].join('|') : '';
}

/** Whether there is anything at all to draw: a fair, dry day is not drawn, and costs nothing. */
export function weatherShown(weather) {
  if (!weather?.regions) return false;
  return REGIONS.some(name => {
    const region = weather.regions[name];
    return region && (region.kind !== 'fair' || (region.water || 0) > WATER_HIGH * 0.75 || (region.wind?.force || 0) > 0.2);
  });
}

/**
 * The view cut into spans across the screen, each with the weather at its middle. One span wherever the view is in one
 * weather - which is every student's view, a few miles across a region a hundred and thirty miles wide - and up to
 * `most` where it straddles a boundary, which is the Host looking at the whole country. This is what keeps a pattern
 * that cannot be masked cheaply from costing a full-screen composite: it is laid down once, not per pixel.
 */
export function weatherSpans(weather, minute, leftMiles, rightMiles, width, most = 12, options) {
  const left = weatherMix(weather, leftMiles, minute, options), right = weatherMix(weather, rightMiles, minute, options);
  const same = ['rain', 'storm', 'norther', 'fog', 'water', 'flat', 'cold'].every(key => Math.abs(left[key] - right[key]) < 0.02)
    && Math.abs(left.wind.x - right.wind.x) < 0.05 && Math.abs(left.wind.y - right.wind.y) < 0.05;
  if (same) return [{ x: 0, width, mix: left }];
  const spans = [];
  for (let i = 0; i < most; i++) {
    const at = leftMiles + (rightMiles - leftMiles) * ((i + 0.5) / most);
    spans.push({ x: width * i / most, width: width / most + 1, mix: weatherMix(weather, at, minute, options) });
  }
  return spans;
}

// ------------------------------------------------------------------------------------------------ the tiles
//
// Rain, and the dust a norther drives, are pre-rendered once into a small square and laid down as a repeating pattern
// with an offset that scrolls. A full screen of rain is then one fillRect a frame instead of a thousand strokes, which
// is the difference between this being affordable on a school Chromebook and not (docs/PERFORMANCE_RENDER.md).
//
// Each streak is drawn nine times, once in each neighbouring copy of the tile, so one crossing an edge comes back in on
// the other side and the tile joins itself seamlessly however far it has scrolled.

// How big one tile of falling weather is. It was 128, and at a county's zoom a norther's dozen leaves repeated visibly
// across the screen as wallpaper (seen 2026-09-20). Bigger costs nothing a frame - the fill is the same - only a little
// more to build each tile once and a little more memory; each depth is also rolled from its own salt below, so the three
// layers never line up into one pattern.
const TILE = 192;
const tiles = new Map();
/** A number in [0, 1) fixed by two integers: the tiles are the same every time they are built. */
const roll = (n, salt) => {
  let v = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(salt + 1, 0xc2b2ae35);
  v = Math.imul(v ^ (v >>> 13), 0x27d4eb2f);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
};

/**
 * How near the falling rain is drawn, as a band of the zoom: a student watching one family from a few rods sees long,
 * fat, fast streaks close to their eye; the Host looking at four hundred miles sees fine ones. Three bands rather than a
 * continuous size, so the tiles are built once each and kept.
 */
export function zoomBand(scale) { return scale >= 160 ? 2 : scale >= 12 ? 1 : 0; }

/**
 * How much harder the LIGHT has to work the further back the camera is.
 *
 * Falling rain is drawn in the air, at a size the eye can see, and from four hundred miles away there is no size at
 * which a raindrop reads: the Host's map showed a faint scatter of specks and almost no weather at all (seen
 * 2026-09-20). What does read from that far is what a rain cloud does to the country under it - the colour out of it,
 * the ground darker, the rivers brown - so the washes are laid on harder as the camera pulls back and settle to their
 * own strength by the time a county fills the screen.
 */
export const farEmphasis = scale => 1 + 0.6 * (1 - smoothStep(4, 44, scale || 0));

/** How many ways the wind may be baked into a tile: a norther and a squall are different tiles, a degree of wind is not. */
export const WIND_STEPS = 16;
export function windStep(wind) {
  const angle = Math.atan2(wind.x, wind.y);
  return ((Math.round(angle / (Math.PI * 2) * WIND_STEPS) % WIND_STEPS) + WIND_STEPS) % WIND_STEPS;
}
/**
 * One tile of falling weather, with the wind's direction and the layer's depth ALREADY DRAWN INTO IT.
 *
 * Why baked, rather than turned where it is laid down: a pattern carrying a rotation and a scale cannot be tiled by the
 * fast path, and three full-screen fills of one a frame cost more than everything else on the map put together -
 * measured 2026-09-20, a storm over Gonzales took the frame from 14 ms to 64 and the drawing loop fell to six frames a
 * second. Baked, the fill is a plain repeat at a whole-pixel offset, which is the path a browser is quick at. The cost
 * is a handful more small pictures, built once each: a day has one wind, so a class builds three or six of these.
 */
const TILE_CAP = 48;
function tileFor(kind, band, dir, spread) {
  const key = `${kind}:${band}:${dir}:${spread}`;
  const kept = tiles.get(key);
  if (kept) { tiles.delete(key); tiles.set(key, kept); return kept; }
  const canvas = typeof document === 'undefined' ? null : document.createElement('canvas');
  if (!canvas) return null;
  canvas.width = TILE; canvas.height = TILE;
  const ctx = canvas.getContext('2d');
  // The way the wind drives, on the screen. Everything below is drawn along it.
  const angle = dir / WIND_STEPS * Math.PI * 2;
  const vx = Math.sin(angle), vy = Math.cos(angle);
  // Across the wind, for the curve of a whipped leaf.
  const ax = -vy, ay = vx;
  // A layer further off is drawn smaller and sparser in its own tile, instead of by scaling the pattern.
  const size = [1, 0.62, 0.4][spread] ?? 1, thin = [1, 0.8, 0.62][spread] ?? 1;
  // Each depth rolled from its own salt, so three layers of the same weather are three different scatters rather than
  // one pattern laid three times at three offsets.
  const salt = spread * 37;
  const streak = (x, y, length, drift, curved) => {
    // Nine copies, one into each neighbouring tile, so a streak crossing an edge comes back in on the other side and
    // the tile joins itself however far it has scrolled.
    const reach = length + Math.abs(drift) + 4;
    for (let wy = -1; wy <= 1; wy++) for (let wx = -1; wx <= 1; wx++) {
      const px = x + wx * TILE, py = y + wy * TILE;
      if (px < -reach || px > TILE + reach || py < -reach || py > TILE + reach) continue;
      ctx.beginPath(); ctx.moveTo(px, py);
      if (curved) ctx.quadraticCurveTo(px + vx * length * 0.6 + ax * drift, py + vy * length * 0.6 + ay * drift, px + vx * length + ax * drift * 0.4, py + vy * length + ay * drift * 0.4);
      else ctx.lineTo(px + vx * length, py + vy * length);
      ctx.stroke();
    }
  };
  ctx.lineCap = 'round';
  if (kind === 'rain' || kind === 'storm') {
    const count = Math.round((kind === 'storm' ? 92 : 56) * thin);
    const long = [5, 9, 15][band] * (kind === 'storm' ? 1.45 : 1) * size;
    const wide = [0.7, 0.9, 1.3][band] * (kind === 'storm' ? 1.3 : 1) * Math.max(0.55, size);
    for (let i = 0; i < count; i++) {
      // A drop near the front of the eye is brighter and longer than one further off; the mix of the two is what makes
      // a flat pattern read as falling through depth.
      const near = roll(i, 4 + salt);
      ctx.strokeStyle = near > 0.72 ? 'rgba(226,238,246,.85)' : near > 0.4 ? 'rgba(206,222,234,.55)' : 'rgba(186,204,218,.34)';
      ctx.lineWidth = wide * (0.6 + near * 0.9);
      streak(roll(i, 1 + salt) * TILE, roll(i, 2 + salt) * TILE, long * (0.6 + roll(i, 3 + salt) * 0.8), 0, false);
    }
  } else if (kind === 'norther') {
    // Not rain: a norther's sky is clear (Almonte, every morning of the siege). What streams is what the wind has
    // picked up off the prairie - dust, and the last of the leaves,
    // dry and brown, not drops. Sparse on purpose: drawn as thick as rain it read as sleet, and the one thing the record will not have is
    // a norther that looks wet (seen 2026-09-20). What carries it is the lean on the country and a few things going
    // past fast, not a curtain.
    // Gusts of dust, soft and tan, and dead leaves turning over in them, no longer than a leaf (2026-12-29). The thick bent commas they
    // were until then read as scratches on the glass; hair-thin threads, tried next, read as rain, the one thing it must not be.
    const gusts = [3, 4, 5][band];
    for (let i = 0; i < gusts; i++) {
      const x = roll(i, 21 + salt) * TILE, y = roll(i, 22 + salt) * TILE, long = TILE * (0.13 + 0.13 * roll(i, 23 + salt)), wide = long * (0.2 + 0.14 * roll(i, 24 + salt));
      for (let wy = -1; wy <= 1; wy++) for (let wx = -1; wx <= 1; wx++) {
        ctx.save(); ctx.translate(x + wx * TILE, y + wy * TILE); ctx.rotate(Math.atan2(vy, vx)); ctx.scale(1, wide / long);
        const puff = ctx.createRadialGradient(0, 0, 0, 0, 0, long);
        puff.addColorStop(0, 'rgba(205,180,132,.2)'); puff.addColorStop(0.5, 'rgba(205,180,132,.1)'); puff.addColorStop(1, 'rgba(205,180,132,0)');
        ctx.fillStyle = puff; ctx.beginPath(); ctx.arc(0, 0, long, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
    const count = Math.max(4, Math.round([7, 9, 11][band] * thin));
    for (let i = 0; i < count; i++) {
      ctx.strokeStyle = roll(i, 14 + salt) > 0.5 ? 'rgba(134,99,48,.72)' : 'rgba(168,132,72,.6)';
      ctx.lineWidth = Math.max(0.7, [1.1, 1.7, 2.4][band] * Math.max(0.6, size));
      const length = [2.2, 4, 6][band] * size * (0.7 + roll(i, 13 + salt) * 0.6);
      streak(roll(i, 11 + salt) * TILE, roll(i, 12 + salt) * TILE, length, (roll(i, 15 + salt) - 0.5) * length * 2.2, true);
    }
  }
  const made = { canvas, pattern: ctx.createPattern(canvas, 'repeat'), vx, vy };
  tiles.set(key, made);
  // A class only ever has a handful of these; the cap is against a run that walks every wind and every zoom.
  if (tiles.size > TILE_CAP) tiles.delete(tiles.keys().next().value);
  return made;
}
/** Every tile built so far, for a proof to count: the whole falling weather is this many small pictures and no more. */
export function tilesBuilt() { return [...tiles.keys()]; }

/**
 * One layer of falling weather, laid down over a span of the screen. `alpha` is how hard it falls, `speed` how fast it
 * scrolls in pixels a second, `wind` which way, and `spread` which of the three depths it is.
 *
 * One fillRect with a plain repeating pattern at a whole-pixel offset. The wind and the size are in the tile, so
 * nothing here rotates or scales anything (`tileFor`).
 */
function layFalling(ctx, kind, band, span, { alpha, speed, wind, time, spread = 0 }) {
  if (!(alpha > 0.01)) return 0;
  const tile = tileFor(kind, band, windStep(wind), spread);
  if (!tile?.pattern) return 0;
  // Slid along the wind by the clock, wrapped to the tile so the offset stays small and the pattern stays seamless.
  const travel = (time / 1000) * speed;
  const dx = Math.round(tile.vx * travel) % TILE, dy = Math.round(tile.vy * travel) % TILE;
  const was = ctx.globalAlpha;
  ctx.globalAlpha = was * alpha;
  ctx.translate(dx, dy);
  ctx.fillStyle = tile.pattern;
  ctx.fillRect(span.x - dx, -dy, span.width, ctx.canvas.height);
  ctx.translate(-dx, -dy);
  ctx.globalAlpha = was;
  return 1;
}

/**
 * A flat wash across the whole view, its strength read from each span's own weather.
 *
 * One fill for a view in one weather. Across a boundary it is still one fill, as a gradient with a stop at each span
 * rather than a rectangle each: the wet ground under a rain cloud is a wash of some strength everywhere, and filling the
 * spans one at a time left twelve visible vertical seams down the Host's map (seen 2026-09-20, the first shots).
 */
export function washAcross(ctx, spans, [r, g, b], alphaOf) {
  const height = ctx.canvas.height, width = ctx.canvas.width;
  if (spans.length === 1) {
    const alpha = alphaOf(spans[0].mix);
    if (!(alpha > 0.004)) return 0;
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
    ctx.fillRect(spans[0].x, 0, spans[0].width, height);
    return 1;
  }
  let most = 0;
  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  spans.forEach((span, i) => {
    const alpha = Math.max(0, alphaOf(span.mix));
    most = Math.max(most, alpha);
    // A stop at each span's middle, and the first and last carried out to the edges of the view.
    if (i === 0) gradient.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
    gradient.addColorStop(Math.min(1, (span.x + span.width / 2) / width), `rgba(${r},${g},${b},${alpha})`);
    if (i === spans.length - 1) gradient.addColorStop(1, `rgba(${r},${g},${b},${alpha})`);
  });
  if (!(most > 0.004)) return 0;
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  return 1;
}

// ------------------------------------------------------------------------------------------------ what is drawn, and where
//
// Three passes, in the order the page draws them, and the order matters:
//
//   1. `drawWeatherGround` goes into the KEPT ground, under everything: the high water on the rivers and the wet, dark
//      earth under rain. It costs nothing on a frame that only moves people.
//   2. `drawWeatherVeil` goes on the page's own canvas after the ground and BEFORE the figures, the houses, the markers
//      and the names: the fog, and the shadow a rain cloud lays on the country. Nothing a student is entitled to see is
//      ever under it.
//   3. `drawWeatherAir` goes over everything: the rain itself falling in front of the reader, the dust a norther drives,
//      the lightning of a distant storm, and the colour the light has gone.

/**
 * The high water, into the kept ground. `courses` are the water courses already drawn, in screen points with the width
 * each was drawn at; `waterAt(point)` gives the level there, 0 to 1.
 *
 * docs/WEATHER.md §10.4: the rivers rise when it rains and fall back over days, and that is what makes a ford hard and a
 * wagon bog. Drawn as three things a reader can tell apart without a word: the low ground along the bank darkened and
 * wet, because Gray's approach to the Trinity was "a boggy, miry, nasty prairie... subject to overflow when the river is
 * high"; the channel itself run fuller, over its own banks; and the water gone brown, because a river in flood carries
 * the country down with it - Harris on the Trinity, "Drift wood covered the water as far as we could see".
 */
export const WATER_HIGH = 0.3, WATER_SHUT = 0.85;
/**
 * The level the rivers are drawn at, in six steps: they rise and fall every day of a wet winter, and drawn to the hundredth each day had the whole map
 * drawn again for a difference nobody could see. The lowest begins where a wade
 * starts to cost, and the top one where the fords are shut, so that is still read at a glance.
 */
const WATER_STEPS = [[WATER_SHUT, .95], [.77, .82], [.66, .71], [.52, .59], [.4, .46], [WATER_HIGH, .35]];
export const waterStep = water => WATER_STEPS.find(([from]) => water >= from)?.[1] || 0;
/** The river in flood: its dark silty edge, its muddy olive body, the light ripples of the current on it, and the dark drift once it is over its banks. */
export const FLOOD = Object.freeze({ bank: '#3f5d3c', body: '#526d47', sheen: '#6f8a63', ripple: '#c5d1b9', drift: '#3a3226', foam: '#d3e2d6' });
/**
 * The curve `curveThrough` lays through these points, as a dense line of points: the ripples and the drift are placed on
 * the water as it is drawn, not on the chords between its points, which cut the bends (the first fault of 2026-09-24).
 */
export function curvePoints(points, per = 8) {
  const out = [];
  let at = null;
  const sample = { beginPath() {}, lineTo(x, y) { at = { x, y }; out.push(at); }, moveTo(x, y) { at = { x, y }; out.push(at); },
    bezierCurveTo(ax, ay, bx, by, x, y) {
      for (let n = 1; n <= per; n++) {
        const t = n / per, u = 1 - t;
        out.push({ x: u * u * u * at.x + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * x, y: u * u * u * at.y + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * y });
      }
      at = { x, y };
    } };
  curveThrough(sample, points);
  return out;
}
/**
 * Places along a course in screen points, every `spacing` pixels, each with its direction and a steady index to scatter by:
 * only those on a `width` by `height` screen, and at most `cap` of them. The ripples and the drift on a flood are laid here.
 */
function alongCourse(points, spacing, width, height, visit, cap = 1600) {
  // `next` is how far along the whole course the next place falls; each place's index is its count from the start.
  let count = 0, travelled = 0, next = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
    if (!length) continue;
    for (; next < travelled + length; next += spacing) {
      const d = next - travelled, x = a.x + dx * d / length, y = a.y + dy * d / length;
      if (x > -40 && y > -40 && x < width + 40 && y < height + 40) { visit({ x, y, tx: dx / length, ty: dy / length, index: Math.round(next / spacing) }); if (++count >= cap) return; }
    }
    travelled += length;
  }
}
export function drawHighWater(ctx, courses, waterAt, { body = true } = {}) {
  let drawn = 0, shut = 0;
  for (const course of courses) {
    const water = waterAt(course);
    if (!(water > WATER_HIGH * 0.75)) continue;
    const rise = smoothStep(WATER_HIGH * 0.75, 1, water);
    // Past WATER_SHUT the ford is not to be crossed at all (sim/weather.mjs), and that is the one level of the river a
    // student has to be able to read at a glance, because it is the one that stops them. Over its banks: the channel
    // doubled, the bottoms flooded out to twice again, and drift on the water.
    const over = smoothStep(WATER_SHUT - 0.08, Math.min(1, WATER_SHUT + 0.1), water);
    const points = course.points;
    if (!(points?.length > 1)) continue;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // Along the same curve the water itself is drawn on (public/curve.js, `drawWater`), never the straight chords between its
    // points. Laid as chords, the brown cut every bend: close in, where a river's points are hundreds of pixels apart, it
    // stood off the channel in straight translucent bands across the bends and out over the grass, and read as brown trails
    // over the rivers (owner, 2026-09-24).
    const line = () => curveThrough(ctx, points);
    const was = ctx.globalAlpha;
    // The bottoms: a wide, soft, dark band of soaked ground either side of the channel, and wider again once the river
    // is out of them - Gray's approach to the Trinity, "a boggy, miry, nasty prairie... subject to overflow".
    // Not where the page has laid the water down as one body already (`body` false, public/water-body.js): only what floats on it.
    if (body) {
      ctx.globalAlpha = was * (0.12 + 0.1 * over) * rise;
      ctx.strokeStyle = '#5c6446'; ctx.lineWidth = course.width * (1.8 + rise * .6 + over * 2.3);
      line(); ctx.stroke();
    }
    // The water itself, run fuller and thick with what it is carrying. Wider than the channel was drawn, always: a stroke
    // narrower than the water left a blue core showing through a river in flood (seen 2026-09-20), and a flooded river
    // that shows the ordinary river's blue reads as an ordinary river.
    //
    // Water, never a road (owner, 2026-09-24: "brown trail looking things over the rivers"). It was a tan body (#8a7444)
    // with a lighter tan crown (#a78d53), within a few ΔE of the roads' own dirt (public/landscape-art.js `drawRoad`), so
    // once it lay on the river's curve the whole flooded river read as a wide dirt track. Now: a dark silty bank edge, a
    // body of silty olive - the colour of a flooded Texas river in the bottoms, and far darker than any road - and a sheen
    // with streaks of current running along it, which a road never has. `FLOOD` holds the colours, and
    // tests/water-overdrawn.test.mjs holds them apart from the roads' by ΔE 2000 and lightness.
    // Laid in three, widest and faintest first, so the edge of the water is soft - silt thinning out over the bank - rather
    // than the hard kerb of a band of one colour, which is what a road is.
    const flood = course.width * (1.08 + rise * 0.45 + over * 1.6);
    const canvas = ctx.canvas || { width: Infinity, height: Infinity }, bed = curvePoints(points,16);
    // Water spills into irregular low ground rather than widening into another
    // perfectly parallel road stripe. These continuous margins remain attached to
    // this river; no new watercourse or passability decision is invented here.
    // Whenever it is high, not only over its banks (2026-12-29): a river merely full was one width from end to end, and read as a paved road.
    if (body && rise > .05 && typeof ctx.fill === 'function' && typeof ctx.closePath === 'function') {
      const left=[],right=[];let travelled=0;
      for(let i=0;i<bed.length;i++) {
        const p=bed[i],a=bed[Math.max(0,i-1)],b=bed[Math.min(bed.length-1,i+1)];
        const length=Math.hypot(b.x-a.x,b.y-a.y)||1,tx=(b.x-a.x)/length,ty=(b.y-a.y)/length;
        if(i)travelled+=Math.hypot(p.x-a.x,p.y-a.y);
        for(const [side,edge] of [[-1,left],[1,right]]) {
          const spread=flood*(.62+.13*Math.sin(travelled/Math.max(30,flood*1.3)+side*2)+.07*Math.sin(travelled/Math.max(17,flood*.47)+side*5)+.025*Math.sin(travelled/19+side));
          edge.push({x:p.x-ty*spread*side,y:p.y+tx*spread*side});
        }
      }
      const outline=[...left,...right.reverse()];
      ctx.globalAlpha=was*Math.max(over,Math.min(1,rise*2.4))*.72;ctx.fillStyle=FLOOD.body;ctx.beginPath();
      outline.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();
    }
    if (body) for (const [color, share, alpha] of [[FLOOD.bank, 1.25, 0.45], [FLOOD.body, 1.08, 0.6], [FLOOD.body, 0.8, 0.72 + 0.2 * rise], [FLOOD.sheen, 0.5, 0.3], [FLOOD.sheen, 0.26, 0.3]]) {
      ctx.globalAlpha = was * alpha;
      ctx.strokeStyle = color; ctx.lineWidth = flood * share;
      line(); ctx.stroke();
    }
    // The current: small ripples scattered across the water and bowed downstream - the same mark the river's own water is
    // drawn with (public/landscape-art.js `drawWater`), so a reader already knows it as water. Never a dashed line along
    // the middle, nor any line along it at all: on a dark band that is a painted highway's centre line, and a first try at
    // streaks of current made the flood a paved road with lanes (seen 2026-09-24).
    // Only once the water is wide enough to hold a ripple you can see as one: narrower, a row of them down the middle is a
    // dotted line, and a dotted line on a band is a road's. They come in over 16 to 32 pixels of flood.
    const ripple = Math.max(4, flood * 0.16), shows = smoothStep(16, 32, flood);
    ctx.strokeStyle = FLOOD.ripple; ctx.lineWidth = Math.max(0.7, flood * 0.03);
    if (shows > 0.02) alongCourse(bed, Math.max(9, flood * 0.32), canvas.width, canvas.height, p => {
      const across = Math.sin(p.index * 2.399) * flood * 0.3, x = p.x - p.ty * across, y = p.y + p.tx * across;
      ctx.globalAlpha = was * shows * (body ? 1 : .55) * (0.28 + 0.12 * Math.abs(Math.sin(p.index * 1.7)));
      ctx.beginPath(); ctx.moveTo(x - p.tx * ripple, y - p.ty * ripple);
      ctx.quadraticCurveTo(x + p.ty * ripple * 0.45, y - p.tx * ripple * 0.45, x + p.tx * ripple, y + p.ty * ripple);
      ctx.stroke();
    });
    // Foam and broken water along both edges, never two pieces in line: a road's edge is ruled, a river's is not.
    ctx.strokeStyle = FLOOD.foam; ctx.lineWidth = Math.max(0.7, Math.min(2.4, flood * 0.026));
    if (body && shows > 0.02) alongCourse(bed, Math.max(11, flood * 0.24), canvas.width, canvas.height, p => {
      const n = Math.abs(Math.sin(p.index * 12.9898) * 43758.5453) % 1, side = p.index % 2 ? 1 : -1, across = flood * (0.44 + 0.13 * n) * side, long = flood * (0.05 + 0.1 * n);
      const x = p.x - p.ty * across, y = p.y + p.tx * across;
      ctx.globalAlpha = was * shows * (0.22 + 0.3 * n);
      ctx.beginPath(); ctx.moveTo(x - p.tx * long, y - p.ty * long); ctx.quadraticCurveTo(x - p.ty * long * 0.4 * side, y + p.tx * long * 0.4 * side, x + p.tx * long, y + p.ty * long); ctx.stroke();
    });
    // Drift, once it is over: Harris on the Trinity, "Drift wood covered the water as far as we could see." What says a river
    // is carrying the country away.
    if (over > 0.05) {
      // Scattered across the water and lying with the current, a stick at a time; not a dashed line down the middle.
      const stick = Math.max(3, flood * 0.14);
      ctx.strokeStyle = FLOOD.drift; ctx.lineWidth = Math.max(1, flood * 0.035);
      alongCourse(bed, Math.max(14, flood * 0.7), canvas.width, canvas.height, p => {
        const across = Math.sin(p.index * 4.13) * flood * 0.3, x = p.x - p.ty * across, y = p.y + p.tx * across, turn = Math.sin(p.index * 0.77) * 0.5;
        const tx = p.tx * Math.cos(turn) - p.ty * Math.sin(turn), ty = p.tx * Math.sin(turn) + p.ty * Math.cos(turn);
        ctx.globalAlpha = was * 0.55 * over;
        ctx.beginPath(); ctx.moveTo(x - tx * stick, y - ty * stick); ctx.lineTo(x + tx * stick, y + ty * stick); ctx.stroke();
      });
      shut++;
    }
    ctx.globalAlpha = was;
    drawn++;
  }
  return { drawn, shut };
}

/** Small, bounded screen-space current marks, prepared only when the ground changes.
 * They are presentation data, never simulated water or knowledge of hidden events. */
export function floodCurrentMarks(courses,waterAt,bounds) {
  const marks=[];
  for(const course of courses) {
    const water=waterAt(course);
    if(!Number.isFinite(water)||water<=WATER_HIGH*.75||course.width<12||!(course.points?.length>1))continue;
    const rise=smoothStep(WATER_HIGH*.75,1,water),over=smoothStep(WATER_SHUT-.08,.95,water);
    const width=course.width*(1.08+rise*.45+over*1.6);
    alongCourse(curvePoints(course.points),Math.max(32,width*.8),bounds.width,bounds.height,p=>{
      if(marks.length>=160)return;
      const offset=Math.sin(p.index*2.399)*width*.24;
      marks.push({...p,x:p.x-p.ty*offset,y:p.y+p.tx*offset,width});
    },32);
    if(marks.length>=160)break;
  }
  return marks;
}

/** Motion remains separate from the cached ground; reduced motion holds the water still. */
export function drawFloodCurrent(ctx,marks,time,{still=false}={}) {
  if(still||!marks.length)return 0;
  const base=ctx.globalAlpha ?? 1;
  ctx.save();ctx.strokeStyle='#d0d8b9';ctx.lineCap='round';
  for(const p of marks) {
    const phase=time/1800+p.index*2.17,shift=Math.sin(phase)*Math.min(7,p.width*.12);
    const x=p.x+p.tx*shift,y=p.y+p.ty*shift,r=Math.min(9,p.width*.12);
    ctx.globalAlpha=base*(.08+.14*(.5+.5*Math.cos(phase)));ctx.lineWidth=Math.max(.7,Math.min(1.4,p.width*.025));
    ctx.beginPath();ctx.moveTo(x-p.tx*r,y-p.ty*r);
    ctx.quadraticCurveTo(x+p.ty*r*.45,y-p.tx*r*.45,x+p.tx*r,y+p.ty*r);ctx.stroke();
  }
  ctx.restore();return marks.length;
}

/**
 * The light on moving water (owner, 2026-12-29; docs/LIGHT.md): short bright lines carried down the river, prepared with the kept
 * ground and drawn over it each frame. Down the river is the way its course runs toward the Gulf, south and east, which is how every
 * river on this map runs. ceiling: a bend that turns back north still flows from the course's first point to its last.
 */
export function riverGlints(courses, bounds, cap = 110) {
  const marks = [];
  for (const course of courses) {
    if (course.width < 9 || !(course.points?.length > 1) || marks.length >= cap) continue;
    const a = course.points[0], b = course.points.at(-1), down = b.x - a.x + (b.y - a.y) >= 0 ? 1 : -1, width = course.width, step = Math.max(22, width * .42);
    alongCourse(curvePoints(course.points), step, bounds.width, bounds.height, p => {
      if (marks.length >= cap) return;
      const n = Math.abs(Math.sin(p.index * 12.9898) * 43758.5453) % 1, side = Math.sin(p.index * 2.399) * width * .36;
      marks.push({ x: p.x - p.ty * side, y: p.y + p.tx * side, tx: p.tx * down, ty: p.ty * down, run: step * 1.5, long: Math.min(16, width * (.06 + n * .12)), wide: Math.max(.8, Math.min(2.2, width * .026)), phase: n, rate: .75 + n * .5 });
    }, cap);
  }
  return marks;
}
/** Each line comes up, is carried along and goes under again; four strengths, so four strokes a frame however many there are. */
export function drawRiverGlints(ctx, marks, time, { still = false } = {}) {
  if (still || !marks.length) return 0;
  const lit = [[], [], [], []];
  for (const mark of marks) {
    const t = (time / 4200 * mark.rate + mark.phase * 7) % 1, strength = Math.sin(t * Math.PI);
    if (strength > .12) lit[Math.min(3, Math.floor(strength * 4))].push(mark, t);
  }
  const base = ctx.globalAlpha ?? 1;
  ctx.save(); ctx.strokeStyle = '#e8f4e6'; ctx.lineCap = 'round';
  lit.forEach((group, i) => {
    if (!group.length) return;
    ctx.globalAlpha = base * (.1 + i * .13); ctx.lineWidth = group[0].wide; ctx.beginPath();
    for (let g = 0; g < group.length; g += 2) {
      const m = group[g], d = (group[g + 1] - .5) * m.run, x = m.x + m.tx * d, y = m.y + m.ty * d;
      ctx.moveTo(x - m.tx * m.long, y - m.ty * m.long); ctx.quadraticCurveTo(x - m.ty * m.long * .22, y + m.tx * m.long * .22, x + m.tx * m.long, y + m.ty * m.long);
    }
    ctx.stroke();
  });
  ctx.restore(); return marks.length;
}

/**
 * The wet earth, into the kept ground: rain darkens the ground it falls on, and a country under a rain cloud is a
 * different colour from one in the sun. Laid as a multiply so the grass, the roads and the fields all darken together
 * and keep their own colours, rather than being greyed out under a flat sheet.
 */
export const WET = Object.freeze([150, 163, 174]);
export function drawWetGround(ctx, spans, emphasis = 1) {
  if (!spans.some(span => span.mix.rain > 0.02 || span.mix.storm > 0.02)) return 0;
  const was = ctx.globalCompositeOperation, alpha = ctx.globalAlpha;
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1;
  const drawn = washAcross(ctx, spans, WET, mix => Math.min(0.55, 0.34 * emphasis) * clamp01(mix.rain * 0.7 + mix.storm * 0.3));
  ctx.globalCompositeOperation = was; ctx.globalAlpha = alpha;
  return drawn;
}

/**
 * The fog's own shape, into the kept ground's companion layer: a low veil that lies in the bottoms and along the water,
 * thickest on the river and thinning as the land rises away from it. `courses` are the water courses in screen points.
 *
 * `spans` here must be the FADE-FREE ones (`weatherMix(..., { fade: false })`), because this is baked with the kept
 * ground: the hour's own thinning is applied when the layer is laid down (`drawWeatherVeil`), every frame.
 *
 * Maverick, at Béxar on 6 November 1835, says where fog comes from and it is not the sky: "A great fog this morning,
 * arising by evaporation from the river (spring water)." So it is drawn from the rivers outward. A view with no water in
 * it still gets a thin general haze, because a fog on the bottoms is still in the air on the prairie above them.
 */
export function drawFogShape(ctx, canvas, spans, courses) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const strength = spans.reduce((most, span) => Math.max(most, span.mix.fog), 0);
  if (!(strength > 0.02)) return 0;
  // The general haze first, across the view, so a region that is not in fog has none of it and the two meet smoothly.
  washAcross(ctx, spans, [232, 238, 240], mix => 0.46 * mix.fog);
  // Then the bottoms, banked along the water. Wide soft strokes, brightest at the channel.
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let drawn = 0;
  for (const course of courses) {
    const points = course.points;
    if (!(points?.length > 1)) continue;
    // On the water's own curve, as the high water is (`drawHighWater`).
    const line = () => curveThrough(ctx, points);
    // Banked in three passes rather than a blur: a blur of a whole screen is the one thing here that could not be
    // afforded, and three widening strokes at falling opacity read the same at every zoom.
    for (const [spread, alpha] of [[9, 0.16], [5, 0.2], [2.2, 0.3]]) {
      ctx.globalAlpha = alpha * strength;
      ctx.strokeStyle = '#eef3f4';
      ctx.lineWidth = Math.max(10, course.width * spread);
      line(); ctx.stroke();
    }
    drawn++;
  }
  ctx.globalAlpha = 1;
  return drawn;
}

/**
 * The veil, on the page's own canvas, between the ground and the people: the fog laid down at the strength the hour
 * leaves it, and the shadow a rain cloud puts on the country.
 *
 * `fog` is the layer `drawFogShape` filled. Everything a student may act on - a person, a house, a marker, a name - is
 * drawn after this and at full strength, so the fog is scenery and never hides a fact (VISION.md, fog of war is the
 * server's).
 */
export const FOG_CEILING = 0.55;
export function drawWeatherVeil(ctx, spans, fog, minute, emphasis = 1) {
  const hour = fogFade(minute);
  if (fog && hour > 0.01) {
    const was = ctx.globalAlpha;
    // Capped well below opaque, and under the figures besides: at its very thickest the ground is still read through it.
    ctx.globalAlpha = was * FOG_CEILING * hour;
    ctx.drawImage(fog, 0, 0);
    ctx.globalAlpha = was;
  }
  // A rain cloud's shadow: the light gone flat, the colour out of the country. Under the figures, so a person in the rain
  // is still a person and not a silhouette.
  washAcross(ctx, spans, [93, 106, 114], mix => (0.19 * mix.flat + 0.15 * mix.storm) * emphasis);
}

/**
 * The colour of the light under this weather, across the whole view in one fill so two regions' light meets without a seam. Its own layer since
 * 2026-12-31: laid with the falling rain, over everything, it bleached every name on the map on a wet or a cold day, which the fog was always
 * kept from doing (`drawWeatherVeil`'s place in public/app.js). The page lays it under the names, as it lays the hour's (`drawLight`).
 */
export function drawWeatherLight(ctx, spans, scale = 1) {
  const emphasis = farEmphasis(scale);
  let layers = 0;
  //  - rain and storm: flat and grey, the colour drained out.
  //  - a norther: thin and blue, and CLEAR. A little brightness with it, because the air behind a front is hard and
  //    bright, not gloomy - which is the whole difference between a norther and a wet day, and the record insists on it.
  layers += washAcross(ctx, spans, [120, 134, 146], mix => (0.1 * mix.flat + 0.13 * mix.storm) * emphasis);
  // The cold light takes only a little of the far emphasis, and the brightening none of it. What thickens with distance
  // is CLOUD - a rain cloud's shadow on four hundred miles of country is a real thing to see - and a norther has none:
  // bleaching the whole country for one made the Host's map look fogged, which is the opposite of what the record says a
  // norther's sky is (seen 2026-09-20).
  layers += washAcross(ctx, spans, [122, 160, 206], mix => 0.18 * mix.cold * (1 + (emphasis - 1) * 0.35));
  // The brightening behind a front, and the blend only where there is one to draw: setting a composite other than
  // source-over on a canvas costs even when the fill that follows is empty, and a rain day has no cold light in it.
  if (spans.some(span => span.mix.cold > 0.02)) {
    const blend = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'screen';
    layers += washAcross(ctx, spans, [223, 234, 246], mix => 0.19 * mix.cold);
    ctx.globalCompositeOperation = blend;
  }
  return layers;
}

/**
 * The air, over everything: what is actually falling or being blown past the reader. The colour the light has gone is `drawWeatherLight`.
 *
 * `time` is the page's animation clock in milliseconds; `still` is a reader who has asked for reduced motion, for whom
 * the rain hangs rather than falls and the lightning never flashes.
 */
export function drawWeatherAir(ctx, spans, { time = 0, scale = 1, still = false } = {}) {
  const band = zoomBand(scale);
  let layers = 0;
  for (const span of spans) {
    const mix = span.mix;
    // Falling rain. Two layers at different speeds and sizes - the near one bright and quick, the far one fine and slow -
    // because one layer of one speed reads as a moving texture and two read as depth. It must carry at every zoom, so the
    // tile is chosen by the zoom band and the near layer is spread wider as the camera comes in.
    const rain = clamp01(mix.rain), storm = clamp01(mix.storm);
    // A storm's rain is the heavier tile; ordinary rain the lighter. A region between the two gets both, which is what
    // makes the boundary a gradient rather than a line.
    const wind = Math.hypot(mix.wind.x, mix.wind.y) > 0.05 ? mix.wind : { x: 0.22, y: 1 };
    if (rain > 0.02) {
      layers += layFalling(ctx, 'rain', band, span, { alpha: 0.5 * rain, speed: still ? 0 : 520 + band * 260, wind, time, spread: 0 });
      layers += layFalling(ctx, 'rain', band, span, { alpha: 0.34 * rain, speed: still ? 0 : 360 + band * 180, wind, time: time * 1.31 + 3100, spread: 1 });
    }
    if (storm > 0.02) {
      layers += layFalling(ctx, 'storm', band, span, { alpha: 0.5 * storm, speed: still ? 0 : 1150 + band * 520, wind, time, spread: 0 });
    }
    // A norther: dust and the last leaves driven past, north to south, hard. No rain - the sky behind a norther is clear,
    // so this and the lean on the trees are the whole of it and they have to carry it. Three layers, the far one spread
    // wide and slow and the near one small and quick, which is what makes a flat pattern read as a country full of
    // blowing dust rather than a texture sliding over the map.
    if (mix.norther > 0.02) {
      layers += layFalling(ctx, 'norther', band, span, { alpha: 0.95 * mix.norther, speed: still ? 0 : 1150 + band * 520, wind, time, spread: 0 });
      layers += layFalling(ctx, 'norther', band, span, { alpha: 0.72 * mix.norther, speed: still ? 0 : 700 + band * 320, wind, time: time * 1.27 + 1700, spread: 1 });
      layers += layFalling(ctx, 'norther', band, span, { alpha: 0.5 * mix.norther, speed: still ? 0 : 400 + band * 200, wind, time: time * 0.81 + 5300, spread: 2 });
    }
  }
  if (!still && scale > 260) layers += drawSplashes(ctx, spans, time);
  drawLightning(ctx, spans, time, still);
  return layers;
}
/**
 * Where the rain strikes (owner, 2026-12-29; docs/LIGHT.md): a drop's small ring opening on the ground and gone in a third of a second,
 * each in a new place. Close in only, where a drop could be seen. One path and one stroke for all of them.
 */
const SPLASH_MS = 340;
export function drawSplashes(ctx, spans, time, most = 70) {
  let drawn = 0;
  const was = ctx.globalAlpha;
  ctx.beginPath();
  for (const span of spans) {
    const wet = clamp01(span.mix.rain + span.mix.storm), count = Math.round(most * wet * span.width / ctx.canvas.width);
    for (let i = 0; i < count; i++) {
      const t = time / SPLASH_MS + i * .618, life = t % 1, born = Math.floor(t), x = span.x + roll(born * 31 + i, 41) * span.width, y = roll(born * 17 + i, 43) * ctx.canvas.height, r = 1 + life * 4.5;
      ctx.moveTo(x + r, y); ctx.ellipse(x, y, r, r * .45, 0, 0, Math.PI * 2);
      if (life < .4) { ctx.moveTo(x - 1, y - 2); ctx.lineTo(x - 2.4, y - 5); ctx.moveTo(x + 1, y - 2); ctx.lineTo(x + 2.2, y - 5.4); }
      drawn++;
    }
  }
  if (drawn) { ctx.globalAlpha = was * .42; ctx.strokeStyle = '#e4eef0'; ctx.lineWidth = .9; ctx.stroke(); ctx.globalAlpha = was; }
  return drawn ? 1 : 0;
}

/**
 * Lightning, seen at a distance rather than overhead (owner, 2026-09-20). The one dated severe storm of the period is
 * Gray's, on the night of 29 February - 1 March 1836 at Washington-on-the-Brazos: the wind "blew a gale, accompanied by
 * lightning, thunder, rain and hail". A distant storm is a sheet lighting the far sky, not a bolt on the map, so this
 * is a brief brightening banked at the top of the view with a faint fork inside it, and never a strike among the people.
 *
 * Deterministic from the clock, brief, capped low, and off entirely for a reader who asked for reduced motion.
 */
const FLASH_EVERY_MS = 7400, FLASH_MS = 190;
export function flashAt(time) {
  const phase = ((time % FLASH_EVERY_MS) + FLASH_EVERY_MS) % FLASH_EVERY_MS;
  if (phase > FLASH_MS) return 0;
  // Two beats to a flash, as real sheet lightning goes: bright, nearly out, bright again, gone.
  const t = phase / FLASH_MS;
  return Math.max(0, Math.sin(t * Math.PI * 2.4) * (1 - t));
}
function drawLightning(ctx, spans, time, still) {
  if (still) return 0;
  const flash = flashAt(time);
  if (!(flash > 0.02)) return 0;
  const strongest = spans.reduce((most, span) => (span.mix.storm > (most?.mix.storm ?? 0) ? span : most), null);
  if (!strongest || !(strongest.mix.storm > 0.2)) return 0;
  const height = ctx.canvas.height, strength = flash * strongest.mix.storm;
  const was = ctx.globalAlpha, blend = ctx.globalCompositeOperation;
  ctx.globalCompositeOperation = 'screen';
  // The far sky lit: a band across the top of the view, fading down into the country.
  const glow = ctx.createLinearGradient(0, 0, 0, height * 0.42);
  glow.addColorStop(0, 'rgba(226,236,250,.9)'); glow.addColorStop(1, 'rgba(226,236,250,0)');
  ctx.globalAlpha = was * 0.3 * strength;
  ctx.fillStyle = glow;
  ctx.fillRect(strongest.x, 0, strongest.width, height * 0.42);
  // One faint fork inside it, well up in the sky and never reaching the ground.
  const seed = Math.floor(time / FLASH_EVERY_MS);
  const x = strongest.x + strongest.width * (0.2 + roll(seed, 21) * 0.6);
  ctx.globalAlpha = was * 0.5 * strength;
  ctx.strokeStyle = 'rgba(240,246,255,.95)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, 0);
  let at = x;
  for (let i = 1; i <= 4; i++) { at += (roll(seed, 21 + i) - 0.5) * 40; ctx.lineTo(at, height * 0.07 * i); }
  ctx.stroke();
  ctx.globalAlpha = was; ctx.globalCompositeOperation = blend;
  return 1;
}
