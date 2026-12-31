# What the game teaches outside play

The owner asked for a review of the whole game (2026-12-28), then *"Do 1-6 in order."* This is the fourth group: teach more, and show what was
learned. Everything here can be skipped, nothing stops the class by itself, and nothing here decides anything in the world.

Proof: `tests/teaching.test.mjs`, `npm run test:teaching-injections`, `npm run test:teaching` (the browser).

## 1. "How we got here"

A film of a minute and three quarters before Start: who already lived in Texas, Mexico's invitation to settlers, slavery, Mexico's worry, Austin's
arrest, and the country splitting in 1835 (`sim/how-we-got-here.mjs`; `HIST-TEX-1188` to `-1193`). It took the place of six cards to read on
2026-12-30 (owner: *"We should ditch the readings and build a high quality cutscene."*). [FILMS.md](FILMS.md) has the whole of it.

- A student sees it once, when the wagon is packed and the class is still waiting. It ends on their own family. Start closes it.
- The Host can play it on the projector from the lobby, and is then given four questions to ask.
- Slavery is told as something done to people. The people themselves are never a number to be managed (VISION.md §15).

## 2. "Previously"

When a class is opened again, or a new period begins, each page tells the last class day in four lines or fewer (`sim/recap.mjs`).
The Host's page tells only public events. A family's page tells only its own events and the news that has reached it, on the day it came.
A rumor stays a rumor. It goes when the class moves.

A class day ends at Stop for today, at the next period, or when the class is opened again. Stopping and then opening again is one break.
The days are kept in the save beside the world (`teaching`, `server/teaching.mjs`). A class saved earlier has none, and is told its whole story once.

## 3. The question at the end, and the report

The Host presses **Question and report**. Three questions are offered and the teacher can type another. The questions stand on the projector, so one
about an event is offered only once at least half the families have heard of it.

- Asking pauses the class. Each student writes a sentence or two, and can change it until the question closes.
- **The answers go only to the report.** The Host's page, which is projected, is told how many have answered. No student sees another's.
- Resume, Stop for today, the next period or the next question closes it. The last twelve questions are kept.
- The report (`GET /api/class-report`, the Host's key only) is a page of its own, black on white, to print or save as a PDF: what happened,
  three questions to talk about, and each student's family with its answers. One day, or the whole class.
- It opens in its own tab. **It shows students' names and answers: do not open it on the projector.**

**The family's own days** (2026-12-31): "Previously" and "Today" begin a family's lines with its work added up in one line ("Your family
planted 2 times, built 1 fence, brought in 8 food…", `sim/recap.mjs` `workLine`), and no errand is told on its own any more.

**The teacher's sheet** (2026-12-31, `server/teacher-sheet.mjs`, `GET /api/teacher-sheet`, the Host's key only): two printed pages with the
days, a day's routine, six questions and what to listen for, what the films leave out, what is invented, and the standards of 19 TAC
113.19(c). Each answer names its claims in `HISTORY.md`, and a test holds the days to `TEACHER.md`.

## 4. Travis's letter

A family that has heard of the siege can open the letter itself from the journal and hear it read (`sim/documents.mjs`, `HIST-TEX-1194`). It is
word for word from the original at the Texas State Library, with its own spelling and the hard words explained below.

## 5. Words to know

Thirty-three words with a plain meaning and, where there is one, the Spanish (`sim/glossary.mjs`). A word is underlined once in a panel;
a tap opens its meaning. The whole list is in the journal. They are drawn with the browser's own highlights (`public/glossary.js`), so no text is
changed. `ceiling:` a browser without CSS highlights shows no underlines and still has the list.

## 6. Pause and talk

Six moments offer the Host a question: the first shots, the army, Travis's letter, the Declaration, Goliad and San Jacinto (`sim/talk.mjs`).
**Pause and ask** stops the class and shows it large, with what to listen for. **Not now** puts it away. An offer stands two days on the class's
calendar. No question tells what has not reached the families: Goliad's waits for the word of it. Students' pages are sent nothing.

## 7. People named

Word of the Declaration names George Childress, Lorenzo de Zavala, José Antonio Navarro and José Francisco Ruiz (`HIST-TEX-1195`). The
rider who brings it can be asked whether everybody is to be free now, and what of the Cherokees: that the paper frees nobody held in slavery
(`HIST-TEX-1200`), and that Houston promised the Cherokees their land a week before. The
Comanche, Karankawa and Cherokee are named on the first card. Children no longer play "Indians and rangers"; they play at wolf and sheep.

## 8. Not proved

No teacher or class has used any of this. Whether seventh graders read six cards, and how long the question takes, is for the classroom to say.
