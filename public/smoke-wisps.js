// Powder smoke as torn, uneven wisps (docs/BATTLES.md §20): six pictures made once, when the first shot is fired, and laid by the hundred
// from then on. Until 2026-12-30 a bank was three to five round gradients, and a field of them read as white discs set out on a grid.
//
// Each is a heap of noise in four sizes, thinned to nothing at its edge by another noise, so that no two edges are round; lit from above and
// a little grey underneath, so that it has a body. The colour is the smoke's own by day; the hour's is laid over the whole layer after.
const SIZE = 128, KINDS = 6;
let sheets;

/** Smooth noise, 0 to 1: values on a grid `cells` across, eased between. */
function noise(seed, cells) {
  let s = seed * 2654435761 >>> 0;
  const grid = Float32Array.from({ length: (cells + 1) * (cells + 1) }, () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 >>> 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; });
  const ease = t => t * t * (3 - 2 * t);
  return (u, v) => {
    const x = u * cells, y = v * cells, i = Math.min(cells - 1, x | 0), j = Math.min(cells - 1, y | 0), a = ease(x - i), b = ease(y - j), at = j * (cells + 1) + i;
    return (grid[at] * (1 - a) + grid[at + 1] * a) * (1 - b) + (grid[at + cells + 1] * (1 - a) + grid[at + cells + 2] * a) * b;
  };
}
/** The body of one wisp at a point of its picture, 0 none to 1 thick; `u` and `v` from 0 to 1. */
export function wispBody(seed, layers) {
  const [big, mid, small, fine] = layers || [3, 6, 12, 25].map((cells, i) => noise(seed * 7 + i + 1, cells));
  return (u, v) => {
    const cloud = big(u, v) * .52 + mid(u, v) * .3 + small(u, v) * .13 + fine(u, v) * .05;
    const out = Math.hypot((u - .5) * 2, (v - .5) * 2.15) + (mid(v, u) - .5) * .5;
    const edge = Math.max(0, Math.min(1, (1 - out) / .62)), soft = Math.max(0, Math.min(1, (1 - Math.hypot(u - .5, v - .5) * 2) / .34)) ** 1.4;
    return (1 - Math.exp(-Math.max(0, cloud - .24) * 5.5)) * edge * edge * (3 - 2 * edge) * soft;
  };
}
/** The six pictures, or null where there is no canvas to make them on (the tests under node). */
export function wisps() {
  if (sheets !== undefined) return sheets;
  sheets = null;
  try {
    sheets = Array.from({ length: KINDS }, (_, kind) => {
      const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE;
      const ctx = canvas.getContext('2d'), picture = ctx.createImageData(SIZE, SIZE), body = wispBody(kind + 1), at = new Float32Array(SIZE * SIZE);
      for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) at[y * SIZE + x] = body((x + .5) / SIZE, (y + .5) / SIZE);
      for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x, above = y > 5 ? at[i - 5 * SIZE] : 0, left = x > 3 ? at[i - 3] : 0;
        const light = Math.max(0, Math.min(1, .56 + (at[i] - above) * 2.2 + (at[i] - left) * .8 - (y / SIZE - .5) * .6));
        picture.data.set([146 + 104 * light, 146 + 100 * light, 147 + 90 * light, 255 * at[i]].map(Math.round), i * 4);
      }
      ctx.putImageData(picture, 0, 0);
      return canvas;
    });
  } catch { sheets = null; }
  return sheets;
}
