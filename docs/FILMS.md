# Films

The owner, 2026-12-30: *"My wife read through it and said that after the excitement of making her family she was bored after reading all of
that. We should ditch the readings and build a high quality cutscene."* And: *"We should make curated cutscenes for the various endings too."*

A film is one video with the narrator's words written along its foot. `public/film.js` plays it over the whole page; nothing in it is world
state, and it can always be paused, skipped and seen again.

## "How we got here"

About a minute and three quarters, sixteen shots (`sim/how-we-got-here.mjs`: the words, what each picture shows, and its claims, `HIST-TEX-1188` to
`-1193`). It replaces the six cards of 2026-12-28.

- A student sees it once, when the wagon is packed and the class is still waiting. The last shot is not video: it is drawn there and then with
  **their own family**, as they made them, walking beside the wagon to their land. **Begin** closes it. Start closes it too.
- The Host has **Play "How we got here"** in the lobby. The Host's film ends on four questions to talk about.
- It can be watched again from the journal.
- Sound follows the page's own Sound setting, with a button in the film. **The words are always on the screen**, so a silent room loses nothing.
- Only the Host's copy has music (owner's standing decision: recorded music on the Host's page only). A student's has the narrator alone.
- A screen set to reduce motion waits for Play. Where the video cannot be played, the words are told over its poster at the same pace.
- What the cards told and the film leaves out (Fredonia, Turtle Bayou, Mier y Terán's report, the work contracts) belongs in the teacher's
  printout, not in a film of this length. The claims stay in HISTORY.md.

## The endings' films

Built 2026-12-31 (`sim/what-came-next.mjs`: the words, what each picture shows and its claims). When a student's own class video is over and the score comes, a film
comes first: what became of **this** family, in one to three short parts, and then **what came next in Texas**, the same for everybody. The last thing the
game tells is the history, and the sum stands behind it.

| Part | Told when |
|---|---|
| `home` | somebody is left, and no army burned the farm |
| `burned` | the farm was burned: ashes, then new walls |
| `lost` | somebody in the family died and somebody is left |
| `land` | the family is owed land for service: and Native families already live on much of it |
| `nobody` | nobody is left |
| `next` | always: San Jacinto, the Republic, slavery protected by its laws, Tejanos pushed off their land, the Cherokee driven out, the United States |

- The server picks the parts (`endingFilm`, in the family's own breakdown); the page only plays them, one after another, as one film.
- **A part says only what is true of every family it is put to.** Nobody near enough to know is painted in a family's own part: these are not its faces.
- The room sees only `next`, on the Host's page, with music. A class ended before the spring is over is told only `next`.
- Under it: *Who gained from this war? Who lost by it?* and *Did anybody gain and lose at the same time?*
- Skip, Pause, the sound button, reduced motion and "no video" behave as they do for the opening film.
- A scene where nothing may walk in (an empty table, a grave, a burned house) is the hard one: told "nobody comes", the model brings somebody. Those shots use the
  part of the clip before anybody does, played to and fro (`to`, `sway` in picks.json); a log taken down off the wall is played `back`.

## How a film is made

All of it on the owner's computer, with tools whose licences allow the game to be sold (docs/ART_TOOLS.md, docs/AUDIO_LICENSES.md).

1. `python scripts/films/<film>.py rows`, then `scripts/local-art/paint.py`: six stills of each shot, FLUX.2 klein 4B. A shot of Native or Tejano
   people is painted from a landscape **without people**: the style picture's own settlers came out in every one of them, bearded and in hats.
2. `sheet`, look at every still, and write the picks into `output/<film>/picks.json` (`still`).
3. `python scripts/films/animate.py <film> tries`: each picked still moved, three tries, Wan 2.2. Look at every clip; write the pick (`move`).
4. `node scripts/films/narrate.mjs`: the narrator, the game's own reading voice.
5. `python scripts/films/animate.py <film> finish`, then `scripts/films/cut.py <film>`: smoothed and enlarged, timed to the narrator, joined and
   written as the student's copy (960x540), the Host's (1280x720, with the music), the poster and the times.

**Change a word of the script and the film must be narrated and cut again**: `tests/teaching.test.mjs` fails while the voice and the page differ.

The server sends a film in the parts a browser asks for (`sendMedia`, server/delivery.mjs), so it starts before it has all come, and can be moved about in.
A student's copy is 8.6 MB, the Host's 38 MB and never sent to a student.

Proof: `tests/teaching.test.mjs`, `tests/asset-http.test.mjs`, `npm run test:teaching-injections`, `npm run test:teaching`.
