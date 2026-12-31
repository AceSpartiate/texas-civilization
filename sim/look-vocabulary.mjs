// Shared, ordered appearance choices for the simulation and client renderer.
// Their order is the wire codec's contract; the server and browser import this same
// module so adding a tone cannot silently change one side's interpretation.
export const SKIN = Object.freeze(['fair', 'light', 'warm light', 'olive', 'tan', 'copper', 'brown', 'dark brown', 'deep brown']);
export const HAIR = Object.freeze(['black', 'dark brown', 'brown', 'chestnut', 'auburn', 'red', 'sandy', 'fair', 'grey']);
export const CLOTHING = Object.freeze(['rust', 'indigo', 'ochre', 'teal', 'butternut', 'grey', 'cream', 'forest', 'clay', 'plum', 'navy']);
export const HEAD = Object.freeze({
  male: Object.freeze(['hat', 'beard', 'bareheaded', 'hat and beard', 'moustache', 'straw hat']),
  female: Object.freeze(['bonnet', 'pinned hair', 'braid', 'loose hair', 'headscarf', 'straw hat']),
});
// What they wear and what it is cut from (owner, 2026-12-30: "There's no real clothes options"). The first of each is what everybody
// wore until then, so a class saved before keeps its clothes. `FIC-GONZ-1251`.
export const OUTFIT = Object.freeze({
  male: Object.freeze(['work shirt', 'waistcoat', 'frock coat', 'buckskins', 'short jacket']),
  female: Object.freeze(['apron', 'plain dress', 'blouse and skirt', 'shawl']),
});
export const CLOTH = Object.freeze(['plain', 'stripes', 'checks', 'calico']);
const OUTFIT_RADIX = Math.max(...Object.values(OUTFIT).map(options => options.length)) + 1;
export const HEAD_RADIX = Math.max(...Object.values(HEAD).map(options => options.length)) + 1;

const LOOKS = SKIN.length * HAIR.length * CLOTHING.length * HEAD_RADIX;

/** Compact public-map value; saved appearance and the family book remain words. */
export function appearanceCode(appearance, sex) {
  if (!appearance) return null;
  const indices = [SKIN.indexOf(appearance.skin), HAIR.indexOf(appearance.hair), CLOTHING.indexOf(appearance.clothing)];
  if (indices.some(index => index < 0)) return null;
  const headIndex = HEAD[sex]?.indexOf(appearance.head) ?? -1;
  const head = appearance.head === undefined || headIndex < 0 ? HEAD_RADIX - 1 : headIndex;
  // Over the older code, so one with neither is the number it always was.
  const dress = (OUTFIT[sex]?.indexOf(appearance.outfit) ?? -1) + 1 + OUTFIT_RADIX * (CLOTH.indexOf(appearance.cloth) + 1);
  return (((indices[0] * HAIR.length + indices[1]) * CLOTHING.length + indices[2]) * HEAD_RADIX + head) + LOOKS * dress;
}

export function decodeAppearance(code, sex) {
  if (!Number.isInteger(code) || code < 0) return null;
  const dress = Math.floor(code / LOOKS); code %= LOOKS;
  const head = code % HEAD_RADIX; code = Math.floor(code / HEAD_RADIX);
  const clothing = code % CLOTHING.length; code = Math.floor(code / CLOTHING.length);
  const hair = code % HAIR.length;
  const skin = Math.floor(code / HAIR.length);
  const appearance = { skin: SKIN[skin], hair: HAIR[hair], clothing: CLOTHING[clothing] };
  if (head !== HEAD_RADIX - 1) appearance.head = HEAD[sex]?.[head];
  const outfit = OUTFIT[sex]?.[dress % OUTFIT_RADIX - 1], cloth = CLOTH[Math.floor(dress / OUTFIT_RADIX) - 1];
  if (outfit) appearance.outfit = outfit;
  if (cloth) appearance.cloth = cloth;
  return appearance.skin && appearance.hair && appearance.clothing ? appearance : null;
}
