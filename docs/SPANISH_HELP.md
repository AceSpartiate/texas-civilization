# Help in Spanish

Built 2026-12-31 from the game study's list of what is worth doing later ("Spanish help covers 33 words. Tips and questions would be the next step"),
under the owner's standing leave to keep improving the game. **No Spanish speaker has read it yet**: ask a colleague who teaches in Spanish to.

- **What it does.** A student presses *Ayuda en español* on the join page, or with the tips once in the game. From then on the Spanish stands under the
  English of every tip, every step of the *First days* list, every job in the card over its button, and the choices most often met (a house, a place
  for it, a way of going, a call for men). It is kept on that Chromebook, and comes on by itself in a browser set to Spanish.
- **The English stays.** The teacher says it, the buttons carry it, and it is what the student is learning. So a button named in the Spanish keeps its
  English name, with the meaning beside it: *Presiona "Plant the field" (sembrar el campo)*. The bar's own buttons are English only, for room.
- **How.** `public/spanish-words.js` holds the lines, each English one exactly as the screen says it; `public/spanish.js` gives an element whose whole
  words are such a line the attribute `data-es`, and the style sheet draws it. No panel's text changes, so nothing the game compares, reads aloud or makes
  again is different. The words are fetched only when somebody turns it on.
- **Keeping it whole.** `tests/spanish.test.mjs`: a tip, a step, a job or what a job is, new or reworded, fails there until it has its Spanish.
- **Not in Spanish yet:** the family's news and journal, what people on the map say, the class questions, the films, and most reasons a job is refused.
  `ceiling:` these are made of parts by the server, sentence by sentence; the way out is a Spanish form beside each English one where it is made.
- **Not read aloud:** the listen button still reads the English.
