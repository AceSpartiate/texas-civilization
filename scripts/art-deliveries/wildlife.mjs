const names = row => [1, 2, 3, 4].map(frame => `deer-${row}-${frame}`);

export const SHEETS = {
  'wildlife-deer': ['idle', 'alert', 'bound', 'drink'].flatMap(names),
};

const clip = (frames, duration) => ({
  frames: frames.map(sprite => ({ sprite, duration })),
  loop: true,
  authored: true,
  motion: 'none',
  direction: 'east; west by mirroring',
});

export const ANIMATION_CLIPS = {
  'deer-idle': clip(names('idle'), 700),
  'deer-alert': clip(names('alert'), 650),
  'deer-bound': clip(names('bound'), 180),
  'deer-drink': clip(names('drink'), 700),
};

export const promptEntries = [{
  sheet: 'wildlife-deer',
  promptId: 'frontier-v1/wildlife-deer',
  tool: 'FLUX.2 klein 4B fp8 (Apache-2.0), local',
  mode: 'edit of the sheet it replaces',
  prompt: "Edit image 1, a sprite sheet of one animal in sixteen poses. Keep all sixteen animals in exactly the same places, at the same sizes and in the same poses, with the same thin dark ink outline and soft painted shading. Change only the animal itself, so that every one is unmistakably a wild white-tailed deer buck and not a cow: a slim, light body with a tucked-up belly and long thin delicate legs; a narrow graceful neck and a fine narrow head with large ears; a rich warm tawny brown coat as in image 1 (reddish brown fur, never grey), white throat and belly; branched ivory-tan antlers whose main beams curve forward, each with four upright pointed tines; and a short bushy tail, brown above and white beneath, no longer than the ear, hanging close against the rump and ending well above the knee. No long cow tail anywhere. In the third row the running deer keep their short white tail raised. The background stays plain flat pale grey, no ground, no shadow, no text.",
  reference: 'public/assets/frontier-v1/atlases/wildlife-deer.png as delivered 2026-09-15',
  generatedSourcePath: 'output/local-2026-12-31/deer/raw/deer-brown/deer-brown-s23_00001_.png (seed 23; scripts/local-art/records/deer-2026-12-31.json)',
  runtimeFile: 'public/assets/frontier-v1/atlases/wildlife-deer.png',
  postProcessing: 'Ground keyed out and scaled to 1254 square (scripts/local-art/deer_2026_12_31.py).',
  review: 'One adult white-tailed buck in the four idle, alert, bound and drinking poses of the sheet it replaces, whose long tail and plain curved horns read as a cow (2026-12-31). Branched antlers, short tail, white throat and flag.',
}];

export const provenanceEntries = promptEntries.map(({ prompt, ...entry }) => entry);
export const notes = ['Deer clips are presentation-only. The server remains authoritative for quarry identity, position and visibility; bounding and drinking art do not create behavior.'];
