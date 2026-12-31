// The burned towns of the Runaway Scrape, painted with the owner's local pipeline on FLUX.2 klein 4B fp8 (Apache-2.0) on 2026-12-31:
// docs/ART_DELIVERY_2026-12-31-BURNED-TOWN.md. Drawn by public/burned-town.js in place of a town's houses once the page knows it burned.
import { localDelivery } from '../local-art/delivery.mjs';

const SHEETS = { 'burned-town': ['burned-dog-run', 'burned-cabin', 'burned-log-house', 'burned-jacal', 'burned-stone-house', 'burned-frame'] };

const delivery = localDelivery({
  batch: 'burned-edit',
  date: '2026-12-31',
  sheets: SHEETS,
  sources: 'docs/art-sources/burned-town-2026-12-31',
  postProcessing: 'Five edited at 1024x1024 from the library\'s own houses on a flat pale grey ground, the frame house painted new from the burned log house; keyed out on the CPU, also between the fallen beams; cut to the sprite and fitted to 440 px in a clear 512 cell.',
  review: 'Six candidates of each (eight of the frame house) on one keyed contact sheet (contact.jpg); picked for the same front view as the houses they replace, no roof left and no glow of fire. A first round painted corner-on and a frame house that kept its white boards were refused.',
});

export const { promptEntries, provenanceEntries } = delivery;
export { SHEETS };
