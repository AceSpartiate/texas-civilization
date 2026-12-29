// The sheet of paper the game teaches from (2026-12-28, the game review; docs/TEACHING.md): "How we got here" before Start, "Previously"
// as a class day opens, the question that ends one, Travis's letter, the words to know, and on the Host's page the end of the day
// and the talking points. One sheet, one thing on it at a time, and every one of them can be closed. It decides nothing.
import { HOW_WE_GOT_HERE } from '../sim/how-we-got-here.mjs';
import { DOCUMENTS } from '../sim/documents.mjs';
import { spriteFrame } from './art.js';
import { createStage } from './cutscene.js';
/** Each card's painting, what it shows, and how far it is let down so the strip shows what the card is about and not the road before it. */
export const CARD_PICTURES = Object.freeze({
  peoples: ['scene-open-country', 'A river through open Texas grassland, with a far-off herd of bison.', 0.45], settlers: ['scene-road-prairie', 'A wagon road across the prairie.', 0.4],
  slavery: ['scene-cotton-field', 'A cotton field with empty picking baskets.', 0.35], worry: ['scene-street-texian', 'A street in a settlers’ town.', 0.5],
  anahuac: ['scene-fort-anahuac', 'The brick fort at Anahuac above the bay.', 0.54], split: ['scene-street-gonzales', 'The street at Gonzales.', 0.5],
});

export function mountTeaching({ $, element, host, api, say, readAloud = null, words = [] }) {
  const sheet = element('section', '', 'sheet');
  sheet.id = 'sheet'; sheet.hidden = true; sheet.dataset.host = String(host);
  sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-labelledby', 'sheet-title');
  const chip = element('div', '', 'talk-chip'); chip.id = 'talk-chip'; chip.hidden = true;
  document.body.append(sheet, chip);
  let kind = null, at = 0, before = null, snapshot = null, key = '', draft = '', sentFor = '', lastStatus = null;
  const put = new Set();
  const session = () => snapshot?.sessionId || '';
  const remembered = name => { try { return sessionStorage.getItem(`teach:${session()}:${name}`) === '1'; } catch { return put.has(name); } };
  const remember = name => { put.add(name); try { sessionStorage.setItem(`teach:${session()}:${name}`, '1'); } catch { /* private browsing: kept in the page */ } };
  const button = (text, press, className) => { const one = element('button', text, className); one.type = 'button'; one.addEventListener('click', press); return one; };
  const listen = lines => (readAloud ? [readAloud.button(() => lines.map(line => (typeof line === 'string' ? { text: line, voice: 'narrator' } : line)), { className: 'read-aloud-sheet' })] : []);

  function close() {
    if (kind) remember(kind === 'previously' ? `previously-${snapshot?.teaching?.previously?.day}` : kind === 'question' ? `question-${snapshot?.teaching?.question?.id}` : kind);
    kind = null; key = ''; sheet.hidden = true; sheet.replaceChildren();
    before?.focus?.(); before = null;
  }
  function open(next, start = 0) {
    if (!kind) before = document.activeElement;
    kind = next; at = start; key = '';
    draw(); sheet.querySelector('[data-first]')?.focus();
  }
  /** The sheet's own frame: an eyebrow, a title, what is on it, and the buttons along its foot. */
  function page(eyebrow, title, body, foot, heard = []) {
    const heading = element('h2', title); heading.id = 'sheet-title'; heading.tabIndex = -1;
    const head = element('header', ''); head.append(element('span', eyebrow, 'eyebrow'), heading, ...listen(heard));
    const main = element('div', '', 'sheet-body'); main.append(...body);
    const bottom = element('footer', ''); bottom.append(...foot);
    sheet.dataset.kind = kind; sheet.replaceChildren(head, main, bottom); sheet.hidden = false;
    const first = bottom.querySelector('button:last-child'); if (first) first.dataset.first = 'true';
  }
  const dated = lines => { const list = element('ul', '', 'sheet-lines'); list.append(...lines.map(line => { const item = element('li', ''); item.append(element('b', line.date), element('span', line.text)); return item; })); return list; };
  const spoken = lines => lines.map(line => line.text);

  function drawCard() {
    const card = HOW_WE_GOT_HERE[at], [sprite, seen, lift] = CARD_PICTURES[card.id];
    const canvas = element('canvas', '', 'sheet-picture'); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', seen);
    page(`How we got here · ${at + 1} of ${HOW_WE_GOT_HERE.length} · ${card.years}`, card.title,
      [canvas, ...card.lines.map(line => element('p', line)), element('p', card.ask, 'sheet-ask')],
      [button(at === HOW_WE_GOT_HERE.length - 1 ? 'Close' : 'Skip', close, 'quiet'), ...(at ? [button('Back', () => { at--; draw(); }, 'quiet')] : []),
        ...(at < HOW_WE_GOT_HERE.length - 1 ? [button('Next', () => { at++; draw(); sheet.querySelector('[data-first]')?.focus(); })] : [])],
      [card.title, ...card.lines, card.ask]);
    const stage = createStage(canvas), shown = at;
    const paint = () => {
      if (kind !== 'cards' || at !== shown || !canvas.isConnected) return;
      stage.fit();
      if (!(spriteFrame(sprite) && stage.drawCover(sprite, spriteFrame(sprite), canvas.clientWidth, canvas.clientHeight, lift))) { stage.paintYard(canvas.clientWidth, canvas.clientHeight, 'day', { worn: false }); setTimeout(paint, 300); }
    };
    paint();
  }
  function drawLetter() {
    const letter = DOCUMENTS['travis-letter'], paper = element('div', '', 'letter');
    paper.append(...letter.head.map(line => element('p', line, 'letter-head')), ...letter.lines.map(line => element('p', line)), element('p', letter.signed, 'letter-signed'), element('p', letter.postscript, 'letter-ps'));
    const plain = element('dl', '', 'sheet-plain');
    for (const [hard, easy] of letter.plain) plain.append(element('dt', hard), element('dd', easy));
    page('In his own words', letter.title, [paper, element('h3', 'Hard words'), plain, element('p', letter.about), element('p', letter.source, 'sheet-source')],
      [button('Close', close)], letter.said.map(text => ({ text, voice: 'man' })));
  }
  function drawWords() {
    const list = element('dl', '', 'sheet-words no-words');
    for (const word of words) { const name = element('dt', word.name), spanish = element('i', word.spanish); spanish.lang = 'es'; if (word.spanish.toLowerCase() !== word.name.toLowerCase()) name.append(' · ', spanish); list.append(name, element('dd', word.means)); }
    page('English and Spanish', 'Words to know', [list], [button('Close', close)]);
  }
  function drawPreviously() {
    const told = snapshot.teaching.previously;
    page(`Before day ${told.day + 1}`, host ? 'Previously in our class' : 'Previously in your family', [dated(told.lines), element('p', host ? 'Press Resume when everybody is ready.' : 'Your teacher will start the class in a moment.', 'sheet-source')], [button('Close', close)], spoken(told.lines));
  }
  function drawQuestion() {
    const { question, today = [] } = snapshot.teaching;
    const form = element('textarea', ''); form.id = 'answer'; form.maxLength = 600; form.rows = 4; form.value = draft || question.answer; form.setAttribute('aria-label', question.text);
    form.placeholder = 'Write one or two sentences.';
    const note = element('p', question.answer ? 'Sent. You can change it until your teacher closes the question.' : 'Only your teacher reads this.', 'sheet-source'); note.setAttribute('role', 'status');
    form.addEventListener('input', () => { draft = form.value; });
    const send = button(question.answer ? 'Send again' : 'Send', async () => {
      send.disabled = true;
      try { await api('/api/answer', { question: question.id, text: form.value }); sentFor = question.id; draft = ''; note.textContent = 'Sent. You can change it until your teacher closes the question.'; send.textContent = 'Send again'; done.hidden = false; }
      catch (error) { note.textContent = error.message; }
      send.disabled = false;
    });
    const done = button('Close', close, 'quiet'); done.hidden = !question.answer;
    page('Today in your family', question.text, [...(today.length ? [dated(today)] : []), form, note], [done, send], [...spoken(today), question.text]);
  }
  /** The Host: a question to end the day with, the report, and the stop, in that order. */
  function drawDayEnd() {
    const { question, today = [], suggested = [], day = 1 } = snapshot.teaching || {};
    if (question) {
      page(`End of day ${day}`, question.text, [element('p', `${question.answered} of ${question.of} have answered.`, 'sheet-count'), ...(today.length ? [element('h3', 'Today'), dated(today)] : [])],
        [button('Close the question', () => order({ action: 'close-question' }), 'quiet'), button('Class report', report)]);
      return;
    }
    const own = element('input', ''); own.id = 'own-question'; own.maxLength = 240; own.placeholder = 'Or type your own question'; own.setAttribute('aria-label', 'Your own question');
    const list = element('div', '', 'sheet-choices');
    list.append(...suggested.map(text => button(text, () => order({ action: 'ask-question', question: text }), 'choice')));
    const ask = button('Ask it', () => order({ action: 'ask-question', question: own.value }), 'quiet');
    const line = element('div', '', 'sheet-own'); line.append(own, ask);
    page(`End of day ${day}`, 'Ask one question', [element('p', 'The class pauses and every student writes an answer. The answers go in your report, never on this screen.'), list, line],
      [button('Close', close, 'quiet'), button('Class report', report)]);
  }
  function drawReport() {
    page('For the teacher', 'Class report', [element('p', 'The report shows every student’s name and what they wrote. If this screen is on the projector, turn the projector off or freeze it first.')],
      [button('Back', () => open('day-end'), 'quiet'), button('Open the report', () => { window.open('/api/class-report', '_blank', 'noopener'); open('day-end'); })]);
  }
  const report = () => open('report');
  function drawTalk() {
    const talk = snapshot.teaching?.talk || drawTalk.last; if (!talk) return close();
    drawTalk.last = talk;
    page(talk.title, talk.question, [element('p', `Listen for: ${talk.listen}`, 'sheet-source')], [button('Done', () => { order({ action: 'talk-done', talk: talk.id }); drawTalk.last = null; close(); })]);
  }
  async function order(input) {
    try { await api('/api/command', { ...input, id: crypto.randomUUID?.() || `cmd-${Date.now()}-${Math.random().toString(36).slice(2)}` }); key = ''; }
    catch (error) { say(error.message); }
  }
  const DRAW = { cards: drawCard, letter: drawLetter, words: drawWords, previously: drawPreviously, question: drawQuestion, 'day-end': drawDayEnd, report: drawReport, talk: drawTalk };
  const draw = () => DRAW[kind]?.();

  sheet.addEventListener('keydown', event => { if (event.key === 'Escape' && kind !== 'question') { event.stopPropagation(); close(); } });
  document.addEventListener('click', event => {
    const opener = event.target.closest?.('[data-sheet]'); if (!opener) return;
    open(opener.dataset.sheet);
  });

  return {
    /** The letter's button for a report that brought word of it, or null. */
    letterFor(topicId) { const letter = Object.values(DOCUMENTS).find(one => one.topic === topicId); return letter ? (() => { const one = element('button', letter.button, 'report-letter'); one.type = 'button'; one.dataset.sheet = 'letter'; return one; })() : null; },
    /** Each snapshot: what the server says is on the sheet now. `free` is that nothing else has the whole screen. */
    show(next, { free = true } = {}) {
      snapshot = next;
      const teaching = next.teaching || {}, status = next.world?.status;
      // What has gone from the server goes from the sheet.
      if (kind === 'question' && !teaching.question) { draft = ''; close(); }
      if (kind === 'previously' && !teaching.previously) close();
      // The teacher has started: the cards are put away, and the journal keeps them.
      if (kind === 'cards' && !host && lastStatus === 'lobby' && status !== 'lobby') close();
      lastStatus = status;
      if (free && !kind) {
        if (!host && teaching.question && !remembered(`question-${teaching.question.id}`)) open('question');
        else if (teaching.previously && !remembered(`previously-${teaching.previously.day}`)) open('previously');
        else if (!host && !next.solo && status === 'lobby' && !remembered('cards')) open('cards');
      } else if (!host && teaching.question && kind !== 'question' && !remembered(`question-${teaching.question.id}`)) open('question');
      // The Host's count of answers is drawn again as it grows; a student's half-written answer never is.
      if (kind === 'day-end') { const now = JSON.stringify([teaching.question, teaching.suggested, teaching.today]); if (now !== key && !(document.activeElement?.id === 'own-question' && !teaching.question)) { draw(); key = now; } }
      const talk = host && !kind ? teaching.talk : null;
      chip.hidden = !talk;
      if (talk && chip.dataset.talk !== talk.id) {
        chip.dataset.talk = talk.id;
        chip.replaceChildren(element('span', talk.title, 'eyebrow'), element('p', talk.question),
          button('Pause and ask', () => { if (snapshot.world.status === 'running') order({ action: 'pause' }); open('talk'); }), button('Not now', () => order({ action: 'talk-done', talk: talk.id }), 'quiet'));
      }
    },
    open, close, get kind() { return kind; }, get sent() { return sentFor; },
  };
}
