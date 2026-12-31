// A film the game shows whole (docs/FILMS.md): the opening, "How we got here" (owner, 2026-12-30: "We should ditch the readings and build a
// high quality cutscene"), and the endings after it. A video over the whole page with the narrator's words written along its foot, and,
// where a film asks for one, a last shot drawn live with the student's own family in it.
//
// It decides nothing. It can be paused, skipped and seen again. A screen set to reduce motion waits for Play. Where the video cannot be
// played, its words are told over its last picture at the same pace, so nobody meets a black screen.
import { drawClip, spriteFrame } from './art.js';
import { avatarVariant } from './avatar-art.js';
import { createStage, reducedMotion } from './cutscene.js';
import { familyRigClip } from './family-rig-bindings.js';
import { voiceVolume } from './read-aloud.js';

const FOLDER = '/assets/films/';
/** How long the live last shot walks before its button is offered, and how tall the people are in it. */
const LIVE_MS = 7000, TALL = { adult: .3, youth: .27, child: .21, small: .165, infant: .1 };

/** Which shot is on at this moment of a film: the last whose time has come. */
export const shotAt = (shots, seconds) => shots.findLast(shot => seconds >= shot.start) || shots[0];

/** The family in walking order: the grown people in front, then the children by age, the littlest carried in the wagon and so not drawn. */
export function walkers(people = []) {
  const banded = people.map(person => ({ ...person, sex: person.sex || (['mother', 'daughter'].includes(person.role) ? 'female' : 'male'),
    band: person.band || (!Number.isFinite(person.age) ? (['father', 'mother'].includes(person.role) ? 'adult' : 'youth') : person.age < 2 ? 'infant' : person.age < 7 ? 'small' : person.age < 13 ? 'child' : person.age < 18 ? 'youth' : 'adult') }));
  return banded.filter(person => person.band !== 'infant').sort((a, b) => (b.role === 'father' || b.role === 'mother') - (a.role === 'father' || a.role === 'mother') || (b.age ?? 0) - (a.age ?? 0)).slice(0, 9);
}

export function mountFilm({ element, sound = () => null }) {
  const root = element('section', '', 'film'); root.id = 'film'; root.hidden = true;
  root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
  const video = element('video', ''); video.playsInline = true; video.preload = 'auto'; video.id = 'film-video';
  const live = element('canvas', ''); live.id = 'film-live'; live.hidden = true; live.setAttribute('role', 'img');
  const year = element('span', '', 'film-year'), words = element('p', '', 'film-words'); words.id = 'film-words'; words.setAttribute('aria-live', 'polite');
  const bar = element('i', ''), track = element('div', '', 'film-bar'); track.append(bar); track.setAttribute('aria-hidden', 'true');
  const make = (text, press, className) => { const one = element('button', text, className); one.type = 'button'; one.addEventListener('click', press); return one; };
  const loud = make('Sound on', () => { video.muted = !video.muted; dress(); }, 'quiet'), hold = make('Pause', () => (paused() ? go() : stop()), 'quiet'), skip = make('Skip', () => close());
  const foot = element('footer', ''); foot.append(track, loud, hold, skip);
  root.append(video, live, year, words, foot); document.body.append(root);
  const stage = createStage(live);
  let film = null, shots = [], parts = [], part = 0, end = null, done = null, frame = 0, clock = null, at = 0, liveSince = 0, before = null, shown = '';

  const paused = () => (clock ? clock.held : video.paused);
  function go() { if (clock) { clock.held = false; clock.last = performance.now(); } else video.play().catch(() => {}); dress(); }
  function stop() { if (clock) clock.held = true; else video.pause(); dress(); }
  function dress() {
    hold.textContent = paused() ? 'Play' : 'Pause'; hold.hidden = Boolean(liveSince);
    loud.textContent = video.muted ? 'Sound on' : 'Sound off'; loud.hidden = Boolean(clock || liveSince);
    skip.textContent = liveSince ? (end?.button || 'Close') : 'Skip'; skip.classList.toggle('film-done', Boolean(liveSince));
    root.dataset.state = liveSince ? 'live' : paused() ? 'paused' : 'playing';
  }
  function say(shot) {
    if (!shot || shown === shot.id) return;
    shown = shot.id; year.textContent = shot.years || ''; words.textContent = shot.say; root.dataset.shot = shot.id;
    root.setAttribute('aria-label', shot.shows ? `${film.title}. ${shot.shows}` : film.title);
  }
  function tick(now) {
    frame = 0; if (root.hidden) return;
    if (liveSince) drawLive(now);
    else {
      if (clock) { if (!clock.held) at += (now - clock.last) / 1000; clock.last = now; } else at = (parts[part]?.from || 0) + video.currentTime;
      say(shotAt(shots, at)); bar.style.width = `${Math.min(100, at / film.length * 100)}%`;
      if (clock && at >= film.length) finish();
    }
    frame = requestAnimationFrame(tick);
  }
  /** A film in parts (the endings, sim/what-came-next.mjs): each its own video, and one film to whoever watches it. */
  function load(n) {
    part = n; video.poster = `${FOLDER}${parts[n].id}.webp`; video.src = `${FOLDER}${parts[n].id}-${film.host ? 'host' : 'student'}.webm`;
  }
  function next() { if (liveSince || root.hidden || clock) return; if (part + 1 < parts.length) { load(part + 1); video.play().catch(() => dress()); } else finish(); }
  function finish() {
    if (liveSince || root.hidden) return;
    if (!end) return close();
    liveSince = performance.now(); video.hidden = true; live.hidden = false; bar.style.width = '100%';
    say(end.shot); dress(); skip.focus();
  }
  /** The student's own family on the road to their land: the painted country, the wagon ahead, and everybody walking as they were made. */
  function drawLive(now) {
    const width = live.clientWidth, height = live.clientHeight; if (!width || !height) return;
    stage.fit();
    const still = reducedMotion(), t = now - liveSince, k = still ? 1 : Math.min(1, t / LIVE_MS), ease = 1 - (1 - k) ** 2, name = 'scene-road-prairie';
    const { ctx } = stage;
    ctx.save(); const zoom = 1.06 - .06 * ease; ctx.translate(width * .5 * (1 - zoom), height * .8 * (1 - zoom)); ctx.scale(zoom, zoom);
    if (!(spriteFrame(name) && stage.drawCover(name, spriteFrame(name), width, height, .3))) stage.paintYard(width, height, 'morning', { worn: false });
    const people = walkers(end.family?.()), size = Math.min(height, width * .62), ground = height * .76, gap = size * .15, from = -size * .9 * (1 - ease), moving = k < 1;
    const wagonAt = width * .5 + (people.length + 2) * gap * .5 + from, wagon = size * .42;
    stage.shadow(wagonAt, ground, wagon, .55);
    drawClip(ctx, 'ox-wagon-loaded-e', wagonAt, ground, wagon, { timeMs: t, seed: 'film', paused: !moving });
    people.forEach((person, n) => {
      const grown = person.band === 'adult' || person.band === 'youth', figure = grown || !['small', 'child'].includes(person.band) ? avatarVariant(person.appearance, person.sex || 'male', person) : person.band === 'small' ? 'smallchild' : person.sex === 'female' ? 'girl' : 'boy';
      const h = size * (TALL[person.band] || TALL.adult), x = wagonAt - wagon * .95 - n * gap, y = ground + (n % 2 ? size * .035 : 0);
      stage.shadow(x, y, h);
      drawClip(ctx, familyRigClip(figure, moving ? 'walk-e' : 'idle-e') || `${figure}-${moving ? 'walk' : 'idle'}-e`, x, y, h, { timeMs: t + n * 130, seed: person.id, appearance: person.appearance || null });
    });
    stage.grade(width, height, 'morning', t, { motes: !still });
    ctx.restore();
    stage.darken(Math.max(0, 1 - t / 700), width, height);
  }

  function close() {
    if (root.hidden) return;
    cancelAnimationFrame(frame); frame = 0; video.pause(); video.removeAttribute('src'); video.load(); root.hidden = true; clock = null; delete document.body.dataset.film;
    before?.focus?.(); before = null; const after = done; done = null; after?.();
  }
  video.addEventListener('ended', next); for (const what of ['play', 'pause', 'volumechange']) video.addEventListener(what, dress);
  // No video on this machine: the words, at the narrator's pace, over the poster.
  video.addEventListener('error', () => { if (root.hidden || !video.getAttribute('src') || clock) return; clock = { held: false, last: performance.now() }; at = parts[part]?.from || 0; dress(); });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.stopPropagation(); close(); }
    if (event.key === ' ' && event.target.tagName !== 'BUTTON') { event.preventDefault(); if (!liveSince) (paused() ? go : stop)(); }
  });

  return {
    /**
     * Show a film. `host` asks for the projector's own copy; `ending` is the live last shot: { shot, button, family }. `lines` are its shots;
     * a film in parts gives `inParts` instead, [{ id, lines }], and `id` only names it.
     */
    async open(id, { title, lines, inParts = [{ id, lines }], host = false, ending = null, closed = null }) {
      before = document.activeElement; end = ending; done = closed; clock = null; at = 0; liveSince = 0; shown = ''; film = { title, length: 1, host }; parts = []; part = 0;
      root.hidden = false; document.body.dataset.film = id; video.hidden = false; live.hidden = true; words.textContent = ''; year.textContent = ''; bar.style.width = '0';
      video.poster = `${FOLDER}${inParts[0].id}.webp`; dress(); skip.focus();
      const cuts = await Promise.all(inParts.map(one => fetch(`${FOLDER}${one.id}.json`).then(answer => answer.json()).catch(() => null)));
      if (root.hidden || document.body.dataset.film !== id) return;
      let start = 0; shots = [];
      parts = inParts.map((one, n) => {
        const from = start;
        for (const line of one.lines) { const timed = cuts[n]?.shots[line.id]; const shot = { ...line, start: timed === undefined ? start : from + timed }; start = shot.start + 1.2 + line.say.length / 15; shots.push(shot); }
        if (cuts[n]) start = from + cuts[n].length;
        return { id: one.id, from };
      });
      film.length = start;
      const loudness = voiceVolume(sound()); video.muted = loudness === 0; video.volume = loudness || .55;
      load(0);
      if (!reducedMotion()) video.play().catch(() => dress());
      dress(); frame ||= requestAnimationFrame(tick);
    },
    close, finish, get open_() { return !root.hidden; }, get part() { return parts[part]?.id || null; },
  };
}
