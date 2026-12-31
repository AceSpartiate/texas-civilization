// The Host's live page, in words (docs/HOST_PAGE.md; served as /live-page.js because a path beginning /host is the Host page's):
// built from the Host's projection (`world.live`, sim/host.mjs) and the server's presence. Nothing here decides anything
// and nothing is remembered; public/app.js draws what these return. Tested headlessly in tests/host-page.test.mjs.

/** How a family's student is here, in one word for the row: from the server's presence and the world's absence. */
export function presenceWord(family, presence) {
  if (!family.played) return 'nobody';
  const state = presence?.households?.[family.id];
  if (family.absent) return 'absent';
  return state || 'gone';
}
export const PRESENCE_LABELS = Object.freeze({
  here: 'here', away: 'away a moment', absent: 'playing itself', gone: 'gone', nobody: 'nobody playing',
});

/**
 * A family in a few words, for its one line on the class panel (2026-12-28, the game review: every person of every family stood on
 * the list, and a class of thirty was a scroll of two hundred lines): how many are living, and what a teacher would look for - who is
 * at the war, on the road east, sick, taken or dead. Read off the server's own words for each person (sim/host.mjs `whereWords`).
 */
export function familySummary(people = []) {
  // The sickness is said first ("sick with the measles, at Liberty"), so where they are is read after it.
  const count = test => people.filter(person => test.test(person.where.replace(/^(very )?sick( with [^,]*)?, /, ''))).length;
  const sick = people.filter(person => /^(very )?sick\b/.test(person.where)).length;
  const dead = count(/^dead$/), living = people.length - dead;
  const parts = [
    [count(/\bwith (the army|Houston|Fannin|.* at )|in the Alamo|riding for the Alamo|in the fighting|marching with/), 'at the war'],
    [count(/road east|fled from home|Mexican army on the road|ordered to halt|running from/), 'fleeing east'],
    [sick, 'sick'], [count(/^a prisoner/), 'taken prisoner'], [dead, 'dead'],
  ].filter(([n]) => n).map(([n, words]) => `${n} ${words}`);
  return [`${living} ${living === 1 ? 'person' : 'people'}`, ...parts].join(', ');
}

/** The class panel's rows: settlement by settlement, families in household order, each person in words. */
export function familyRows(live, presence) {
  return (live?.families || []).map(family => ({
    id: family.id,
    name: family.name,
    settlement: family.settlement || '',
    presence: presenceWord(family, presence),
    // The student playing the family, by their own name, and in the lobby whether the family is rolled, named and packed (owner,
    // 2026-09-29: "Show name + ready"). The name is the server's presence, sent to the Host alone; ready is the world's.
    student: presence?.students?.[family.id] || '',
    ready: Boolean(family.ready),
    waiting: family.waiting || 0,
    ...(family.hunger && { hunger: family.hunger }),
    // Minutes of play since this student last gave an order, once it is ten (server/app.mjs `quietFor`, 2026-12-28).
    quiet: presence?.quiet?.[family.id] || 0,
    summary: familySummary(family.people),
    people: family.people.map(person => ({ name: person.name, role: person.role, where: person.where })),
    // A child who died of a sickness is counted and never named (sim/host.mjs, the owner 2026-09-27).
    ...(family.lost && { lost: family.lost }),
    // How many of those died of hunger (sim/host.mjs, 2026-09-30). Dropped here until 2026-12-28, so every one was said to be a sickness.
    ...(family.lostHunger && { lostHunger: family.lostHunger }),
  }));
}

/**
 * The class's sickness in words, for the class panel (sim/disease.mjs `classSickness`): how many of each, never who. Empty when
 * nobody is sick and nobody has died of it.
 */
export function sicknessView(live) {
  const sickness = live?.sickness;
  if (!sickness) return '';
  const died = sickness.died ? `${sickness.died} ${sickness.died === 1 ? 'has' : 'have'} died of sickness.` : '';
  return [...(sickness.lines || []), died].filter(Boolean).join(' ');
}

/** A hungry family's mark on its row, and the line over the list once anybody is weak or starving: which students to go to first. */
export const HUNGER_LABELS = Object.freeze({ hungry: 'hungry', weak: 'weak with hunger', starving: 'starving' });
export function hungerView(live) {
  const worst = stage => (live?.families || []).filter(family => family.hunger === stage).map(family => family.name);
  const say = names => (names.length > 3 ? `${names.slice(0, 3).join(', ')} and ${names.length - 3} more` : names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]);
  const starving = worst('starving'), weak = worst('weak');
  if (!starving.length && !weak.length) return '';
  return [starving.length && `Starving: ${say(starving)}.`, weak.length && `Weak with hunger: ${say(weak)}.`, 'Help these students find food first.'].filter(Boolean).join(' ');
}
/** What a teacher is told of a fault that was left out, or of a class eased for a slow computer. */
export function steadyView({ setAside = [], eased = false } = {}) {
  if (setAside.length) return `The game had a fault and set it aside, and the class goes on. It touches ${setAside.slice(0, 3).join(', ')}. If something stays stuck, press Pause and go back a few minutes.`;
  return eased ? 'This computer is busy, so the class runs a little slower. Closing other programs helps.' : '';
}

const STATUS_WORDS = Object.freeze({ rumor: 'a rumour', unconfirmed: 'not yet sure', confirmed: 'confirmed', contradicted: 'contradicted' });

/**
 * The Rumor Mill as the page shows it (owner, 2026-09-18): the running story, a paragraph a month, and the latest word as
 * it was heard, with its day and how firm it was. Nothing to show says so, rather than leaving an empty panel.
 */
export function storyView(story) {
  const paragraphs = story?.paragraphs || [];
  if (!paragraphs.length) return { key: 'quiet', paragraphs: ['No word has reached the colonies yet.'], latest: null };
  const latest = story.latest ? `The latest, ${story.latest.date} (${STATUS_WORDS[story.latest.status] || story.latest.status}): ${story.latest.text}` : null;
  return { key: story.key, paragraphs, latest };
}

/** The banner over the map while a spotlight stands: the day and the words. */
export function spotlightBanner(spotlight) {
  if (!spotlight) return null;
  return { key: `${spotlight.key}:${spotlight.minute}`, date: spotlight.date, text: spotlight.text, x: spotlight.x, y: spotlight.y };
}

/**
 * Why the class is paused, when it paused itself with no student in it (owner, 2026-09-29: "Pause after 3 min"; server/app.mjs
 * `pauseIfEmpty`): said plainly on the Host's page until the teacher's Resume. Empty when the class did not pause itself.
 * `clock` says the moment in the teacher's own time; given here so the words can be tested without a browser.
 */
export function emptyPauseWords(emptyPaused, clock = at => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })) {
  if (!emptyPaused) return '';
  const ms = emptyPaused.ms, span = ms >= 60000 ? `${Math.round(ms / 60000)} minute${Math.round(ms / 60000) === 1 ? '' : 's'}` : `${Math.round(ms / 1000)} seconds`;
  return `The class paused itself at ${clock(emptyPaused.at)}: no student had the game open for ${span}, so nothing went on without them. Press Resume when the class is back.`;
}

/** The least time a spotlight's place is kept in view after the camera went there, in real milliseconds: the banner itself is gone in a few ticks. */
export const SPOTLIGHT_LOOK_MS = 20000;
/**
 * Where the Host's camera was before a spotlight took it, and when to put it back (2026-12-31: a class's screen stood at Goliad for ten days of the
 * war after the spotlight there had passed, with nobody at the computer to press *Whole class*). Put back once the banner is gone and the place has
 * been looked at, and only if the view is still the one the spotlight set: anything the teacher does with the camera wins, as it always did.
 * `home` is what the film of a fight puts back when it took the camera from a spotlight.
 */
export function spotlightCamera() {
  let kept = null;
  return {
    lit(now, before, put) { kept = { before: kept && before === kept.put ? kept.before : before, put, now }; return put; },
    home: view => (kept && view === kept.put ? kept.before : view),
    /** `{ view }` to put back now, or null. */
    over(now, view, shown) {
      if (!kept) return null;
      if (view !== kept.put) { kept = null; return null; }
      if (shown || now - kept.now < SPOTLIGHT_LOOK_MS) return null;
      const back = { view: kept.before }; kept = null; return back;
    },
  };
}
