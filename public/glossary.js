// Tap a word (2026-12-28, the game review; docs/TEACHING.md §5): the glossary's words (sim/glossary.mjs) are underlined where the game
// says them, and a tap opens one plain line with the Spanish. The words are marked with the browser's own highlights, so no
// panel's text is touched or made again. A browser without them (before Chrome 105) shows the journal's list only.
import { GLOSSARY, glossaryWord, wordsIn } from '../sim/glossary.mjs';

/** Where the words are looked for: what a student reads, never the names on the map or a button. */
const PLACES = '#sheet, #reports, #event-log, #military-words, #call-menu-text, #fight-words, #selection, #tip, #host-spotlight, #rumor-story, #class-screen-lines';
const SKIP = 'button, input, textarea, select, summary, a, .no-words';

export function mountGlossary({ element }) {
  const card = element('div', '', 'word-card');
  card.id = 'word-card'; card.hidden = true; card.setAttribute('role', 'status');
  document.body.append(card);
  const close = () => { card.hidden = true; };
  const open = (id, box) => {
    const word = glossaryWord(id); if (!word) return;
    const spanish = word.spanish.toLowerCase() === word.name.toLowerCase() ? null : element('span', `In Spanish: ${word.spanish}`, 'word-spanish');
    if (spanish) spanish.lang = 'es';
    card.replaceChildren(element('strong', word.name), element('span', word.means), ...(spanish ? [spanish] : []));
    card.hidden = false;
    const width = card.offsetWidth, height = card.offsetHeight;
    card.style.left = `${Math.max(8, Math.min(innerWidth - width - 8, box.left + box.width / 2 - width / 2))}px`;
    card.style.top = `${box.bottom + 6 + height < innerHeight ? box.bottom + 6 : Math.max(8, box.top - height - 6)}px`;
  };
  addEventListener('keydown', event => { if (event.key === 'Escape' && !card.hidden) { close(); event.stopPropagation(); } }, true);
  addEventListener('scroll', close, true);

  const marks = [];
  /** A sentence's words, read once: the panels say the same things tick after tick. */
  const read = new Map();
  const wordsOf = text => {
    let words = read.get(text);
    if (!words) { if (read.size > 400) read.clear(); read.set(text, words = wordsIn(text)); }
    return words;
  };
  const numbers = new WeakMap(); let last = 0;
  const numberOf = node => { if (!numbers.has(node)) numbers.set(node, ++last); return numbers.get(node); };
  if (globalThis.CSS?.highlights && globalThis.Highlight) {
    const highlight = new Highlight();
    CSS.highlights.set('glossary', highlight);
    let waiting = false, marked = '';
    const scan = () => {
      waiting = false;
      const found = [], key = [];
      for (const place of document.querySelectorAll(PLACES)) {
        if (!place.offsetParent && getComputedStyle(place).position !== 'fixed') continue;
        const seen = new Set(), walker = document.createTreeWalker(place, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (node.data.length < 4 || node.parentElement.closest(SKIP)) continue;
          for (const { id, start, end } of wordsOf(node.data)) {
            if (seen.has(id)) continue; seen.add(id);
            found.push({ id, node, start, end }); key.push(numberOf(node), start, end);
          }
        }
      }
      // The same words in the same places: what is marked stands, and nothing is made or painted again.
      if (key.join() === marked) return;
      marked = key.join(); marks.length = 0; highlight.clear();
      for (const { id, node, start, end } of found) {
        const range = new Range(); range.setStart(node, start); range.setEnd(node, end);
        highlight.add(range); marks.push({ id, range });
      }
    };
    // When the page has nothing better to do (2026-12-29): on a timer it fell between a snapshot's changes and their layout, and made the
    // browser lay the page out twice, every tick.
    const idle = globalThis.requestIdleCallback ? work => requestIdleCallback(work, { timeout: 1000 }) : work => setTimeout(work, 50);
    const soon = () => { if (!waiting) { waiting = true; setTimeout(() => idle(scan), 250); } };
    const watcher = new MutationObserver(soon);
    for (const place of document.querySelectorAll(PLACES)) watcher.observe(place, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'data-open'] });
    soon();
  }
  document.addEventListener('click', event => {
    if (card.contains(event.target)) return;
    close();
    if (event.target.closest?.(SKIP)) return;
    for (const { id, range } of marks) for (const box of range.getClientRects()) {
      // A finger is wider than a line of text: four pixels round the word count as the word.
      if (event.clientX >= box.left - 4 && event.clientX <= box.right + 4 && event.clientY >= box.top - 4 && event.clientY <= box.bottom + 4) return open(id, box);
    }
  });
  return { words: GLOSSARY, open, close };
}
