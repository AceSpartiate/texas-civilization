// The one battle engine (docs/BATTLES.md §3, and §6 for how to add an engagement).
//
// Owner, 2026-09-25: "wouldn't the mexican army be in rows, but the texians in unorganized chaos? shouldn't there be talking,
// orders given, taunting etc? it's okay to make battles last longer to show the full experience as long as it appears correct
// to the player. players that have a character there should get an alert to watch. if they sent a character, it needs to
// happen in such a way that their character arrives in time to participate and does participate."
//
// An engagement is data (sim/battles/<id>.mjs): its ground, where on the director's clock it starts, its phases with their
// game-minute lengths and the calendar step each is watched at, each side's style, count, place and fire in every phase, the
// lines spoken and when, the moments anybody falls, and what follows. Everything a page is sent is worked out here from that
// data and the clock, so a class saved in the middle of a fight reopens in the middle of it and an old save with no
// `world.battles` opens with none - the correct empty value, and no `saveVersion` moves (CLAUDE.md).
//
// What is stored in `world.battles[id]` is only what the clock cannot give back: when this class's clock put the start, who
// of the families was in the force and from when, and which families have been alerted, told and have heard. Phase, the
// sides' places, the fire, the lines and the fallen are all recomputed from the minute.
//
// Nothing in a formation is a person (`FIC-GONZ-006`): a side is a count and a style, drawn as a sample. A family's own people
// are real entities at their own positions, in the force (`members`), and the renderer draws them doing what it does.
import { GONZALES } from './battles/gonzales.mjs';
import { dateOf } from './clock.mjs';
import { bexarDarknessAtHour } from './bexar-light.mjs';
import { BEXAR_STORMING } from './battles/bexar-storming.mjs';
import { SAN_JACINTO_BATTLE } from './battles/san-jacinto.mjs';
import { ALAMO } from './battles/alamo.mjs';
import { SAN_PATRICIO } from './battles/san-patricio.mjs';
import { AGUA_DULCE } from './battles/agua-dulce.mjs';
import { CONCEPCION } from './battles/concepcion.mjs';
import { GRASS_FIGHT } from './battles/grass-fight.mjs';
import { COLETO } from './battles/coleto.mjs';
import { GOLIAD_MASSACRE } from './battles/goliad-massacre.mjs';
import { PEOPLE, PERSON_POSES, FATE_KINDS } from './people.mjs';
import { FIGHT_SOURCES, STAGING_NOTE, briefOf } from './battle-brief.mjs';

/** How a side stands and moves (docs/BATTLES.md §2.4). The renderer lays figures out by these and nothing else. */
// `square` (2026-09-25, Coleto; docs/battle-research/staging.md §9): four faces of three ranks facing outward, carts inside.
export const STYLES = Object.freeze(['ranks', 'loose', 'wall', 'bank', 'street', 'column', 'mounted', 'rout', 'camp', 'square']);
/**
 * The calendar steps a phase may be held at: those dividing twenty minutes, and the other clocks' whole hour and four hours,
 * which public/motion.js `CALENDAR_STEPS` draws as an ordinary tick (Coleto's march out and its night, 2026-09-25: held for every
 * class alike, unlike a `background` pace, so a fight's ticks fall on the same minutes whoever is in it).
 */
const HELD_STEP = step => step > 0 && (20 % step === 0 || [60, 240].includes(step));
/**
 * What the men of a part of a side are doing when it is not the side's own style (docs/BATTLES.md §6.13, 2026-09-25): asleep
 * (lying), shut in a house and firing only from it (`hidden`: the flash and the smoke at the house, nobody drawn - where Béxar's
 * `cover: 'loophole'` draws one man in four), hands up (`surrender`), or on their feet as the style has them (`stand`).
 */
// `rest` (San Jacinto, §8): a camp in the day, awake - some sitting, some standing about - where a `camp` is otherwise asleep.
export const POSES = Object.freeze(['stand', 'asleep', 'hidden', 'surrender', 'rest']);
/** What stands on a battle's ground (`works`, San Jacinto): drawn under the figures, from the phase it is built in until the one it is gone. */
export const WORK_KINDS = Object.freeze(['breastwork', 'fires', 'marsh', 'water']);
/**
 * What a group stands behind (docs/battle-research/staging.md §9, added for Béxar 2026-09-25). `loophole`: inside a stone
 * house, firing through holes cut in the wall - only the flash and the smoke are seen. `roof`: on a flat roof behind its
 * parapet. `barricade`: behind a street's palisade. `sandbags`: behind a breastwork of filled sacks.
 */
export const COVERS = Object.freeze(['loophole', 'roof', 'barricade', 'sandbags', 'grass']);
/** The flags a phase may show where the record puts them: a white flag of truce. (The red or black flag is told in words.) */
export const FLAG_KINDS = Object.freeze(['white']);
/**
 * How a side fires in a phase. `volley`: by rank on an officer's word. `scattered`: every man on his own load, at his own
 * pace. `picket`: a few shots from the front, nobody else firing. `none`: nobody fires.
 */
export const FIRE = Object.freeze(['volley', 'scattered', 'picket', 'none']);
/** What a spoken line is, drawn on the bubble's edge (public/speech.js): solid for documented, dashed for anything else. */
export const LINE_KINDS = Object.freeze(['documented', 'reconstructed', 'tradition']);
export const SIDES = Object.freeze(['texian', 'mexican']);

/** Every engagement on the engine. Add one here and in sim/battles/ (docs/BATTLES.md §6). */
export const ENGAGEMENTS = Object.freeze({ [GONZALES.id]: GONZALES, [CONCEPCION.id]: CONCEPCION, [GRASS_FIGHT.id]: GRASS_FIGHT, [BEXAR_STORMING.id]: BEXAR_STORMING, [SAN_PATRICIO.id]: SAN_PATRICIO, [AGUA_DULCE.id]: AGUA_DULCE, [ALAMO.id]: ALAMO, [COLETO.id]: COLETO, [GOLIAD_MASSACRE.id]: GOLIAD_MASSACRE, [SAN_JACINTO_BATTLE.id]: SAN_JACINTO_BATTLE });

/**
 * The rules an engagement's data is held to, checked when this module loads so a malformed battle never reaches a class.
 * The talk rules are `FIC-GONZ-447`: a documented line carries a claim; a named person speaks only documented words; a
 * reconstructed line never names anybody; a disputed line is `tradition` and says so.
 */
export function checkEngagement(def) {
  const fail = why => { throw new Error(`Engagement ${def?.id}: ${why}`); };
  if (!def?.id || !def.startKey || !Array.isArray(def.phases) || !def.phases.length) fail('needs an id, a start and phases');
  for (const side of SIDES) {
    const s = def.sides?.[side];
    if (!s || !(s.count > 0) || !(s.drawn > 0) || s.drawn > 60) fail(`side ${side} needs a count and a drawn sample of at most 60`);
  }
  const seen = new Set();
  for (const phase of def.phases) {
    if (!phase.id || seen.has(phase.id)) fail(`phase ${phase.id} is missing or repeated`);
    seen.add(phase.id);
    if (!(phase.minutes > 0) || !Number.isInteger(phase.minutes)) fail(`phase ${phase.id} needs whole minutes`);
    if (phase.step !== undefined && (!HELD_STEP(phase.step) || phase.minutes % phase.step !== 0)) fail(`phase ${phase.id}'s step must divide both its length and twenty minutes (or be a whole hour or four)`);
    // A background pace (Béxar's four days between its held episodes): calendar minutes a tick at most while a played
    // family has somebody in the force, a whole number of twenty-minute ticks, and never alongside a step.
    if (phase.background !== undefined && (phase.step !== undefined || !(phase.background > 0) || phase.background % 20 !== 0)) fail(`phase ${phase.id}'s background pace must be whole twenties of minutes, and not with a step`);
    // A quiet phase (owner, 2026-09-26: the lead-up and the aftermath, docs/BATTLES.md §2b.11): held at its step only while a
    // played family has somebody there. Never the fighting, and never a phase that is not held at all.
    if (phase.quiet !== undefined && (phase.quiet !== true || phase.step === undefined || phase.contact)) fail(`phase ${phase.id} is quiet only with a step, and never while it is fought`);
    for (const side of SIDES) {
      const at = phase[side];
      if (!at || !STYLES.includes(at.style) || !FIRE.includes(at.fire || 'none')) fail(`phase ${phase.id} side ${side} needs a style and a fire`);
      if (at.cover !== undefined && !COVERS.includes(at.cover)) fail(`phase ${phase.id} side ${side} stands behind nothing the renderer knows`);
      if (at.pose !== undefined && !POSES.includes(at.pose)) fail(`phase ${phase.id} side ${side} has an unknown pose`);
      if (at.drawn !== undefined && !(at.drawn > 0 && at.drawn <= 60)) fail(`phase ${phase.id} side ${side} draws more than sixty`);
    }
    // Groups drawn apart from their side: a division in its own house, men on a roof, a file along a wall, the townspeople.
    const units = new Set(SIDES), civilians = new Set();
    // A side drawn in parts (§6.13): the side's own figures divided among places, each part named once, a whole number of
    // them, its own style, fire and pose if it has them. The parts together never draw more than the side has. A part is a
    // unit a line, a fall or a family's man may name, as a group is.
    for (const side of SIDES) {
      const at = phase[side];
      if (!at.parts) continue;
      let drawn = 0;
      for (const part of at.parts) {
        if (!part.id || units.has(part.id) || !(Number.isInteger(part.drawn) && part.drawn > 0)) fail(`a part of ${side} in ${phase.id} is malformed`);
        if ((part.style && !STYLES.includes(part.style)) || (part.fire && !FIRE.includes(part.fire)) || (part.pose && !POSES.includes(part.pose))) fail(`part ${part.id} in ${phase.id} has an unknown style, fire or pose`);
        if (!part.at && !part.from && !part.keys) fail(`part ${part.id} in ${phase.id} stands nowhere`);
        if (part.fire === undefined && at.fire === undefined) fail(`part ${part.id} in ${phase.id} has no fire`);
        units.add(part.id); drawn += part.drawn;
      }
      if (drawn > def.sides[side].drawn) fail(`the parts of ${side} in ${phase.id} draw more than the side's ${def.sides[side].drawn}`);
    }
    let figures = SIDES.reduce((sum, side) => sum + (phase[side].drawn ?? def.sides[side].drawn), 0);
    for (const group of phase.groups || []) {
      if (!group?.id || units.has(group.id) || !SIDES.includes(group.side) || !STYLES.includes(group.style) || !FIRE.includes(group.fire || 'none') || !(group.drawn > 0) || group.drawn > 40) fail(`group ${group?.id} in ${phase.id} is malformed`);
      if (group.cover !== undefined && !COVERS.includes(group.cover)) fail(`group ${group.id} in ${phase.id} stands behind nothing the renderer knows`);
      if (group.pose !== undefined && !POSES.includes(group.pose)) fail(`group ${group.id} in ${phase.id} has an unknown pose`);
      if (group.civilians && (group.fire || 'none') !== 'none') fail(`the townspeople in ${phase.id} are given a fire`);
      if (group.civilians) civilians.add(group.id);
      units.add(group.id); figures += group.drawn;
    }
    if (figures > 170) fail(`phase ${phase.id} draws ${figures} figures; a Chromebook's frame holds about 170`);
    // Named people where the record puts them (docs/BATTLES.md §2c; sim/people.mjs): a roster id, a place (a ground point,
    // keyframes, a walk, or beside a unit of this phase), a pose, and the minutes of the phase they are seen in.
    for (const entry of phase.people || []) {
      if (!PEOPLE[entry.id]) fail(`${entry.id} in ${phase.id} is nobody on the roster of famous people`);
      if (entry.name !== undefined || entry.falls !== undefined) fail(`${entry.id} in ${phase.id} takes their name and fate from the roster, not the phase`);
      if (!entry.at && !entry.keys && !entry.from && !entry.with) fail(`${entry.id} in ${phase.id} stands nowhere`);
      if (entry.with !== undefined && !units.has(entry.with)) fail(`${entry.id} in ${phase.id} stands with ${entry.with}, which is not there`);
      if (entry.pose !== undefined && !PERSON_POSES.includes(entry.pose)) fail(`${entry.id} in ${phase.id} has an unknown pose ${entry.pose}`);
      if (entry.during !== undefined && !(entry.during[0] >= 0 && entry.during[1] <= phase.minutes && entry.during[0] < entry.during[1])) fail(`${entry.id} in ${phase.id} is seen outside the phase`);
      if (entry.tag !== undefined && !(typeof entry.tag === 'string' && entry.tag.length <= 60)) fail(`${entry.id}'s tag in ${phase.id} is not a short label`);
      if (entry.aside !== undefined && !(Array.isArray(entry.aside) && entry.aside.length === 2 && entry.aside.every(Number.isFinite))) fail(`${entry.id}'s step aside in ${phase.id} is not two numbers`);
      // A body carried away (Gregorio Esparza's, by his brother, `HIST-TEX-608`) is one that fell in this fight in an earlier
      // phase: nobody is carried off living, nor before their fall, nor anybody the record does not say was killed here.
      if (entry.bears !== undefined) {
        const fate = PEOPLE[entry.bears]?.fate, fellIn = fate && def.phases.findIndex(one => one.id === fate.phase);
        if (!fate || fate.battle !== def.id || !['killed', 'executed'].includes(fate.kind) || fate.told || !(fellIn >= 0 && fellIn < def.phases.indexOf(phase))) fail(`${entry.id} in ${phase.id} carries ${entry.bears}, who did not fall in ${def.id} before it`);
      }
    }
    for (const one of phase.parley?.people || []) if (!PEOPLE[one.id]) fail(`a parley in ${phase.id} names somebody not on the roster`);
    for (const id of phase.legendScene?.people || []) if (!PEOPLE[id]) fail(`the legend in ${phase.id} names somebody not on the roster`);
    for (const line of phase.lines || []) {
      if (!line.id || !line.text || !LINE_KINDS.includes(line.kind) || !SIDES.includes(line.side) || !(line.at >= 0 && line.at <= phase.minutes)) fail(`line ${line.id} in ${phase.id} is malformed`);
      if (line.kind === 'documented' && !line.claimId) fail(`documented line ${line.id} carries no claim`);
      // FIC-GONZ-447, as the owner's §2c.4 left it: a named person speaks documented or tradition words, never reconstructed ones,
      // and the speaker is named by the roster so the words come out of that person's own figure (`FIC-GONZ-457`).
      if (line.name !== undefined) fail(`line ${line.id} names its speaker in text; name the person on the roster (\`person\`)`);
      if (line.person !== undefined && !PEOPLE[line.person]) fail(`line ${line.id} is put in the mouth of ${line.person}, who is not on the roster`);
      if (line.person && line.kind === 'reconstructed') fail(`reconstructed line ${line.id} is put in a named person's mouth`);
      if (line.person && !seenSpeaking(phase, line.person, line.at)) fail(`${line.person} says ${line.id} in ${phase.id} without being drawn there`);
      if (line.kind === 'tradition' && !line.claimId) fail(`tradition line ${line.id} carries no claim saying why it is doubted`);
      if (line.manner !== undefined && !(typeof line.manner === 'string' && line.manner.length <= 30)) fail(`line ${line.id}'s manner is not a short stage direction`);
      if (line.unit !== undefined && (!units.has(line.unit) || civilians.has(line.unit))) fail(`line ${line.id} in ${phase.id} is said by nobody there`);
    }
    for (const fall of phase.falls || []) {
      if (!SIDES.includes(fall.side) || !(fall.count > 0) || !fall.claimId || !(fall.at >= 0 && fall.at <= phase.minutes)) fail(`a fall in ${phase.id} is malformed`);
      if (def.noFalling?.includes(fall.side)) fail(`${fall.side} may not be drawn falling at ${def.id}`);
      if (fall.unit !== undefined && !units.has(fall.unit)) fail(`a fall in ${phase.id} is in a group that is not there`);
      if (civilians.has(fall.unit)) fail(`the townspeople are never drawn hurt (${phase.id})`);
    }
    for (const shot of phase.cannon || []) if (!(shot >= 0 && shot <= phase.minutes)) fail(`a cannon shot in ${phase.id} is outside it`);
    for (const [gunId, fire] of Object.entries(phase.guns || {})) {
      if (!def.guns?.some(gun => gun.id === gunId)) fail(`phase ${phase.id} fires a gun ${gunId} the engagement has not got`);
      if (Array.isArray(fire)) { for (const at of fire) if (!(at >= 0 && at <= phase.minutes)) fail(`a shot of ${gunId} in ${phase.id} is outside it`); }
      else if (!(fire?.every > 0)) fail(`gun ${gunId} in ${phase.id} needs its shots dated or an interval`);
    }
    for (const breach of phase.breaches || []) if (!breach.point || !SIDES.includes(breach.side) || !(breach.at >= 0 && breach.at <= phase.minutes)) fail(`a breach in ${phase.id} is malformed`);
    for (const flag of phase.flags || []) if (!FLAG_KINDS.includes(flag.kind) || !SIDES.includes(flag.side) || !flag.claimId || !(flag.from >= 0 && flag.from <= phase.minutes)) fail(`a flag in ${phase.id} is malformed`);
    if (phase.legendScene && (phase.legendScene.kind !== 'tradition' || !phase.legendScene.id || !phase.legendScene.at || !phase.legendScene.claimId || !['converse', 'alarm'].includes(phase.legendScene.moment) || (phase.legendScene.fromMinute !== undefined && (!(phase.legendScene.fromMinute >= 0) || phase.legendScene.fromMinute >= phase.minutes)))) fail(`legend scene in ${phase.id} must be a dated and sourced tradition`);
  }
  const phaseIds = new Set(def.phases.map(phase => phase.id));
  // A famous gun (the Twin Sisters) is a thing on the roster, named from it (docs/BATTLES.md §2c.5).
  for (const gun of def.guns || []) if (gun.person !== undefined && !PEOPLE[gun.person]?.thing) fail(`gun ${gun.id} is named for ${gun.person}, which is no famous thing on the roster`);
  for (const work of def.works || []) {
    if (!work.id || !WORK_KINDS.includes(work.kind) || !work.at || !(work.width > 0) || !work.claimId) fail(`work ${work.id} is malformed`);
    for (const key of ['from', 'until']) if (work[key] && !phaseIds.has(work[key])) fail(`work ${work.id}'s ${key} is not a phase`);
  }
  if (!def.phases.some(phase => phase.contact)) fail('no phase is marked as contact');
  // Each famous fate that falls in this engagement: in a phase of it, at a minute the person is seen there, and - for a man
  // killed after he was taken (`told`: Grant, Fannin) - never drawn at it or after it (`FIC-GONZ-454`).
  for (const one of Object.values(PEOPLE)) {
    const fate = one.fate;
    if (!fate || fate.battle !== def.id) continue;
    if (!FATE_KINDS.includes(fate.kind) || !fate.claimId) fail(`${one.id}'s fate is malformed`);
    const at = def.phases.findIndex(phase => phase.id === fate.phase);
    if (at < 0 || !(fate.at >= 0 && fate.at <= def.phases[at].minutes)) fail(`${one.id}'s fate falls outside ${def.id}`);
    const phase = def.phases[at];
    if (fate.byFall) { if (!(phase.falls || []).some(fall => fall.name === one.name && fall.at === fate.at)) fail(`${one.id}'s named fall is not in ${phase.id}`); continue; }
    if (fate.told) {
      // Last seen before it, and not again: the rest is told.
      if (def.phases.slice(at).some((later, i) => (later.people || []).some(entry => entry.id === one.id && (i > 0 || (entry.during?.[1] ?? later.minutes) > fate.at)))) fail(`${one.id} was killed after he was taken and is told, not drawn, but ${def.id} draws him at it`);
      continue;
    }
    if (!seenSpeaking(phase, one.id, fate.at)) fail(`${one.id} is not drawn in ${phase.id} at the minute of their fate`);
    if (fate.liesUntil && def.phases.findIndex(later => later.id === fate.liesUntil) <= at) fail(`${one.id} lies until a phase that is not after the fall`);
  }
  return def;
}
/** Whether a person's entry in a phase is on the field at this minute of it (`during`, or the whole phase). */
const seenAt = (entry, minute, length) => minute >= (entry.during?.[0] ?? 0) && minute <= (entry.during?.[1] ?? length);
/** Whether a named line's speaker is drawn in its phase at its minute: among its people, at its parley, or in its legend. */
function seenSpeaking(phase, id, minute) {
  return (phase.people || []).some(entry => entry.id === id && seenAt(entry, minute, phase.minutes))
    || (phase.parley?.people || []).some(one => one.id === id)
    || ((phase.legendScene?.people || []).includes(id) && minute >= (phase.legendScene.fromMinute || 0));
}
/** Whether a thing shown from phase `from` until phase `until` (both optional) stands in this phase. */
const standsIn = (def, thing, phase) => {
  const index = id => def.phases.findIndex(one => one.id === id);
  return (!thing.from || phase.index >= index(thing.from)) && (!thing.until || phase.index < index(thing.until));
};
for (const def of Object.values(ENGAGEMENTS)) checkEngagement(def);

/**
 * Every calendar step a battle ever watches at, which the page has to know is an ordinary tick and not a Host's jump
 * (public/motion.js `CALENDAR_STEPS`; tests/movement.test.mjs holds the two equal).
 */
export const BATTLE_STEPS = Object.freeze([...new Set(Object.values(ENGAGEMENTS).flatMap(def => def.phases.map(phase => phase.step).filter(Boolean)))].sort((a, b) => a - b));
/** And every background pace (a fight going on between its held episodes), which is an ordinary tick too. */
export const BATTLE_PACES = Object.freeze([...new Set(Object.values(ENGAGEMENTS).flatMap(def => def.phases.map(phase => phase.background).filter(Boolean)))].sort((a, b) => a - b));
/**
 * The ticks a quiet phase with nobody there is taken in, largest first: every step and pace a battle is held at, and the
 * clock's own half day, all of which the page draws as an ordinary tick (docs/BATTLES.md §2b.11).
 */
const QUIET_STEPS = Object.freeze([...new Set([...BATTLE_STEPS, ...BATTLE_PACES, 720])].sort((a, b) => b - a));

/** Each phase with the minute of this class's clock it runs from and to. */
export function schedule(def, start) {
  let at = start;
  return def.phases.map((phase, index) => { const from = at; at += phase.minutes; return { ...phase, index, from, to: at }; });
}
/** Minutes from an engagement's start to the start of one of its phases: how the director dates its own moments. */
export function phaseOffset(def, phaseId) {
  let at = 0;
  for (const phase of def.phases) { if (phase.id === phaseId) return at; at += phase.minutes; }
  throw new Error(`${def.id} has no phase ${phaseId}`);
}
export const engagementMinutes = def => def.phases.reduce((sum, phase) => sum + phase.minutes, 0);

/**
 * Make sure this class has a record of an engagement, starting where its director says. Called every tick by the director
 * that owns the fight; a class saved before the engine has none and gains it here, empty, with nothing it can have missed.
 */
export function armBattle(world, id, start) {
  if (!world.battles) world.battles = {};
  const battle = world.battles[id] ||= { id, start, participants: {}, alerted: {}, told: {}, heard: {} };
  // The director's clock is the authority: a class whose timeline moved (a save from before arrivals) re-anchors.
  battle.start = start;
  for (const key of ['participants', 'alerted', 'told', 'heard']) battle[key] ||= {};
  return battle;
}

/**
 * A family's person's fate in a deadly fight, staged at a moment inside it (docs/BATTLES.md §2.6; staging.md §9 "Fates at
 * staged moments"): decided when they join the force - from the roll the battle already makes, so the odds never move - and
 * kept in `world.battles[id].fates` with the minute it falls due. Never projected before that minute. The director applies
 * it when the clock reaches it (`fatesDue`) and marks it `applied`.
 */
export function stageFate(world, id, personId, fate) {
  const battle = world.battles?.[id];
  if (!battle) return null;
  battle.fates ||= {};
  return battle.fates[personId] ||= { ...fate };
}
/** The staged fates whose minute has come and which have not been applied yet. */
export const fatesDue = (world, id, minute = world.minute) => Object.entries(world.battles?.[id]?.fates || {})
  .filter(([, fate]) => !fate.applied && fate.minute <= minute).map(([personId, fate]) => ({ personId, ...fate }));
/**
 * Whether a family somebody plays has one of its own people in this force: what a background pace waits on, since a fight
 * nobody's person is in need not hold the class between its episodes (docs/battle-research/staging.md §3.2).
 */
export function watchedByAFamily(world, battle) {
  return Object.entries(battle?.participants || {}).some(([id, entry]) => {
    if (entry.released) return false;
    const person = world.entities?.[id], household = world.households?.[person?.householdId];
    return Boolean(person && household?.played && !household.absent && !['dead', 'captured'].includes(person.health?.condition));
  });
}
/**
 * How near a unit of the fight a family's person must stand to be there before the force has recorded them: half a mile, which
 * takes in the town a fight is fought in (Béxar, San Patricio, Goliad) and not the town seven miles down the river, nor the
 * refugees at Lynch's ferry three quarters of a mile from San Jacinto's camps.
 */
export const THERE_MILES = 0.5;
/**
 * Whether a played, present family has somebody at this fight now: one of its people in the force (`watchedByAFamily`), or
 * standing within `THERE_MILES` of a side, a part or a group of the phase - the men at the mill who said yes to Milam and go in
 * at three, a camp being asked to ride out after the pack train, a man come up to the rendezvous - so the tick that enrols
 * them is not the one that runs the lead-up past them. What a quiet phase waits on (owner, 2026-09-26, docs/BATTLES.md §2b.11).
 */
export function familyThere(world, state) {
  if (watchedByAFamily(world, state.battle)) return true;
  const people = Object.values(world.entities || {}).filter(person => {
    const household = world.households?.[person.householdId];
    return person.kind === 'person' && Number.isFinite(person.location?.x) && household?.played && !household.absent && !['dead', 'captured'].includes(person.health?.condition);
  });
  if (!people.length || !state.phase) return false;
  const ground = state.def.ground(world);
  if (!ground) return false;
  const phase = state.phase, into = Math.min(state.into ?? 0, phase.minutes);
  const units = [...SIDES, ...SIDES.flatMap(side => (phase[side].parts || []).map(part => part.id)), ...(phase.groups || []).map(group => group.id)];
  const places = units.map(id => { try { return unitPlace(ground, phase, id, into); } catch { return null; } }).filter(Boolean);
  return people.some(person => places.some(place => Math.hypot(place.x - person.location.x, place.y - person.location.y) <= THERE_MILES));
}

/** Where an engagement stands at this minute of the class's clock: its phase, how far into it, and whether it is live. */
export function battleState(world, id, minute = world.minute) {
  const def = ENGAGEMENTS[id], battle = world.battles?.[id];
  if (!def || !battle || !Number.isFinite(battle.start)) return null;
  const phases = schedule(def, battle.start);
  const end = phases.at(-1).to;
  if (minute < battle.start) return { def, battle, phases, phase: null, before: true, over: false, live: false, end };
  if (minute >= end) return { def, battle, phases, phase: phases.at(-1), into: phases.at(-1).minutes, before: false, over: true, live: false, end };
  const phase = phases.find(one => minute >= one.from && minute < one.to);
  const firstContact = phases.find(one => one.contact);
  return { def, battle, phases, phase, into: minute - phase.from, before: false, over: false, live: true, end, contact: firstContact.from, fighting: minute >= firstContact.from && phase.index <= lastFighting(phases).index };
}
const lastFighting = phases => [...phases].reverse().find(one => one.contact) || phases.at(-1);
/**
 * Where an engagement starts on a class's clock, said by the director that owns it (`startsAt`, San Jacinto), for the clock's
 * sake only: a class saved before the engine knew a fight has no record of it until its director's next tick arms it, and
 * that first tick must already be held to the fight's step, or a save opened in the middle of the charge ran on half a day at
 * once. Nothing is written: the record is still made by `armBattle`.
 */
const starts = new Map();
export function startsAt(id, resolve) { starts.set(id, resolve); }
function clockStates(world) {
  const states = liveBattles(world);
  for (const [id, resolve] of starts) {
    if (world.battles?.[id]) continue;
    const start = resolve(world);
    if (!Number.isFinite(start)) continue;
    const state = battleState({ ...world, battles: { [id]: { id, start } } }, id);
    if (state?.live) states.push(state);
  }
  return states;
}
/** Every engagement being fought at this minute. */
export const liveBattles = world => Object.keys(world.battles || {}).map(id => battleState(world, id)).filter(state => state?.live);

/**
 * How many minutes of the calendar the next tick may carry while a watched phase runs, or null when no battle holds it.
 *
 * `FIC-GONZ-445`: the shared clock is held to the phase's `step` so the fighting plays for minutes a class can watch -
 * three to six real minutes at the Study pace - and never lands past the next phase's start. It only ever slows the clock:
 * `battleMinutes` in sim/military-pacing.mjs takes the smaller of this and whatever the clock proposed.
 */
export function battleStep(world) {
  let best = null;
  for (const state of clockStates(world)) {
    const step = state.phase.step;
    const room = state.phase.to - world.minute;
    // A quiet phase - the lead-up or the aftermath - with no played family there goes at the class's own pace (owner,
    // 2026-09-26: "Keep fighting, speed lead-ups"; docs/BATTLES.md §2b.11), and a tick still lands on its end, so every phase
    // begins on a tick of its own and the fighting after it is met on its first minute.
    if (step && state.phase.quiet && !familyThere(world, state)) {
      // In ticks the page draws as ordinary ones (public/motion.js `CALENDAR_STEPS`), so no traveller anywhere on the map is
      // snapped by an odd-sized tick: two hours and twenty minutes go as 120 and 20, not as one tick of 140.
      const minutes = QUIET_STEPS.find(one => one <= room) ?? 1;
      if (best === null || minutes < best) best = minutes;
      continue;
    }
    if (!step) {
      // Between held episodes (Béxar): the fight goes on at its background pace while a played family has somebody in it,
      // and in any case a tick lands on the start of the next watched phase rather than running past it.
      // The next phase that is held at all, however many unheld ones lie between (the Alamo's evening and night of March 5).
      const next = state.phases.slice(state.phase.index + 1).find(one => one.step || one.background) || null;
      const background = state.phase.background && watchedByAFamily(world, state.battle) ? state.phase.background : null;
      // An engagement that says so (`landOnEnd`, the Alamo) is also left on its last minute, so a long fight does not leave
      // the class's calendar off its own grid (a period's last dated moment met a tick late).
      const cap = background ?? (next ? next.from - world.minute : state.def.landOnEnd ? room : null);
      if (cap === null) continue;
      const minutes = Math.max(1, Math.min(cap, room));
      if (best === null || minutes < best) best = minutes;
      continue;
    }
    const minutes = Math.max(1, Math.min(step, room));
    if (best === null || minutes < best) best = minutes;
  }
  // Also land exactly on a watched battle's first minute, so a fight never begins in the middle of a long tick.
  for (const [id, battle] of Object.entries(world.battles || {})) {
    const def = ENGAGEMENTS[id];
    // A first phase held only at a background pace (the Alamo's afternoon of February 23) is landed on too while a played
    // family is already in the force it will be.
    if (!def || !Number.isFinite(battle.start) || world.minute >= battle.start || !(def.phases[0].step || (def.phases[0].background && watchedByAFamily(world, battle)))) continue;
    const room = battle.start - world.minute;
    if (best === null || room < best) best = room;
  }
  return best;
}

/**
 * **The real-time floor of a fight** (owner, 2026-09-30, after watching Gonzales in a real class on v2026.09.29.3: "it happened
 * too fast"; docs/BATTLES.md §15.1, `FIC-GONZ-1050`). The fighting - every phase held at a `step` for every class, the phases
 * §13.2 names as the fighting - is never watched in fewer real seconds than this, whatever the pace: at Quick (a second a tick)
 * Gonzales's 34 ticks were 34 seconds, the parley's documented words and the cannon gone before a class could read them. The
 * floor is spread evenly over the fight's ticks (`fightTicks`), so each tick lasts at least `seconds / ticks` real seconds;
 * a pace already slower (Study, and Brisk for most fights) is never touched, and the calendar is not changed by a minute -
 * only how long a tick of it is shown. Seconds, the game's: about three and a half real seconds a tick, long enough to read a
 * bubble (public/speech.js holds one 3.8 s at least) and to see a musket loaded and fired, and each fight's total weighed by
 * what it holds (docs/BATTLES.md §15.1 has the table and the reason for each).
 */
export const WATCH_SECONDS = Object.freeze({
  gonzales: 120, concepcion: 105, 'grass-fight': 85, 'bexar-storming': 240, 'san-patricio': 90, 'agua-dulce': 75,
  alamo: 180, coleto: 180, 'goliad-massacre': 90, 'san-jacinto': 150,
});
/** Whether a phase is part of the fighting held for every class: a step and not quiet (docs/BATTLES.md §13.2). */
export const fightingPhase = phase => Boolean(phase?.step) && !phase.quiet;
/** How many ticks the fighting of an engagement is watched in: its held, unquiet phases, each its minutes over its step. */
export const fightTicks = def => def.phases.filter(fightingPhase).reduce((sum, phase) => sum + phase.minutes / phase.step, 0);
/** The least real milliseconds a tick of this engagement's fighting is shown for (`WATCH_SECONDS` spread over `fightTicks`). */
export function tickFloorOf(def) {
  const seconds = WATCH_SECONDS[def.id], ticks = fightTicks(def);
  return seconds > 0 && ticks > 0 ? Math.round(seconds * 1000 / ticks) : null;
}
/**
 * The least real milliseconds the next tick may last, or null when no fight's fighting is being watched now. Read by the
 * classroom server (server/app.mjs) only: nothing in the simulation depends on real time, so a class stepped in process is the
 * same class. `scale` shortens it for a browser proof (a proof's whole class runs at a few hundred milliseconds a tick).
 */
export function battleTickFloorMs(world, { scale = 1 } = {}) {
  let floor = null;
  for (const state of clockStates(world)) {
    if (!fightingPhase(state.phase)) continue;
    const ground = state.def.ground(world);
    const ms = Math.max(tickFloorOf(state.def) || 0, ground ? motionFloorMs(state.def, ground, state.phase, Math.max(0, world.minute - state.phase.from)) : 0);
    if (ms && (floor === null || ms > floor)) floor = ms;
  }
  return floor === null ? null : Math.max(1, Math.round(floor * scale));
}

/**
 * **How fast men may be seen to move in a fight** (owner, 2026-09-30, having played at Study: "i was playing on study earlier and
 * it was too fast", and, told Study already gave Gonzales about five minutes, "i think you're correct about speed"; docs/BATTLES.md
 * §16.1, `FIC-GONZ-1053`). A tick's movement is drawn across the whole tick, so a side carried a quarter of a mile in one tick of
 * a second crosses the screen at a run however slow the tick before it was. In body lengths a real second on the screen (a person
 * is drawn `PERSON_MILES` tall, and the page walks a traveller at about nine tenths of one): men on foot at most a quick march,
 * horsemen at most a canter - a charge reads as a charge and never as a blur.
 */
export const MOTION_CAP = Object.freeze({ foot: 1.4, mounted: 3.2 });
const PERSON_MILES_HERE = 0.019; // sim/house-footprint.mjs `PERSON_MILES`, the figure's drawn height in miles (held equal by tests/battle-floor.test.mjs)
/**
 * The least real milliseconds the tick from `into` minutes into `phase` may last so nothing in it is drawn faster than
 * `MOTION_CAP`: each side, part, group and named person's furthest walk within the tick's minutes (sampled, so a charge out and
 * back is counted both ways), over the cap for how it goes. Zero when nothing moves.
 */
export function motionFloorMs(def, ground, phase, into, minutes = phase.step || 1) {
  const end = Math.min(phase.minutes, into + minutes);
  if (!(end > into)) return 0;
  const mountedSide = side => Boolean(phase[side].mounted ?? def.sides[side].mounted) || phase[side].style === 'mounted';
  const walkers = [
    ...SIDES.map(side => ({ spec: phase[side], mounted: mountedSide(side) })),
    ...SIDES.flatMap(side => (phase[side].parts || []).map(part => ({ spec: part, mounted: mountedSide(side) || part.style === 'mounted' }))),
    ...(phase.groups || []).map(group => ({ spec: group, mounted: Boolean(group.mounted) || group.style === 'mounted' || group.figure === 'rider' })),
    ...(phase.people || []).filter(entry => !entry.with).map(entry => ({ spec: entry, mounted: ['ride', 'rideIdle'].includes(entry.pose) })),
  ];
  let ms = 0;
  for (const { spec, mounted } of walkers) {
    let miles = 0, was = null;
    for (let i = 0; i <= 6; i++) {
      const at = into + (end - into) * i / 6;
      let place;
      try { place = placeOf(ground, spec, phase.minutes, at); } catch { place = null; }
      if (!place) { was = null; continue; }
      if (was) miles += Math.hypot(place.x - was.x, place.y - was.y);
      was = place;
    }
    const need = miles / PERSON_MILES_HERE / (mounted ? MOTION_CAP.mounted : MOTION_CAP.foot) * 1000;
    if (need > ms) ms = need;
  }
  return Math.round(ms);
}

/**
 * **What the class view films** (owner, 2026-09-30, asked what the class view should film: "major historical events, and events
 * that would matter to the players"; docs/BATTLES.md §16.2, `FIC-GONZ-1054`). The major events of the war are filmed whether or
 * not anybody's family is in them - from the first shot of the fighting to the last (`'fighting'`: the lulls and nights between
 * inside it), and the Alamo from the army's coming to the burial (`'whole'`, "the Alamo's siege and fall"). Any other fight is
 * filmed only while a played family has somebody in it or at it, from its first held phase. A minor fight with nobody there
 * (San Patricio, Agua Dulce) is not filmed. What this returns is said to the Host alone, and says nothing of anybody's fate: a
 * family that was there keeps the fight filmed after its man has fallen, so the film never stops on the minute he does.
 */
export const MAJOR_EVENTS = Object.freeze({ gonzales: 'fighting', concepcion: 'fighting', 'grass-fight': 'fighting', 'bexar-storming': 'fighting', alamo: 'whole', coleto: 'fighting', 'goliad-massacre': 'fighting', 'san-jacinto': 'fighting' });
export function filmedAs(world, id) {
  const state = battleState(world, id);
  if (!state?.live || !state.phase) return null;
  const fighting = state.phases.filter(fightingPhase);
  const inSpan = fighting.length && world.minute >= fighting[0].from && world.minute < fighting.at(-1).to;
  const major = MAJOR_EVENTS[id];
  if (major === 'whole' || (major === 'fighting' && inSpan)) return 'major';
  // A played family's: somebody in the force now, or ever in it this fight (so the film does not stop on his fall), or standing
  // at it - while the fight is held to be watched.
  const ever = Object.keys(state.battle?.participants || {}).some(personId => world.households?.[world.entities?.[personId]?.householdId]?.played);
  const held = Boolean(state.phase.step || state.phase.background) || inSpan;
  if (held && (ever || familyThere(world, state))) return 'family';
  return null;
}

const lerp = (a, b, part) => ({ x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part });
const ease = part => part < 0 ? 0 : part > 1 ? 1 : part * part * (3 - 2 * part);
/** Where a side stands at this moment: eased from its phase's `from` point to its `to`, both named points of the ground. */
export function sidePlace(ground, phase, side, into) {
  return placeOf(ground, phase[side], phase.minutes, into);
}
/** Where a unit - a side's own body, or a group drawn apart from it (`phase.groups`) - stands at this moment of its phase. */
export function unitPlace(ground, phase, unitId, into) {
  if (SIDES.includes(unitId)) return sidePlace(ground, phase, unitId, into);
  const group = (phase.groups || []).find(one => one.id === unitId) || SIDES.map(side => phase[side].parts?.find(part => part.id === unitId)).find(Boolean);
  return group ? placeOf(ground, group, phase.minutes, into) : null;
}
/** The one rule for a place from `at`, `from`/`to` or `keys`, shared by sides and groups. */
export function placeOf(ground, at, minutes, into) {
  // A side placed only by its parts (§6.13) stands where its parts stand on average.
  if (!at.at && !at.from && !at.keys && at.parts?.length) {
    const places = at.parts.map(part => placeOf(ground, part, minutes, into));
    return { x: places.reduce((sum, q) => sum + q.x, 0) / places.length, y: places.reduce((sum, q) => sum + q.y, 0) / places.length };
  }
  const point = name => { if (!ground[name]) throw new Error(`Ground has no point ${name}`); return ground[name]; };
  // Keyframes, `[[minute, point], ...]`: a charge out and back, a fall back to the trees, held between the keys.
  if (at.keys) {
    const keys = at.keys;
    if (into <= keys[0][0]) return point(keys[0][1]);
    for (let i = 1; i < keys.length; i++) {
      const [m0, p0] = keys[i - 1], [m1, p1] = keys[i];
      if (into <= m1) return lerp(point(p0), point(p1), ease((into - m0) / Math.max(1, m1 - m0)));
    }
    return point(keys.at(-1)[1]);
  }
  const from = point(at.from || at.at), to = point(at.to || at.from || at.at);
  return lerp(from, to, ease(into / minutes));
}
/** Whether a side is on the move at this moment of its phase, which is what the page draws as marching. */
export function sideMoving(phase, side, into) {
  return specMoving(phase[side], into);
}
function specMoving(at, into) {
  if (!at.at && !at.from && !at.keys && at.parts?.length) return at.parts.some(part => specMoving(part, into));
  if (at.keys) {
    for (let i = 1; i < at.keys.length; i++) if (into >= at.keys[i - 1][0] && into < at.keys[i][0] && at.keys[i - 1][1] !== at.keys[i][1]) return true;
    return false;
  }
  return Boolean(at.to && at.to !== (at.from || at.at));
}
/** The unit vector from one side toward the other: which way each faces. */
function facingOf(from, to) {
  const dx = to.x - from.x, dy = to.y - from.y, span = Math.hypot(dx, dy);
  // Two places on one spot (a side ringed round the other has its middle on it) face nowhere: east, rather than no way at all.
  if (span < 1e-9) return { x: 1, y: 0 };
  return { x: dx / span, y: dy / span };
}

/**
 * Where a family's own person stands in a loose force: a stable place scattered through the force's ground, decided by who
 * they are, so the same class always stands the same way and two of a family never stand on one spot. Miles, relative to
 * the force's centre, in the frame whose `x` runs toward the enemy.
 */
export function looseSlot(personId, index, spread) {
  let hash = 2166136261;
  for (const character of String(personId)) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  const a = ((hash >>> 0) % 1000) / 1000, b = ((Math.imul(hash, 2654435761) >>> 0) % 1000) / 1000;
  // Toward the front third of the force: a man who came to fight is in the firing line, not with the horses at the back.
  return { along: -spread.depth * (0.1 + 0.35 * a), across: spread.width * ((index % 2 ? 1 : -1) * (0.08 + 0.34 * b)) };
}
/**
 * Where a family's own person stands in a formed line (`ranks`): one of three ranks and a stable place along it, decided by
 * who they are. `drift` (0 to 1) is how far they have fallen out of it: a man who has not drilled lags behind the rank as the
 * line walks (San Jacinto, `FIC-GONZ-443`; `HIST-TEX-075`, the drill "had a good effect in disciplining us").
 */
export function rankSlot(personId, { drift = 0, width = 0.38 } = {}) {
  let hash = 2166136261;
  for (const character of String(personId)) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619);
  const a = ((hash >>> 0) % 1000) / 1000, b = ((Math.imul(hash, 2654435761) >>> 0) % 1000) / 1000, c = ((Math.imul(hash, 40503) >>> 0) % 1000) / 1000;
  return { along: -Math.floor(b * 3) * 0.03 - drift * (0.008 + 0.022 * c), across: width * (a - 0.5) + drift * 0.012 * (c - 0.5) };
}
/** A point `offset` from `centre` in the frame whose first axis runs along `facing`. */
export function placeFrom(centre, facing, { along, across }) {
  const side = { x: -facing.y, y: facing.x };
  return { x: centre.x + facing.x * along + side.x * across, y: centre.y + facing.y * along + side.y * across };
}

/** The lines that have been said by this minute: this phase's so far, and the last few of the one before it. */
function linesSaid(state, minute) {
  const said = [];
  for (const phase of state.phases) {
    if (phase.from > minute) break;
    for (const line of phase.lines || []) {
      const at = phase.from + line.at;
      if (at <= minute) said.push({ ...line, minute: at, phase: phase.id, ...(line.person && { name: PEOPLE[line.person].name }) });
    }
  }
  return said.slice(-8);
}
/** The shots the cannon has fired by this minute in this phase and the one before (the page fires each once, when it sees it). */
function cannonFired(state, minute) {
  const shots = [];
  for (const phase of state.phases) {
    if (phase.from > minute) break;
    for (const at of phase.cannon || []) if (phase.from + at <= minute) shots.push(phase.from + at);
  }
  return shots.slice(-6);
}
/**
 * Who has fallen by this minute: each fall's count, side and the minute it happened, never a family's person's name. A fall
 * the record puts at a place (`point`) and on a named man (Milam in the Veramendi yard, `HIST-TEX-039`) carries both; a fall
 * in a group names the group. An engagement fought over days lets the fallen be carried off the field after `fallsLinger`.
 */
function fallenBy(state, minute, ground) {
  const fallen = [], linger = state.def.fallsLinger ?? Infinity;
  for (const phase of state.phases) {
    if (phase.from > minute) break;
    for (const fall of phase.falls || []) {
      const at = phase.from + fall.at;
      if (at > minute || minute - at > linger) continue;
      const place = fall.point && ground[fall.point];
      fallen.push({ side: fall.side, count: fall.count, minute: at, carried: Boolean(fall.carried), wounded: Boolean(fall.wounded), claimId: fall.claimId, ...(fall.unit && { unit: fall.unit }), ...(place && { x: place.x, y: place.y }), ...(fall.name && { name: fall.name }) });
    }
  }
  return fallen;
}
/**
 * Each gun's shots by this minute (the page fires each once, when it sees it): dated one by one in a held phase, or at an
 * interval through a phase fought in the background (`{ every }`, from the phase's start). The last eight.
 */
function gunShots(state, gunId, minute) {
  const shots = [];
  for (const phase of state.phases) {
    if (phase.from > minute) break;
    const fire = phase.guns?.[gunId];
    if (!fire) continue;
    if (Array.isArray(fire)) { for (const at of fire) if (phase.from + at <= minute) shots.push(phase.from + at); continue; }
    const last = Math.min(minute, phase.to - 1);
    for (let at = phase.from + (fire.from ?? fire.every); at <= last && at < phase.from + (fire.to ?? phase.minutes); at += fire.every) if (at > minute - 480) shots.push(at);
  }
  return shots.slice(-8);
}
/** Walls and doors broken so far: where, by whom, and from when the bar was at it. Nothing before the work began. */
function breachesBy(state, minute, ground) {
  const out = [];
  for (const phase of state.phases) {
    if (phase.from > minute) break;
    for (const breach of phase.breaches || []) {
      const at = phase.from + breach.at, from = phase.from + (breach.from ?? Math.max(0, breach.at - 3));
      if (from > minute || !ground[breach.point]) continue;
      out.push({ x: ground[breach.point].x, y: ground[breach.point].y, side: breach.side, from, at, open: at <= minute, ...(breach.claimId && { claimId: breach.claimId }) });
    }
  }
  return out;
}

/** Where a unit of a phase faces: a side toward the other side, a group toward its `face` point or the other side. */
function unitFacing(ground, phase, unitId, into) {
  const here = unitPlace(ground, phase, unitId, into);
  const group = (phase.groups || []).find(one => one.id === unitId);
  const side = SIDES.includes(unitId) ? unitId : group?.side || SIDES.find(one => phase[one].parts?.some(part => part.id === unitId));
  const enemy = group?.face && ground[group.face] ? ground[group.face] : sidePlace(ground, phase, side === 'texian' ? 'mexican' : 'texian', into);
  return facingOf(here, enemy);
}
/** Where a famous person's entry puts them at this minute of the phase: a point, keyframes, a walk, or beside a unit. */
export function personPlace(ground, phase, entry, into) {
  if (entry.with) {
    const centre = unitPlace(ground, phase, entry.with, into);
    return entry.offset ? placeFrom(centre, unitFacing(ground, phase, entry.with, into), entry.offset) : centre;
  }
  // `aside`: a small fixed step, in miles east and south, so a family standing at one point of the ground is not one figure.
  const at = placeOf(ground, entry, phase.minutes, into);
  return entry.aside ? { x: at.x + entry.aside[0], y: at.y + entry.aside[1] } : at;
}
/** Whether a unit of a phase is on the move at this minute (a person beside it walks with it). */
function unitMoving(phase, unitId, into) {
  if (SIDES.includes(unitId)) return sideMoving(phase, unitId, into);
  const group = (phase.groups || []).find(one => one.id === unitId) || SIDES.map(side => phase[side].parts?.find(part => part.id === unitId)).find(Boolean);
  return group ? specMoving(group, into) : false;
}
/**
 * The famous people on the field at this minute (docs/BATTLES.md §2c; `FIC-GONZ-450`, `-452`, `-454`): each where the phase
 * puts them, named from the roster, posed, facing the enemy, with their fate only once its minute has come - a fall (`fell`), a
 * wound (`hurt`) - and those who fell in an earlier phase of this fight lying where they fell until `liesUntil`. A `told` fate
 * is never projected, and nothing of a later phase is sent.
 */
function peopleNow(state, phase, into, ground) {
  const out = [];
  const faces = (entry, place) => {
    if (entry.face && ground[entry.face]) return ground[entry.face].x >= place.x;
    if (entry.with) return unitFacing(ground, phase, entry.with, into).x >= 0;
    const enemy = sidePlace(ground, phase, PEOPLE[entry.id].side === 'mexican' ? 'texian' : 'mexican', into);
    return enemy.x >= place.x;
  };
  for (const entry of phase.people || []) {
    // Seen from the start of its window until its end (a man who rides out of the frame is gone at its last minute).
    if (into < (entry.during?.[0] ?? 0) || (entry.during && into >= entry.during[1])) continue;
    const who = PEOPLE[entry.id], fate = who.fate?.battle === state.def.id && who.fate.phase === phase.id && !who.fate.told ? who.fate : null;
    const place = personPlace(ground, phase, entry, into);
    const moving = entry.with ? unitMoving(phase, entry.with, into) : specMoving(entry, into);
    // Direction of keyed travel is presentation data. Face-to-enemy remains separate for firing and dialogue.
    const nextKey = moving && entry.keys?.findIndex(([minute]) => minute > into);
    const fromKey = nextKey > 0 ? ground[entry.keys[nextKey - 1][1]] : null;
    const toKey = nextKey > 0 ? ground[entry.keys[nextKey][1]] : null;
    const dx = toKey && fromKey ? toKey.x - fromKey.x : 0, dy = toKey && fromKey ? toKey.y - fromKey.y : 0;
    const heading = Math.abs(dy) > Math.abs(dx) ? (dy >= 0 ? 'south' : 'north') : dx ? (dx >= 0 ? 'east' : 'west') : null;
    const aim=entry.face&&ground[entry.face],ax=aim?aim.x-place.x:0,ay=aim?aim.y-place.y:0;
    const aimHeading=aim?(Math.abs(ay)>Math.abs(ax)?(ay>=0?'south':'north'):(ax>=0?'east':'west')):null;
    out.push({
      id: who.id, name: who.name, side: who.side, art: who.art, x: place.x, y: place.y, pose: entry.pose || (moving ? 'walk' : 'stand'),
      moving, right: faces(entry, place), ...(heading && { heading }), claimId: entry.claimId || who.claimId, ...(entry.tag && { tag: entry.tag }),
      ...(aimHeading && { aimHeading }),
      ...(who.thing && { thing: true }), ...(who.child && { child: true }), ...(entry.bears && { bears: entry.bears }),
      ...(fate && ['killed', 'executed'].includes(fate.kind) && into >= fate.at && { fell: phase.from + fate.at, ...(fate.pose && { still: fate.pose }) }),
      ...(fate && fate.kind === 'wounded' && into >= fate.at && { hurt: phase.from + fate.at }),
    });
  }
  // The dead of this fight's earlier phases, lying where they fell (Travis on the north battery; Bowie on his cot).
  for (const who of Object.values(PEOPLE)) {
    const fate = who.fate;
    if (!fate || fate.battle !== state.def.id || fate.told || fate.byFall || !['killed', 'executed'].includes(fate.kind)) continue;
    const fellIn = state.phases.find(one => one.id === fate.phase), until = fate.liesUntil ? state.phases.findIndex(one => one.id === fate.liesUntil) : state.phases.length;
    if (!fellIn || fellIn.index >= phase.index || phase.index >= until || out.some(one => one.id === who.id)) continue;
    const entry = fellIn.people.find(one => one.id === who.id);
    const place = personPlace(ground, fellIn, entry, fate.at);
    out.push({ id: who.id, name: who.name, side: who.side, art: who.art, x: place.x, y: place.y, pose: entry.pose || 'stand', moving: false, right: true, claimId: fate.claimId, fell: fellIn.from + fate.at, ...(fate.pose && { still: fate.pose }), ...(entry.tag && { tag: entry.tag }) });
  }
  return out;
}

/**
 * The famous people drawn on a battlefield at this minute, whatever page is looking: each live engagement's people now, the
 * living and the fallen. The campaign map leaves these to the battle (sim/famous.mjs), so nobody is drawn twice.
 */
export function peopleOnFields(world) {
  const on = new Set();
  for (const state of liveBattles(world)) {
    const ground = state.def.ground(world);
    if (!ground) continue;
    for (const one of peopleNow(state, state.phase, Math.min(state.into, state.phase.minutes), ground)) on.add(one.id);
    for (const one of state.phase.parley?.people || []) on.add(one.id);
    for (const one of state.phase.legendScene?.people || []) on.add(one);
  }
  return on;
}

/** One part of a side as a page is sent it (§6.13): where it is, how it stands and fires, and what its men are doing. */
function partView(ground, phase, into, part, side, facing, over) {
  const place = placeOf(ground, part, phase.minutes, into);
  return {
    id: part.id, drawn: part.drawn, x: place.x, y: place.y, style: part.style || side.style, fire: over ? 'none' : part.fire || side.fire || 'none',
    action: over ? 'gone' : part.action || side.action || 'stand', moving: !over && specMoving(part, into), pose: part.pose || 'stand',
    facing: part.face === 'away' ? { x: -facing.x, y: -facing.y } : facing, ...(part.spread && { spread: part.spread }),
  };
}
/**
 * What a page that may watch the fight is sent (docs/BATTLES.md §2.1, §3): the phase it is in and nothing of any phase to come,
 * each side as a count, a style, a place and what it is doing, the lines said so far, the cannon's shots so far, the fallen so
 * far, and which of the people on this page's map are in the force. No fate, no future phase, no hidden count.
 *
 * `members` is the list of entity ids this viewer's page draws doing the force's work: the viewer's own family for a
 * student, everybody's for the Host (who is already sent every person, sim/overview.mjs).
 */
export function projectBattle(world, id, { members = [], legacyPhase = null, units = null, fates = null } = {}) {
  const state = battleState(world, id);
  if (!state || state.before) return null;
  const { def, phase } = state;
  const ground = def.ground(world);
  const into = Math.min(state.into, phase.minutes);
  const texian = sidePlace(ground, phase, 'texian', into), mexican = sidePlace(ground, phase, 'mexican', into);
  const toward = { texian: facingOf(texian, mexican), mexican: facingOf(mexican, texian) };
  const sides = SIDES.map(side => {
    const at = phase[side], info = def.sides[side], place = side === 'texian' ? texian : mexican;
    // A phase may give a side its own count, sample and name (Urrea's 280 at Coleto are 1,400 by morning; 2026-09-25), and a side
    // the record gives no number for (`uncounted`, the guard at Goliad) is sent with none and labelled with none. `face` may name
    // a point of the ground to face (a square facing every way keeps its front where the record puts it).
    const facing = at.face === 'away' ? { x: -toward[side].x, y: -toward[side].y } : at.face && ground[at.face] ? facingOf(place, ground[at.face]) : toward[side];
    return {
      side, name: at.name || info.name, count: at.count ?? (info.uncounted ? null : info.count), drawn: at.drawn ?? info.drawn, style: at.style, fire: state.over ? 'none' : at.fire || 'none',
      action: state.over ? 'gone' : at.action || 'stand', moving: !state.over && sideMoving(phase, side, into), x: place.x, y: place.y, facing,
      spread: at.spread || info.spread, ...(at.mounted !== undefined ? { mounted: at.mounted } : info.mounted !== undefined ? { mounted: info.mounted } : {}),
      ...(at.dismounted && { dismounted: at.dismounted }), ...(info.figure && { figure: info.figure }), ...(at.cover && { cover: at.cover }),
      // A side forming in haste stands in uneven ranks; a share of a broken side has its hands up (drawn, not counted).
      ...(at.ragged && { ragged: true }), ...(at.surrendering && !state.over && { surrendering: at.surrendering }),
      ...(at.parts && { parts: at.parts.map(part => partView(ground, phase, into, part, at, toward[side], state.over)) }),
      ...(at.pose && { pose: at.pose }),
    };
  });
  const view = {
    ...(id==='bexar-storming' ? {bexarDarkness:bexarDarknessAtHour(dateOf(world,world.minute).getUTCHours()+dateOf(world,world.minute).getUTCMinutes()/60)} : {}),
    id, name: def.name, phase: phase.id, title: phase.title || null, legacyPhase, caption: phase.caption, brief: briefOf(def.id, phase), sources: FIGHT_SOURCES[def.id] || null, staging: STAGING_NOTE, claimId: phase.claimId,
    minute: world.minute, phaseMinute: into, live: state.live, over: state.over, contact: state.live && world.minute >= state.contact,
    step: phase.step || null, sides,
    lines: state.over ? [] : linesSaid(state, world.minute),
    commands: def.commands || null,
    fallen: fallenBy(state, world.minute, ground),
    members: [...members],
    ...(def.noFalling && { noFalling: def.noFalling }),
    // §6.13: the light the fight is fought in, the houses, fire and groves it is fought among, and the herd. A named light here
    // ('night', 'dawn', 'dusk', 'fog'); a light given as a number or eased across the phase (the Alamo's) is sent below.
    ...(typeof (phase.light ?? def.light) === 'string' ? { light: phase.light ?? def.light } : {}),
    ...(def.scenery && { scenery: def.scenery(ground).map(item => ({ ...item, lit: Array.isArray(item.lit) ? item.lit.includes(phase.id) : Boolean(item.lit) })) }),
    ...(phase.herd && !state.over && { herd: { ...placeOf(ground, phase.herd, phase.minutes, into), count: phase.herd.count, moving: specMoving(phase.herd, into), ...(phase.herd.scatter && { scatter: true }) } }),
    ...(phase.legendScene && !state.over && into >= (phase.legendScene.fromMinute || 0) && ground[phase.legendScene.at]
      ? { legendScene: { id: phase.legendScene.id, kind: 'tradition', claimId: phase.legendScene.claimId,
          moment: phase.legendScene.moment, x: ground[phase.legendScene.at].x, y: ground[phase.legendScene.at].y,
          people: (phase.legendScene.people || []).map(one => ({ id: one, name: PEOPLE[one].name })) } } : {}),
  };
  // Groups drawn apart from their side (Béxar's divisions in their houses, men on the roofs, a file under the loopholes, the
  // townspeople let out through a breach): each where it stands now, facing what it faces, doing what it does.
  if (phase.groups?.length) {
    view.groups = phase.groups.map(group => {
      const place = placeOf(ground, group, phase.minutes, into);
      const enemy = group.face ? ground[group.face] : group.side === 'texian' ? mexican : texian;
      const facing = facingOf(place, enemy);
      return {
        id: group.id, side: group.side, name: group.name || null, count: group.count || null, drawn: group.drawn, style: group.style,
        fire: state.over ? 'none' : group.fire || 'none', action: state.over ? 'gone' : group.action || 'stand',
        moving: !state.over && specMoving(group, into), x: place.x, y: place.y, facing: group.away ? { x: -facing.x, y: -facing.y } : facing,
        spread: group.spread || null, ...(group.cover && { cover: group.cover }), ...(group.civilians && { civilians: true }), ...(group.mounted && { mounted: true }), ...(group.named && { named: true }),
        // Scaling ladders carried or set against a wall, and a figure of its own (the Alamo's mounted relief, Concepción's riders).
        ...(group.ladders && { ladders: group.ladders }), ...(group.climbing && { climbing: true }), ...(group.figure && { figure: group.figure }),
        // Men with their hands up (the handful taken alive at the Alamo, docs/BATTLES.md §2c.1), as a part's `pose` is drawn.
        ...(group.pose && { pose: group.pose }),
      };
    });
  }
  // The guns standing on the ground in this phase, each with its shots so far (`def.guns`, `phase.guns`).
  const guns = (def.guns || []).filter(gun => phase.guns && gun.id in phase.guns && ground[gun.at]);
  if (guns.length) {
    view.guns = guns.map(gun => {
      const at = ground[gun.at], target = ground[gun.face] || (gun.side === 'texian' ? mexican : texian);
      return { id: gun.id, side: gun.side, x: at.x, y: at.y, facing: facingOf(at, target), metal: gun.metal || 'iron', crew: gun.crew ?? 3, shots: state.over ? [] : gunShots(state, gun.id, world.minute), claimId: gun.claimId, ...(gun.canister && { canister: true }), ...(gun.name && { name: gun.name }), ...(gun.person && { named: true, person: gun.person, name: PEOPLE[gun.person].name }) };
    });
  }
  // What stands on the ground (San Jacinto's breastwork, the camps' fires, the marsh), laid across the line between the camps.
  if (def.works) {
    const across = ground.toward ? { x: -ground.toward.y, y: ground.toward.x } : { x: -toward.texian.y, y: toward.texian.x };
    const works = def.works.filter(work => standsIn(def, work, phase) && ground[work.at]).map(work => ({ id: work.id, kind: work.kind, x: ground[work.at].x, y: ground[work.at].y, width: work.width, across, claimId: work.claimId }));
    if (works.length) view.works = works;
  }
  const breaches = breachesBy(state, world.minute, ground);
  if (breaches.length) view.breaches = breaches;
  // A flag where the record puts one, from the minute it came out (the white flag at Béxar, `HIST-TEX-491`).
  const flags = (phase.flags || []).filter(flag => flag.from <= into).map(flag => {
    const place = placeOf(ground, flag, phase.minutes, into);
    return { side: flag.side, kind: flag.kind, x: place.x, y: place.y, moving: specMoving(flag, into), claimId: flag.claimId };
  });
  if (flags.length && !state.over) view.flags = flags;
  // The ground a page frames the fight on, where the engagement names it (the town and the Alamo's guns at its edge).
  const frame = (phase.frame || def.frame || []).map(name => ground[name]).filter(Boolean);
  if (frame.length) view.frame = frame.map(point => ({ x: point.x, y: point.y }));
  if (frame.length && def.frameTight) view.frameTight = true;
  // Named people where the record puts them (sim/people.mjs; Travis at the north battery), doing what it says, with a fate only
  // from its minute; the fallen lie where they fell in the phases after, until they are carried out.
  const people = state.over ? [] : peopleNow(state, phase, into, ground);
  if (people.length) view.people = people;
  // Grounded aftermath effects become visible only at their phase minute; pyres are assembled before ignition.
  const plumes = (phase.plumes || []).filter(plume => into >= (plume.from || 0) && ground[plume.at]).map(plume => ({ x: ground[plume.at].x, y: ground[plume.at].y, ...(plume.kind ? { kind: plume.kind } : {}), ...(plume.ignite != null ? { lit: into >= plume.ignite } : {}) }));
  if (plumes.length && !state.over) view.plumes = plumes;
  // How dark it is, 0 day to 1 night, or eased across the phase (`light: [from, to]`); and an engagement's smoke against its
  // figures (`smokeScale`: a small place seen close).
  const light = Array.isArray(phase.light) ? phase.light[0] + (phase.light[1] - phase.light[0]) * Math.max(0, Math.min(1, into / phase.minutes)) : phase.light || 0;
  if (light > 0) view.light = +light.toFixed(3);
  if (def.smokeScale) view.smokeScale = def.smokeScale;
  // Fog over the field, thinning or thickening across the phase (`fog: [from, to]`, 0 clear to 1 thick): Concepción's morning.
  if (phase.fog && !state.over) view.fog = Math.round(1000 * (phase.fog[0] + (phase.fog[1] - phase.fog[0]) * Math.max(0, Math.min(1, into / phase.minutes)))) / 1000;
  // Which unit each of the members stands in, so the page poses them with that unit's fire, and a member's own fate once -
  // and only once - its minute has come (docs/BATTLES.md §2.6). Nothing staged for later is sent.
  if (units) {
    const shown = Object.fromEntries(members.filter(one => units[one]).map(one => [one, units[one]]));
    if (Object.keys(shown).length) view.memberUnits = shown;
  }
  if (fates) {
    const fell = Object.fromEntries(members.filter(one => fates[one] && fates[one].minute <= world.minute).map(one => [one, { fate: fates[one].fate, minute: fates[one].minute, ...(fates[one].grade && { grade: fates[one].grade }) }]));
    if (Object.keys(fell).length) view.memberFates = fell;
  }
  if (def.cannon) {
    const side = def.cannon.side, centre = side === 'texian' ? texian : mexican;
    view.cannon = { side, ...placeFrom(centre, toward[side], def.cannon.offset), shots: cannonFired(state, world.minute), crew: def.cannon.crew || 3, metal: def.cannon.metal || 'iron', claimId: def.cannon.claimId };
  }
  if (def.flag && phase.flag !== false) {
    const side = def.flag.side, centre = side === 'texian' ? texian : mexican;
    // A flag on a fixed place (the Alamo's red flag on San Fernando's tower) is drawn there; one carried with a side goes with it.
    const at = def.flag.at ? ground[def.flag.at] : placeFrom(centre, toward[side], def.flag.offset);
    view.flag = { side, kind: def.flag.kind, x: at.x, y: at.y, ...(def.flag.at && { fixed: true }), claimId: def.flag.claimId, words: def.flag.words };
  }
  if (phase.parley && !state.over) {
    const between = phase.parley.at ? ground[phase.parley.at] : lerp(texian, mexican, phase.parley.part ?? 0.5);
    view.parley = { x: between.x, y: between.y, people: phase.parley.people.map(one => ({ ...one, name: PEOPLE[one.id].name, art: PEOPLE[one.id].art })) };
  }
  // The shape the old renderer and the old tests read: two formations with a count and a place and nobody's name.
  view.formations = sides.map(side => ({ id: `formation-${side.side}`, side: side.side, x: side.x, y: side.y, count: side.drawn }));
  return view;
}

/**
 * Whether this person is with a force in a live battle and may not be sent anywhere else until it is over: somebody who
 * went to fight fights, and comes back with the men (owner, 2026-09-25: "it needs to happen in such a way that their
 * character arrives in time to participate and does participate"). Returns the reason in the family's words, or null.
 */
/**
 * Whether this person was killed in a fight their family has not yet had word of: the man is drawn lying where he fell on his
 * own family's map (staging.md §9, "drawn for the participant's viewpoint only"), while his health, the journal and the
 * family's reports wait for the word (`FIC-GONZ-439`). Read off the staged fates (`stageFate`). Returns where and when, or null.
 */
export function lyingOnField(world, entity) {
  if (entity?.health?.condition === 'dead') return null;
  for (const [id, battle] of Object.entries(world.battles || {})) {
    const fate = battle.fates?.[entity.id];
    if (fate?.fate === 'killed' && fate.minute <= world.minute && fate.lies) return { battle: id, minute: fate.minute };
  }
  return null;
}
export function heldByBattle(world, entity) {
  for (const [id, battle] of Object.entries(world.battles || {})) {
    if (!battle.participants?.[entity.id] || battle.participants[entity.id].released) continue;
    const state = battleState(world, id);
    if (!state || state.over) continue;
    // An engagement whose force is held by its own rules (the Alamo: shut in, and still able to answer Travis's runner).
    if (state.def.holdsParticipants === false) continue;
    return state.def.held?.(entity.name) || `${entity.name} is with the men in the fight, and comes back with them when it is over.`;
  }
  return null;
}

/**
 * Whether this person is with a force - recorded in any engagement's `participants` and not yet released - whatever phase it
 * is in: the army's ranks leave them where the fight put them until the director sends them back (sim/army.mjs).
 */
export function withAForce(world, entityId) {
  return Object.values(world.battles || {}).some(battle => battle.participants?.[entityId] && !battle.participants[entityId].released);
}
