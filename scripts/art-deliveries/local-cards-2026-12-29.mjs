// One painting for the first of the "How we got here" cards (docs/TEACHING.md §1), painted with the owner's local pipeline on FLUX.2 klein 4B fp8
// (Apache-2.0) on 2026-12-29: docs/ART_DELIVERY_2026-12-29-CARDS.md. A whole opaque painting, 960x540, drawn by public/teaching.js.
import { localDelivery } from '../local-art/delivery.mjs';

const SHEETS = { 'scenes-local-country': ['scene-open-country'] };

const delivery = localDelivery({
  batch: 'cards2',
  date: '2026-12-29',
  sheets: SHEETS,
  sources: 'docs/art-sources/scenes-cards-2026-12-29',
  postProcessing: 'Painted at 1360x768; cropped to 16:9 about the middle and Lanczos-scaled to 960x540; moved a quarter of the way toward Astra\'s oil landscape (creation-title-landscape.png) by colour; packed alone in a clear 1120x700 cell. scripts/local-art/batches_2026_12_29_cards.py `finish`, CPU only.',
  review: 'Eight painted, every one licence-checked from its own file (8 of 8 allowed); the pick looked at full size for people, text, signatures, roads and anachronism.',
});

export const { promptEntries, provenanceEntries } = delivery;
export { SHEETS };
