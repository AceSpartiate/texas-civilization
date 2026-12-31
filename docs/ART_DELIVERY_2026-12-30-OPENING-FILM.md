# Delivery, 2026-12-30: the opening film

**Status: wired.** "How we got here" ([FILMS.md](FILMS.md), `public/film.js`, `sim/how-we-got-here.mjs`), for the owner's "We should ditch the readings
and build a high quality cutscene."

- **Shipped:** `public/assets/films/how-we-got-here-student.webm` (960x540, 8.6 MB, the narrator), `-host.webm` (1280x720, 38 MB, narrator and music),
  `.webp` (the poster), `.json` (when each shot begins). 104 seconds, fifteen painted shots; the sixteenth is drawn live with the student's family.
- **Made by:** stills, FLUX.2 klein 4B (Apache-2.0) from landscapes of the game's own; movement, Wan 2.2 I2V A14B (Apache-2.0) with the lightx2v 4-step LoRAs
  (Apache-2.0); frames between, RIFE 4.9 (MIT); enlarged, realesr-animevideov3 (BSD-3-Clause); the narrator, Kokoro-82M (Apache-2.0); the music, ACE-Step 1.5 XL
  SFT (MIT). Every still was read by `scripts/local-art/licence_check.py`: 157 allowed, none refused. Rows: `docs/ART_TOOLS.md`; sound: `docs/AUDIO_LICENSES.md`.
- **Chosen:** six to eighteen stills of each shot and three clips of nearly every picked still, every one looked at. Native and Tejano people were painted from
  a landscape without people, because the style picture's settlers gave them beards and hats; the prompts are in `scripts/films/how_we_got_here.py`.
- **What the pictures are not:** portraits, or evidence. Austin and Santa Anna are painted from a line about their age and dress, and no portrait was given to
  the model. The clothes, the uniforms, the plaza and the jail are illustration. Nobody who knows Comanche, Karankawa, Cherokee or Tejano history has yet
  looked at them; until somebody has, they are ours alone.
- **Kept at home:** every still, the picks, the narration and the music are in the owner's `TexasData/art-raw/film-how-we-got-here-2026-12-30`.
