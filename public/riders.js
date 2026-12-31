// The women who carry word (sim/encounters.mjs `RIDER_NAMES`): half the invented riders have a woman's name, and until 2026-12-31 every one of them
// was drawn as Astra's one bearded courier. A name here is its own person: Astra's family figure in the clothes and hair below, seated on the
// chestnut horse as a mother of the class rides (public/family-rig-bindings.js `familyRigSeat`). The men are still her painted courier.
// How somebody looks is the page's alone: the server says who rides, and nothing reads this back.
// stand-in: docs/ART_REQUESTS.md, request 2026-12-31 - a woman courier getting down and up: until it is painted she slides from the saddle.
import { avatarVariant } from './avatar-identity.js';

const woman = (skin, hair, clothing, head, outfit, cloth) => Object.freeze({ sex: 'female', appearance: Object.freeze({ skin, hair, clothing, head, outfit, cloth }) });
export const RIDER_LOOKS = Object.freeze({
  'Concepción Mora': woman('tan', 'black', 'rust', 'braid', 'blouse and skirt', 'plain'),
  'Perla Zamarripa': woman('olive', 'dark brown', 'indigo', 'headscarf', 'shawl', 'plain'),
  'Willa Hines': woman('light', 'sandy', 'forest', 'straw hat', 'plain dress', 'checks'),
  'Ada Swinney': woman('fair', 'auburn', 'butternut', 'bonnet', 'plain dress', 'stripes'),
});
/** Who this rider is drawn as, or null for the painted courier. */
export const riderLook = name => RIDER_LOOKS[name] || null;

/** In a person's heights: the horse, and where a rider's hip is on it, side-on and end-on (public/motion.js `SEAT`, public/app.js `SIZE`). */
export const HORSE = 1.5, SADDLE = 0.57, SADDLE_UPRIGHT = 0.6, RIG_HIP = 0.3;
/** What is drawn for her in the saddle, in order: the horse, then her seated on it. `dir` is e, w, s or n; west is east mirrored. */
export function riderParts(look, { dir = 'e', moving = false } = {}) {
  const facing = dir === 'n' || dir === 's' ? dir : 'e', upright = facing !== 'e', variant = avatarVariant(look.appearance, look.sex);
  return [
    { part: 'horse', clip: moving ? upright ? `horse-walk-${facing}` : 'horse-walk' : upright ? `horse-walk-${facing}` : 'horse-chestnut-idle', still: !moving && upright, dy: 0, height: HORSE, flip: dir === 'w' },
    { part: 'rider', clip: `${variant}-rig-saddle-${facing}`, dy: -(HORSE * (upright ? SADDLE_UPRIGHT : SADDLE)) + RIG_HIP, height: 1, flip: dir === 'w', appearance: look.appearance },
  ];
}
/** Getting down (`t` from 0 to 1) or, run backwards, up: where her feet are in person heights from the horse's, and whether she is still in the saddle. */
export function gettingDown(t) {
  if (t < 0.3) return { seated: true, dx: 0, dy: 0 };
  const s = Math.min(1, (t - 0.3) / 0.4), step = Math.max(0, Math.min(1, (t - 0.7) / 0.3));
  return { seated: false, walking: step > 0 && step < 1, dx: -SLIDE * s - STEP * step, dy: -(HORSE * SADDLE - RIG_HIP - 0.12) * (1 - s * s) };
}
const SLIDE = 0.15, STEP = 0.7;
/** Where she stands to talk, from the horse she got down from. */
export const STANDS_AT = -(SLIDE + STEP);
