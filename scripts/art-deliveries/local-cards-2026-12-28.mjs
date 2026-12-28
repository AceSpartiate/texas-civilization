// Two paintings for the "How we got here" cards (docs/TEACHING.md §1), painted with the owner's local pipeline on FLUX.2 klein 4B fp8
// (Apache-2.0) on 2026-12-28: docs/ART_DELIVERY_2026-12-28-CARDS.md. Whole opaque paintings, 960x540, drawn by public/teaching.js.
import { localDelivery } from '../local-art/delivery.mjs';

const SHEETS = { 'scenes-local-cards': ['scene-cotton-field', 'scene-fort-anahuac'] };

const delivery = localDelivery({
  batch: 'cards',
  date: '2026-12-28',
  sheets: SHEETS,
  sources: 'docs/art-sources/scenes-cards-2026-12-28',
  postProcessing: 'Painted at 1360x768; cropped to 16:9 about the middle and Lanczos-scaled to 960x540; moved a quarter of the way toward Astra\'s oil landscape (creation-title-landscape.png) by colour; packed two to a sheet, each in a clear 1120x700 cell. scripts/local-art/batches_2026_12_28_cards.py `finish`, CPU only.',
  review: 'Two rounds of eight of each, the second after the first gave lilies for cotton, hills on the coast and a hut for a fort; every one licence-checked from its own file (16 of 16 in the round used); the picks looked at full size for people, text, signatures and anachronism.',
});

export const { promptEntries, provenanceEntries } = delivery;
export { SHEETS };
