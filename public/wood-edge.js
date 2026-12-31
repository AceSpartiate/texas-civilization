// The edge of a wood (owner, 2026-12-29: a pass over the woods, "like" the water's; docs/LIGHT.md §5). The land's woods are true to
// patches of 330 feet a side (docs/WOODS_AND_BUILDING.md §4.1), so close in a wood was a square block of trees with ruled sides, and
// further out a blurred green square. Where the timber stands is the simulation's and is not touched here. What is drawn round it is this
// file's: young trees and brush reaching out from the sides by a distance that wanders, the trees along the side a little lower, and
// the wash of the woods bent the same way. No DOM: tested in node (tests/wood-edge.test.mjs).
//
// ceiling: the young trees are not the simulation's: nobody can fell one, and they are drawn low enough to read as brush beside the trees
// that can be. Patches that are themselves uneven, in the sim, for classes made after, are the way out.
import { landNoise } from './light.js';

/** A patch of the woods, in miles (sim/woods.mjs): the square a wood is made of. */
export const PATCH = 1 / 16;
/** How far out from a wood's side its young growth may reach, in miles: nine tenths of a patch at the most. */
export const EDGE_MILES = .056;
/** How far the growth reaches at a place, 0 to `EDGE_MILES`: in tongues with bare grass between them, by the place alone. */
export const edgeReach = (x, y) => { const n = .62 * landNoise(x / .085 + 40, y / .085) + .38 * landNoise(x / .031, y / .031 + 90); return EDGE_MILES * Math.max(0, Math.min(1, (n - .3) * 2.6)); };

/** The share of a wood's edge trees with young growth outside them. */
const FRINGE = .36;
const roll = (x, y, salt) => { const n = Math.sin(x * 9127.1 + y * 3117.7 + salt * 74.7) * 43758.5453; return n - Math.floor(n); };

/**
 * What grows out from the sides of the woods these `trees` stand in: for each tree near a side of its patch with open ground beyond, a
 * young one of its own kind as far outside that side as it is inside, scattered, fewer the further out, none past `edgeReach`. `timber(x, y)`
 * is true in timber, false out of it and null where that is not known yet, which is left bare. Each `{ x, y, kind, size, young }`, `young`
 * its height as a share of the tree's.
 */
export function youngGrowth(trees, timber) {
  const out = [];
  for (const tree of trees) {
    // One in three grows any: broken woods are nearly all edge, and a fringe is not to cost more than the wood it is round.
    if (roll(tree.x, tree.y, 1) > FRINGE) continue;
    const px = Math.floor(tree.x / PATCH), py = Math.floor(tree.y / PATCH), dx = tree.x / PATCH - px, dy = tree.y / PATCH - py;
    // How far in from the nearer side each way, and which way out that is.
    const inX = Math.min(dx, 1 - dx) * PATCH, inY = Math.min(dy, 1 - dy) * PATCH, east = dx > .5 ? 1 : -1, south = dy > .5 ? 1 : -1;
    if (inX > EDGE_MILES && inY > EDGE_MILES) continue;
    const beyond = (ox, oy) => timber((px + ox + .5) * PATCH, (py + oy + .5) * PATCH) === false;
    const ways = []; if (inX <= EDGE_MILES && beyond(east, 0)) ways.push([east, 0]); if (inY <= EDGE_MILES && beyond(0, south)) ways.push([0, south]);
    // Round a corner, the ground beyond both sides.
    if (ways.length === 2 && beyond(east, south)) ways.push([east, south]);
    for (const [ox, oy] of ways) {
      const salt = ox * 3 + oy * 7 + 11, jitter = (roll(tree.x, tree.y, salt) - .5) * .018, wide = (roll(tree.x, tree.y, salt + 1) - .5) * .026;
      const x = ox ? tree.x + ox * 2 * inX + jitter : tree.x + wide, y = oy ? tree.y + oy * 2 * inY + jitter : tree.y + wide;
      const off = Math.hypot(ox ? Math.max(0, inX + ox * jitter) : 0, oy ? Math.max(0, inY + oy * jitter) : 0), reach = edgeReach(x, y);
      if (off >= reach || timber(x, y) !== false || roll(tree.x, tree.y, salt + 2) < (off / reach) ** 2 * .7) continue;
      out.push({ x, y, kind: tree.kind, size: 0, young: .3 + .6 * (1 - off / reach) ** .8 * (.65 + .35 * roll(tree.x, tree.y, salt + 3)) });
    }
  }
  return out;
}

/** How tall a wood's own tree is drawn, as a share of its height: lower towards a side with open ground beyond, by the place's own wander. */
export function sideHeight(tree, timber) {
  const px = Math.floor(tree.x / PATCH), py = Math.floor(tree.y / PATCH), dx = tree.x / PATCH - px, dy = tree.y / PATCH - py;
  const inX = Math.min(dx, 1 - dx) * PATCH, inY = Math.min(dy, 1 - dy) * PATCH, open = (ox, oy) => timber((px + ox + .5) * PATCH, (py + oy + .5) * PATCH) === false;
  const bare = 1 - edgeReach(tree.x, tree.y) / EDGE_MILES, deep = .03 * bare;
  const from = Math.min(inX < deep && open(dx > .5 ? 1 : -1, 0) ? inX : 1, inY < deep && open(0, dy > .5 ? 1 : -1) ? inY : 1);
  if (from >= deep) return 1;
  // Where little grows outside, the wood steps down to the grass inside its own line, and that line is not seen either.
  return 1 - .6 * bare * (1 - from / deep) ** .7;
}

/**
 * A smoothed picture of cells (public/map-base.js `smoothCover`) with its shapes bent as a wood's edge wanders: each pixel read from
 * a place up to a cell off, by a noise that belongs to the ground, so the picture of the next box over bends the same way. `upscale` is
 * pixels a cell; `column` and `row` the cell of the whole map its corner is. The colour is mottled a little, as a canopy is; `crisp`
 * draws the soft edge in to a line, itself ragged, for a picture that is only a shape.
 */
export function bendPicture({ width, height, data }, { upscale, column = 0, row = 0, crisp = false }) {
  const out = new Uint8ClampedArray(data.length), at = (x, y) => (Math.max(0, Math.min(height - 1, y)) * width + Math.max(0, Math.min(width - 1, x))) * 4;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const u = column + x / upscale, v = row + y / upscale;
    const sx = x + upscale * (1.5 * (landNoise(u / 1.9 + 7, v / 1.9) - .5) + .7 * (landNoise(u / .8, v / .8 + 31) - .5)), sy = y + upscale * (1.5 * (landNoise(u / 1.9 + 57, v / 1.9 + 13) - .5) + .7 * (landNoise(u / .8 + 71, v / .8) - .5));
    const ix = Math.floor(sx), iy = Math.floor(sy), fx = sx - ix, fy = sy - iy, a = at(ix, iy), b = at(ix + 1, iy), c = at(ix, iy + 1), d = at(ix + 1, iy + 1), to = (y * width + x) * 4;
    const wa = (1 - fx) * (1 - fy) * data[a + 3], wb = fx * (1 - fy) * data[b + 3], wc = (1 - fx) * fy * data[c + 3], wd = fx * fy * data[d + 3], alpha = wa + wb + wc + wd;
    if (alpha < .5) continue;
    for (let n = 0; n < 3; n++) out[to + n] = (data[a + n] * wa + data[b + n] * wb + data[c + n] * wc + data[d + n] * wd) / alpha;
    out[to + 3] = crisp ? 255 * Math.max(0, Math.min(1, (alpha / 255 - .4 + .3 * (landNoise(u / .3, v / .3) - .5)) * 5)) : alpha * (.86 + .28 * landNoise(u / 1.3 + 5, v / 1.3 + 3));
  }
  return { width, height, data: out };
}

/** The least a bank tree is drawn at, as a share of itself: lower than this it is not drawn at all. */
export const BANK_LEAST = .3;
/**
 * How much of its height a tree on the near bank is drawn at, 1 to 0, so its crown never hides the river behind it (2026-12-31: a family's
 * river was gone under the trees whenever it was not in flood). `over(share)` says whether the place that share of the tree's height above its
 * foot is the middle of a channel. Young growth and brush along the water, tall timber behind it.
 */
export function bankShare(over) {
  for (let share = .1; share <= 1.001; share += .1) if (over(share)) return share - .1 < BANK_LEAST ? 0 : share - .1;
  return 1;
}
