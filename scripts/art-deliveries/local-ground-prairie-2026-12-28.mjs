// The prairie's painted grass, one seamless tile laid under the whole map close in (2026-12-28, the game review of that day, group 6).
// Painted with the owner's local pipeline on this computer (FLUX.2 klein 4B fp8, Apache-2.0) through the shared toolkit's GPU lease;
// scripts/road-art/prairie.py holds how, scripts/road-art/prairie.json the words and the pick. Drawn by public/ground-texture.js.
import { readFileSync } from 'node:fs';

const read = name => JSON.parse(readFileSync(new URL(`../road-art/${name}`, import.meta.url), 'utf8'));
const RECORD = read('prairie.json');
const SOURCES = 'docs/art-sources/ground-prairie-2026-12-28';
export const SHEETS = { 'ground-prairie': [RECORD.sprite] };
export const promptEntries = [{
  sheet: 'ground-prairie',
  promptId: 'frontier-v1/ground-prairie',
  tool: 'local ComfyUI, FLUX.2 klein 4B fp8 (Apache-2.0) with the Qwen3-4B fp8-mixed encoder and the FLUX.2 VAE (4 steps, CFG 1, 1024x1024), through E:/VN-Tools/asset-toolkit/comfy.py',
  mode: `text to image, candidate seed ${RECORD.candidate} of 1-8`,
  prompt: `${RECORD.subject} ${read('textures.json').style}`,
  generatedSourcePath: `${SOURCES}/raw/`,
  runtimeFile: 'public/assets/frontier-v1/atlases/ground-prairie.png',
  postProcessing: 'Made seamless from its own pixels as the road tiles are (scripts/road-art/finish.py), then only its light and dark kept, as pale and dark strokes on a clear ground (scripts/road-art/prairie.py).',
  review: 'A first eight were refused: agave-like desert plants on bare earth. Of the second eight, seed 8 has an even density with no stripes, patches or plant that repeats to the eye (candidates.jpg).',
}];
export const provenanceEntries = promptEntries.map(({ prompt, ...entry }) => entry);
export const notes = ['A texture under the map; it says nothing about which grasses stood where.'];
