// Help in Spanish (2026-12-31, from the game study: "Spanish help covers 33 words. Tips and questions would be the next step";
// docs/SPANISH_HELP.md). A student who turns it on sees the Spanish of each tip, each step of the First days list, each job and each choice
// under its English. **The English stays**: the teacher says it, the buttons carry it, and it is what the student is learning.
//
// No panel's text is touched: an element whose whole text is a line the dictionary knows is given `data-es`, and the style sheet draws that
// under it. So nothing the game compares, reads aloud or makes again each tick is different, and a line with no Spanish is only English.
const WHERE = '#join, #away, #rejoin, #key-card, #tip, #tips-list, #first-days, #panel-tip, #site-choose, #survey-choose, #house-card, #military-notice, #selection, #call-menu, #errand, #errand-tip, #going, #auto-ask, #leaving, #encounter, #error';
const SKIP = 'canvas, input, select, textarea, svg, script, .sr-only, .no-words, [lang=es]';
const KEY = 'tr_spanish';

/** The Spanish of a line, or null: a whole line, or one with a name or a number in it. */
export function spanishOf(text, { lines, patterns }) {
  const said = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (said.length < 3) return null;
  if (Object.hasOwn(lines, said)) return lines[said];
  for (const [pattern, spanish] of patterns) {
    const found = pattern.exec(said);
    if (found) return spanish.replace(/\$(\d)/g, (_, n) => found[Number(n)]);
  }
  return null;
}

export function mountSpanish({ element, store = null, language = '' }) {
  let on = false, words = null, waiting = false, watcher = null;
  const known = new Map(), buttons = [];
  const kept = () => { try { return store?.getItem(KEY); } catch { return null; } };
  const soon = () => {
    if (waiting || !on) return;
    waiting = true;
    setTimeout(() => (globalThis.requestIdleCallback ? requestIdleCallback(scan, { timeout: 600 }) : scan()), 120);
  };
  const lookUp = text => {
    if (!known.has(text)) { if (known.size > 600) known.clear(); known.set(text, spanishOf(text, words)); }
    return known.get(text);
  };
  function scan() {
    waiting = false;
    if (!on || !words) return;
    for (const place of document.querySelectorAll(WHERE)) {
      if (place.hidden) continue;
      for (const one of [place, ...place.querySelectorAll('*')]) {
        // Only what holds words of its own: a heading, a button's name, a paragraph, a tip with its listen button, the words over a box to type in.
        if (one.matches(SKIP) || [...one.children].some(child => !child.matches('input, .read-aloud'))) continue;
        let own = ''; for (const node of one.childNodes) if (node.nodeType === 3) own += node.data;
        if (!own) { if (one.dataset.es) delete one.dataset.es; continue; }
        const spanish = lookUp(own) || '';
        if ((one.dataset.es || '') === spanish) continue;
        if (spanish) one.dataset.es = spanish; else delete one.dataset.es;
      }
    }
  }
  async function turn(to) {
    on = to;
    try { store?.setItem(KEY, on ? 'yes' : 'no'); } catch { /* a private window is allowed to forget */ }
    document.documentElement.toggleAttribute('data-spanish', on);
    for (const button of buttons) button.setAttribute('aria-pressed', String(on));
    if (!on) { watcher?.disconnect(); watcher = null; for (const one of document.querySelectorAll('[data-es]')) delete one.dataset.es; return; }
    if (!words) {
      const { SPANISH_LINES, SPANISH_PATTERNS } = await import('/spanish-words.js');
      words = { lines: SPANISH_LINES, patterns: SPANISH_PATTERNS.map(([pattern, spanish]) => [new RegExp(pattern, 'u'), spanish]) };
    }
    if (!on) return;
    if (!watcher) { watcher = new MutationObserver(soon); watcher.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); }
    scan();
  }
  /** A switch for it: on the join page, where a student who needs it starts, and with the tips. */
  function button() {
    const one = element('button', 'Ayuda en español', 'spanish-switch');
    one.type = 'button'; one.lang = 'es'; one.setAttribute('aria-pressed', String(on)); one.title = 'Spanish under the English: tips, steps, jobs and choices';
    one.addEventListener('click', () => turn(!on));
    buttons.push(one);
    return one;
  }
  // Kept on this browser; before anybody has chosen, on where the browser itself is in Spanish.
  if ((kept() ?? (/^es\b/i.test(language) ? 'yes' : 'no')) === 'yes') turn(true);
  return { button, turn, get on() { return on; } };
}
