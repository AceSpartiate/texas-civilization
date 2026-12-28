// Six moments worth stopping for (2026-12-28, the game review; docs/TEACHING.md §6). When the class passes one, the Host's page
// offers a question; the teacher pauses and asks it, or puts it away. Nothing stops by itself, and nothing is sent to a student.
//
// `moment` is a date of the director's own timeline (sim/directors.mjs `TIMELINE`). The Host's page may know a thing before the
// families do, and it is projected: a question never tells what has not reached the families (`Goliad` waits for the word of it).
import { momentOf } from './directors.mjs';

/** How long an offer stands on the class's calendar before it is too late to be about anything: two days. */
export const TALK_STANDS = 2 * 1440;
export const TALK = Object.freeze([
  { id: 'cannon', moment: 'publicOutcome', title: 'The first shots', question: 'Both sides say the cannon is theirs. Who has the better claim, and why?', listen: 'Mexico lent it. Gonzales wanted it for its own defense. Listen for both sides.' },
  { id: 'army', moment: 'detachment', title: 'An army of neighbors', question: 'What happens on a farm when the father goes to war?', listen: 'Food, fields, danger, and who has to do the work now.' },
  { id: 'letter', moment: 'travis-colonies', title: 'Travis asks for help', question: 'Who has heard Travis’s letter? Should your family send somebody?', listen: 'What each family really knows, and how old the news is.' },
  { id: 'declaration', moment: 'declaration-news', title: 'A new country', question: 'The convention has declared Texas independent. Who gains, and who is left out?', listen: 'Enslaved people, Tejanos and Native nations as well as settlers.' },
  { id: 'goliad', moment: 'massacre-word', title: 'The word from Goliad', question: 'What should an army do with the enemies who surrender to it?', listen: 'Santa Anna ordered them shot. General Urrea, who had captured them, had asked for mercy.' },
  { id: 'san-jacinto', moment: 'victory-word', title: 'After San Jacinto', question: 'The fighting lasted 18 minutes and the killing went on longer. What should a winner do?', listen: 'Compare it with Goliad, and with the capture of Santa Anna.' },
].map(Object.freeze));

/** The newest moment the class has just passed and not put away, or null. */
export function talkNow(world, put = []) {
  if (!world?.map?.source || !['running', 'paused'].includes(world.status)) return null;
  const now = world.minute, passed = TALK.filter(one => now >= momentOf(world, one.moment) && now < momentOf(world, one.moment) + TALK_STANDS);
  const one = passed.at(-1);
  if (!one || put.includes(one.id)) return null;
  const { id, title, question, listen } = one;
  return { id, title, question, listen };
}
