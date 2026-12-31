/**
 * What is happening in the fight, in one short line along the bottom of the map, and "How do we know?" (2026-12-28, the game review;
 * docs/BATTLES.md §18). The whole caption stood over the top of the fight, up to a hundred and seventy-seven words of it, and changed
 * before a class could read it. The line is the server's (`battle.brief`, sim/battle-brief.mjs); the button opens the whole account and
 * where it comes from, and what is open stays as it was opened while the fight goes on, so a reader can finish.
 */

/** Everything the line may not stand on or under. */
const FURNITURE = '#family-panel, #host-live, #hud-left > *, #hud-right > *, #military-notice, #map-tools > *, #map-framing, #host-spotlight, #talk-chip, #tip, #selection, .panel-row[data-focused=true] .panel-icons';
const GAP = 10, NARROWEST = 260, WIDEST = 720, BESIDE = 560, CORNER = 24;

/** The clear stretch along the bottom band, between the columns down the sides. */
function stretch(frame, boxes) {
  const band = frame.bottom - Math.max(160, frame.height * .3);
  let left = frame.left + GAP, right = frame.right - GAP;
  // The columns down the sides: what reaches from above the band down into it.
  for (const box of boxes) {
    if (box.bottom <= band || box.top >= band) continue;
    if ((box.left + box.right) / 2 < frame.left + frame.width / 2) left = Math.max(left, box.right + GAP); else right = Math.min(right, box.left - GAP);
  }
  return { band, left, right };
}
/**
 * Whether what the student has open (`opened`: a person's card, a tip) leaves no room for the line that there would be without it. The line
 * then waits until they put it away: it lay across the card and the tip and hid the words of both (seen 2026-12-31).
 */
export function crowdedOut(frame, boxes, opened) {
  const wide = list => { const { left, right } = stretch(frame, list); return right - left >= NARROWEST; };
  return opened.length > 0 && !wide([...boxes, ...opened]) && wide(boxes);
}

/**
 * Where the line goes: the widest clear stretch along the bottom, over whatever stands at the foot of the screen there. `boxes` and
 * `frame` are page rectangles; `height` is the line's own. Returns `{ left, width, bottom }` in the frame's pixels.
 */
export function roomForWords(frame, boxes, height) {
  const { band, ...clear } = stretch(frame, boxes);
  let { left, right } = clear;
  if (right - left < NARROWEST) { left = frame.left + GAP; right = frame.right - GAP; }
  // Past whatever stands at the foot of the screen, from the bottom up: beside what stands in a corner, while there is room for a
  // whole line there, or over it.
  let foot = frame.bottom - GAP;
  for (const box of boxes.filter(one => one.top >= band).sort((a, b) => b.bottom - a.bottom)) {
    if (box.right <= left || box.left >= right || box.bottom <= foot - height || box.top >= foot) continue;
    if (box.left <= frame.left + CORNER && right - box.right - GAP >= BESIDE) left = box.right + GAP;
    else if (box.right >= frame.right - CORNER && box.left - GAP - left >= BESIDE) right = box.left - GAP;
    else foot = box.top - GAP;
  }
  const width = Math.min(WIDEST, right - left), at = Math.max(left, Math.min(right - width, frame.left + (frame.width - width) / 2));
  return { left: Math.round(at - frame.left), width: Math.round(width), bottom: Math.round(frame.bottom - foot) };
}

export function mountFightWords({ $, host = false }) {
  const root = $('#fight-words'), title = $('#fight-words-title'), line = $('#fight-words-line'), button = $('#fight-words-know'), card = $('#fight-words-card');
  root.dataset.host = String(host);
  let shown = null, placedAt = 0, key = '';
  const close = () => { card.hidden = true; button.setAttribute('aria-expanded', 'false'); button.textContent = 'How do we know?'; };
  button.addEventListener('click', () => {
    if (!card.hidden) { close(); return; }
    if (!shown) return;
    $('#fight-words-whole').textContent = shown.caption;
    $('#fight-words-from').textContent = shown.sources ? `This comes from ${shown.sources}` : '';
    $('#fight-words-note').textContent = shown.staging || '';
    card.hidden = false; button.setAttribute('aria-expanded', 'true'); button.textContent = 'Close'; placedAt = 0;
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !card.hidden) { close(); button.focus(); } });
  return {
    /** Every frame of a fight, or null when there is none. Measured four times a second and when the words change. */
    show(battle, canvas, now) {
      if (!battle?.brief) { if (!root.hidden) { root.hidden = true; close(); } shown = null; key = ''; window.__battleCaption = null; return; }
      const next = `${battle.id}:${battle.phase}`;
      if (next !== key) {
        // Another fight closes the card; another moment of this one does not.
        if (shown && shown.id !== battle.id) close();
        shown = battle; key = next; placedAt = 0;
        // "Night. Night. The guns fall quiet": a line that opens with its own title says it once.
        title.textContent = battle.title || ''; title.hidden = !battle.title || battle.brief.startsWith(`${battle.title}.`);
        line.textContent = battle.brief;
      }
      root.hidden = false;
      if (now - placedAt < 250) return;
      placedAt = now || 1;
      const frame = canvas.getBoundingClientRect();
      const stands = [...document.querySelectorAll(FURNITURE)].filter(one => !one.hidden && !root.contains(one)).map(one => ({ opened: one.id === 'selection' || one.id === 'tip', box: one.getBoundingClientRect() })).filter(({ box }) => box.width && box.height);
      const boxes = stands.map(one => one.box);
      root.style.visibility = card.hidden && crowdedOut(frame, stands.filter(one => !one.opened).map(one => one.box), stands.filter(one => one.opened).map(one => one.box)) ? 'hidden' : '';
      const room = roomForWords(frame, boxes, root.offsetHeight || 60);
      root.style.left = `${room.left}px`; root.style.width = `${room.width}px`; root.style.bottom = `${room.bottom}px`;
      const at = root.getBoundingClientRect(), k = canvas.height / (frame.height || 1);
      window.__battleCaption = { title: battle.title || '', text: battle.brief, top: (at.top - frame.top) * k, height: at.height * k, left: (at.left - frame.left) * k, width: at.width * k };
    },
  };
}
