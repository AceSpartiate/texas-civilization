// What a father or a mother wears: nine outfits, each painted over the family rig's own grown bodies in every pose, on FLUX.2 klein 4B
// fp8 (Apache-2.0) with the owner's local pipeline, 2026-12-30 (owner: "The heads don't all fit the bodies. There's no real clothes
// options."; docs/ART_DELIVERY_2026-12-30-FAMILY-CLOTHES.md). A body keeps the rig's colour codes, and three more: trousers in the blue
// a head's hair is, buckskin in orange, a sash or a shawl in magenta (public/semantic-rig.js `outfitMaterial`). public/art.js
// `dressedFrame` puts one in the plain body's place, with the person's own head on it.
import { LOCAL_TOOL, readRecord } from '../local-art/delivery.mjs';

export const OUTFITS = Object.freeze({
  male: ['work-shirt', 'waistcoat', 'frock-coat', 'buckskins', 'short-jacket'],
  female: ['apron', 'plain-dress', 'blouse-and-skirt', 'shawl'],
});
const pairs = poses => poses.flatMap(pose => [1, 2].map(n => `${pose}-${n}`));
const directions = poses => ['e', 's', 'n'].flatMap(d => poses(d));
/** The poses on each sheet, in the order they stand on it. `field` is every pose the rig keeps on a sheet shared with the children. */
export const GROUPS = Object.freeze({
  locomotion: ['idle-s', 'idle-e', 'idle-n', 'idle-w', 'walk-e-1', 'walk-e-2', 'walk-e-3', 'walk-e-4', 'walk-s-1', 'walk-s-2', 'walk-n-1', 'walk-n-2'],
  work: pairs(['dig', 'hoe', 'chop', 'hammer', 'carry', 'trade', 'care', 'search']),
  service: ['aim', 'fire', 'load', 'ramrod', ...pairs(['horse-e', 'passenger-e', 'passenger-s', 'passenger-n', 'wounded']), 'fall', 'still'],
  saddle: directions(d => ['saddle', 'saddle-wounded'].flatMap(p => [1, 2].map(n => `${p}-${d}-${n}`))),
  mounted: directions(d => ['aim', 'fire', 'load', 'ramrod'].map(p => `mounted-${d}-${p}`)),
  field: pairs(['camp-rest', 'camp-sleep', 'sow', 'harvest', 'surrender']),
});
export const SHEETS = {};
/** The plain body each dressed one was painted over: it stands where that one stands. */
export const OUTFIT_BODIES = {};
for (const [sex, outfits] of Object.entries(OUTFITS)) for (const outfit of outfits) for (const [group, poses] of Object.entries(GROUPS)) {
  SHEETS[`rig-dress-${outfit}-${group}`] = poses.map(pose => `rig-dress-${outfit}-${pose}`);
  for (const pose of poses) OUTFIT_BODIES[`rig-dress-${outfit}-${pose}`] = `rig-body-adult-${sex}-${pose}`;
}

// One prompt for an outfit, with a line added for some poses, so the record keeps those and each pose's chosen seed, not 702 prompts.
const record = readRecord('family-clothes', '2026-12-30');
const entry = ([sheet, sprites]) => {
  const outfit = Object.keys(record.outfits).find(name => sheet.startsWith(`rig-dress-${name}-`));
  return {
    sheet, promptId: `frontier-v1/${sheet}`, tool: LOCAL_TOOL,
    mode: 'generate: reference edits, each of one pose of the family rig\'s own plain body',
    generatedSourcePath: 'scripts/local-art/records/family-clothes-2026-12-30.json',
    runtimeFile: `public/assets/frontier-v1/atlases/${sheet}.png`,
    postProcessing: 'Each pose of the rig\'s grown bodies cut out alone on flat grey at 640x640 and repainted in the outfit; on the CPU the ground cleared, every colour returned to its pure code, the neck found in the painting and marked there, and each brought down to the plain body\'s own scale. scripts/local-art/family_clothes_2026_12_30/.',
    review: 'Two tries or more of each pose; the better kept by how well hands, outline and the outfit\'s own colours match (`fin.py score`), then every pose looked at on contact sheets and the poor ones repainted.',
    prompt: `${record.keep}${record.outfits[outfit]}\n\nAdded for some poses: ${Object.entries(record.added).map(([poses, words]) => `${poses}: ${words}`).join(' ')}\n\nSeeds: ${sprites.map(sprite => `${sprite} ${record.seeds[sprite]}`).join(', ')}.`,
  };
};
export const promptEntries = Object.entries(SHEETS).map(entry);
export const provenanceEntries = promptEntries.map(({ prompt, ...rest }) => rest);
