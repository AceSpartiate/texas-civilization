// The class's days, the question that ends one, and the report a teacher prints (2026-12-28, the game review; docs/TEACHING.md).
//
// All of it is beside the world, in the save's own `teaching`, because none of it is world state: which class day it is and where it
// began, the questions asked and what each student wrote, and the talking points the teacher has put away. Absent on every class
// saved before today and on one still in the lobby, which is the correct empty value, so no `saveVersion` moved.
//
// What a student writes goes to the teacher's report and nowhere else: never into the world, never to another student, and never onto
// the Host's page, which is projected - that is told only how many have answered.
import { classRecap, dayWords, familyRecap, questionsFor } from '../sim/recap.mjs';
import { TALK, talkNow } from '../sim/talk.mjs';
import { householdName } from '../sim/family.mjs';

export const ANSWER_MOST = 600, QUESTION_MOST = 240, QUESTIONS_KEPT = 12;
// From the class's own beginning, so one saved before any of this is told its whole story the first time it is opened again.
const fresh = () => ({ day: 1, from: 0, days: [], asked: [], talked: [] });
/** The class's own record, made when it is first needed. */
export const teachingOf = s => (s.teaching ||= fresh());
const openQuestion = teaching => { const last = teaching?.asked.at(-1); return last?.open ? last : null; };
export const closeQuestion = s => { const open = openQuestion(s.teaching); if (open) open.open = false; };

/**
 * A class day has ended - Stop for today, the next period, the class opened again another time - and the next begins where it stood.
 * Nothing when the class has not moved since the last, so stopping and then opening the class is one break and not two.
 */
export function breakDay(s) {
  if (s.world.status === 'lobby') return;
  const teaching = teachingOf(s);
  closeQuestion(s);
  if (s.world.minute <= teaching.from) return;
  teaching.days.push({ day: teaching.day, from: teaching.from, to: s.world.minute });
  teaching.day += 1; teaching.from = s.world.minute;
}

const words = (text, most) => (typeof text === 'string' ? text.replace(/[^\P{C}\n]/gu, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, most) : '');

/** The Host asks the class a question: everybody stops, and each student writes a sentence or two. */
export function askQuestion(s, text) {
  if (!['running', 'paused', 'ended'].includes(s.world.status)) throw new Error('Start the class first.');
  const question = words(text, QUESTION_MOST);
  if (question.length < 5) throw new Error('Type a question, or choose one.');
  const teaching = teachingOf(s);
  closeQuestion(s);
  if (s.world.status === 'running') s.world.status = 'paused';
  teaching.serial = (teaching.serial || 0) + 1;
  teaching.asked.push({ id: `q${teaching.serial}`, day: teaching.day, minute: s.world.minute, question, open: true, answers: {} });
  if (teaching.asked.length > QUESTIONS_KEPT) teaching.asked.splice(0, teaching.asked.length - QUESTIONS_KEPT);
}

/** A student's answer, kept under their family; sent again it takes the place of the last, until the question closes. */
export function answerQuestion(s, householdId, id, text) {
  const open = openQuestion(s.teaching);
  if (!open || open.id !== id) throw new Error('That question has closed.');
  const answer = words(text, ANSWER_MOST);
  if (!answer) throw new Error('Write your answer first.');
  const name = Object.values(s.clients).find(client => client.householdId === householdId)?.name;
  if (!name) throw new Error('Only a student in this class can answer.');
  open.answers[householdId] = { name, text: answer };
}

/** A talking point put away. */
export function putAwayTalk(s, id) {
  if (!TALK.some(one => one.id === id)) throw new Error('There is no such talking point.');
  const teaching = teachingOf(s);
  if (!teaching.talked.includes(id)) teaching.talked.push(id);
}

/** What a page is sent. The recap goes only while the class stands still at the start of a day, or while its question is open. */
export function teachingView(s, identity) {
  const { world, teaching } = s, host = identity.role === 'host';
  if (world.status === 'lobby') return null;
  const lines = (from, to) => (host ? classRecap(world, from, to) : familyRecap(world, identity.householdId, from, to));
  const view = {};
  const open = openQuestion(teaching), last = teaching?.days.at(-1);
  if (open) {
    view.question = { id: open.id, text: open.question, ...(host ? { answered: Object.keys(open.answers).length, of: Object.keys(s.clients).length } : { answer: open.answers[identity.householdId]?.text || '' }) };
    view.today = lines(teaching.from > 0 && world.minute === teaching.from && last ? last.from : teaching.from, world.minute);
  } else if (world.status === 'paused' && last && world.minute === teaching.from) {
    const said = lines(last.from, last.to);
    if (said.length) view.previously = { day: last.day, lines: said };
  }
  if (host) {
    view.day = teaching?.day || 1;
    view.suggested = questionsFor(world);
    const talk = talkNow(world, teaching?.talked);
    if (talk) view.talk = talk;
  }
  return Object.keys(view).length ? view : null;
}

const escape = text => String(text ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const list = lines => (lines.length ? `<ul>${lines.map(line => `<li><b>${escape(line.date)}.</b> ${escape(line.text)}</li>`).join('')}</ul>` : '<p class="none">Nothing to tell yet.</p>');

/** Which stretch of the class the report covers: one of its days by number, the whole class, or (nothing asked) the newest day played. */
function stretch(world, teaching, wanted) {
  const days = [...(teaching?.days || [])];
  if (world.minute > (teaching?.from ?? 0) || !days.length) days.push({ day: teaching?.day || 1, from: teaching?.from ?? 0, to: world.minute });
  if (wanted === 'all') return { days, day: 'all', from: days[0].from, to: world.minute };
  return { days, ...(days.find(one => String(one.day) === String(wanted)) || days.at(-1)) };
}

/** The report as a page of its own, black on white, to print or save as a PDF. */
export function classReport(s, wanted) {
  const { world, teaching } = s, span = stretch(world, teaching, wanted), all = span.day === 'all';
  const asked = (teaching?.asked || []).filter(one => all || one.day === span.day);
  const students = Object.values(s.clients).sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const link = (day, label) => (String(day) === String(span.day) ? `<b>${label}</b>` : `<a href="/api/class-report?day=${day}">${label}</a>`);
  const family = client => {
    const household = world.households[client.householdId];
    if (!household) return '';
    const people = household.members.map(id => world.entities[id]).filter(Boolean);
    const dead = people.filter(person => person.health?.condition === 'dead').length, taken = people.filter(person => person.health?.condition === 'captured').length;
    const facts = [world.map?.sites?.[household.settlementId]?.name, `${people.length - dead - taken} living`, dead && `${dead} dead`, taken && `${taken} taken prisoner`, `${household.resources?.money || 0} reales`].filter(Boolean).join(' · ');
    const answers = asked.map(one => `<p class="q">${escape(one.question)}</p><p class="a">${one.answers[client.householdId] ? escape(one.answers[client.householdId].text).replace(/\n/g, '<br>') : '<span class="none">No answer.</span>'}</p>`).join('');
    return `<section class="family"><h3>${escape(client.name)} <small>${escape(householdName(world, household))}</small></h3><p class="facts">${escape(facts)}</p>${list(familyRecap(world, household.id, span.from, span.to, all ? 8 : 4))}${answers}</section>`;
  };
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Class report${s.className ? `: ${escape(s.className)}` : ''}</title><link rel="stylesheet" href="/class-report.css"></head><body>
<nav>${span.days.map(one => link(one.day, `Day ${one.day}`)).join(' ')} ${link('all', 'Whole class')} <button type="button" id="print">Print or save as PDF</button></nav>
<header><h1>${escape(s.className || 'Our class')}: ${all ? 'the whole class' : `day ${span.day}`}</h1><p>${escape(dayWords(world, span.from))} to ${escape(dayWords(world, span.to))} in the story. ${students.length} ${students.length === 1 ? 'student' : 'students'}.</p></header>
<section><h2>What happened</h2>${list(classRecap(world, span.from, span.to, all ? 12 : 6))}</section>
<section><h2>Questions to talk about</h2><ol>${questionsFor(world).map(text => `<li>${escape(text)}</li>`).join('')}</ol></section>
<section><h2>Each family</h2>${students.map(family).join('') || '<p class="none">Nobody has joined yet.</p>'}</section>
<footer>The families are invented. The battles, dates and famous people are real.</footer><script src="/class-report.js"></script></body></html>`;
}
