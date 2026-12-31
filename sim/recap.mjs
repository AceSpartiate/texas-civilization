// What happened between two moments of a class, in a few short lines: "Previously" as a class opens and "Today" as it stops
// (2026-12-28, the game review; docs/TEACHING.md §2). Pure reading of the world: nothing here is stored and nothing decides anything.
//
// The class's lines are only what the Host's page already shows everybody (public events). A family's lines are only its own events
// and the news that reached it, on the day it reached it, so a recap can never tell a family what it has not heard.
import { dateOf } from './clock.mjs';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (world, minute) => { const at = dateOf(world, minute); return `${MONTHS[at.getUTCMonth()]} ${at.getUTCDate()}`; };
/** The day on the class's calendar, as the recap and the report write it. */
export const dayWords = (world, minute = world.minute) => `${day(world, minute)}, ${dateOf(world, minute).getUTCFullYear()}`;

export const CLASS_LINES = 4, FAMILY_LINES = 4;
/** The class's own turning points, the weightiest first where there are more than there is room for. */
const CLASS_TYPES = Object.freeze({ milestone: 3, 'period-opens': 3, army: 2, spotlight: 1 });
/** What a family remembers of a day; anything else of importance 3 is a question it has already answered or a line at a camp. */
const FAMILY_TYPES = Object.freeze({ consequence: 3, property: 3, memory: 2, army: 2, 'site-chosen': 2, arrival: 2 });
/** The news a class is taught by, in words short enough to be read off a wall: always kept before the talk of columns and camps. */
const GREAT_NEWS = Object.freeze({
  'cannon-request': 'Mexican soldiers came to take back the cannon at Gonzales.',
  'gonzales-outcome': 'The first shots of the war were fired at Gonzales. The Texians kept the cannon.',
  'goliad-taken': 'Volunteers took the fort at Goliad.',
  'bexar-storming': 'The volunteers took Béxar, house by house.',
  'alamo-siege': 'Santa Anna’s army surrounded the Alamo. Travis wrote to ask for help.',
  declaration: 'Texas declared itself independent of Mexico on March 2.',
  'alamo-fall': 'The Alamo fell on March 6. Nearly every defender was killed.',
  'goliad-massacre': 'Fannin’s men, who had surrendered, were shot at Goliad.',
  'san-jacinto': 'Houston’s army won at San Jacinto.',
});
/** The day's round of a farm: told added up, in the family's one line of its work (`workLine`), and never one errand at a time. */
const ROUND = / put in .*(corn|cotton)\b.* plots?\b| fenced the |logs went onto the pile|brought in [\d.]+ (food|cotton)|ready to bring in|\bhoe is worn|came out of the mud|sold [\d.]+ \w+ at the store|could carry [\d.]+ \w+ home and left|^[^.]+ left [^.]+ with [^.]+\.$|^The water is up at the ford/;
/** A battle's long account to a family: its own man's part is told on a line of its own, and the news says the rest. */
const ACCOUNT = /^(What happened:|What the men )/;
const within = (event, from, to) => event.minute >= from && event.minute <= to && event.visibility !== 'sealed' && event.text;

/**
 * A text's first sentence that says something: an initial ("Stephen F. Austin") is not its end, and a bare heading ("Word from
 * Béxar.") is passed over for what follows it.
 */
export function openingLine(text) {
  const sentences = String(text || '').trim().split(/(?<=[^\s.][^\s.][.!?]['’”"]?)\s+(?=[\p{Lu}“"'‘¡¿])/u);
  const first = sentences.find(sentence => sentence.split(/\s+/).length > 4) || sentences[0] || '';
  return first.trim();
}

/** The heaviest few, put back in the order they happened, with a line said twice said once. */
function keep(lines, most) {
  const seen = new Set();
  return lines.filter(line => !seen.has(line.text) && seen.add(line.text))
    .map((line, index) => ({ ...line, index }))
    .sort((a, b) => b.weight - a.weight || b.minute - a.minute || b.index - a.index).slice(0, most)
    .sort((a, b) => a.minute - b.minute || a.index - b.index);
}
const shown = (world, line) => ({ date: day(world, line.minute), text: line.text });

/** The class between two moments: `[{ date, text }]`, at most `CLASS_LINES`. */
export function classRecap(world, from, to = world.minute, most = CLASS_LINES) {
  const lines = (world.events || []).filter(event => event.visibility === 'public' && event.importance >= 2 && CLASS_TYPES[event.type] && within(event, from, to))
    .map(event => ({ minute: event.minute, text: openingLine(event.text), weight: CLASS_TYPES[event.type] }));
  return keep(lines, most).map(line => shown(world, line));
}

const many = (count, one, more = `${one}s`) => `${count} ${count === 1 ? one : more}`;
/**
 * What the family did with its days, added up from its own events in one line, or null: a student opening the class again reads what
 * their own people did and not only what the war did (the study of 2026-12-30, its seventh).
 */
export function workLine(world, householdId, from, to = world.minute) {
  const done = { fields: 0, fences: 0, food: 0, cotton: 0, game: 0, fish: 0, coin: 0, logs: 0 };
  for (const event of world.events || []) {
    if (event.householdId !== householdId || !within(event, from, to)) continue;
    const text = event.text, number = pattern => Number(text.match(pattern)?.[1] || 0);
    if (/^\S.* put in .*(corn|cotton)\b.* plots?\b/.test(text)) done.fields += 1;
    if (/ fenced the /.test(text)) done.fences += 1;
    done.food += number(/ brought in ([\d.]+) food/); done.cotton += number(/ brought in ([\d.]+) cotton/); done.logs += number(/(\d+) logs went onto the pile/);
    if (event.type === 'hunt-kill') done.game += 1;
    if (/ brought home (perch|trout|catfish|fish)/.test(text)) done.fish += 1;
    if (event.coin > 0 && / sold /.test(text)) done.coin += event.coin;
  }
  const said = [done.fields && `planted ${done.fields === 1 ? 'once' : `${done.fields} times`}`, done.logs && `cut ${many(done.logs, 'log')}`, done.fences && `built ${many(done.fences, 'fence')}`,
    (done.food || done.cotton) && `brought in ${[done.food && `${Math.round(done.food)} food`, done.cotton && `${Math.round(done.cotton)} cotton`].filter(Boolean).join(' and ')}`,
    done.game && `shot ${many(done.game, 'animal')} for meat`, done.fish && `caught fish ${done.fish === 1 ? 'once' : `${done.fish} times`}`, done.coin && `earned ${many(done.coin, 'real', 'reales')} at the store`].filter(Boolean);
  return said.length ? `Your family ${said.length > 1 ? `${said.slice(0, -1).join(', ')} and ${said.at(-1)}` : said[0]}.` : null;
}

const heardWords = line => (/^(Word|It is said|News)\b/.test(line) ? line : `Word came: ${line}`);
/** One family between two moments: its own story and the news that reached it, `[{ date, text }]`, at most `most`. */
export function familyRecap(world, householdId, from, to = world.minute, most = FAMILY_LINES) {
  const own = (world.events || []).filter(event => event.householdId === householdId && event.importance >= 2 && !event.ambient && FAMILY_TYPES[event.type] && !ACCOUNT.test(event.text || '') && !ROUND.test(event.text || '') && within(event, from, to))
    .map(event => ({ minute: event.minute, text: openingLine(event.text), weight: event.importance + FAMILY_TYPES[event.type] }));
  const heard = Object.entries(world.knowledge?.households?.[householdId] || {})
    .filter(([, report]) => report?.text && report.receivedMinute >= from && report.receivedMinute <= to)
    .map(([topic, report]) => ({ minute: report.receivedMinute, text: heardWords(report.status !== 'rumor' && GREAT_NEWS[topic] || openingLine(report.text)), weight: GREAT_NEWS[topic] ? 8 : 4 }));
  const work = workLine(world, householdId, from, to), told = keep([...own, ...heard].filter(line => line.text.split(/\s+/).length > 4), work ? most - 1 : most).map(line => shown(world, line));
  return work ? [{ date: 'Your work', text: work }, ...told] : told;
}

/** Whether at least half the families have heard of it: the questions stand on the projector, and never tell a class what it has not heard. */
const happened = (world, topic) => { const all = Object.values(world.knowledge?.households || {}); return all.length > 0 && all.filter(heard => heard?.[topic]).length * 2 >= all.length; };

/**
 * Questions a teacher can end a day with, the nearest to what the class has just lived first, and one that always fits. Each asks
 * why or what it cost, never who was right.
 */
const QUESTIONS = Object.freeze([
  [world => happened(world, 'san-jacinto'), 'Texas won at San Jacinto. What did your family lose before that happened?'],
  [world => happened(world, 'goliad-massacre'), 'What is the difference between a battle and a massacre? Use Goliad in your answer.'],
  [world => world.period === 3, 'What did your family take, and what did it leave behind? Explain one choice.'],
  [world => happened(world, 'alamo-fall'), 'Why did the fall of the Alamo change what families did?'],
  [world => happened(world, 'alamo-siege'), 'Travis asked for help. Give one reason to go and one reason to stay home.'],
  [world => world.period === 2, 'The fighting has stopped for the winter. Is the war over? Explain why you think so.'],
  [world => happened(world, 'bexar-storming'), 'The volunteers took Béxar. What did it cost the families who sent somebody?'],
  [world => Boolean(world.army), 'Would your family send somebody to the army? Give two reasons.'],
  [world => happened(world, 'cannon-request'), 'Why would the people of Gonzales not give back the cannon?'],
  [() => true, 'Why did your family come to Texas? What did it leave behind?'],
  [() => true, 'What did your family hear today that it could not be sure of?'],
]);
export const ALWAYS_QUESTION = 'What was the hardest choice your family made today? What did it cost?';
export const questionsFor = world => [ALWAYS_QUESTION, ...QUESTIONS.filter(([when]) => when(world)).map(([, text]) => text)].slice(0, 3);
