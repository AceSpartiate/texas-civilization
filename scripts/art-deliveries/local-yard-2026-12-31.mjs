// A family's own yard by day, open, in the timber and in winter, and an Irish colony's street, painted with the owner's local pipeline on FLUX.2 klein 4B
// fp8 (Apache-2.0) on 2026-12-31: docs/ART_DELIVERY_2026-12-31-YARDS.md. Whole opaque paintings, 960x540, for the talk scenes
// (public/rider-scene.js `backdropOf`); scripts/build-atlas-manifest.mjs frames them to their exact rectangle.
import { localDelivery } from '../local-art/delivery.mjs';

const SHEETS = { 'scenes-local-yard': ['scene-yard-day', 'scene-yard-woods', 'scene-street-irish', 'scene-yard-winter'] };

const delivery = localDelivery({
  batch: 'yard',
  date: '2026-12-31',
  sheets: SHEETS,
  sources: 'docs/art-sources/scenes-yard-2026-12-31',
  postProcessing: 'Painted at 1360x768; cropped to 16:9 about the middle and Lanczos-scaled to 960x540; moved toward Astra\'s oil landscape (creation-title-landscape.png) by colour as the talk scenes of 2026-10-26 were, all but the winter yard, which keeps its grey.',
  review: 'Eight candidates of each on one contact sheet (contact.jpg), every one licence-checked from its own file (32 of 32 allowed); picked for open bare ground where the people stand, no fence, building or second road in a yard, and post-walled thatched houses well apart in the street.',
});

export const { promptEntries, provenanceEntries } = delivery;
export { SHEETS };
