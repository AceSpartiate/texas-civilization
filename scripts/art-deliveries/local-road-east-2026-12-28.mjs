// The road east's four paintings (the Runaway Scrape, spring 1836), painted with the owner's local pipeline on FLUX.2 klein 4B fp8
// (Apache-2.0) on 2026-12-28: docs/ART_DELIVERY_2026-12-28-ROAD-EAST.md. Whole opaque paintings, 960x540, drawn across the top of
// the family's road card (public/road-scene.js); scripts/build-atlas-manifest.mjs frames them to their exact rectangle.
import { localDelivery } from '../local-art/delivery.mjs';

const SHEETS = { 'scenes-local-road-east': ['scene-road-mud', 'scene-ferry-wait', 'scene-camp-rain', 'scene-road-smoke'] };

const delivery = localDelivery({
  batch: 'road',
  date: '2026-12-28',
  sheets: SHEETS,
  sources: 'docs/art-sources/scenes-road-east-2026-12-28',
  postProcessing: 'Painted at 1360x768; cropped to 16:9 about the middle and Lanczos-scaled to 960x540; moved a quarter of the way toward Astra\'s oil landscape (creation-title-landscape.png) by colour, half as far as the summer scenes of 2026-10-26 since these are wet, grey days; packed four to a sheet, each in a clear 1120x700 cell. scripts/local-art/batches_2026_12_28.py `finish`, CPU only.',
  review: 'Eight candidates of each on one contact sheet (contact.jpg), every one licence-checked from its own file (32 of 32 allowed); the picks looked at full size for people, text, signatures and anachronism. Refused: roads with a rail fence or far houses, landings with bluffs behind them (there are none on the lower Colorado, Brazos or San Jacinto), oxen, tents standing in the water.',
});

export const { promptEntries, provenanceEntries } = delivery;
export { SHEETS };
