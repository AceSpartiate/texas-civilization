import { record } from './events.mjs';
import { spotlight } from './host.mjs';
import { SHOT_COST, abandonChore, goToWar } from './chores.mjs';
import { establishTruth, learn } from './knowledge.mjs';
import { TIRING_MILES } from './routines.mjs';
import { awardGlory } from './glory.mjs';
import { canAnswerCalls, canFight, cannotAnswerWhy, cannotFightWhy, tooYoung, tooYoungWhy } from './family.mjs';
import { canHear, distantHouseholds, expressLeaves, expressMinutes, sendExpress, startExpress } from './expresses.mjs';
import { callOptions, expireCalls, offerCalls, settleCalls, volunteersOf } from './calls.mjs';
import { modeWith } from './keeping.mjs';
import { closeMuster, musterOptions, musterProjection, offerMuster } from './muster.mjs';
import { ALAMO_WORD, COURIER_DAYS, askCouriers, beginSiege, fightSouth, gonzalesFamilies, otherFamilies, reliefEnters, reliefRides, rideOut, sendCouriers, splitSouth, stormAlamo, survivorsLeave, tellFall, tellSouth, word } from './alamo.mjs';
import { seguinRidesOut } from './tejano.mjs';
import { ARRIVAL_WORD, SPRING_WORD, arrivalWord, hearTheBell, tellHerrera } from './surprise.mjs';
import { SETTLEMENT_DAYS, advanceArmiesPassing, orderOut, turnHome } from './scrape.mjs';
import { advanceModelled } from './advance.mjs';
import { advanceAdvanceWord } from './advance-word.mjs';
// Leaving before the order on news the family has heard (owner, 2026-09-29, D9 (b)): told once that it may.
import { advanceEarlyWord } from './early-word.mjs';
import { HOUSTON_WORD, catchUpCamp, fightColeto, followCamp, goliadMassacre, houstonCamp, takeInEnlisted, tellGoliad, tellSanJacinto } from './houston.mjs';
import { closeCampQuestion, openCampQuestion } from './camp.mjs';
import { calendarMinutes, dateOf } from './clock.mjs';
import { advanceArmy, closeQuestion, countermandStorm, dieOfWounds, disbandArmy, fightConcepcion, fightGrass, fightStorming, formArmy, goForClothing, marchOut, moveCamp, openDetachment, openQuestion, questionOpen, recordPresent, returnFromClothing, tellGrassFight, tellStorming, woundDeathCard } from './army.mjs';
import { GONZALES, gonzalesGround } from './battles/gonzales.mjs';
import { SAN_JACINTO_BATTLE } from './battles/san-jacinto.mjs';
import { advanceSanJacinto, sanJacintoField, sanJacintoProjection, strikeSanJacinto, tellSanJacintoAccounts } from './san-jacinto.mjs';
import { CONCEPCION } from './battles/concepcion.mjs';
import { GRASS_FIGHT as GRASS_ENGAGEMENT } from './battles/grass-fight.mjs';
import { advanceConcepcion, advanceGrassFight, battleField, campaignBattleProjection, concepcionArmyProgress, grassAccounts } from './concepcion-grass.mjs';
import { armyArrivalWords } from './army.mjs';
import { BEXAR_STORMING } from './battles/bexar-storming.mjs';
import { advanceBexarFight, bexarProjection } from './bexar-fight.mjs';
import { COLETO } from './battles/coleto.mjs';
import { GOLIAD_MASSACRE } from './battles/goliad-massacre.mjs';
import { advanceColeto, advanceMassacre, fanninProjection, tellFannin } from './fannin.mjs';
import { armBattle, battleState, filmedAs, looseSlot, phaseOffset, placeFrom, projectBattle, sidePlace } from './battle-stage.mjs';
import { advanceAlamoBattle, alamoProjection } from './alamo-battle.mjs';
import { findWay } from './ways.mjs';
import { advanceSouth, grantRides, southProjection, tellSouthAccount } from './south.mjs';
import { MODES } from './travel.mjs';
import { questionWaits } from './encounters.mjs';
import { supplyOptions, supplyProjection } from './supplies.mjs';
import { homeAnswerers, homeAskProjection, homeAskWaits, homeOptions } from './home-asks.mjs';

/**
 * What the gathering, the organisation of the army and the march for Béxar rest on.
 *
 * One claim for the whole week because the dates are one body of record; `HISTORY.md` holds what
 * each is sourced to and what is not documented at all.
 */
const HIST_GATHERING = 'HIST-TEX-018';

/**
 * A family that lives near another settlement on the real map (docs/COLONIES.md §5.4). It hears by express, and the
 * Gonzales calls - a neighbour carrying food to the town, a rumor worth riding in to check - are not its calls.
 * It is asked its own settlement's call instead (sim/calls.mjs), and a volunteer it sends who stands in Gonzales when the men
 * go up the river goes with them (`enrolVolunteers`).
 */
const distant = household => Boolean(household.settlementId && household.settlementId !== 'gonzales');
/**
 * How long past the Gonzales finish a real-map class runs, at most, so the furthest families hear how the fight ended.
 * Three days; tests/news.test.mjs measures the last family hearing well inside it. Those three days used to make a
 * real-map class longer than a lesson; since the two clocks (sim/clock.mjs, docs/COLONIES.md §5.7 and §6g) the news
 * phase spends them at an hour a tick, and the measured class ends at tick 236 rather than 464.
 */
export const EXPRESS_GRACE_MINUTES = 4320;

// Date is anchored; these within-day times, pacing, and formation positions are schematic.
// `crossing` is the night of October 1, when the force was over on the west bank at Mrs.
// DeWitt's (HIST-GONZ-003, `HIST-TEX-470`: the men crossed from about seven, and formed there
// until they marched about a quarter to one). The fight on the engine (sim/battles/gonzales.mjs)
// starts there, and its own phases date the rest: `approach` is the dawn skirmish at twenty to
// six on the 2nd, `exchange` the cannon and the advance after the parley at twenty to nine,
// `withdrawal` nine, and `resolved` twenty to ten, when the dragoons are gone
// (docs/battle-research/gonzales.md §13, `FIC-GONZ-415`).
//
// `upriver-call` is six in the evening of the 1st, when the men gathering at the ferry to cross
// ask who goes with them: the upriver call opens then, and each family's closes when a walk from
// Gonzales could no longer reach the line before the dawn skirmish (`FIC-GONZ-446`).
const GONZALES_START = 4200;
const gonzalesAt = phase => GONZALES_START + phaseOffset(GONZALES, phase);
// San Jacinto on the engine (sim/battles/san-jacinto.mjs, docs/BATTLES.md §8): the armies meet at noon on April 20 (266400 +
// 19 × 1440 + 12 × 60), and the engagement's own phases date the old moments - the battle at half past four on the 21st (the
// volley), Santa Anna brought in at noon on the 22nd - which stand where they always stood (tests/battle-san-jacinto.test.mjs).
const SAN_JACINTO_START = 294480;
const jacintoAt = phase => SAN_JACINTO_START + phaseOffset(SAN_JACINTO_BATTLE, phase);
// Concepción and the Grass Fight on the engine (sim/battles/concepcion.mjs, sim/battles/grass-fight.mjs; staging.md §1, §2):
// the division leaves Espada at two on October 27 (`detachment-out`), and `concepcion` is when the fog lifts, about eight on the
// 28th; Deaf Smith rides in at ten on November 26 (`grass-alarm`) and `grass-fight` is Bowie's charge at eleven.
const CONCEPCION_START = 41160, GRASS_START = 84120;
// Coleto and Palm Sunday on the engine (sim/battles/coleto.mjs, sim/battles/goliad-massacre.mjs, docs/battle-research/staging.md
// §6-§7): Fannin's column out of Goliad at nine on March 19 (`fannin-marches`, the same minute sim/winter.mjs shuts recall at),
// and the evening of March 26 at the presidio (`goliad-eve`). Their phases date the old moments: `coleto` is the column caught
// at one in the afternoon (it was noon, and its hour is not in the record), `goliad-surrender` seven on the 20th (it was noon;
// the guns opened at 6:15 and Fannin surrendered within the hour), and `goliad-massacre` the volleys at seven on the 27th.
// The same minute as sim/winter.mjs `FANNIN_MARCHES` (held equal by tests/battle-coleto.test.mjs; not imported, since winter.mjs is
// reached through this module's own imports and would not yet be read).
const FANNIN_MARCHES = 221760 + 18 * 1440 + 540;
const coletoAt = phase => FANNIN_MARCHES + phaseOffset(COLETO, phase);
const GOLIAD_EVE = 221760 + 25 * 1440 + 18 * 60;
const massacreAt = phase => GOLIAD_EVE + phaseOffset(GOLIAD_MASSACRE, phase);
// The storming of Béxar on the engine (sim/battles/bexar-storming.mjs) starts at Milam's call, six in the evening of December 4,
// and its own phases date the director's moments of it: the roll at two on the 5th, when the call shuts; Neill's gun at five
// (`assault`); Milam's death at half past three on the 7th; the companies from the camp at six on the 8th; Cos's army marching
// out at nine on the 14th (docs/battle-research/staging.md §3.2, `FIC-GONZ-425`).
const BEXAR_START = 96120;
const bexarAt = phase => BEXAR_START + phaseOffset(BEXAR_STORMING, phase);
const FROM_MIDNIGHT_SEPT_29 = Object.freeze({
  notice: 600, publicNotice: 1440, gathering: 3000, 'upriver-call': 3960, crossing: GONZALES_START, approach: gonzalesAt('dawn-skirmish'), exchange: gonzalesAt('fight'), withdrawal: gonzalesAt('withdrawal'), resolved: gonzalesAt('field'), publicOutcome: 5400, finish: 5680,
  // After the fight: the gathering and the march, build step 5 (docs/COLONIES.md §5.5). Only a
  // class on the real land of the colonies reaches these; the invented country stops at `finish`,
  // exactly as every class saved before this does. Days from midnight on the 29th: the 3rd is
  // 5760, the 10th 15840, the 11th 17280, the 13th 20160.
  //
  // Dated from `HIST-TEX-018`, which was read for this: Goliad fell in the night of the 9th-10th
  // (Collinsworth's own letters, against Austin's mistaken "8th"); Austin was elected at four in
  // the afternoon of the 11th; the army crossed the Guadalupe on the 12th; the column stepped off
  // on the **13th**, which is what Austin's manuscript order book and the Telegraph of October 17
  // both say, against the 11th the Austin Papers' newspaper copy implies. When the gathering
  // *began* is documented nowhere - the 3rd is this game's own (`FIC-GONZ-034`), and the first
  // dated presence is the letter of the 6th.
  // `march-on` is where this slice stops, and it is a choice rather than a date out of the
  // record: far enough past the march that a class watches the column go - seven ticks of the
  // campaign calendar - and well short of Béxar, which is build step 6.
  'gathering-opens': 6240, goliad: 15840, organised: 18240, march: 20640, 'march-on': 25920,
  // Build step 6, Concepción (docs/COLONIES.md §6i; `HIST-TEX-019` to `-021`, dated from Austin's order book). The army
  // leaves the Cibolo on the 19th (it camped on the Salado "early" on the 20th); Bowie and Fannin go ahead on the 22nd,
  // when a family is asked whether its volunteer goes with them; the army moves to Espada on the 26th; the fight is at
  // about eight on the 28th; the class stops on November 2, the day both councils of war voted not to storm the town.
  'leave-cibolo': 28800, detachment: 33600, 'to-espada': 39360, 'detachment-out': CONCEPCION_START, concepcion: CONCEPCION_START + phaseOffset(CONCEPCION, 'fog-lifts'), siege: 49680,
  // The siege and the Grass Fight (docs/COLONIES.md §6k; `HIST-TEX-026` to `-035`, dated from Austin's order book and
  // letters). Nov 2 is 48960. The army goes above the town after the vote; men leave for winter clothing (reported the
  // 4th); headquarters goes back to Concepción about the 9th; the army is united at the mill on the 15th; Austin orders the
  // storm on the 21st for next dawn and countermands it; the parade and pledge on the 24th; Austin leaves on the 25th; Deaf
  // Smith rides in mid-morning on the 26th and the fight follows (its hour is not in the record: the afternoon here);
  // the first word reaches San Felipe December 1 as a rumour, and the fuller account follows; the class stops on the
  // evening of December 4, when Milam calls for volunteers to go into the town.
  clothing: 52560, 'to-concepcion': 59760, united: 68400, 'storm-order': 77040, countermand: 77760, pledge: 81360,
  'austin-leaves': 82440, 'grass-alarm': GRASS_START, 'grass-fight': GRASS_START + phaseOffset(GRASS_ENGAGEMENT, 'bowie'), 'grass-rumour': 91440, 'grass-news': 94320, milam: BEXAR_START,
  // The storming of Béxar (docs/COLONIES.md §6l; `HIST-TEX-036` to `-045`). Dec 4 is 95040. The army is ordered into winter
  // quarters in the morning of the 4th and Milam calls for volunteers that afternoon; the divisions go in about five on the
  // 5th; Milam is killed about half past three on the 7th; men are sent in from the camp on the 8th and Ugartechea reaches
  // Cos that evening; the express with the first, wrong report reaches San Felipe late on the 8th; the white flag about
  // seven on the 9th; terms about two on the 10th; the capitulation dated the 11th; a dangerous wound may kill by the 12th;
  // Cos marches out on the 14th and the colonists start home; word of the victory reaches the government on the 15th, and
  // the class stops that evening.
  // The roll at two on the 5th, when Milam's call shuts, is the storming's own (2026-09-25).
  'winter-quarters': 95400, 'bexar-roll': bexarAt('roll'), assault: bexarAt('feint'), 'milam-killed': bexarAt('milam'), reinforce: bexarAt('row'), ugartechea: 101880, 'bexar-express': 102120,
  'white-flag': 102660, terms: 103800, capitulation: 105840, 'wound-deaths': 107280, 'cos-marches': bexarAt('marching-out'), 'bexar-victory': 111600, 'bexar-end': 112320,
  // The second class period (docs/COLONIES.md §7e, sim/periods.mjs), the winter of 1835-36. January 25, 1836 is day 118 from
  // midnight on September 29, 1835 (169920). It opens at dawn with the quiet farming scale; the winter's news begins at dawn
  // on the 26th on the campaign calendar; on February 23, the day Santa Anna reached Béxar (`HIST-TEX-053` proposed; research
  // in docs/battle-research/winter-1835-36.md), the siege begins (the Alamo, below), and the period runs on to the night
  // Gonzales burns (`alamo-end`), with where the families stand, not the final reckoning, which is the spring's.
  // The polls are open on February 1 (`HIST-TEX-052`): from noon on January 31, so a man can ride in, to midnight on the 2nd,
  // on the hourly calendar so the day lasts long enough to go. Travis's arrival (February 3) and Crockett's (the 8th) are
  // heard about five days after. Since 2026-09-26 (owner: "news appropriate to that, but not that he's marching";
  // docs/battle-research/surprise-at-bexar.md) nobody hears that Santa Anna is marching: at dawn on the 17th every family hears
  // what Béxar believed - no army before the grass (`spring-grass`, `HIST-TEX-610`, `-611`) - where it used to hear that Santa
  // Anna had crossed the Rio Grande "through snow"; and at nine on the evening of the 20th (`herrera`, February 20 is 169920 +
  // 26 × 1440; `HIST-TEX-614`), when the council met in Travis's room, a family with somebody in Béxar hears Blas Herrera's
  // warning as the officers took it. The arrival is heard at Béxar on the 23rd; at Gonzales about four in the afternoon of the
  // 24th, when Sutherland and Smither came in (`arrival-gonzales`, 211680 + 1440 + 960; `HIST-TEX-616`); in the other
  // settlements with Travis's letter of the 24th (`travis-colonies`; San Felipe had the note of the 23rd the night of the 25th).
  'winter-opens': 170280, 'winter-news': 171720, 'election-opens': 179280, 'election-close': 181440,
  'travis-news': 181440 + 5 * 1440 + 360, 'crockett-news': 181440 + 10 * 1440 + 360, 'spring-grass': 181440 + 15 * 1440 + 360,
  herrera: 169920 + 26 * 1440 + 1260, 'arrival-gonzales': 211680 + 1440 + 960,
  // The Alamo (docs/COLONIES.md §7f, sim/alamo.mjs; `HIST-TEX-054` to `-060`). February 23, 1836 is 211680 (1836 is a leap year,
  // so March 1 is 221760). The Mexican army at Béxar about half past two on the 23rd; Travis's letter at Gonzales the 25th and in
  // the other settlements the 26th; the days riders went out (asked from six in the morning, gone in the evening) the 24th, 25th,
  // March 3 and 5; San Patricio at three on the 27th and the Gonzales men away at two that afternoon; word Fannin turned back the
  // 29th; the relief inside before dawn March 1; Agua Dulce the morning of March 2 (half past ten since 2026-09-25, below); word of San
  // Patricio the 3rd and of the declaration the 4th; the storming about five on the 6th; the spared let go the 8th; word of Agua
  // Dulce the 7th; the rumour of the fall at Gonzales the evening of the 11th, confirmed the morning of the 13th and carried on that
  // evening; Gonzales burned and the period over that night.
  'alamo-siege': 212550, 'courier-1-opens': 213480, 'courier-1': 214080, 'courier-2-opens': 214920, 'travis-gonzales': 215280, 'courier-2': 215760,
  'travis-colonies': 216720, 'san-patricio': 217620, 'relief-leaves': 218280, 'fannin-back': 220800, 'relief-enters': 222000,
  // Since 2026-09-25 the southern fights are on the battle engine (sim/south.mjs, docs/BATTLES.md §6.14): Grant rides south of
  // the Nueces for horses about six in the morning of February 20 (`FIC-GONZ-436`; 169920 + 26 × 1440 + 360); San Patricio's
  // night begins at one on the 27th, two hours before `san-patricio`; Grant's party sets out north with the herd at ten to
  // seven on March 2 (221760 + 1440 + 410), eleven and a half miles from the creek crossing where the owner put the ground on
  // 2026-09-26 (docs/BATTLES.md §2b.12; half past five with the ground near Banquete, half past eight for the day it stood at the
  // Handbook's twenty-six miles), and **Agua Dulce is
  // fought at half past ten** (+ 630), where it was six until 2026-09-25 - "between 10 and 11 am" (Wikipedia; `HIST-TEX-511`,
  // staging.md §4.2).
  'grant-rides': 207720, 'san-patricio-night': 217500, 'agua-dulce-drive': 223610,
  'agua-dulce': 223830, 'courier-3-opens': 225000, 'san-patricio-news': 225360, 'courier-3': 225840, 'declaration-news': 226800,
  'courier-4-opens': 228240, 'courier-4': 229080, 'alamo-assault': 229260, 'agua-dulce-news': 231120, 'survivors-leave': 232200,
  'fall-rumour': 237240, 'fall-confirmed': 239520, 'fall-colonies': 240240, 'alamo-end': 240420,
  // The third period (docs/COLONIES.md §7g, sim/scrape.mjs and sim/houston.mjs; `HIST-TEX-062` to `-067`). Dawn on March 14
  // is 240840. Houston over the Colorado the 17th; Fannin out of Goliad at nine on the 19th and caught at Coleto about one (the
  // engagement's own clock, above); the surrender the 20th; word of it the evening of the 25th; the massacre at sunrise on the 27th, its
  // word about April 1; the army at San Felipe the 28th; Santa Anna over the Brazos the 11th; the army at Harrisburg the 18th
  // and Lynchburg the 20th; the battle at half past four on the 21st; Santa Anna taken the 22nd; the word on the 23rd; the
  // period ends at dawn on the 25th, the families on the road home.
  'scrape-opens': 240840, 'houston-colorado': 245160, 'fannin-marches': FANNIN_MARCHES, coleto: coletoAt('caught'), 'goliad-surrender': coletoAt('surrender'), 'goliad-word': 257400,
  'goliad-eve': GOLIAD_EVE, 'goliad-massacre': massacreAt('volleys'), 'houston-san-felipe': 261360, 'houston-groces': 264240, 'massacre-word': 267120, 'santa-anna-brazos': 281520,
  // The army over the Brazos at Groce's on the steamboat Yellow Stone from dawn on April 12 (`HIST-TEX-089`): April 1 is
  // 266400, and 266400 + 11 × 1440 + 6 × 60 = 282600, the date of the Bernardo camp in sim/houston.mjs `HOUSTON_CAMPS`.
  'houston-brazos': 282600,
  // The march east (`HIST-TEX-088`, sim/houston.mjs `HOUSTON_CAMPS`), each the moment the army sets out: for Donoho's the
  // afternoon of April 14 (266400 + 13 × 1440 + 15 × 60), McCarley's dawn on the 15th (+ 14 × 1440 + 6 × 60), Roberts' dawn on
  // the 16th (+ 15 × 1440 + 6 × 60), Burnett's 2 p.m. on the 16th (+ 15 × 1440 + 14 × 60); for Harrisburg noon on the 17th
  // (`houston-harrisburg`, below) and Lynchburg noon on the 19th.
  'houston-donohos': 286020, 'houston-mccarleys': 286920, 'houston-roberts': 288360, 'houston-burnetts': 288840,
  // The army's questions to a man with Houston (sim/camp.mjs, docs/HOUSTON_CAMP.md): whether he leaves for his family with
  // the word of Goliad (open from `goliad-word` to dawn on the 28th, when the army marches for the Brazos), and which road at
  // the fork at Roberts', beyond Spring Creek (noon on April 16 to noon on the 17th, `HIST-TEX-082`).
  'goliad-leave-close': 261000, 'which-road': 288720, 'which-road-close': 290160,
  'houston-harrisburg': 290160, 'houston-lynchburg': 293040, 'san-jacinto-field': SAN_JACINTO_START, 'san-jacinto': jacintoAt('volley'), 'santa-anna-taken': jacintoAt('taken'),
  'victory-word': 298800, 'scrape-end': 301320,
});
/**
 * The families arrive at dawn on September 28, eighteen hours before midnight.
 *
 * docs/SETTLING_IN.md: the first real minutes of a class are peaceful - families arrive by
 * wagon and make their homes - and the first news of the cannon still comes on the morning of
 * the 29th (`HIST-GONZ-002`). So a class now starts at dawn on the 28th and every moment of the
 * timeline is eighteen hours later on its clock: about thirteen real minutes of peace at the
 * Study pace. The dates of history do not move; only where the class starts watching.
 */
export const ARRIVAL_MINUTES = 1080;
export const TIMELINE = Object.freeze(Object.fromEntries(Object.entries(FROM_MIDNIGHT_SEPT_29).map(([key, minute]) => [key, minute + ARRIVAL_MINUTES])));
/**
 * When a moment falls on this class's own clock.
 *
 * A class saved before arrivals started at midnight on the 29th, has no `director.arrival`,
 * and keeps exactly the timeline it was playing - no save version moves.
 */
export const momentOf = (world, key) => TIMELINE[key] - (world.director?.arrival ? 0 : ARRIVAL_MINUTES);
/** The calendar moment a minute of this class's clock falls on: kept in sim/clock.mjs, where the hunt's season reads it too. */
export { dateOf };
export const HISTORICAL_OUTCOME = 'The Mexican soldiers left. The Texians kept the cannon.';
const captions = {
  gathering: 'People gather near Gonzales. Supplies and civilian work support them.',
  approach: 'Texian militia advances toward the Mexican camp on the morning of October 2.',
  exchange: 'A brief clash takes place. The Texians fire the cannon. Neither side is destroyed; both are deciding whether to go on.',
  withdrawal: 'The Mexican detachment breaks off and withdraws toward Béxar. They were not beaten down - they were ordered not to force a fight, and they stopped.',
  resolved: HISTORICAL_OUTCOME,
};
// Where the clash actually stood, read off the map rather than written down here.
// HIST-GONZ-008 puts it about seven miles upriver of the contested ford on Ezekiel
// Williams's land, and `buildGonzalesRegion` already places that site; HIST-GONZ-007
// has the Texians crossing to the west bank and marching upriver to reach it. So the
// Mexican camp is the site, the Texians arrive from the ford behind them, and
// Castañeda withdraws on up the river away from Gonzales, toward Béxar.
//
// These are derived every tick rather than stored, which is the whole point: a class
// saved by a build that hardcoded them - or by any later map - re-anchors on load
// instead of drawing the battle wherever the old coordinate space happened to put it.
// No save version moves, because nothing here is remembered, only recomputed.
//
// Since 2026-09-25 the ground is the engagement's own (sim/battles/gonzales.mjs `gonzalesGround`,
// docs/battle-research/gonzales.md): the timber the Texians waited in, the rise the dragoons took, the
// cornfield, the road to Béxar. The four old names stay for anything that still reads them.
export function battleGround(world) {
  const ground = gonzalesGround(world);
  return { ...ground, mexican: ground.camp, texianStart: ground.timber, texianClosed: ground.closed, mexicanGone: ground.gone };
}
export function initializeDirectors(world) {
  const ground = battleGround(world);
  world.director = { arrival: true, milestones: {}, dispatches: {}, complete: false, phase: 'home', battle: { phase: 'waiting', formations: [
    { id: 'formation-texian', side: 'texian', x: ground.texianStart.x, y: ground.texianStart.y, count: GONZALES.sides.texian.drawn },
    { id: 'formation-mexican', side: 'mexican', x: ground.mexican.x, y: ground.mexican.y, count: GONZALES.sides.mexican.drawn },
  ] }, frames: [] };
  world.battles = {};
  world.requests = {};
  world.marches = {};
  world.rumors = {};
  for (const [id, minute] of Object.entries(TIMELINE)) world.barriers.push({ id: `gonzales:${id}`, minute, kind: 'historical-scene', resolved: false });
}
function once(world, key, action) {
  if (world.director.milestones[key] || world.minute < momentOf(world, key)) return;
  action(); world.director.milestones[key] = true;
  // A class saved before this milestone existed has no barrier for it. There is nothing
  // to resolve in that case, which is the correct empty value, so no save version moves.
  const barrier = world.barriers.find(b => b.id === `gonzales:${key}`);
  if (barrier) barrier.resolved = true;
}
export const CAMP_SITE = 'williams-camp';
/**
 * The night crossing, as news. `HIST-GONZ-003`: the Texian force crossed to the west bank on
 * the night of October 1 and marched upriver. It is learned only by being in Gonzales or at
 * the camp - nobody rides out to farms with it, because nobody at home could act on it
 * before dawn - and it is what the upriver call is asked on the strength of.
 */
export const CROSSING = 'force-crossing';
const hoursAgo = minutes => { const whole = Math.round(minutes / 60); return whole <= 1 ? 'an hour' : `${whole} hours`; };
function presentAt(world, householdId, siteId) {
  return world.households[householdId].members.some(id => world.entities[id].location.siteId === siteId);
}
const atGonzales = (world, householdId) => presentAt(world, householdId, 'gonzales');
const atCamp = (world, householdId) => presentAt(world, householdId, CAMP_SITE);
// Seeing it happen means standing at the camp where it happens, or in the town it can be
// seen from. Both are real positions a person walked to, never a camera setting.
const witnessing = (world, householdId) => atCamp(world, householdId) || atGonzales(world, householdId);

// What going upriver costs, stated before the choice and resolved from the person's own
// state rather than from a die. Fresh, and they come back tired; already tired, and they
// come back hurt. That makes who a family sent - and how far that person had already
// walked - decide the outcome, which is the interaction VISION.md asks systems to have
// with each other.
//
// It stops at a minor, recoverable condition and never reaches a wound, a capture or a
// death. HISTORY.md excludes individual wounds and casualty counts at Gonzales as
// historical fact, and FIC-GONZ-005 permits only fatigue or a minor condition as
// fiction. The Battle of Gonzales is not the place to invent a casualty.
// ceiling: the second rung is unreachable inside one slice. Nothing makes anybody
// tired before `settleHelp`, which is the same moment this cost is applied, so every
// marcher is 'well' when it lands and 'minor-injury' never occurs in a played class.
// It is kept because state is preserved between arcs - somebody who ends this slice
// tired starts the next one tired - and because a fatigue system is already on the
// roadmap. Until one exists, the stated risk a student reads is always the first rung.
const MARCH_COST = Object.freeze({ well: 'tired', tired: 'minor-injury' });
const MEND_MINUTES = 4320;
export function marchCost(condition) { return MARCH_COST[condition] || condition; }
export function marchRisk(name, condition) {
  if (condition === 'well') return `${name} will come back tired.`;
  if (condition === 'tired') return `${name} is already tired. Going on will leave ${name} hurt, and mending takes days.`;
  return `Going on will not mend what ${name} is already carrying.`;
}
/**
 * Whether what a family has heard is firm enough for somebody to ask something of it.
 *
 * `FIC-GONZ-020`. A neighbour carrying food to Gonzales knocks on the door of a family that
 * heard it from somebody who saw it, or from somebody who had it straight from them. Nobody
 * knocks on a rumor. A family whose word came third-hand or worse is asked a different
 * question - its own, and not a neighbour's: does somebody go and see? That is the first
 * point at which how a family heard decides what it can do, rather than only what its
 * journal says.
 */
export const firmEnough = report => Boolean(report) && report.status !== 'rumor';
const handsSaid = hands => hands === 2 ? 'third-hand' : `through ${hands} pairs of hands`;

function offerRequests(world) {
  if (!world.rumors) world.rumors = {};
  for (const household of Object.values(world.households)) {
    const report = world.knowledge.households[household.id]['cannon-request'];
    if (!report || world.requests[household.id] || world.minute >= momentOf(world, 'approach')) continue;
    if (distant(household)) continue;
    if (!firmEnough(report)) {
      offerRumor(world, household, report);
      continue;
    }
    const rumor = world.rumors[household.id];
    // A family that heard the rumor and chose to stay home has answered. Firmer word
    // arriving later does not bring a neighbour to the door to ask again: VISION.md §11,
    // a refusal reduces repeated requests.
    if (rumor?.status === 'refused') continue;
    // Firmer word has arrived - a second rider, or the family's own eyes in Gonzales - and
    // the question of whether to go and find out has answered itself.
    if (rumor?.status === 'open') rumor.status = 'overtaken';
    // A neighbour speaking, not a rules panel. What each choice costs belongs on the
    // controls; a request that has to explain itself is a badly designed request. It names
    // nobody: the family decides who answers it (docs/FAMILY_CREATION.md step 4), and it
    // used to name the principal - and before that, somebody called Thomas.
    const inTown = household.members.some(id => world.entities[id].location.siteId === 'gonzales' && canAnswerCalls(world.entities[id]));
    const text = inTown
      ? "People in Gonzales are gathering food for the men here, and ask whether your family can give some of its own."
      : 'A neighbour is at the door. They are carrying food to the people gathering near Gonzales, and ask whether somebody from your family can help take it.';
    const id = record(world, 'pressure', { householdId: household.id, text, classification: 'FICTIONAL FOR GAMEPLAY', causes: [report.eventId], importance: 2 });
    // `closes`: the calendar minute it closes at, the fight's dawn (`approach`), for a rider it waits behind to leave it time
    // (sim/encounters.mjs `riderMustGo`). A request of a class saved before has none, and waits as it did.
    world.requests[household.id] = { id, text, status: 'open', offeredMinute: world.minute, where: inTown ? 'town' : 'home', closes: momentOf(world, 'approach') };
  }
}
/**
 * A rumor, put to the family as a question of its own.
 *
 * Asked once. It says only what the rumor itself said and how far it came, which is
 * everything the family has; the options are to go and see, or to stay home and prepare.
 * It never tells the family the rumor is true - finding that out is what going is for.
 */
function offerRumor(world, household, report) {
  if (world.rumors[household.id]) return;
  const text = `The word that reached your family came ${handsSaid(report.hands ?? 2)}, and nobody who passed it on saw any of it. Does somebody go to Gonzales to see?`;
  const id = record(world, 'pressure', { householdId: household.id, text, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-020', causes: [report.eventId], importance: 2 });
  world.rumors[household.id] = { id, text, status: 'open', offeredMinute: world.minute, closes: momentOf(world, 'approach') };
}
// The second call, and the one that puts a family member where the fighting is. It is
// only ever put to a household whose person actually stood in Gonzales when the force
// moved out - carrying food to a gathering and marching upriver to a fight are two
// different acts, and the game asks separately about the second.
function offerMarch(world) {
  if (!world.marches) world.marches = {};
  // Open from the evening the men gathered at the ferry, or from the crossing for a class saved before that moment existed.
  const opens = world.director.milestones['upriver-call'] ? momentOf(world, 'upriver-call') : momentOf(world, 'crossing');
  // A call nobody answered in time shuts when the walk could no longer make it, not at dawn: silence is an answer too.
  for (const [householdId, march] of Object.entries(world.marches)) {
    if (march.status !== 'open' || !Number.isFinite(march.closes) || world.minute <= march.closes) continue;
    march.status = 'expired';
    const waiting = world.entities[march.actorId];
    record(world, 'consequence', { householdId, actorId: march.actorId, importance: 2, causes: [march.id], claimId: 'FIC-GONZ-446', text: `Nobody answered, and the men went up the river without ${waiting?.name || 'them'}.` });
  }
  if (world.minute < opens || world.minute >= momentOf(world, 'approach')) return;
  for (const household of Object.values(world.households)) {
    const request = world.requests[household.id];
    if (!request || request.status !== 'accepted' || world.marches[household.id]) continue;
    // Whoever the family sent with the food, which since the family chooses may be anybody
    // old enough - a mother included. A class saved before that has no actor, and it was
    // the principal.
    const entity = world.entities[request.actorId || household.principalId];
    if (entity.location.siteId !== 'gonzales') continue;
    if (['dead', 'captured'].includes(entity.health.condition)) continue;
    // Asked because the family was told, and told the way it was told. Somebody standing in
    // Gonzales when the men gathered at the ferry hears them asking; somebody who reaches town
    // after they have gone over is told by the people still there, and the offer says how long
    // ago. It used to open on the clock with "are crossing the river tonight" for anybody in
    // town until dawn, which was false for everybody who arrived after the crossing.
    const crossed = world.knowledge.households[household.id][CROSSING], called = world.knowledge.households[household.id][UPRIVER_CALL];
    const told = crossed || called;
    if (!told) continue;
    // The arrival guarantee (owner, 2026-09-25: "if they sent a character, it needs to happen in such a way that their
    // character arrives in time to participate"; `FIC-GONZ-446`). The call is only put while a walk from Gonzales still
    // reaches the men in the timber before first light, and it shuts for this family the moment it would not. Somebody who
    // reaches town too late is told so, in town, and never asked - the date of the fight does not move for anybody.
    const closes = marchCloses(world);
    if (world.minute > closes) {
      if (!world.marches[household.id]) {
        const text = `The men who took the cannon have gone too far up the river to be caught before first light. ${entity.name} stays in Gonzales.`;
        world.marches[household.id] = { id: record(world, 'consequence', { householdId: household.id, actorId: entity.id, text, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-446', causes: [request.choiceId, told.eventId], importance: 2 }), text, status: 'missed', actorId: entity.id, offeredMinute: world.minute };
      }
      continue;
    }
    const late = crossed ? crossed.receivedMinute - crossed.observedMinute : 0;
    const text = !crossed
      ? `The men who took the cannon are going over the river tonight and up it after the Mexican camp. They ask whether ${entity.name} will go with them.`
      : late < 60
        ? `The men who took the cannon are over the river tonight and going upriver after the Mexican camp. They ask whether ${entity.name} will go with them.`
        : `The men who took the cannon crossed the river ${hoursAgo(late)} ago and are going upriver after the Mexican camp. People still in town ask whether ${entity.name} will follow them and catch them up before first light.`;
    const id = record(world, 'pressure', { householdId: household.id, actorId: entity.id, text, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-011', causes: [request.choiceId, told.eventId], importance: 2 });
    // The cost is settled here, once, and carried on the offer. It is NOT recomputed when
    // the march is paid out, because the nine miles up the river are themselves enough to
    // tire somebody: read it again at the end and a family shown "will come back tired"
    // would be handed a hurt man instead. A control that states a price must charge it.
    const promised = marchCost(entity.health.condition);
    world.marches[household.id] = { id, text, status: 'open', actorId: entity.id, offeredMinute: world.minute, closes, promised, risk: marchRisk(entity.name, entity.health.condition) };
  }
}

/**
 * The words the men asked with, known in Gonzales from six on the evening of the 1st (`HIST-TEX-470`: the crossing began
 * about seven). Learned only by being in the town, as the crossing is.
 */
export const UPRIVER_CALL = 'upriver-call';
/** How much sooner than first light somebody sent up the river must be with the men: a margin for a slow road. */
const JOIN_MARGIN_MINUTES = 40;
/** A walk's minutes over hard ground come out a little longer than its pace says; this is the allowance. */
const ROAD_SLACK = 1.15;
/**
 * The minutes of 1835 it takes somebody going this way to get from Gonzales to `target` along the road the journey will
 * actually take (sim/ways.mjs `findWay`), with the road's own hard going (`pace`) counted: what the arrival guarantee is
 * measured in. Null where there is no road.
 */
export function minutesToJoin(world, target, modeId = 'foot') {
  const path = findWay(world, 'gonzales', CAMP_SITE, modeId);
  const mode = MODES[modeId] || MODES.foot;
  if (!path) return null;
  const cut = cutAt(path.points, target);
  const slow = new Map(path.pace || []);
  let miles = 0;
  for (let i = 1; i < cut.points.length; i++) miles += Math.hypot(cut.points[i].x - cut.points[i - 1].x, cut.points[i].y - cut.points[i - 1].y) * (i - 1 < cut.segment ? slow.get(i - 1) || 1 : 1);
  return Math.ceil(miles / mode.speed * 20 * ROAD_SLACK);
}
/** The last minute the upriver call may be answered and a walker still reach the men in the timber before first light. */
export function marchCloses(world) {
  const ground = gonzalesGround(world);
  const walk = minutesToJoin(world, ground.timber, 'foot') ?? 0;
  return momentOf(world, 'approach') - walk - JOIN_MARGIN_MINUTES;
}
/**
 * The road cut where it comes nearest `target`, and a last short step across to it: where the men are, rather than the
 * Mexican camp's own point at the end of the road (a family's person used to walk into the camp and then be moved back).
 */
function cutAt(points, target) {
  let best = Infinity, cut = null;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
    const t = length ? Math.max(0, Math.min(1, ((target.x - a.x) * dx + (target.y - a.y) * dy) / (length * length))) : 0;
    const q = { x: a.x + dx * t, y: a.y + dy * t }, off = Math.hypot(q.x - target.x, q.y - target.y);
    if (off < best - 1e-9) { best = off; cut = { segment: i - 1, q }; }
  }
  const kept = points.slice(0, cut.segment + 1);
  return { points: [...kept, cut.q, { x: target.x, y: target.y }], segment: cut.segment + 1 };
}
/** End a journey with the men: the road cut short at `target`, the traveller set down there, and over the ford as they went. */
function endWithTheForce(travel, target) {
  const cut = cutAt(travel.points, target);
  const points = cut.points;
  let distance = 0, along = 0;
  for (let i = 1; i < points.length; i++) { const d = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y); distance += d; if (i <= cut.segment) along += d; }
  travel.points = points; travel.distance = distance;
  if (travel.pace) { travel.pace = travel.pace.filter(([segment]) => segment < cut.segment); if (!travel.pace.length) delete travel.pace; }
  if (travel.fords) { travel.fords = travel.fords.filter(ford => ford.at <= along); if (!travel.fords.length) delete travel.fords; }
  travel.settle = { x: target.x, y: target.y, task: 'help' };
  travel.withForce = true;
}
/**
 * A road begun from the place's own point, started instead from where the person stands in the line: nobody is drawn
 * jumping to the camp's point to set off home (sim/world.mjs `beginTravel` does the same past a quarter of a mile).
 */
function startFrom(travel, here) {
  const first = travel.points[0], gap = Math.hypot(first.x - here.x, first.y - here.y);
  if (gap < 1e-6) return;
  travel.points = [{ x: here.x, y: here.y }, ...travel.points];
  travel.distance += gap;
  if (travel.pace) travel.pace = travel.pace.map(([segment, factor]) => [segment + 1, factor]);
  if (travel.fords) travel.fords = travel.fords.map(ford => ({ ...ford, at: ford.at + gap }));
}
/**
 * Where somebody answering the call now joins the men: at Mrs. DeWitt's if a walk gets them there before the column moves
 * off, otherwise straight up to the timber the men wait in. Null when neither is reached before first light.
 */
function joinPlan(world, entity, modeId) {
  const ground = gonzalesGround(world), marchesOff = momentOf(world, 'crossing') + phaseOffset(GONZALES, 'approach');
  const toRendezvous = minutesToJoin(world, ground.rendezvous, modeId), toTimber = minutesToJoin(world, ground.timber, modeId);
  const upriver = { x: -ground.toward.x, y: -ground.toward.y };
  const slot = target => placeFrom(target, upriver, looseSlot(entity.id, 0, { width: 0.2, depth: 0.12 }));
  if (toRendezvous !== null && world.minute + toRendezvous + JOIN_MARGIN_MINUTES <= marchesOff) return { target: slot(ground.rendezvous), where: 'rendezvous', eta: world.minute + toRendezvous };
  if (toTimber !== null && world.minute + toTimber + JOIN_MARGIN_MINUTES <= momentOf(world, 'approach')) return { target: slot(ground.timber), where: 'timber', eta: world.minute + toTimber };
  return null;
}
/**
 * Whether this family can answer a call this way, and if not, why - in the words the
 * student will read on the control.
 *
 * The same rule the work controls follow, arriving late to the one decision the lesson
 * turns on. Until now these two answers were offered whatever the family's state and
 * failed on the press: "Help - 2 food" sat there enabled for a household with one food.
 *
 * It is one function rather than two because the throw and the greyed-out button have to
 * agree. `choreAvailability` learned that the hard way; a control that says a thing is
 * possible and then refuses it is worse than a control that was never offered.
 */
export function callAvailability(world, householdId, entity, action) {
  const household = world.households[householdId];
  if (['dead', 'captured'].includes(entity.health.condition)) return { can: false, why: `${entity.name} cannot answer.` };
  if (tooYoung(entity)) return { can: false, why: tooYoungWhy(entity) };
  if (!canAnswerCalls(entity)) return { can: false, why: cannotAnswerWhy(entity) };
  if (action === 'help') {
    if (entity.travel) return { can: false, why: 'Wait until this person arrives.' };
    if (household.resources.food < 2) return { can: false, why: 'Helping needs two food. Staying home is also a valid choice.' };
    return { can: true, why: '' };
  }
  if (action === 'stay' || action === 'stay-home') {
    if (entity.location.siteId !== household.homeSiteId) return { can: false, why: 'Return home before choosing to stay and prepare.' };
    return { can: true, why: '' };
  }
  if (action === 'go-upriver' || action === 'go-see') {
    // Going upriver is going to the fight; going to see is not (sim/family.mjs `canFight`).
    if (action === 'go-upriver' && !canFight(entity)) return { can: false, why: cannotFightWhy(entity) };
    if (entity.travel) return { can: false, why: 'Wait until this person arrives.' };
    return { can: true, why: '' };
  }
  return { can: true, why: '' };
}

/** Before six in the morning or from nine at night (sim/childhood.mjs `WAKING_HOURS`, `awake`): the hours the family sleeps. */
export const darkAt = world => { const hour = dateOf(world, world.minute).getUTCHours(); return hour < 6 || hour >= 21; };
/**
 * What each answer to a call would cost, said before it is chosen.
 *
 * Shaped deliberately like a chore's question - a line of text and options that each carry
 * their own price in the person's own words - because it is the same kind of thing and a
 * student who has learned one should not have to learn the other. See
 * docs/evidence/one-decision-shape.json.
 */
export function requestOptions(world, householdId, request, kind, who = null) {
  const household = world.households[householdId];
  const entity = who || world.entities[request.actorId || household.principalId];
  const offer = (id, label, note) => ({ id, label, note, ...callAvailability(world, householdId, entity, id) });
  if (kind === 'march') {
    // What they take with them, said on the control. The volunteers at Gonzales were
    // settlers who brought their own arms (`HIST-GONZ-020`), so the powder that goes
    // upriver is the powder in this family's house - the same powder a hunt spends.
    // The rule, not a running count. A number read off the store the moment the control
    // is drawn would change under a student while they read it - which is the same defect
    // the stored `risk` exists to prevent. What actually went is recorded afterwards.
    const taking = ` ${entity.name} takes up to ${MARCH_POWDER} powder out of the house.`;
    return [
      offer('go-upriver', 'Go upriver to the camp', `${request.risk || `${entity.name} would go on with them.`}${taking}`),
      offer('stay-in-town', 'Stay in town with the supplies', `The supplies go on without ${entity.name}.`),
    ];
  }
  const tired = entity.health.condition === 'tired' ? ` ${entity.name} is already tired.` : '';
  const prepare = `One food set aside, and ${entity.name} stays where the family can use them.`;
  if (kind === 'rumor') {
    return [
      offer('go-see', 'Go to Gonzales and see', `Nothing spent and nothing promised. ${entity.name} walks to town and finds out.${tired}`),
      offer('stay-home', 'Stay home and prepare', prepare),
    ];
  }
  const inTown = entity.location.siteId === 'gonzales';
  return [
    offer('help', inTown ? 'Give food here in Gonzales' : 'Carry the food to Gonzales', inTown ? `Two food out of the family's store. ${entity.name} is already here.` : `Two food out of the store, and the road there and back.${tired}`),
    offer('stay', 'Stay home and prepare', prepare),
  ];
}

/**
 * What somebody going upriver carries out of the house.
 *
 * Two, or whatever is left. Invented like every other number here (`FIC-GONZ-016`), and
 * the point of it is not the fight - `HIST-GONZ-004` fixes that outcome and nothing a
 * family does may touch it. The point is afterwards: a household that sent its powder up
 * the river has none for the timber, and buying more costs food and an afternoon. The
 * consequence is the family's, which is the only scale at which this game lets anything
 * turn on what a student chose.
 */
export const MARCH_POWDER = 2;

export function handleMarch(world, householdId, entity, action, { beginTravel, travelRefusal }, mode) {
  const march = world.marches?.[householdId];
  if (!march || march.status !== 'open') throw new Error('Nobody is asking that.');
  if (world.minute >= momentOf(world, 'approach')) throw new Error('They have already gone upriver.');
  if (march.actorId !== entity.id) throw new Error(`${entity.name} was not the one asked.`);
  const allowed = callAvailability(world, householdId, entity, action);
  if (!allowed.can) throw new Error(allowed.why);
  // Refused before a single thing moves. This function records the choice and then sends
  // somebody walking, so a journey that turns out to be impossible after the decision is
  // written down would leave a household that had agreed to go and nobody on the road.
  // Where they will join the men, and whether they can in time at all (`FIC-GONZ-446`). A call answered too late for the
  // way chosen is refused before anything is written down, with the reason; the call itself shuts for good at `closes`.
  let plan = null;
  if (action === 'go-upriver') {
    const why = travelRefusal?.(world, entity, CAMP_SITE, mode);
    if (why) throw new Error(why);
    if (Number.isFinite(march.closes) && world.minute > march.closes) throw new Error('The men have gone too far up the river to be caught before first light.');
    plan = joinPlan(world, entity, mode || 'foot');
    if (!plan) throw new Error(`Going that way, ${entity.name} could not reach the men before first light.`);
  }
  march.status = action === 'go-upriver' ? 'accepted' : 'refused';
  march.choiceId = record(world, 'choice', {
    actorId: entity.id, householdId, decision: action, causes: [march.id], importance: 2,
    text: action === 'go-upriver'
      ? `${entity.name} will go up the river with the men.`
      : `${entity.name} will stay in Gonzales with what is left of the supplies.`,
  });
  if (action === 'go-upriver') {
    entity.commitments.push({ id: 'gonzales-march', type: 'service', status: 'active', choiceId: march.choiceId });
    const household = world.households[householdId];
    const carried = Math.min(MARCH_POWDER, household.resources.powder ?? 0);
    if (carried > 0) {
      household.resources.powder = Math.round((household.resources.powder - carried) * 10000) / 10000;
      record(world, 'property', {
        actorId: entity.id, householdId, importance: 2, causes: [march.choiceId],
        text: `${entity.name} took ${carried} powder up the river. There is ${household.resources.powder} left in the house.`,
      });
    }
    // A real journey over the ford and up the west bank. `findPath` routes it; nobody is
    // ever placed at the camp without having walked there. It ends with the men - at Mrs.
    // DeWitt's while they are formed there, in the timber once they have gone up - never on
    // the Mexican camp's own point, and it goes over the ford as they did.
    beginTravel(world, entity, CAMP_SITE, march.choiceId, 'help', mode);
    endWithTheForce(entity.travel, plan.target);
    march.carried = carried; march.mode = entity.travel.mode; march.joins = plan.where; march.due = plan.eta;
    // A horse ridden up the river goes the same road, and stops where its rider stops.
    for (const beast of Object.values(world.entities)) if (beast.borrowedBy === entity.id && beast.travel?.to === CAMP_SITE) { endWithTheForce(beast.travel, plan.target); beast.travel.settle.task = 'rest'; }
    // He takes the family's rifle upriver, for as long as he is away (owner, 2026-09-24; sim/keeping.mjs).
    goToWar(world, household, entity, 'gone upriver with the men at Gonzales');
  } else {
    entity.task = 'help';
    const consequence = record(world, 'consequence', { actorId: entity.id, householdId, importance: 2, causes: [march.choiceId], text: `${entity.name} stayed in Gonzales when the others crossed. The family's supplies went on without him.` });
    remember(world, world.households[householdId], entity, consequence, `${entity.name} went as far as Gonzales and no further.`);
  }
}
export function handleChoice(world, householdId, entity, action, { beginTravel, travelRefusal }, mode) {
  const request = world.requests?.[householdId];
  if (!request || request.status !== 'open' || !world.knowledge.households[householdId]['cannon-request']) throw new Error('There is no known open request.');
  if (world.minute >= momentOf(world, 'approach')) throw new Error('This gathering request has closed.');
  if (entity.travel) throw new Error('Wait until this person arrives.');
  const household = world.households[householdId];
  const allowed = callAvailability(world, householdId, entity, action);
  if (!allowed.can) throw new Error(allowed.why);
  // Same rule as the march: the food is spent and the promise is written down below, so
  // an impossible journey has to be refused before either happens.
  if (action === 'help' && entity.location.siteId !== 'gonzales') {
    const why = travelRefusal?.(world, entity, 'gonzales', mode);
    if (why) throw new Error(why);
  }
  request.status = action === 'help' ? 'accepted' : 'refused';
  request.actorId = entity.id;
  const inTown = entity.location.siteId === 'gonzales';
  request.choiceId = record(world, 'choice', { actorId: entity.id, householdId, text: action === 'help' ? (inTown ? `${entity.name} will give food here in Gonzales.` : `${entity.name} will carry food to Gonzales.`) : `${entity.name} will stay home and prepare the household.`, decision: action, causes: [request.id], importance: 2 });
  if (action === 'help') {
    household.resources.food = Math.round((household.resources.food - 2) * 10000) / 10000;
    entity.commitments.push({ id: 'gonzales-supplies', type: 'service', status: 'active', choiceId: request.choiceId });
    if (entity.location.siteId !== 'gonzales') beginTravel(world, entity, 'gonzales', request.choiceId, 'help', mode);
    else { entity.task = 'help'; record(world, 'arrival', { actorId: entity.id, householdId, destination: 'gonzales', purpose: 'help', text: `${entity.name} offers supplies where they already are.`, causes: [request.choiceId] }); }
  } else {
    entity.task = 'work'; household.prepared = true; household.resources.food += 1;
    const consequence = record(world, 'consequence', { actorId: entity.id, householdId, text: `${entity.name} stayed home and set aside one food. The family kept its labor and transportation nearby.`, causes: [request.choiceId], importance: 2 });
    remember(world, household, entity, consequence, `Your family kept ${entity.name} home and prepared supplies.`);
  }
}
/**
 * Answering a rumor: go and see, or stay home and prepare.
 *
 * Going promises nothing and spends nothing. It is an ordinary walk to town, and what makes
 * it matter is what is waiting there: somebody standing in Gonzales sees it for themselves
 * (`witnessing`), the family's word becomes firm, and the call a neighbour would have
 * brought to the door is put to them in town instead. Staying is the same preparation the
 * neighbour's call offers, and it is only ever paid once.
 */
export function handleRumor(world, householdId, entity, action, { beginTravel, travelRefusal }, mode) {
  const rumor = world.rumors?.[householdId];
  if (!rumor || rumor.status !== 'open') throw new Error('Nobody is asking that.');
  if (world.minute >= momentOf(world, 'approach')) throw new Error('It is too late to go and see.');
  const allowed = callAvailability(world, householdId, entity, action);
  if (!allowed.can) throw new Error(allowed.why);
  if (action === 'go-see' && entity.location.siteId !== 'gonzales') {
    const why = travelRefusal?.(world, entity, 'gonzales', mode);
    if (why) throw new Error(why);
  }
  const household = world.households[householdId];
  rumor.status = action === 'go-see' ? 'accepted' : 'refused';
  rumor.actorId = entity.id;
  rumor.choiceId = record(world, 'choice', {
    actorId: entity.id, householdId, decision: action, causes: [rumor.id], importance: 2, claimId: 'FIC-GONZ-020',
    text: action === 'go-see' ? `${entity.name} will go to Gonzales to see whether it is true.` : `${entity.name} will stay home on a rumor and prepare the household.`,
  });
  if (action === 'go-see') {
    if (entity.location.siteId !== 'gonzales') beginTravel(world, entity, 'gonzales', rumor.choiceId, 'visit', mode);
    return;
  }
  // The same preparation the neighbour's call offers, and paid only once: a family that
  // stayed home on the rumor is never asked the neighbour's call afterwards.
  entity.task = 'work'; household.prepared = true; household.resources.food += 1;
  const consequence = record(world, 'consequence', { actorId: entity.id, householdId, importance: 2, causes: [rumor.choiceId], text: `${entity.name} stayed home and set aside one food rather than go after a rumor.` });
  remember(world, household, entity, consequence, `Your family heard a rumor and kept ${entity.name} home.`);
}
function remember(world, household, entity, cause, text) {
  const id = record(world, 'memory', { actorId: entity.id, householdId: household.id, text, causes: [cause], importance: 3 });
  household.memories.push(id);
}
function settleHelp(world) {
  for (const [householdId, request] of Object.entries(world.requests)) {
    if (request.status !== 'accepted' || request.consequenceId) continue;
    const household = world.households[householdId], entity = world.entities[request.actorId || household.principalId];
    const arrival = world.events.find(e => e.type === 'arrival' && e.actorId === entity.id && e.purpose === 'help' && e.minute >= request.offeredMinute);
    if (!arrival || world.minute < momentOf(world, 'resolved')) continue;
    const outcome = world.truth['gonzales-outcome'];
    const march = world.marches?.[householdId];
    // Three different people end up here: one who carried food to town, one who went on
    // upriver and stood at the camp, and one who set out upriver and was still on the
    // road when it happened. They must not collapse into the same sentence.
    const wentOn = march?.status === 'accepted';
    // Since 2026-09-25 `stillWalking` cannot happen: the call is only put, and only answered,
    // while the walk reaches the men before first light (`marchCloses`, `joinPlan`,
    // `FIC-GONZ-446`), the road ends with them, the ford is crossed with them, and nobody
    // with them can be sent anywhere else until the fight is over (sim/battle-stage.mjs
    // `heldByBattle`). tests/battle-arrival.test.mjs holds every path. It is kept as the honest
    // sentence should any of those ever stop holding.
    const reachedCamp = wentOn && Number.isFinite(march.witnessed);
    const stillWalking = wentOn && !reachedCamp;

    // Standing there is worth more to a neighbour than handing over a sack in town, and
    // it is the relationship that later arcs inherit.
    household.relationships.neighbor += reachedCamp ? 2 : 1;

    const before = entity.health.condition;
    // Never replace a death, capture or an existing injury with a lighter state. A person
    // who went upriver gets exactly the cost their control named; everybody else is tired
    // from the errand.
    const promised = reachedCamp ? (march.promised || marchCost(before)) : null;
    const after = promised
      ? (['dead', 'captured', 'minor-injury'].includes(before) ? before : promised)
      : (['well', 'tired'].includes(before) ? 'tired' : before);
    if (after !== before) entity.health = after === 'minor-injury' ? { condition: after, recoversAt: world.minute + MEND_MINUTES } : { condition: after };
    // A condition imposed here needs the exertion that justifies it, or the two systems
    // contradict each other: `advanceRoutine` would see somebody freshly called tired
    // with hardly any miles on them and announce them fit again on the very next tick.
    // Whoever did this errand has a day's walking in them, and has to rest it off.
    if (['tired', 'minor-injury'].includes(after)) entity.exertion = Math.max(entity.exertion || 0, TIRING_MILES);

    // Who took part in what happened, and how. Never projected - it is the record glory will
    // be counted from (docs/MONEY_AND_GLORY.md §4), and it is written here, once, from what
    // the world actually did: carrying food that reached town is `supplied`, standing at
    // the camp while it happened is `present`, and since 2026-09-25 standing in the line
    // while it fired is `fought` (owner: "if they sent a character ... their character
    // arrives in time to participate and does participate"; the engine's record of who was
    // in the force while it fired, sim/battle-stage.mjs `participants`).
    if (!world.participation) world.participation = {};
    if (!world.participation.gonzales) world.participation.gonzales = {};
    const inLine = world.battles?.gonzales?.participants?.[entity.id];
    const role = reachedCamp ? (Number.isFinite(inLine?.fought) ? 'fought' : 'present') : 'supplied';
    world.participation.gonzales[entity.id] = { householdId, role, minute: role === 'fought' ? inLine.fought : reachedCamp ? march.witnessed : arrival.minute };
    // And what that part is worth, sealed until the end of the game (sim/glory.mjs). Written
    // here, from the record just made, and read by nothing in this file or any other director.
    awardGlory(world, { event: 'gonzales', claimId: 'HIST-GONZ-004', personId: entity.id, householdId, role: world.participation.gonzales[entity.id].role, fromSiteId: 'gonzales', causes: [arrival.id, ...(march?.choiceId ? [march.choiceId] : [])] });
    for (const commitment of entity.commitments) if (['gonzales-supplies', 'gonzales-march'].includes(commitment.id)) commitment.status = reachedCamp || commitment.id === 'gonzales-supplies' ? 'fulfilled' : 'unresolved';
    if (!entity.travel && entity.task === 'help') entity.task = 'rest';

    const state = after === before ? `${entity.name}'s existing condition is unchanged.`
      : after === 'minor-injury' ? `${entity.name} is hurt, and will be days mending.`
      : `${entity.name} is tired.`;
    const where = reachedCamp
      ? (role === 'fought' ? `${entity.name} stood at the camp on Williams's land when it happened, in the line with the men, and saw it.` : `${entity.name} stood at the camp on Williams's land when it happened, and saw it.`)
      : stillWalking
        ? `${entity.name} set out upriver but was not there when it happened, and saw none of it.`
        : `${entity.name}'s food reached Gonzales.`;
    // Somebody with the men comes back to Gonzales with them once the field is cleared (`HIST-TEX-478`); everybody else is
    // where they were.
    const after2 = reachedCamp ? `${entity.name} comes back to Gonzales with the men and the cannon.` : 'Current location and any return journey remain unchanged.';
    request.consequenceId = record(world, 'consequence', { householdId, actorId: entity.id, importance: 3, causes: [arrival.id, outcome.eventId, ...(march?.choiceId ? [march.choiceId] : [])], text: `${where} The neighbor remembers the assistance. ${state} ${after2}` });
    remember(world, household, entity, request.consequenceId, reachedCamp
      ? `${entity.name} went upriver to the camp and was there for it; the family remembers what it cost.`
      : stillWalking
        ? `${entity.name} set out upriver and got there too late; the family remembers the walk and not the fight.`
        : `${entity.name} carried food to Gonzales; the family remembers his absence and its assistance.`);
  }
}
function setBattlePhase(world, phase) {
  world.director.battle.phase = phase;
  world.director.lastBattleEventId = record(world, 'battle-phase', { text: captions[phase], phase, siteId: 'gonzales', classification: phase === 'gathering' ? 'FICTIONAL FOR GAMEPLAY' : 'DOCUMENTED', claimId: phase === 'gathering' ? 'FIC-GONZ-006' : phase === 'approach' || phase === 'exchange' ? 'HIST-GONZ-003' : 'HIST-GONZ-004', causes: [world.director.lastBattleEventId || world.truth['cannon-request'].eventId] });
}
/**
 * The old two formations, kept for every save and reader that has them (`director.battle`, `director.frames`): now read off
 * the engine's own places for the phase the fight is in, so they are where the fighting is drawn (sim/battle-stage.mjs).
 * Re-anchored every tick, so a save written against a different map opens with them where the fighting is.
 */
function moveFormations(world) {
  const battle = world.director.battle;
  const [texian, mexican] = battle.formations;
  const ground = battleGround(world);
  const place = (formation, point) => { formation.x = point.x; formation.y = point.y; };
  place(texian, ground.texianStart); place(mexican, ground.mexican);
  const state = battleState(world, 'gonzales');
  if (state && !state.before) {
    // The march home is the men leaving the field: the old formations stay on the ground the fight was fought over.
    const phase = state.phase.id === 'home' ? state.phases.find(one => one.id === 'field') : state.phase;
    const into = state.phase.id === 'home' ? phase.minutes : state.into;
    place(texian, sidePlace(ground, phase, 'texian', into)); place(mexican, sidePlace(ground, phase, 'mexican', into));
  }
  if (['approach', 'exchange', 'withdrawal', 'resolved'].includes(battle.phase)) {
    const last = world.director.frames.at(-1);
    if (!last || last.phase !== battle.phase) world.director.frames.push(structuredClone({ ...battle, minute: world.minute, caption: captions[battle.phase] }));
  }
}
/**
 * Somebody who went upriver stands with the Texian force, not in the Mexican camp.
 *
 * Found by reading the map: `williams-camp` is the point `battleGround` puts the Mexican
 * detachment on, so a family member who arrived at the camp was drawn standing among the
 * soldiers they had come to face. 0 A.D.'s rule is the fix (docs/REFERENCE_ARCHITECTURES.md
 * §4): a member of a formation keeps its own identity and state, and the formation takes
 * over only where it stands. So a person here is still one entity, under their own id, at
 * the camp - only their position follows the Texian formation, a few yards behind its front,
 * in a slot decided by their id so the same class always stands the same way. The formation
 * still carries a count and a position and names nobody.
 *
 * What is deliberately not borrowed: 0 A.D. moves a formation at its slowest member's pace.
 * Here the timing of the clash is `HIST-GONZ-003` and must never depend on who turned up,
 * so the people who joined move with the force rather than the force with them.
 */
export function formationMembers(world) {
  return Object.values(world.marches || {})
    .filter(march => march.status === 'accepted')
    // A far family's volunteers who were in Gonzales when the men went up the river, more than one of a family (`enrolVolunteers`).
    .flatMap(march => marchersOf(march))
    .map(id => world.entities[id])
    .filter(person => person && !person.travel && person.location.siteId === CAMP_SITE && !['dead', 'captured'].includes(person.health.condition))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
}
/**
 * Each of the families' people with the men walks to their own place in the force and keeps it as the force moves: a
 * scattered place in the loose line, in the file on the march (sim/battle-stage.mjs `looseSlot`). They walk there at a
 * walker's pace - a mile in twenty minutes of the calendar - rather than being set down on it, so nobody is drawn jumping.
 * Outside the fight (a class saved before the engine, or before it starts) they stand where the old rule stood them.
 */
function standWithTheForce(world) {
  if (world.director.battle.phase === 'waiting' && !world.battles?.gonzales) return;
  const state = battleState(world, 'gonzales');
  const members = formationMembers(world);
  if (!state || state.before || state.over || state.phase.id === 'home') {
    if (!state || state.before) placeByOldRule(world, members);
    return;
  }
  const ground = gonzalesGround(world), phase = state.phase;
  const centre = sidePlace(ground, phase, 'texian', state.into), enemy = sidePlace(ground, phase, 'mexican', state.into);
  const dx = enemy.x - centre.x, dy = enemy.y - centre.y, span = Math.hypot(dx, dy);
  const facing = span > 1e-6 ? { x: dx / span, y: dy / span } : { x: -ground.toward.x, y: -ground.toward.y };
  const spread = phase.texian.style === 'column' ? { width: 0.05, depth: 0.28 } : phase.texian.spread || GONZALES.sides.texian.spread;
  const reach = Math.max(0.05, calendarMinutes(world) / 20);
  const inLine = world.battles.gonzales.participants;
  members.forEach((person, index) => {
    const target = placeFrom(centre, facing, looseSlot(person.id, index, spread));
    const gap = Math.hypot(target.x - person.location.x, target.y - person.location.y);
    const part = gap <= reach ? 1 : reach / gap;
    person.location = { x: person.location.x + (target.x - person.location.x) * part, y: person.location.y + (target.y - person.location.y) * part, siteId: CAMP_SITE };
    // Who was with the men, from when, and from when they were in the line while it fired: what the account and the
    // participation record are written from. Never projected to anybody.
    const entry = inLine[person.id] ||= { householdId: person.householdId, joined: world.minute };
    if ((phase.texian.fire || 'none') !== 'none' && !Number.isFinite(entry.fought)) entry.fought = world.minute;
  });
}
function placeByOldRule(world, members) {
  const [texian] = world.director.battle.formations;
  const ground = battleGround(world);
  const dx = ground.texianStart.x - ground.mexican.x, dy = ground.texianStart.y - ground.mexican.y, span = Math.hypot(dx, dy) || 1;
  const back = { x: dx / span, y: dy / span }, side = { x: -back.y, y: back.x };
  members.forEach((person, slot) => {
    const row = Math.floor(slot / 4), column = (slot % 4) - 1.5;
    person.location = { x: texian.x + back.x * (0.06 + row * 0.035) + side.x * column * 0.035, y: texian.y + back.y * (0.06 + row * 0.035) + side.y * column * 0.035, siteId: CAMP_SITE };
  });
}

/** Everybody of this family standing with the men. */
const ownAtField = (world, householdId) => formationMembers(world).filter(person => person.householdId === householdId);
/** Whether this household has somebody going up the river with the men, or with them already. */
function goingOrThere(world, householdId) {
  const march = world.marches?.[householdId];
  if (march?.status !== 'accepted') return null;
  for (const id of marchersOf(march)) {
    const person = world.entities[id];
    if (!person || ['dead', 'captured'].includes(person.health.condition)) continue;
    if (person.location.siteId === CAMP_SITE || person.travel?.to === CAMP_SITE) return person;
  }
  return null;
}
/** Everybody a march took up the river: its one person, or a far family's volunteers (`actorIds`, absent on every older save). */
export const marchersOf = march => march?.actorIds || (march?.actorId ? [march.actorId] : []);

/**
 * A volunteer who answered his settlement's call and is standing in Gonzales when the men go up the river goes with them
 * (owner, 2026-10-05: "When my character reached Gonzales I never received a notification that he was participating in
 * battle"; docs/BATTLES.md §2.6, "if they sent a character ... their character arrives in time to participate and does
 * participate"; `FIC-GONZ-1175`). He went to fight: he is not asked again, he is enrolled in the force on the same road, the
 * same arrival guarantee (`joinPlan`, `marchCloses`) and the same record (`world.marches`, `formationMembers`) as a Gonzales
 * family's man who said yes upriver, so the alert with its Watch, the place in the line and the account afterwards are the
 * ones that already exist. The men of the Colorado did fight there (`HIST-TEX-014`); the companies of San Felipe and the
 * coast came after, and a volunteer who reaches the town too late is told so honestly (`settleCalls`, `lateAccount`).
 * Replaces the ceiling of docs/COLONIES.md §6f ("a volunteer from a near settlement ... is not offered the upriver march").
 */
function enrolVolunteers(world, movement) {
  if (!movement?.beginTravel || !world.director.milestones['upriver-call'] || world.minute >= momentOf(world, 'approach')) return;
  if (!world.marches) world.marches = {};
  const closes = marchCloses(world);
  for (const [householdId, call] of Object.entries(world.calls || {})) {
    if (call.status !== 'accepted' || call.gather !== 'gonzales') continue;
    for (const id of volunteersOf(call)) {
      const person = world.entities[id];
      if (!person || person.travel || person.location.siteId !== 'gonzales' || ['dead', 'captured'].includes(person.health.condition) || !canFight(person)) continue;
      const march = world.marches[householdId];
      // A family of Gonzales's own question is its own (never a far family's), and nobody is enrolled twice.
      if (march && (!march.enrolled || marchersOf(march).includes(id))) continue;
      // ceiling: one still on the road when the men go is not turned off it to catch them; he is told on arriving (`tellTooLate`). A
      // ride redirected up the west bank, with the arrival guarantee measured from where he is, is the way out.
      if (world.minute > closes) continue;
      const mode = modeWith(world, person) === 'horse' ? 'horse' : 'foot';
      const plan = joinPlan(world, person, mode) || joinPlan(world, person, 'foot');
      if (!plan) continue;
      if (person.chore) abandonChore(world, world.households[householdId], person);
      const text = `The men in Gonzales are going over the river tonight and up it after the Mexican camp, and ${person.name} goes with them, as the volunteers who came in from the settlements do.`;
      const eventId = record(world, 'consequence', { householdId, actorId: id, importance: 3, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-1175', causes: [call.choices?.[id] || call.choiceId].filter(Boolean), text });
      let went = false;
      for (const how of [mode, 'foot']) {
        try { movement.beginTravel(world, person, CAMP_SITE, eventId, 'help', how); went = true; break; } catch { /* the other way, or not at all */ }
      }
      if (!went || !person.travel) continue;
      endWithTheForce(person.travel, plan.target);
      for (const beast of Object.values(world.entities)) if (beast.borrowedBy === id && beast.travel?.to === CAMP_SITE) { endWithTheForce(beast.travel, plan.target); beast.travel.settle.task = 'rest'; }
      if (march) { march.actorIds = [...marchersOf(march), id]; continue; }
      world.marches[householdId] = { id: eventId, text, status: 'accepted', enrolled: true, actorId: id, actorIds: [id], offeredMinute: world.minute, choiceId: eventId, mode: person.travel.mode, joins: plan.where, due: plan.eta };
    }
  }
}

/**
 * What a far family's volunteer who reached Gonzales after the fight is told there, by the men who were in it (owner,
 * 2026-10-05; `FIC-GONZ-1175`): the account the men give (`HIST-TEX-470`-`-478`, as `gonzalesAccount` says it), that he came
 * too late for it, and what the volunteers in town are waiting for. On the family's card for a day, through him, as the
 * account of somebody who was there is (`accountFor`).
 */
export function lateAccount(world, person) {
  const name = person.name;
  return [
    `What the men in Gonzales say happened: on the night of the 1st they crossed the river with the cannon and went up it in the fog to Castañeda's camp on Williams's land. At first light they went out of the timber firing; the dragoons charged and fell back. After a parley the cannon was fired again, the men went forward, and the dragoons rode away toward Béxar. None of the Texians died.`,
    `${name} rode in after it was over, too late to be in it.`,
    `Volunteers are still coming in from the settlements, waiting to be made into an army. ${name} is in the volunteers' camp, and does its work until then, or the family can send for him.`,
  ].join('\n\n');
}
/**
 * Every far family's volunteer standing in Gonzales once the fight is over who was not in it is told, once, through himself
 * (`lateAccount`): the one who came after, and the one who came too late to go up the river and waited in town. Kept on the
 * fight's own record (`battle.late`, absent on every older save: nobody told) beside the families told by their own man.
 */
function tellTooLate(world) {
  const battle = world.battles?.gonzales;
  if (!battle || world.minute < momentOf(world, 'resolved') || !world.director.milestones.resolved) return;
  for (const [householdId, call] of Object.entries(world.calls || {})) {
    if (call.status !== 'accepted' || call.gather !== 'gonzales' || call.settlementId === 'gonzales') continue;
    for (const id of volunteersOf(call)) {
      const person = world.entities[id];
      if (!person || person.travel || person.location.siteId !== 'gonzales' || ['dead', 'captured'].includes(person.health.condition)) continue;
      if (battle.participants[id] || battle.late?.[id]) continue;
      const text = lateAccount(world, person);
      const eventId = record(world, 'consequence', { householdId, actorId: id, importance: 3, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-1175', causes: [world.truth['gonzales-outcome']?.eventId].filter(Boolean), text });
      (battle.late ||= {})[id] = { householdId, eventId, minute: world.minute };
      // Told in the town by those who were there, so the family knows how it ended (sim/knowledge.mjs).
      learn(world, householdId, 'gonzales-outcome', { source: 'Told in Gonzales' });
    }
  }
}
/** The middle of the field, where the Host's camera and a student's Watch go: between the timber and the rise. */
export function fieldCentre(world) {
  const ground = gonzalesGround(world);
  return { x: (ground.timber.x + ground.rise.x) / 2, y: (ground.timber.y + ground.rise.y) / 2 };
}

/**
 * The fight on the engine, every tick of the Gonzales slice: the record kept, the families told, the Host's camera sent.
 * Everything it writes is dated by the engagement's own clock (sim/battles/gonzales.mjs), so nothing here moves a date.
 */
function advanceGonzalesFight(world, movement) {
  armBattle(world, 'gonzales', momentOf(world, GONZALES.startKey));
  const state = battleState(world, 'gonzales');
  if (!state) return;
  const battle = state.battle;
  const phaseId = state.phase?.id;
  // The alert, through the person, before the fighting (docs/BATTLES.md §2.7): once, to a family with somebody going up
  // the river or already with the men, in words that say where the men are now.
  if (!state.over && phaseId !== 'home' && world.minute < momentOf(world, 'approach')) {
    for (const household of Object.values(world.households)) {
      const person = goingOrThere(world, household.id);
      if (!person || battle.alerted[household.id]) continue;
      const text = !phaseId || phaseId === 'rendezvous'
        ? `At ${person.name}'s side: the men are going up the river tonight after the Mexican camp on Williams's land, and ${person.name} is going with them. They mean to be there before first light.`
        : `At ${person.name}'s side: the Mexican dragoons are on Williams's land ahead, and the men are going up to them in the dark. At first light they will go in.`;
      battle.alerted[household.id] = { eventId: record(world, 'notice', { householdId: household.id, actorId: person.id, importance: 3, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-448', text }), minute: world.minute, entityId: person.id, text };
    }
  }
  // The cannon heard in Gonzales, seven miles down the river (`FIC-GONZ-417`): a family with somebody in the town and
  // nobody at the field hears the gun as a distant report, once at dawn and once after the parley. Never the rifles.
  const step = calendarMinutes(world), from = world.minute - step;
  for (const phase of state.phases) {
    const shot = (phase.cannon || []).map(at => phase.from + at).find(minute => minute > from && minute <= world.minute);
    if (shot === undefined) continue;
    for (const household of Object.values(world.households)) {
      const inTown = household.members.map(id => world.entities[id]).find(one => one?.kind === 'person' && !one.travel && one.location.siteId === 'gonzales' && !['dead', 'captured'].includes(one.health.condition));
      if (!inTown || ownAtField(world, household.id).length) continue;
      const heard = battle.heard[household.id] ||= {};
      if (heard[phase.id]) continue;
      heard[phase.id] = record(world, 'consequence', {
        householdId: household.id, actorId: inTown.id, importance: 2, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-417',
        text: phase.id === 'fight'
          ? `In Gonzales, ${inTown.name} hears the gun again, far up the river: a dull report, and after a while another.`
          : `In Gonzales, ${inTown.name} hears a heavy gun fired somewhere far up the river, a dull report in the fog. Nobody in town can say what it means yet.`,
      });
    }
  }
  // The Host's camera goes to the field for the fighting (docs/BATTLES.md §2.1): at first light, and again for the cannon
  // and the advance after the parley.
  const field = fieldCentre(world);
  if (phaseId === 'dawn-skirmish' && !battle.spotlit?.dawn) {
    spotlight(world, { key: 'gonzales-dawn', text: 'Gonzales, first light on October 2: the Texian volunteers go out of the timber on Williams’s land against Castañeda’s dragoons.', ...field, claimId: 'HIST-TEX-473' });
    battle.spotlit = { ...(battle.spotlit || {}), dawn: world.minute };
  }
  // The march home (`HIST-TEX-478`): whoever was with the men walks back to Gonzales with them, and the family is told,
  // through that person, what happened, what they did and why it ended as it did (docs/BATTLES.md §2.8).
  if (phaseId === 'home' || state.over) {
    for (const person of formationMembers(world)) {
      const entry = battle.participants[person.id];
      if (!entry || entry.released) continue;
      entry.released = world.minute;
      const march = world.marches[person.householdId];
      const text = gonzalesAccount(world, person, entry, march);
      const eventId = record(world, 'consequence', { householdId: person.householdId, actorId: person.id, importance: 3, classification: 'DOCUMENTED', claimId: 'HIST-GONZ-004', causes: [march?.choiceId, world.truth['gonzales-outcome']?.eventId].filter(Boolean), text });
      remember(world, world.households[person.householdId], person, eventId, `${person.name} was in the line at Williams's place when the dragoons rode away, and came home with the cannon.`);
      battle.told[person.householdId] = { eventId, minute: world.minute, entityId: person.id, text };
      // A far family's volunteer has no food request for `settleHelp` to write his part from: it is written here, from the same
      // record, as the part of a Gonzales family's man is (docs/MONEY_AND_GLORY.md §4; `FIC-GONZ-1175`).
      if (march?.enrolled) {
        const taking = ((world.participation ||= {}).gonzales ||= {});
        if (!taking[person.id]) {
          // What he fired in the line came out of what he carried (sim/militia.mjs, `FIC-GONZ-1178`): two rounds, or what he had.
          // ceiling: only this fight spends a man's rounds; the later fights' directors would spend theirs the same way.
          if (person.militia && Number.isFinite(entry.fought)) person.militia.rounds = Math.max(0, (person.militia.rounds || 0) - 2);
          taking[person.id] = { householdId: person.householdId, role: Number.isFinite(entry.fought) ? 'fought' : 'present', minute: Number.isFinite(entry.fought) ? entry.fought : entry.joined };
          awardGlory(world, { event: 'gonzales', claimId: 'HIST-GONZ-004', personId: person.id, householdId: person.householdId, role: taking[person.id].role, fromSiteId: 'gonzales', causes: [march.choiceId].filter(Boolean) });
        }
      }
      if (movement?.beginTravel) {
        try {
          const here = { x: person.location.x, y: person.location.y };
          movement.beginTravel(world, person, 'gonzales', eventId, 'visit', march?.mode || 'foot');
          if (person.travel) { startFrom(person.travel, here); person.location = { ...here, siteId: null }; person.travel.withForce = true; }
          // A far family's volunteer goes back to the volunteers' camp in the town, still away at the war (sim/militia.mjs).
          if (person.travel && march?.enrolled) person.travel.settle = { ...(person.travel.settle || {}), task: 'help' };
          for (const beast of Object.values(world.entities)) if (beast.borrowedBy === person.id && beast.travel) beast.travel.withForce = true;
        } catch { /* a person who cannot travel stays at the field, and says so in the account */ }
      }
    }
  }
}

/**
 * What a family is told of the fight through its own person, in plain words: what happened, what they did, and why it
 * ended as it did (docs/BATTLES.md §2.8; owner: "players should walk away understanding what happened"). Only what the
 * record gives (`HIST-TEX-470`-`-478`); the Mexican loss is said as the reports have it, disputed.
 */
export function gonzalesAccount(world, person, entry, march) {
  const name = person.name;
  const joined = entry.joined < momentOf(world, 'crossing') + phaseOffset(GONZALES, 'approach') ? 'marched up the river with the men in the dark' : 'caught the men up in the timber before first light';
  const fired = Number.isFinite(entry.fought) ? ', was in the line when they went out firing at first light, and loaded and fired with them' : ', and was with them through the morning';
  const powder = march?.carried ? ` ${name} had taken ${march.carried} powder from the house for it.` : '';
  const next = march?.enrolled
    ? `${name} is going back to Gonzales with the men and the cannon, to the volunteers' camp: its work until the volunteers are made into an army, or home when the family sends for him.`
    : world.map.source
    ? `${name} is going back to Gonzales with the men and the cannon. Volunteers are coming in from the settlements, and whether ${name} stays for the gathering or comes home is the family's to say when the town asks.`
    : `${name} is going back to Gonzales with the men and the cannon, and can come home from there.`;
  return [
    `What happened: the Texians crossed the river in the night and went up it in the fog to Castañeda's camp on Williams's land. About three in the morning the Mexican outpost fired, and the dragoons mounted and took a rise. At first light the men went out of the timber firing; forty dragoons charged them, they fell back into the trees and fired the cannon, and the dragoons went back up the rise. When the fog lifted, the two commanders met between the lines. Castañeda said he was a republican and had orders to obey; Colonel Moore told him to join them or fight. Then the cannon was fired again, the men went forward at the double, and the dragoons wheeled and rode away toward Béxar.`,
    `What ${name} did: ${name} ${joined}${fired}. ${name} was not hit.${powder}`,
    `Why it ended so: Castañeda had orders to bring the cannon back without starting a war, and he was outnumbered. When the Texians would not give it up and came on, he withdrew rather than fight for it. No Texian was killed. Castañeda reported one of his soldiers hit by a carbine ball; others said one or two of the dragoons were killed. The reports do not agree.`,
    next,
  ].join('\n\n');
}
/**
 * Word from the army, told to every family and to the public reports on the same day.
 *
 * A milestone recorded `public` reaches only the Host's page (`projectWorld`); a family learns a thing only through its own
 * reports (sim/knowledge.mjs). Until 2026-09-16 the news of Goliad and Concepción was written as milestones alone, so no
 * student ever read it. `truth` is what happened; `text` is what this telling says, which for a rumour is not the same.
 *
 * Since 2026-09-29 (owner: "All of it"; docs/COLONIES.md §5.4d, `FIC-GONZ-956`) the families hear it by express from `from`,
 * where the record has it come in, each when a rider could have reached it (sim/expresses.mjs `sendExpress`); only where no
 * express can carry it (the invented Gonzales country, a tick stepped with nobody to ride, no `from`) is every family told at
 * once, as before. The public report - the Host's - is on the day as it always was, unless `publicToo` is false because the
 * word leaves early to be heard somewhere on the record's date (`leaveInTime`). `key` names a second wave of the same word.
 */
function sendWord(world, topicId, { truth, text = truth, status = 'confirmed', claimId, source = 'Word from the army' }, { from = null, beginTravel = null, key = topicId, publicToo = true } = {}) {
  if (!world.truth[topicId]) establishTruth(world, { id: topicId, text: truth, siteId: 'bexar', classification: 'DOCUMENTED', claimId });
  const carried = Boolean(from) && sendExpress(world, topicId, { from, status, text, source, beginTravel, key });
  if (!carried) for (const household of Object.values(world.households)) learn(world, household.id, topicId, { status, source, text });
  if (publicToo) learn(world, 'public', topicId, { status, source, text });
  return carried;
}
/** How long a word may keep a class's end waiting for the played families to hear it (owner, 2026-09-29: "Hold the end"). */
export const WORD_HOLD_MINUTES = 1440;
/**
 * Whether a period's end still waits on this word (owner, 2026-09-29, "Hold the end"; docs/COLONIES.md §5.4d): while a played
 * family that can hear anything (sim/expresses.mjs `canHear`) has not heard it - `firm`, more than a rumour - and for no more
 * than a day of the class after the end's own moment. Only a word carried by express (`key`); one told at once holds nothing.
 */
function holdForWord(world, topicId, endKey, { key = topicId, firm = true } = {}) {
  if (!world.expresses?.[key] || world.minute >= momentOf(world, endKey) + WORD_HOLD_MINUTES) return false;
  const heard = heardOf(world, topicId, firm);
  return Object.values(world.households).some(household => household.played && !heard.has(household.id) && canHear(world, household));
}
/**
 * A word the record dates where it was heard rather than where it came from - San Felipe's dates for the news from the army
 * before Béxar - leaves `from` in time to reach `to` on that date (sim/expresses.mjs `expressMinutes`), and never before `floor`
 * (the thing itself). `send` goes once; the Host's report stays on the record's date (the anchor's own `once`).
 */
function leaveInTime(world, id, { anchor, from, to, floor = -Infinity }, send) {
  const done = world.director.milestones;
  if (done[`leaves:${id}`]) return;
  if (world.minute < Math.max(floor, momentOf(world, anchor) - expressMinutes(world, from, to))) return;
  done[`leaves:${id}`] = true;
  send();
}

/**
 * The spring's word by express from where the record has it come in (sim/expresses.mjs `sendExpress`, docs/COLONIES.md §5.4c,
 * `FIC-GONZ-955`): each family hears it, as a line in its journal, when a rider could have brought it to where its people are.
 * Where no express can carry it - the invented Gonzales country, or a tick stepped with nobody to ride - these families are
 * told at once, as every family was until 2026-09-29.
 */
function carryWord(world, topicId, from, households, said, beginTravel) {
  word(world, topicId, [], said);
  if (sendExpress(world, topicId, { from, status: said.status, text: said.text || said.truth, source: said.source, beginTravel })) return true;
  word(world, topicId, households, said);
  return false;
}
/** The families that have heard this word - `firm`: more than a rumour - and so are told what it meant for their own. */
const heardOf = (world, topicId, firm = false) => new Set(Object.values(world.households).filter(household => {
  const known = world.knowledge.households[household.id]?.[topicId];
  return known && (!firm || known.status !== 'rumor');
}).map(household => household.id));

/**
 * What the spring's word means for a family's own, told to each family as the word reaches it (sim/expresses.mjs
 * `hearExpresses`), not to every family on one tick: the Alamo's dead and spared once the fall is more than a rumour; the men with
 * Fannin once the massacre is heard of, from the day the record has it; the men with Houston once the victory is, from the day
 * the army goes home; and a family at its refuge turns for home when the victory reaches it - or, if it heard on the road, when
 * it comes to its refuge. Every tick; each telling is once for each person (`told`), so a family is told as soon as it can be.
 */
function tellWhenHeard(world, go = null) {
  // The autumn's and winter's (docs/COLONIES.md §5.4d): only where the word went by express (`key`); a word told at once told
  // all of these at once, as it always did.
  const byExpress = (topicId, key, firm) => world.expresses?.[key] ? heardOf(world, topicId, firm) : new Set();
  const grass = byExpress('grass-fight', 'grass-fight#news', true);
  if (grass.size) { tellGrassFight(world, null, grass); grassAccounts(world, null, grass); }
  const storming = byExpress('bexar-storming', 'bexar-storming#victory', true);
  if (storming.size) tellStorming(world, null, storming);
  // The south's in the second period only, where its word is: by the spring a man who got away is Fannin's, and his telling is
  // Goliad's (`tellGoliad`), which a second "got away" would shut out.
  for (const fight of world.period === 2 ? ['san-patricio', 'agua-dulce'] : []) {
    const heard = byExpress(fight, fight, false);
    if (heard.size) { tellSouth(world, fight, heard); tellSouthAccount(world, fight, heard); }
  }
  const fall = heardOf(world, 'alamo-fall', true);
  if (fall.size) tellFall(world, Object.values(world.households).filter(household => fall.has(household.id)));
  if (!go || world.period !== 3) return;
  const done = world.director.milestones;
  const massacre = heardOf(world, 'goliad-massacre');
  if (done['massacre-word'] && massacre.size) { tellGoliad(world, go, massacre); tellFannin(world, massacre); }
  const victory = heardOf(world, 'san-jacinto');
  if (!victory.size) return;
  if (done['victory-word']) { tellSanJacintoAccounts(world, null, victory); tellSanJacinto(world, go, victory); }
  turnHome(world, null, victory);
}

/**
 * After October 2: the gathering, the army and the march (docs/COLONIES.md §5.5, build step 5).
 *
 * Only a class on the real land of the colonies comes here. The volunteers who answered their
 * settlements keep coming in, Gonzales's own families are asked the same question for the first
 * time, the army is made on the eleventh and marches on the twelfth, and what a family's person
 * was there for is written down as they go. Where the march ends - Concepción, the Grass Fight,
 * Béxar - is build step 6, and each of those battles is researched before it is built.
 */
function advanceGathering(world, movement) {
  once(world, 'gathering-opens', () => {
    world.director.phase = 'gathering';
    // When the gathering began is dated by nothing that was read for `HIST-TEX-018`: the first
    // named, dated presence is the letter of October 6. The third is this game's own.
    record(world, 'milestone', {
      visibility: 'public', importance: 2, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-034',
      text: 'Volunteers are coming into Gonzales from every settlement, and there is talk of marching on Béxar.',
    });
  });
  // By express out of Goliad the night it was taken (docs/COLONIES.md §5.4d), each family hearing as a rider could reach it. What
  // the taking cost is left out on purpose: the two sources that give numbers disagree (`HIST-TEX-018`).
  once(world, 'goliad', () => {
    const text = `Word has come that the volunteers took the presidio at ${world.map.sites.goliad?.name || 'Goliad'} in the night, and its stores and arms with it.`;
    record(world, 'milestone', { visibility: 'public', importance: 2, classification: 'DOCUMENTED', claimId: HIST_GATHERING, text });
    sendWord(world, 'goliad-taken', { truth: text, claimId: HIST_GATHERING }, { from: 'goliad', beginTravel: movement?.beginTravel });
  });
  once(world, 'organised', () => {
    const eventId = record(world, 'milestone', {
      visibility: 'public', importance: 3, classification: 'DOCUMENTED', claimId: HIST_GATHERING,
      text: 'At four in the afternoon the volunteers at Gonzales were made into an army, and chose Stephen F. Austin to command it.',
    });
    // Each played family is asked first whether its men join, stay in Gonzales or come home (owner, 2026-10-06; sim/muster.mjs):
    // the army takes only the men not held by that question.
    offerMuster(world, { forming: true, causeId: eventId });
    formArmy(world, eventId);
    // Standing in the ranks the day it was made an army is a part a family took, and it is
    // written down now rather than at the end, because somebody sent for tomorrow was still there today.
    recordPresent(world, 'gathering', { claimId: HIST_GATHERING, causes: [eventId] });
  });
  once(world, 'march', () => {
    // A muster question still open when the army steps off is answered for it: he joins, as most did (sim/muster.mjs).
    closeMuster(world);
    marchOut(world);
    // The weeks to Béxar: the calendar's longest stride, and the phase the two clocks were built for.
    world.director.phase = 'campaign';
  });
  // Where the army is held, by the date: the Cibolo until the 19th, the Salado until the 26th, Espada until the fight.
  const reached = key => world.minute >= momentOf(world, key);
  const hold = !reached('leave-cibolo') ? 'cibolo' : !reached('to-espada') ? 'salado' : !world.director.milestones.concepcion ? 'espada' : null;
  once(world, 'leave-cibolo', () => record(world, 'milestone', {
    visibility: 'public', importance: 2, classification: 'DOCUMENTED', claimId: 'HIST-TEX-019',
    text: 'The army has left its camp on the Cibolo, where it waited four days for reinforcements, and is moving on toward Béxar.',
  }));
  once(world, 'detachment', () => {
    const eventId = record(world, 'milestone', {
      visibility: 'public', importance: 2, classification: 'DOCUMENTED', claimId: 'HIST-TEX-019',
      text: 'From the camp on the Salado, five miles from Béxar, Bowie and Fannin have been ordered ahead with a division to the missions below the town.',
    });
    openDetachment(world, eventId);
  });
  // The division's question stays open until it leaves Espada on the 27th (`detachment-out`, sim/concepcion-grass.mjs), so a
  // man who comes up to the army at Espada is asked too (staging.md §1.6 fix 2). A class saved before the engine closed it here.
  once(world, 'to-espada', () => {
    record(world, 'milestone', {
      visibility: 'public', importance: 2, classification: 'DOCUMENTED', claimId: 'HIST-TEX-019',
      text: 'The army has left the Salado and gone south down the river to Mission Espada.',
    });
  });
  // The main body comes up from Espada when the firing is heard (sim/concepcion-grass.mjs), before the ranks are stood.
  concepcionArmyProgress(world, momentOf);
  // A volunteer who comes in while the army stands in the town is asked too, before it takes him (sim/muster.mjs).
  offerMuster(world);
  advanceArmy(world, { hold, beginTravel: movement?.beginTravel });
  // Concepción on the engine: the division's march, the morning in the bend, the fates, the alerts and the account.
  // Its word leaves the army before Béxar by express when the Mexicans have gone (docs/COLONIES.md §5.4d; the record has it at San
  // Felipe in three days, `HIST-TEX-024`).
  const fromTheArmy = (w, topicId, said) => sendWord(w, topicId, said, { from: 'bexar', beginTravel: movement?.beginTravel });
  advanceConcepcion(world, movement, { momentOf, sendWord: fromTheArmy });
  once(world, 'concepcion', () => {
    // On the engine the word is sent when the Mexicans have gone, and each fate falls in the fighting; the Host's camera
    // goes to the field as the fog lifts (docs/BATTLES.md §2.1).
    if (world.battles?.concepcion) {
      spotlight(world, { key: 'concepcion', text: 'Mission Concepción, as the fog lifts on October 28: Bowie and Fannin’s men under the riverbank, and Mexican infantry, cavalry and a cannon on the plain.', ...battleField(world, 'concepcion'), claimId: 'HIST-TEX-480' });
      return;
    }
    // By express from the army, as on the engine. ceiling: word of it rode to San Felipe in three days and arrived wrong about
    // who was hurt (`HIST-TEX-024`); the wrong first account is not carried.
    const eventId = record(world, 'milestone', {
      visibility: 'public', importance: 3, classification: 'DOCUMENTED', claimId: 'HIST-TEX-020',
      text: 'Word has come of a fight at Mission Concepción on the morning of the 28th. About ninety men under Bowie and Fannin were surrounded in the fog. They beat back the Mexican cavalry and infantry and took a cannon. Richard Andrews of Mina was killed. The reports do not agree on how many of the Mexican soldiers fell. Sixteen dead were counted on the field. Others say fifty, sixty-seven, or more.',
    });
    fromTheArmy(world, 'concepcion-fight', { truth: world.events.find(e => e.id === eventId).text, claimId: 'HIST-TEX-020' });
    fightConcepcion(world, eventId);
    spotlight(world, { key: 'concepcion', text: 'The fight at Mission Concepción. Ninety men under Bowie and Fannin, surrounded in the fog, beat back the Mexican attack and take a cannon.', siteId: 'bexar', claimId: 'HIST-TEX-020' });
  });
  advanceSiege(world, movement);
}

/** How long, at least, a question the army asks stays open once asked, whatever hour the tick that asked it fell on. */
const QUESTION_MINUTES = 360;
/**
 * The siege and the Grass Fight, November 2 to December 4 (docs/COLONIES.md §6k, decided by the owner in §7b).
 *
 * A question's close is dated, but never sooner than six hours after it was asked: at half a day a tick the ask could land
 * on the tick the close is due. And while a family somebody plays has a question in front of it, the calendar slows to the
 * hour (sim/clock.mjs's `news` scale) so a student has real minutes to answer it.
 */
function advanceSiege(world, movement) {
  if (!world.director.milestones.concepcion) return;
  const { beginTravel } = movement || {};
  const due = (key, opened) => world.minute >= Math.max(momentOf(world, key), (opened ?? -Infinity) + QUESTION_MINUTES);
  const said = (claimId, text) => record(world, 'milestone', { visibility: 'public', importance: 3, classification: 'DOCUMENTED', claimId, text });
  once(world, 'siege', () => {
    said('HIST-TEX-026', 'Both councils of war before Béxar have voted not to storm the town. Bowie\'s division has come up from the missions, and the army is camped about a mile above Béxar.');
    moveCamp(world, 'above');
  });
  if (!world.director.milestones.siege) return;
  once(world, 'clothing', () => {
    said('HIST-TEX-027', 'More than a hundred and fifty men have gone home from the camp before Béxar for winter clothing, all promising to return. There is no medicine in the camp.');
    goForClothing(world, { beginTravel });
  });
  if (beginTravel) returnFromClothing(world, { beginTravel });
  // ceiling: the army is one body. From about the 8th to the 15th Burleson's division held the mill while Austin's
  // headquarters was at Concepción; here the whole army goes down to Concepción and comes back up.
  once(world, 'to-concepcion', () => {
    said('HIST-TEX-026', 'Austin has moved his headquarters back down the river to Mission Concepción, while Burleson holds the mill above the town.');
    moveCamp(world, 'concepcion');
  });
  once(world, 'united', () => {
    said('HIST-TEX-026', 'The army has been united at the old mill above Béxar, after the upper division said whole companies would go home otherwise.');
    moveCamp(world, 'mill');
  });
  once(world, 'storm-order', () => openQuestion(world, 'storm', said('HIST-TEX-028', 'Austin has ordered the army to storm Béxar at dawn tomorrow.'), { beginTravel }));
  if (due('countermand', world.army?.questions?.storm?.openedMinute)) {
    once(world, 'countermand', () => countermandStorm(world, said('HIST-TEX-028', 'Not more than a hundred men could be found to storm Béxar, and Austin has countermanded the order. A battery is being built within three hundred yards of the walls, and the army is out of flour.')));
  }
  once(world, 'pledge', () => openQuestion(world, 'pledge', said('HIST-TEX-028', 'The army before Béxar is paraded, to see who will stay as a permanent force under a commander they elect themselves.'), { beginTravel }));
  if (due('austin-leaves', world.army?.questions?.pledge?.openedMinute)) {
    once(world, 'austin-leaves', () => {
      closeQuestion(world, 'pledge', { beginTravel });
      said('HIST-TEX-028', 'Four hundred and five men pledged to stay before Béxar, and elected Edward Burleson to command them. Stephen F. Austin has left the army for San Felipe.');
    });
  }
  // The rumour first (owner, §7b): the camp took the pack train for the garrison's silver.
  once(world, 'grass-alarm', () => {
    const text = 'In the camp before Béxar the word is that a Mexican pack train is coming in from the west, carrying silver to pay the garrison.';
    sendWord(world, 'silver-train', { truth: 'A Mexican pack train was coming in to Béxar from the west. It carried grass cut for the army’s horses in the town.', text, status: 'rumor', claimId: 'HIST-TEX-031', source: 'Talk from the camp' }, { from: 'bexar', beginTravel });
    openQuestion(world, 'grass', said('HIST-TEX-031', text), { beginTravel });
  });
  // The Grass Fight on the engine (sim/concepcion-grass.mjs): a yes rides or marches out at the alarm, the question shuts when
  // they go, the fight is between about eleven and half past twelve, and each fate falls in it (staging.md §2). Nothing public
  // on the day: the first word of it is a rider's, five days later (`HIST-TEX-034`).
  advanceGrassFight(world, movement, { momentOf });
  if (world.battles?.['grass-fight']) {
    once(world, 'grass-fight', () => spotlight(world, { key: 'grass-fight', text: 'The Grass Fight, about a mile west of Béxar: Bowie’s horsemen charge a Mexican pack train, and its guard takes to a dry creek bed.', ...battleField(world, 'grass-fight'), claimId: 'HIST-TEX-483' }));
  } else if (due('grass-fight', world.army?.questions?.grass?.openedMinute)) {
    // A class that reached the alarm before the engine keeps the fight it had.
    once(world, 'grass-fight', () => { fightGrass(world, null, { beginTravel }); spotlight(world, { key: 'grass-fight', text: 'The Grass Fight. Riders go out after a Mexican pack train and find it carries grass for the horses, not silver.', siteId: 'bexar', claimId: 'HIST-TEX-032' }); });
  }
  const GRASS_FIGHT = 'Fuller word has come of the fight near Béxar on November 26. Bowie’s horsemen and Jack’s infantry caught a Mexican pack train west of the town, near the Alazán. Troops came out of Béxar to meet them, and were driven back in. The packs held grass cut for the horses, not silver. No man of ours was killed, and a few were slightly hurt. The reports do not agree on how many Mexican soldiers fell: three, fifteen, about fifty, or sixty.';
  // The record dates both at San Felipe - the rumour on December 1, the fuller word after (`HIST-TEX-034`) - so each leaves the
  // army before Béxar by express in time to be there then (`leaveInTime`, docs/COLONIES.md §5.4d): a family nearer Béxar hears
  // before San Felipe, one farther off after. The Host's report is on San Felipe's day. Where no express can go, every family is
  // told on that day, as before.
  const RUMOUR = 'Men just back from the army say there has been a fight near Béxar: three hundred of ours against as many of theirs, ten of the enemy dead on the ground, and no loss on our side.';
  const CONTRADICTED = 'The pack train carried grass for the horses in Béxar, not silver.';
  const fight = momentOf(world, 'grass-fight');
  leaveInTime(world, 'grass-rumour', { anchor: 'grass-rumour', from: 'bexar', to: 'san-felipe', floor: fight }, () => {
    sendWord(world, 'grass-fight', { truth: GRASS_FIGHT, text: RUMOUR, status: 'rumor', claimId: 'HIST-TEX-034', source: 'Men back from the army' }, { from: 'bexar', beginTravel, publicToo: false });
  });
  leaveInTime(world, 'grass-news', { anchor: 'grass-news', from: 'bexar', to: 'san-felipe', floor: fight }, () => {
    sendWord(world, 'grass-fight', { truth: GRASS_FIGHT, claimId: 'HIST-TEX-031' }, { from: 'bexar', beginTravel, key: 'grass-fight#news', publicToo: false });
    // The silver was a rumour, and now the country knows it.
    sendWord(world, 'silver-train', { truth: GRASS_FIGHT, text: CONTRADICTED, status: 'contradicted', claimId: 'HIST-TEX-031' }, { from: 'bexar', beginTravel, key: 'silver-train#contradicted', publicToo: false });
  });
  once(world, 'grass-rumour', () => {
    said('HIST-TEX-034', RUMOUR);
    learn(world, 'public', 'grass-fight', { status: 'rumor', source: 'Men back from the army', text: RUMOUR });
    if (!world.expresses?.['grass-fight']) sendWord(world, 'grass-fight', { truth: GRASS_FIGHT, text: RUMOUR, status: 'rumor', claimId: 'HIST-TEX-034', source: 'Men back from the army' }, { publicToo: false });
  });
  once(world, 'grass-news', () => {
    const eventId = said('HIST-TEX-031', GRASS_FIGHT);
    learn(world, 'public', 'grass-fight', { status: 'confirmed', source: 'Word from the army', text: GRASS_FIGHT });
    learn(world, 'public', 'silver-train', { status: 'contradicted', source: 'Word from the army', text: CONTRADICTED });
    if (world.expresses?.['grass-fight#news']) return;
    sendWord(world, 'grass-fight', { truth: GRASS_FIGHT, claimId: 'HIST-TEX-031' }, { publicToo: false });
    sendWord(world, 'silver-train', { truth: GRASS_FIGHT, text: CONTRADICTED, status: 'contradicted', claimId: 'HIST-TEX-031' }, { publicToo: false });
    tellGrassFight(world, eventId);
    // And to each family who had somebody there, the account in plain words through that person (staging.md §2.8); by express,
    // each family as the word reaches it (`tellWhenHeard`).
    grassAccounts(world, eventId);
  });
  tellWhenHeard(world);
  advanceStorming(world, movement, { due, said });
  if (!world.director.complete) world.director.phase = questionOpen(world) ? 'news' : 'campaign';
}

/**
 * The storming of Béxar, December 4 to 15 (docs/COLONIES.md §6l, decided by the owner in §7c). The same shape as the siege:
 * dated milestones for the Host's page, questions on the volunteer's own card with a six-hour floor, and the word by rider -
 * wrong first, then the victory with each family's own person's part.
 */
function advanceStorming(world, movement, { due, said }) {
  const { beginTravel } = movement || {};
  once(world, 'winter-quarters', () => openQuestion(world, 'winter', said('HIST-TEX-036', 'The army before Béxar has been ordered into winter quarters, and men are setting off for home in squads.'), { beginTravel }));
  if (due('milam', world.army?.questions?.winter?.openedMinute)) {
    once(world, 'milam', () => {
      closeQuestion(world, 'winter', { beginTravel });
      const eventId = said('HIST-TEX-036', 'A Mexican officer has deserted into the camp and says the garrison is weak. Ben Milam is calling for men to go into San Antonio with him before dawn.');
      openQuestion(world, 'milam', eventId, { beginTravel });
    });
  }
  // Milam's call shuts at the roll, two in the morning, so a yes is a man at the mill when the divisions walk out at three
  // (docs/battle-research/staging.md §3.6 fix 2, `FIC-GONZ-428`); it used to stay open until five, when they were in the streets.
  if (due('bexar-roll', world.army?.questions?.milam?.openedMinute)) once(world, 'bexar-roll', () => closeQuestion(world, 'milam', { beginTravel }));
  if (due('assault', world.army?.questions?.milam?.openedMinute)) {
    once(world, 'assault', () => {
      closeQuestion(world, 'milam');
      said('HIST-TEX-037', 'Before dawn Neill\'s gun fired on the Alamo, and two divisions under Milam and Johnson went into San Antonio and took the de la Garza and Veramendi houses on Soledad Street. Burleson holds the camp.');
    });
  }
  once(world, 'milam-killed', () => said('HIST-TEX-039', 'Ben Milam has been shot dead in the yard of the Veramendi house. Johnson commands in the town. The fighting goes on house by house.'));
  once(world, 'reinforce', () => openQuestion(world, 'reinforce', said('HIST-TEX-037', 'Burleson is sending companies from the camp into the town.'), { beginTravel }));
  if (due('ugartechea', world.army?.questions?.reinforce?.openedMinute)) {
    once(world, 'ugartechea', () => { closeQuestion(world, 'reinforce'); said('HIST-TEX-040', 'Ugartechea has reached Cos in Béxar with about six hundred men, most of them raw conscripts.'); });
  }
  // The express of December 6 reached San Felipe late on the 8th, and it was wrong: the attack "on the 6th", the town taken. It
  // leaves the army by express in time to be at San Felipe then (`leaveInTime`, docs/COLONIES.md §5.4d), and never before the
  // assault; the Host's report on San Felipe's day.
  const EXPRESS_WORD = { truth: BEXAR_VICTORY, text: 'An express from the army says the volunteers went into Béxar about daylight on the 6th. They hold the town and have silenced the big guns. Two of them were killed and a few wounded. Ugartechea is expected with six hundred Mexican soldiers.', status: 'rumor', claimId: 'HIST-TEX-044', source: 'An express from the army' };
  leaveInTime(world, 'bexar-express', { anchor: 'bexar-express', from: 'bexar', to: 'san-felipe', floor: momentOf(world, 'assault') }, () => sendWord(world, 'bexar-storming', EXPRESS_WORD, { from: 'bexar', beginTravel, publicToo: false }));
  once(world, 'bexar-express', () => {
    learn(world, 'public', 'bexar-storming', { status: 'rumor', source: EXPRESS_WORD.source, text: EXPRESS_WORD.text });
    if (!world.expresses?.['bexar-storming']) sendWord(world, 'bexar-storming', EXPRESS_WORD, { publicToo: false });
  });
  // The flag comes whether or not the camp's companies were ever asked for (staging.md §3.6 fix 4): it used to wait on the
  // `ugartechea` moment, whose own close waited on the reinforce question having opened.
  once(world, 'white-flag', () => fightStorming(world, said('HIST-TEX-040', 'At dawn a white flag came out to the Main Plaza. Cos has drawn his men into the Alamo, and some of his cavalry have ridden away.')));
  // The storming on the engine (sim/bexar-fight.mjs): the men walking into the town, their fates at their moments, the
  // alerts, the Host's spotlight and the account at the capitulation.
  advanceBexarFight(world, momentOf(world, BEXAR_STORMING.startKey), { moments: { capitulation: momentOf(world, 'capitulation') }, remember });
  once(world, 'terms', () => said('HIST-TEX-041', 'In the small hours the commissioners agreed the terms of Cos\'s surrender.'));
  once(world, 'capitulation', () => said('HIST-TEX-041', 'The capitulation is signed. Cos and his officers are to go into the interior on their word not to oppose the Constitution of 1824; his men keep their muskets and ten rounds; the convicts are to be taken beyond the Rio Grande; any soldier may stay; the people of Béxar and their property are protected.'));
  once(world, 'wound-deaths', () => dieOfWounds(world));
  once(world, 'cos-marches', () => {
    said('HIST-TEX-045', 'Cos has marched out of Béxar for Mission San José and the Rio Grande. Burleson has written that the rest of the army will retire to their homes; the wounded stay in the town under the surgeons.');
    if (beginTravel) disbandArmy(world, { beginTravel });
  });
  // The government heard of the victory on the 15th at San Felipe: by express from the army, leaving in time to be there then and
  // never before the capitulation; each family is told what became of its own as the word reaches it (`tellWhenHeard`).
  leaveInTime(world, 'bexar-victory', { anchor: 'bexar-victory', from: 'bexar', to: 'san-felipe', floor: momentOf(world, 'capitulation') }, () => {
    sendWord(world, 'bexar-storming', { truth: BEXAR_VICTORY, claimId: 'HIST-TEX-044' }, { from: 'bexar', beginTravel, key: 'bexar-storming#victory', publicToo: false });
  });
  once(world, 'bexar-victory', () => {
    const eventId = said('HIST-TEX-044', BEXAR_VICTORY);
    learn(world, 'public', 'bexar-storming', { status: 'confirmed', source: 'Word from the army', text: BEXAR_VICTORY });
    if (world.expresses?.['bexar-storming#victory']) return;
    sendWord(world, 'bexar-storming', { truth: BEXAR_VICTORY, claimId: 'HIST-TEX-044' }, { publicToo: false });
    tellStorming(world, eventId);
  });
  // The class's end waits, a day at most, for every played family to hear of the victory (owner, 2026-09-29, "Hold the end",
  // given for San Jacinto and kept for Béxar; docs/COLONIES.md §5.4d). Anybody still unheard hears over the winter.
  if (holdForWord(world, 'bexar-storming', 'bexar-end', { key: 'bexar-storming#victory' })) return;
  once(world, 'bexar-end', () => {
    expireCalls(world);
    world.director.complete = true; world.director.phase = 'preserved'; world.status = 'ended';
    record(world, 'slice-preserved', {
      visibility: 'public', classification: 'DOCUMENTED', claimId: 'HIST-TEX-045',
      text: 'Béxar has fallen to the volunteers, Cos is on the road to the Rio Grande, and the men are riding home. This slice stops here: families, absences, wounds, property, promises and memories are saved for the next arc.',
    });
  });
}

/**
 * The second period (sim/periods.mjs): the winter of 1835-36. It is played only once the Host has continued the class, and
 * everything before it was settled in the first period, so none of the 1835 milestones fire again.
 */
function advanceWinter(world, movement = {}) {
  const said = (claimId, text) => record(world, 'milestone', { visibility: 'public', importance: 3, classification: 'DOCUMENTED', claimId, text });
  once(world, 'winter-news', () => {
    world.director.phase = 'campaign';
    said('HIST-TEX-047', 'Most of the men who took Béxar are home. Burleson has gone home too, and the volunteers left in Béxar are mostly newcomers from the United States.');
    // By express, each from where it came (docs/COLONIES.md §5.4d): Houston's call and the council's quarrel out of San Felipe,
    // where men enlisted and the government sat; the word of Béxar and the south out of Béxar. A family may enlist once it has
    // heard the call, and join the garrison or go south once it has heard of Béxar (sim/winter.mjs `winterWordHeard`).
    sendWord(world, 'winter-terms', { truth: WINTER_TERMS, claimId: 'HIST-TEX-048', source: 'A printed call from General Houston' }, { from: 'san-felipe', beginTravel: movement.beginTravel });
    sendWord(world, 'winter-bexar', { truth: WINTER_BEXAR, claimId: 'HIST-TEX-049', source: 'Word from the west' }, { from: 'bexar', beginTravel: movement.beginTravel });
    sendWord(world, 'winter-council', { truth: WINTER_COUNCIL, claimId: 'HIST-TEX-050', source: 'Word from San Felipe' }, { from: 'san-felipe', beginTravel: movement.beginTravel });
  });
  once(world, 'election-opens', () => {
    world.director.phase = 'news';
    said('HIST-TEX-052', 'Tomorrow, February 1, each settlement elects its delegates to the convention called for March 1 at Washington-on-the-Brazos. The polls are in town.');
  });
  once(world, 'election-close', () => {
    world.director.phase = 'campaign';
    said('HIST-TEX-052', 'The polls have closed. The delegates are chosen, and the convention meets at Washington on March 1. Gonzales has sent Mathew Caldwell and John Fisher.');
  });
  // Word from Béxar leaves Béxar by express on the day the timeline has it (docs/COLONIES.md §5.4d).
  const fromBexar = { from: 'bexar', beginTravel: movement.beginTravel };
  once(world, 'travis-news', () => sendWord(world, 'winter-travis', { truth: 'William Barret Travis has come to Béxar with about thirty horsemen. Bowie means to hold the place.', claimId: 'HIST-TEX-051', source: 'Word from Béxar' }, fromBexar));
  once(world, 'crockett-news', () => sendWord(world, 'winter-crockett', { truth: 'David Crockett of Tennessee has reached Béxar with a few volunteers. Colonel Neill has gone home to his sick family. Travis and Bowie command together.', claimId: 'HIST-TEX-051', source: 'Word from Béxar' }, fromBexar));
  // What Béxar believed, to everybody (sim/surprise.mjs): not that Santa Anna is marching (owner, 2026-09-26).
  once(world, 'spring-grass', () => sendWord(world, 'winter-grass', { truth: SPRING_WORD, claimId: 'HIST-TEX-611', source: 'Word from Béxar' }, fromBexar));
  // Blas Herrera's warning, disbelieved, to a family with somebody in or near Béxar, and nobody else; with it the way out for a
  // family with somebody in the garrison (`FIC-GONZ-383`).
  once(world, 'herrera', () => tellHerrera(world));
  advanceAlamo(world, said, movement);
}

/**
 * The Alamo, San Patricio and Agua Dulce (sim/alamo.mjs, docs/COLONIES.md §7f): the second period's last three weeks.
 */
function advanceAlamo(world, said, { beginTravel } = {}) {
  const alamo = { beginTravel: beginTravel || (() => {}) };
  // The bell (sim/surprise.mjs `hearTheBell`): heard on the day only by a family with somebody in or near Béxar - who is then
  // shut in the Alamo with the garrison - and by everybody else when the riders bring it.
  once(world, 'alamo-siege', () => { hearTheBell(world); beginSiege(world, said('HIST-TEX-054', 'The Mexican army has come into Béxar. The garrison has gone into the Alamo, and a red flag flies from the church of San Fernando.')); });
  // Gonzales hears when Sutherland and Smither ride in, and the other settlements by express from Gonzales (docs/COLONIES.md
  // §5.4d); only where no express can go are they told all at once with Travis's letter (`travis-colonies`), as before.
  once(world, 'arrival-gonzales', () => {
    arrivalWord(world, gonzalesFamilies(world), { source: 'Travis\'s note to Judge Ponton, brought in from Béxar', text: ARRIVAL_WORD.gonzales });
    sendExpress(world, 'bexar-arrival', { from: 'gonzales', status: 'confirmed', text: ARRIVAL_WORD.colonies, source: 'Riders from Gonzales', beginTravel });
  });
  COURIER_DAYS.forEach(day => {
    once(world, `${day}-opens`, () => { if (askCouriers(world, day)) world.director.phase = 'news'; });
    // The night Seguín rode out (February 25): his men of a family's ride with him, before Travis's own riders are chosen (sim/tejano.mjs).
    once(world, day, () => { if (day === 'courier-2') seguinRidesOut(world, { ...alamo, rideOut, awardGlory }); sendCouriers(world, day, alamo); world.director.phase = 'campaign'; });
  });
  // Travis's letter: at Gonzales when Martin brings it, and on from there by express (docs/COLONIES.md §5.4d); a family may send
  // somebody with the relief once it has heard it (sim/winter.mjs), so a family far off hears too late to, as one did.
  once(world, 'travis-gonzales', () => {
    word(world, 'alamo-siege', gonzalesFamilies(world), { truth: ALAMO_WORD.siege, claimId: 'HIST-TEX-055', source: 'Travis\'s letter, brought to Gonzales by Albert Martin' });
    sendExpress(world, 'alamo-siege', { from: 'gonzales', status: 'confirmed', text: ALAMO_WORD.siege, source: 'Travis\'s letter, carried on from Gonzales', beginTravel });
  });
  once(world, 'travis-colonies', () => {
    arrivalWord(world, world.expresses?.['bexar-arrival'] ? [] : otherFamilies(world), { source: 'Riders from Gonzales', text: ARRIVAL_WORD.colonies, public: true });
    if (!world.expresses?.['alamo-siege']) word(world, 'alamo-siege', otherFamilies(world), { truth: ALAMO_WORD.siege, claimId: 'HIST-TEX-055', source: 'Travis\'s letter, carried on from Gonzales' });
  });
  // The south (sim/south.mjs): the men walk on to San Patricio, Grant rides for horses, and each fight is fought on the engine
  // by whoever of the families is there. `fightSouth` still settles anybody the engine did not (a class whose map has no south).
  advanceSouth(world, alamo);
  once(world, 'grant-rides', () => grantRides(world, alamo));
  once(world, 'san-patricio', () => { splitSouth(world); fightSouth(world, 'san-patricio', alamo); });
  once(world, 'relief-leaves', () => reliefRides(world, alamo));
  // The south's word, Fannin's and the convention's by express from where each came in (docs/COLONIES.md §5.4d): Goliad, where
  // Fannin was and where the men who got away from the south came to; Washington, where the convention sat.
  once(world, 'fannin-back', () => carryWord(world, 'fannin-back', 'goliad', Object.values(world.households), { truth: ALAMO_WORD.fannin, claimId: 'HIST-TEX-056', source: 'Word from Goliad' }, beginTravel));
  once(world, 'relief-enters', () => reliefEnters(world));
  once(world, 'agua-dulce', () => fightSouth(world, 'agua-dulce', alamo));
  // Each family is told what became of its own men in the south as the rumour reaches it (`tellWhenHeard`).
  once(world, 'san-patricio-news', () => { if (!carryWord(world, 'san-patricio', 'goliad', Object.values(world.households), { truth: ALAMO_WORD.sanPatricio, status: 'rumor', claimId: 'HIST-TEX-059', source: 'A rumour from the south' }, beginTravel)) { tellSouth(world, 'san-patricio'); tellSouthAccount(world, 'san-patricio'); } });
  once(world, 'declaration-news', () => carryWord(world, 'declaration', 'washington', Object.values(world.households), { truth: ALAMO_WORD.declaration, claimId: 'HIST-TEX-061', source: 'Word from Washington' }, beginTravel));
  // The storming is fought on the engine now (sim/alamo-battle.mjs, docs/BATTLES.md §9): each fate at its own moment inside
  // it, and the Host's camera on the compound at the alarm. Only the record of the morning is kept here.
  once(world, 'alamo-assault', () => record(world, 'milestone', { visibility: 'sealed', importance: 3, classification: 'DOCUMENTED', claimId: 'HIST-TEX-058', text: 'The Alamo was stormed at dawn.' }));
  once(world, 'agua-dulce-news', () => { if (!carryWord(world, 'agua-dulce', 'goliad', Object.values(world.households), { truth: ALAMO_WORD.aguaDulce, status: 'rumor', claimId: 'HIST-TEX-059', source: 'A rumour from the south' }, beginTravel)) { tellSouth(world, 'agua-dulce'); tellSouthAccount(world, 'agua-dulce'); } });
  once(world, 'survivors-leave', () => survivorsLeave(world, alamo));
  once(world, 'fall-rumour', () => word(world, 'alamo-fall', gonzalesFamilies(world), { truth: ALAMO_WORD.fall, text: ALAMO_WORD.fallRumour, status: 'rumor', claimId: 'HIST-TEX-060', source: 'Two riders from Béxar, at Gonzales' }));
  // Confirmed at Gonzales, and from there by express to the other settlements (docs/COLONIES.md §5.4c): each family hears as a
  // rider from the nearest stop could have reached it, in this period or the spring's. Only where no express can go is the rest
  // of the country told that evening, as it always was (`fall-colonies`).
  once(world, 'fall-confirmed', () => {
    word(world, 'alamo-fall', gonzalesFamilies(world), { truth: ALAMO_WORD.fall, claimId: 'HIST-TEX-060', source: 'Mrs. Dickinson, come in to Gonzales' });
    sendExpress(world, 'alamo-fall', { from: 'gonzales', status: 'unconfirmed', text: ALAMO_WORD.fall, source: 'A rider from Gonzales', beginTravel });
  });
  once(world, 'fall-colonies', () => { if (!world.expresses?.['alamo-fall']) word(world, 'alamo-fall', otherFamilies(world), { truth: ALAMO_WORD.fall, status: 'unconfirmed', claimId: 'HIST-TEX-060', source: 'A rider from Gonzales' }); });
  // A death becomes true on a family's screen, and it is told what became of its own, as the word reaches it.
  tellWhenHeard(world);
  // The siege and the assault on the engine, every tick: posts, the relief riding in, the fates, the cards, the Host.
  advanceAlamoBattle(world, { momentOf, beginTravel: alamo.beginTravel });
  once(world, 'alamo-end', () => {
    world.director.complete = true; world.director.phase = 'preserved'; world.status = 'ended';
    record(world, 'slice-preserved', {
      visibility: 'public', classification: 'DOCUMENTED', claimId: 'HIST-TEX-060',
      text: 'It is the night of March 13, 1836. General Houston has burned Gonzales and is falling back to the Colorado, and the families are leaving with him. This class stops here; Goliad, the flight and San Jacinto are still to come.',
    });
  });
}

/**
 * The third period (sim/scrape.mjs, sim/houston.mjs): the families told to leave settlement by settlement, the armies
 * passing, Houston's camps, Goliad, San Jacinto and the word of each.
 */
function advanceScrape(world, { beginTravel } = {}) {
  const said = (claimId, text) => record(world, 'milestone', { visibility: 'public', importance: 3, classification: 'DOCUMENTED', claimId, text });
  const go = { beginTravel: beginTravel || (() => {}) };
  const everyone = Object.values(world.households);
  // Each settlement's families, on its day.
  for (const household of everyone) {
    const days = SETTLEMENT_DAYS[household.settlementId || 'gonzales'];
    if (days && world.minute >= days.order && !household.flight) orderOut(world, household, null);
  }
  advanceArmiesPassing(world);
  // The word of the Mexican advance: each family's own farm, the towns burned and where the columns are (sim/advance-word.mjs).
  if (advanceModelled(world)) advanceAdvanceWord(world);
  // A family with no order yet that has just heard of the Alamo's fall or the Mexican army's advance may go now (sim/early-word.mjs).
  advanceEarlyWord(world);
  if (!world.director.milestones['san-jacinto']) catchUpCamp(world, go);
  // San Jacinto on the engine: who is in the camp and the line, the alert, the guns heard, the Host's camera (sim/san-jacinto.mjs).
  advanceSanJacinto(world);
  // The spring's word leaves by express from where it came in - the army's camp of the day, Fort Bend - and each family hears it
  // as a rider could have brought it to where its people are (`carryWord`, docs/COLONIES.md §5.4c).
  once(world, 'houston-colorado', () => { carryWord(world, 'houston-colorado', houstonCamp(world), everyone, { truth: HOUSTON_WORD.colorado, claimId: 'HIST-TEX-066', source: 'Word from the army' }, beginTravel); followCamp(world, go); });
  // Coleto and Palm Sunday on the engine (sim/fannin.mjs): the march out, the square, the fates at their moments, the alerts,
  // the Host's camera on the field, the men who get away. The two moments below are the record's lines and, for a class that
  // never marched anybody out on the engine, the old one-step rolls.
  advanceColeto(world, { start: momentOf(world, 'fannin-marches'), beginTravel });
  advanceMassacre(world, { start: momentOf(world, 'goliad-eve'), beginTravel });
  once(world, 'coleto', () => { fightColeto(world, said('HIST-TEX-063', 'Fannin marched out of Goliad this morning and was caught on the open prairie by Urrea\'s cavalry near Coleto Creek.')); });
  once(world, 'goliad-surrender', () => said('HIST-TEX-063', 'Fannin has surrendered his whole command to Urrea.'));
  // With the word of Fannin's defeat the army asks every man with Houston whether he leaves for his family (sim/camp.mjs).
  once(world, 'goliad-word', () => { carryWord(world, 'goliad-defeat', houstonCamp(world), everyone, { truth: HOUSTON_WORD.goliadDefeat, claimId: 'HIST-TEX-063', source: 'Word from the army' }, beginTravel); openCampQuestion(world, 'leave', null, go); });
  once(world, 'goliad-leave-close', () => closeCampQuestion(world, 'leave', go));
  once(world, 'goliad-massacre', () => goliadMassacre(world));
  once(world, 'houston-san-felipe', () => { takeInEnlisted(world); followCamp(world, go); carryWord(world, 'houston-san-felipe', houstonCamp(world), everyone, { truth: HOUSTON_WORD.sanFelipe, claimId: 'HIST-TEX-066', source: 'Word from the army' }, beginTravel); });
  // Up the west bank to Groce's, the evening of the 30th (`HIST-TEX-086`): the men with the army march with it.
  once(world, 'houston-groces', () => followCamp(world, go));
  // The word, and for each family that had a man with Fannin the account of Coleto and Palm Sunday through whoever hears it, as
  // the word reaches it (`tellWhenHeard`). ceiling: it leaves from the army's camp, where the record's "about April 1" puts it;
  // where the men who got away first told it, and by which road it went, is not in what was read.
  once(world, 'massacre-word', () => { carryWord(world, 'goliad-massacre', houstonCamp(world), everyone, { truth: HOUSTON_WORD.massacre, status: 'unconfirmed', claimId: 'HIST-TEX-064', source: 'Word from the west' }, beginTravel); });
  once(world, 'santa-anna-brazos', () => carryWord(world, 'santa-anna-brazos', world.map.sites.thompsons ? 'thompsons' : houstonCamp(world), everyone, { truth: HOUSTON_WORD.santaAnnaBrazos, claimId: 'HIST-TEX-067', source: 'Word from the Brazos' }, beginTravel));
  // Over the Brazos on the Yellow Stone, April 12-13 (`HIST-TEX-089`): said in the story, and the men with the army cross to
  // Bernardo by Groce's ferry. A class whose map has no Bernardo keeps the army at Groce's (sim/houston.mjs `houstonCamp`).
  once(world, 'houston-brazos', () => { said('HIST-TEX-089', HOUSTON_WORD.brazos); followCamp(world, go); });
  // East from Groce's, a night at each house on the road to Harrisburg (`HIST-TEX-088`). A class whose map has not got them
  // keeps the army at Bernardo (sim/houston.mjs `houstonCamp`), and nothing moves.
  once(world, 'houston-donohos', () => { said('HIST-TEX-088', HOUSTON_WORD.marchEast); followCamp(world, go); });
  once(world, 'houston-mccarleys', () => followCamp(world, go));
  once(world, 'houston-roberts', () => followCamp(world, go));
  once(world, 'houston-burnetts', () => followCamp(world, go));
  // The fork of the road at Roberts', beyond Spring Creek, April 16 (`HIST-TEX-082`, `HIST-TEX-088`): the men shout which road;
  // the army goes right whatever is said.
  once(world, 'which-road', () => { openCampQuestion(world, 'road', said('HIST-TEX-082', 'The army has come to a fork of the road at Roberts\', beyond Spring Creek: the left-hand road goes to the Trinity and Nacogdoches, the right to Harrisburg and the enemy. The men are shouting for the right.'), go); });
  once(world, 'which-road-close', () => closeCampQuestion(world, 'road', go));
  once(world, 'houston-harrisburg', () => followCamp(world, go));
  once(world, 'houston-lynchburg', () => followCamp(world, go));
  // The men in the line are rolled at the first volley, and each one hit goes down at his own minute of the charge
  // (sim/san-jacinto.mjs `strikeSanJacinto`); the Host's camera on the field itself, not the town (docs/BATTLES.md §2.1).
  once(world, 'san-jacinto', () => { strikeSanJacinto(world, record(world, 'milestone', { visibility: 'sealed', importance: 3, classification: 'DOCUMENTED', claimId: 'HIST-TEX-067', text: 'The battle of San Jacinto.' })); spotlight(world, { key: 'san-jacinto', text: 'Houston\'s army crosses the prairie at San Jacinto and breaks Santa Anna\'s camp in eighteen minutes.', ...(sanJacintoField(world) || { siteId: 'lynchburg' }), claimId: 'HIST-TEX-067' }); });
  // The word of the victory leaves the army's camp by express once Santa Anna is brought in (`HIST-TEX-067`; the refugees began
  // to turn back from the 22nd): each family hears it where it is, and a family at its refuge turns for home then.
  once(world, 'santa-anna-taken', () => { carryWord(world, 'san-jacinto', houstonCamp(world), [], { truth: HOUSTON_WORD.victory, claimId: 'HIST-TEX-067', source: 'A rider from the army' }, beginTravel); said('HIST-TEX-067', 'Santa Anna has been found hiding in the grass and brought in a prisoner.'); spotlight(world, { key: 'santa-anna-taken', text: 'Santa Anna is found hiding in the grass and brought in a prisoner to Houston\'s camp.', ...(sanJacintoField(world) || { siteId: 'lynchburg' }), claimId: 'HIST-TEX-067' }); });
  // The army goes home; each family is told what became of its own men with it, and turns for home, as the word reaches it.
  once(world, 'victory-word', () => { said('HIST-TEX-067', HOUSTON_WORD.victory); if (!world.expresses?.['san-jacinto']) word(world, 'san-jacinto', everyone, { truth: HOUSTON_WORD.victory, claimId: 'HIST-TEX-067', source: 'A rider from the army' }); });
  tellWhenHeard(world, go);
  if (world.minute >= momentOf(world, 'san-jacinto') && !world.director.milestones['san-jacinto']) return;
  // The class's end at dawn on April 25 waits, a day at most, until every played family has heard of San Jacinto (owner,
  // 2026-09-29: "Hold the end"; docs/COLONIES.md §5.4d, `FIC-GONZ-957`), as the autumn waited for its furthest family.
  if (holdForWord(world, 'san-jacinto', 'scrape-end')) return;
  once(world, 'scrape-end', () => {
    world.director.complete = true; world.director.phase = 'preserved'; world.status = 'ended';
    record(world, 'slice-preserved', {
      visibility: 'public', classification: 'DOCUMENTED', claimId: 'HIST-TEX-067',
      // How the class's war ended, said once more as it closes (docs/BATTLES.md §8.5): the battle, the capture and the order to
      // fall back (`HIST-TEX-067`, `-526`). The ending's own reckoning follows it, unchanged (sim/ending.mjs).
      // The day it ends: April 25, or the day after if the end waited for a family to hear (`holdForWord`).
      text: dateOf(world, world.minute).toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }) + ', 1836. The war is won: at San Jacinto on April 21 Houston\'s army destroyed Santa Anna\'s in eighteen minutes, Santa Anna was taken the next day, and as a prisoner he ordered his troops to fall back. The families are on the road home to what is left. Here the story ends.',
    });
  });
}

/** The winter's first news (sim/winter.mjs): what a man could sign up for, the garrison and the expedition, and the government. */
const WINTER_TERMS = 'General Houston calls for volunteers. A man who joins the regular army for two years, or for the war, is promised $24 and 800 acres of land. A volunteer who joins to help the army is promised 640 acres for the war, or 320 acres for a year. Men sign up at San Felipe.';
const WINTER_BEXAR = 'Colonel Neill holds Béxar with fewer than a hundred men. They have no money, horses or clothing. Johnson and Grant took most of the men and supplies south to attack Matamoros. Bowie has come to Béxar with thirty men. General Houston met the Matamoros volunteers at Refugio and talked most of them out of going. Johnson and Grant went on with the rest to San Patricio, on the Nueces.';
const WINTER_COUNCIL = 'The government at San Felipe is fighting with itself. The council has put Governor Smith out of office over the plan to attack Matamoros. Smith will not go.';

/** The fuller word of the storming, as the government heard it on December 15 (`HIST-TEX-038` to `-044`), in the owner's wording (§7c). */
const BEXAR_VICTORY = 'Word has come that Béxar has fallen. For four days the volunteers fought through the town, house by house. They cut through walls and dug trenches across the streets. The families of Béxar lay shut in their houses. A woman of the town was shot carrying water to the volunteers. Ben Milam was killed on the 7th, and Johnson took command. On the 9th General Cos sent out a white flag from the Alamo. By the agreement dated the 11th, he and his officers go into the interior of Mexico. They gave their word not to oppose the Constitution of 1824, and his men keep their muskets. Between four and six of ours were killed, and about two dozen wounded. The reports do not agree on how many Mexican soldiers were killed and wounded: about a hundred and fifty, or about three hundred.';
export function advanceDirectors(world, movement) {
  if (!world.director || world.director.complete) return;
  // The second period has its own moments; the first period's were all settled before the winter (sim/periods.mjs).
  if (world.period === 2) { advanceWinter(world, movement); return; }
  if (world.period === 3) { advanceScrape(world, movement); return; }
  once(world, 'notice', () => {
    establishTruth(world, { id: 'cannon-request', text: 'Mexican soldiers have reached the Guadalupe, across from Gonzales. They have come to take back the cannon. The people of the town will not give it up.', siteId: 'gonzales', classification: 'DOCUMENTED', claimId: 'HIST-GONZ-002' });
    world.director.phase = 'news';
  });
  if (world.truth['cannon-request']) {
    for (const household of Object.values(world.households)) {
      if (witnessing(world, household.id)) learn(world, household.id, 'cannon-request', { source: 'Local observation' });
      // Word leaves Gonzales for every family at once, so the road is the only thing that
      // decides when each one hears. It used to leave forty minutes apart in household
      // order, and the first household was simply told on the spot by a neighbour who did
      // not exist - which put a family twenty-seven miles out ahead of one five miles out,
      // and a family four miles out seven hours behind one five miles out, for no reason
      // anybody could see on the map.
      if (!world.director.dispatches[household.id] && !distant(household)) {
        movement.dispatchReport(world, 'cannon-request', household.id);
        world.director.dispatches[household.id] = true;
      }
    }
  }
  // The letters for the other settlements, when they were written (sim/expresses.mjs).
  for (const topicId of ['cannon-request', 'gonzales-outcome']) {
    if (world.truth[topicId] && world.minute >= expressLeaves(world, topicId, ARRIVAL_MINUTES)) startExpress(world, topicId, movement);
  }
  once(world, 'publicNotice', () => learn(world, 'public', 'cannon-request', { source: 'Public report (reconstructed timing)' }));
  // The men gathering at the ferry at dusk on the 1st, asking who goes with them (`HIST-TEX-470`; the call is `FIC-GONZ-011`).
  once(world, 'upriver-call', () => establishTruth(world, { id: UPRIVER_CALL, text: 'The men at Gonzales are gathering at the ferry. Tonight they will cross the Guadalupe with the cannon, and go up the river after the Mexican camp.', siteId: 'gonzales', classification: 'DOCUMENTED', claimId: 'HIST-TEX-470' }));
  once(world, 'crossing', () => establishTruth(world, { id: CROSSING, text: 'The Texian force crossed the Guadalupe in the night. It went up the river after the Mexican camp.', siteId: 'gonzales', classification: 'DOCUMENTED', claimId: 'HIST-GONZ-003' }));
  for (const topic of [UPRIVER_CALL, CROSSING]) {
    if (!world.truth[topic] || world.minute >= momentOf(world, 'approach')) continue;
    for (const household of Object.values(world.households)) {
      if (witnessing(world, household.id)) learn(world, household.id, topic, { source: 'Told in Gonzales' });
    }
  }
  offerRequests(world); offerMarch(world);
  // A far family's volunteer standing in Gonzales goes up the river with the men (owner, 2026-10-05; `FIC-GONZ-1175`).
  enrolVolunteers(world, movement);
  // A family far from Gonzales is asked its own settlement's call instead (sim/calls.mjs).
  offerCalls(world);
  once(world, 'gathering', () => setBattlePhase(world, 'gathering'));
  once(world, 'approach', () => {
    // Silence is an answer, and it used to be the only one this game did not write down.
    // A family that let the neighbour go unanswered has a story, and VISION.md §20 builds
    // the epilogue out of exactly these. The hunt already says "Nobody answered"; this is
    // the same rule arriving at the decision that matters more.
    for (const [householdId, request] of Object.entries(world.requests)) {
      if (request.status !== 'open') continue;
      request.status = 'expired';
      record(world, 'consequence', {
        householdId, importance: 2, causes: [request.id],
        text: request.where === 'town'
          ? 'Nobody answered the people gathering food in Gonzales. It went on without this family.'
          : 'Nobody answered the neighbour at the door. The food went on to Gonzales without this family.',
      });
    }
    // A rumor nobody went after. The family never learned more than it was told, and its
    // record says so rather than saying nothing.
    for (const [householdId, rumor] of Object.entries(world.rumors || {})) {
      if (rumor.status !== 'open') continue;
      rumor.status = 'expired';
      record(world, 'consequence', {
        householdId, actorId: rumor.actorId, importance: 2, causes: [rumor.id], claimId: 'FIC-GONZ-020',
        // Says nothing about what happened at Gonzales: a family that never went does not
        // know, and a consequence line is still a thing the family reads.
        text: 'Nobody from this family went to Gonzales to find out whether the rumor was true.',
      });
    }
    // An unanswered call is not a refusal. It closed because the force left without them.
    for (const [householdId, march] of Object.entries(world.marches || {})) {
      if (march.status !== 'open') continue;
      march.status = 'expired';
      const waiting = world.entities[march.actorId];
      record(world, 'consequence', {
        householdId, actorId: march.actorId, importance: 2, causes: [march.id],
        text: `Nobody answered, and the men crossed the river without ${waiting?.name || 'them'}.`,
      });
    }
    setBattlePhase(world, 'approach');
  });
  // The Host's camera on the field itself, not the town seven miles off (docs/BATTLES.md §2.1).
  once(world, 'exchange', () => { setBattlePhase(world, 'exchange'); spotlight(world, { key: 'gonzales', text: 'On Williams’s land above Gonzales, the Texians fire the cannon and advance, and the Mexican dragoons wheel and ride away toward Béxar. The war has begun.', ...fieldCentre(world), claimId: 'HIST-GONZ-004' }); });
  // Whether somebody was actually standing there when it happened is decided here, while
  // it is happening - not afterwards from where they finally ended up. Answering the call
  // late and arriving after the shooting is a different story from being there for it.
  if (['approach', 'exchange', 'withdrawal'].includes(world.director.battle.phase)) {
    for (const [householdId, march] of Object.entries(world.marches || {})) {
      if (march.status === 'accepted' && !march.witnessed && atCamp(world, householdId)) march.witnessed = world.minute;
    }
  }
  once(world, 'withdrawal', () => setBattlePhase(world, 'withdrawal'));
  once(world, 'resolved', () => {
    setBattlePhase(world, 'resolved');
    const truth = establishTruth(world, { id: 'gonzales-outcome', text: HISTORICAL_OUTCOME, siteId: CAMP_SITE, classification: 'DOCUMENTED', claimId: 'HIST-GONZ-004', causes: [world.director.lastBattleEventId] });
    for (const household of Object.values(world.households)) {
      if (witnessing(world, household.id)) learn(world, household.id, truth.id, { source: 'Local observation' });
      else if (!distant(household)) movement.dispatchReport(world, truth.id, household.id);
    }
  });
  settleHelp(world); settleCalls(world); tellTooLate(world); moveFormations(world); standWithTheForce(world);
  // The fight on the engine (sim/battle-stage.mjs, sim/battles/gonzales.mjs): the alert, the gun heard in town, the Host's
  // camera, and the walk home with the account.
  advanceGonzalesFight(world, movement);
  once(world, 'publicOutcome', () => learn(world, 'public', 'gonzales-outcome', { source: 'Public report (reconstructed timing)' }));
  // Build step 5: on the real land the class does not stop when the fight is over. The volunteers
  // keep coming in, the army is made and it marches, and that is what ends it instead.
  if (world.map.source) return advanceGathering(world, movement);
  // On the real map the class waits, a few days at most, until the furthest family has heard how it ended.
  const waiting = distantHouseholds(world).some(household => !world.knowledge.households[household.id]?.['gonzales-outcome']);
  if (waiting && world.minute < momentOf(world, 'finish') + EXPRESS_GRACE_MINUTES) return;
  once(world, 'finish', () => {
    expireCalls(world);
    world.director.complete = true; world.director.phase = 'preserved'; world.status = 'ended';
    record(world, 'slice-preserved', { visibility: 'public', text: 'The Gonzales prototype stops here. Families, absences, property, and memories are saved for the next arc. The Revolution continues beyond this slice.' });
  });
}
export function directorProjection(world, householdId, role, { seen = [] } = {}) {
  if (!world.director) return {};
  let battle = null;
  let host = { focus: 'regional', caption: 'The Host shows public reports; households may know different things.' };
  // Who watches the fight live (docs/BATTLES.md §2.1, `FIC-GONZ-447`): the Host always, framed on the field; a family only
  // while one of its own people is with the men there. Being in Gonzales seven miles off shows nothing - the gun may be
  // heard (`FIC-GONZ-417`), and that is a line in the journal, not the fight. Nobody else is sent any of it: not the
  // phase, not a count, not whose people are there. A family's own people are named in `members` for that family alone.
  const state = world.battles?.gonzales ? battleState(world, 'gonzales') : null;
  if (state?.live) {
    const legacyPhase = world.director.battle.phase;
    if (role === 'host') {
      battle = { ...projectBattle(world, 'gonzales', { members: formationMembers(world).map(person => person.id), legacyPhase }), reconstruction: false };
      // The Host's camera follows the fighting itself, from first light until the dragoons are gone; before and after it
      // the fight is still drawn where it is, and the teacher's frame is their own.
      const fightingNow = world.minute >= momentOf(world, 'approach') && world.minute < momentOf(world, 'resolved');
      host = { focus: fightingNow ? 'battle' : 'regional', caption: 'The fight at Gonzales, live. Families with somebody there see it too; the rest have not heard yet.', ...fieldCentre(world) };
    } else if (role === 'student' && householdId) {
      // Everybody of the families in the force, since standing there this family already sees them (sim/world.mjs
      // `observedBy`): drawn doing what the force does, rather than idling among men who are firing.
      if (ownAtField(world, householdId).length) battle = { ...projectBattle(world, 'gonzales', { members: formationMembers(world).map(person => person.id), legacyPhase }), reconstruction: false };
    }
  }
  // The card through the family's person (docs/BATTLES.md §2.7, §2.8): the alert before the fighting with a Watch, and the
  // account afterwards. Only ever this family's own.
  let battleAlert = role === 'student' && householdId ? alertFor(world, householdId, state, Boolean(battle)) : null;
  let battleAccount = role === 'student' && householdId ? accountFor(world, householdId) : null;
  // Concepción and the Grass Fight (sim/concepcion-grass.mjs), on the same rules, when no other fight is being sent.
  if (world.battles?.concepcion || world.battles?.['grass-fight']) {
    const later = campaignBattleProjection(world, householdId, role);
    if (!battle && later.battle) { battle = later.battle; if (later.host) host = later.host; }
    battleAlert ||= later.battleAlert; battleAccount ||= later.battleAccount;
  }
  // The storming of Béxar (sim/bexar-fight.mjs): its own viewers, the alert before each episode and the account after, while
  // it is fought. Only ever one fight at a time: December is not October.
  const bexar = bexarProjection(world, householdId, role, { seen });
  if (bexar) { battle = bexar.battle; if (bexar.host) host = bexar.host; }
  // The south's fights (sim/south.mjs): the same contract, for San Patricio and Agua Dulce Creek (February 27, March 2).
  const south = southProjection(world, householdId, role);
  if (south?.battle && !battle) battle = south.battle;
  if (south?.host && role === 'host') host = south.host;
  // Coleto and Palm Sunday (sim/fannin.mjs), by the same rules. None of these is fought at the same time as the Alamo (whose last
  // phase ends on the evening of March 6), but if a class ever had both live, the fight at Coleto or Goliad is what is shown.
  const fannin = fanninProjection(world, householdId, role, { seen });
  if (fannin?.battle) { battle = fannin.battle; if (fannin.host) host = fannin.host; }
  // The Alamo (sim/alamo-battle.mjs): the Host always while it is fought, a family while one of its own is there. Its siege
  // runs for weeks round the south's two fights; while one of those is being fought, that fight is what is shown.
  const alamo = alamoProjection(world, householdId, role);
  if (alamo?.battle && !battle) { battle = alamo.battle; if (role === 'host' && alamo.host) host = alamo.host; }
  const shownAlert = alamo?.battleAlert || bexar?.battleAlert || fannin?.battleAlert || battleAlert || south?.alert || null;
  // A death from wounds after the storming, told with the word of it (sim/army.mjs `woundDeathTold`; triage 3.9): only the family's own.
  const woundDeath = role === 'student' && householdId ? woundDeathCard(world, householdId) : null;
  const shownAccount = woundDeath || alamo?.battleAccount || bexar?.battleAccount || fannin?.battleAccount || battleAccount || south?.account || null;
  // The upriver call takes the panel while it is open, because it is the one in front
  // of the family right now. The food call stays in the event log either way.
  const march = householdId && world.marches?.[householdId];
  // A rumor's question shows until firmer word turns it into the ordinary call.
  const rumor = householdId && world.rumors?.[householdId];
  // A family far from Gonzales is only ever asked its settlement's call (sim/calls.mjs).
  const call = householdId && world.calls?.[householdId];
  // What the army before Béxar asks (sim/supplies.mjs, owner 2026-09-29, D5), while it is open: the settlement's call is long
  // answered by then, and stays the family's request in the record behind it.
  const supply = householdId ? supplyProjection(world, householdId) : null;
  // The muster's question (sim/muster.mjs, owner 2026-10-06): whether each of the family's men at Gonzales joins the army.
  const muster = householdId ? musterProjection(world, householdId) : null;
  // What the family is asked at home, while it is open and nothing greater is (sim/home-asks.mjs, 2026-12-28).
  const home = householdId && !homeAskWaits(world, householdId) ? homeAskProjection(world, householdId) : null;
  const asked = (march && march.status === 'open' ? march : null) || muster || supply || home || call || (householdId && world.requests[householdId]) || (rumor && rumor.status !== 'overtaken' ? rumor : null);
  // Put while a rider is still talking with the family, it waits until he has gone (sim/encounters.mjs `questionWaits`, owner
  // 2026-09-29, `FIC-GONZ-909`): the rider's meeting says one more thing is waiting, and this comes up when it ends.
  const request = asked && questionWaits(world, householdId, asked) ? null : asked;
  const shown = request ? { id: request.id, text: request.text, status: request.status, kind: request === march ? 'march' : request === muster ? 'muster' : request === supply ? 'supply' : request === home ? 'ask' : request === call ? 'call' : request === rumor ? 'rumor' : 'supplies' } : null;
  // The army's request lapses after the call's five real minutes, counted from when it is shown (sim/decision-budget.mjs).
  if (shown?.kind === 'supply' && world.households[householdId]?.played) {
    const clock = world.decisionClock?.[`call:supply:${householdId}:${supply.askId}`];
    shown.lapses = 'If nobody answers within a few minutes, the request lapses and nothing is sent. The minutes do not run while the class is paused.';
    if (clock) { shown.leftMs = Math.max(0, Math.round(clock.of - clock.spent)); if (clock.spent >= clock.of * (2 / 3)) shown.pressing = true; }
  }
  if (shown?.kind === 'ask') {
    Object.assign(shown, { askId: home.askId, title: home.title, button: home.button, lapses: 'No answer in a few minutes, and nothing is done.' });
    const clock = world.decisionClock?.[`call:ask:${householdId}:${home.askId}`];
    if (clock) { shown.leftMs = Math.max(0, Math.round(clock.of - clock.spent)); if (clock.spent >= clock.of * (2 / 3)) shown.pressing = true; }
  }
  // The muster's question: five real minutes, and then he joins the army (sim/decision-budget.mjs).
  if (shown?.kind === 'muster') {
    shown.lapses = 'No answer in a few minutes, and he joins the army.';
    const clock = world.decisionClock?.[`call:muster:${householdId}`];
    if (clock) { shown.leftMs = Math.max(0, Math.round(clock.of - clock.spent)); if (clock.spent >= clock.of * (2 / 3)) shown.pressing = true; }
  }
  // A played family's settlement call lapses after its five real minutes (sim/decision-budget.mjs `CALL_BUDGET_MS`): said
  // before it happens, pressing once most of them are gone, and said after if it did.
  if (shown?.kind === 'call' && world.households[householdId]?.played) {
    if (call.status === 'open') { shown.lapses = 'If nobody answers within a few minutes, the call lapses and nobody from the family turns out. The minutes do not run while the class is paused or while you are in the guided start.'; const clock = world.decisionClock?.[`call:${householdId}`]; if (clock && clock.spent >= clock.of * (2 / 3)) shown.pressing = true;
      // And how many real milliseconds are left, once they have begun to run, for the countdown on the "!" (S33, 2026-09-28).
      if (clock) shown.leftMs = Math.max(0, Math.round(clock.of - clock.spent)); }
    if (call.lapsed) shown.lapsed = true;
  }
  if (shown && shown.kind === 'march' && march.status === 'open') {
    // The stored text, not a fresh reading: the button must not quietly change its price
    // while a student is looking at it.
    shown.actorId = march.actorId;
    shown.risk = march.risk;
  }
  // Each answer with its own price, computed here and never guessed at by the client -
  // the same shape a chore's question takes, so the two read as one kind of decision.
  if (shown && shown.status === 'open') {
    // Everybody who could answer, each with their own prices - a food call is the family's to
    // give to whichever parent or grown child it chooses, and the march is put to the one
    // who carried the food. `options` stays as the principal's, or the march's person's.
    const household = world.households[householdId];
    // The army's request is answered by somebody at home, who hands it over: nobody away is shown it.
    const isHome = id => world.entities[id]?.location?.siteId === household.homeSiteId && !world.entities[id].travel && !['dead', 'captured'].includes(world.entities[id].health?.condition);
    const people = shown.kind === 'march' ? [march.actorId] : shown.kind === 'muster' ? muster.people : shown.kind === 'ask' ? homeAnswerers(world, householdId, home.askId) : household.members.filter(id => canAnswerCalls(world.entities[id]) && (shown.kind !== 'supply' || isHome(id)));
    // A settlement's call answered after the army has marched says, honestly, when the man would catch it up (sim/army.mjs
    // `armyArrivalWords`, staging.md §1.6 fix 5): the offer stands either way.
    const honest = (options, entity) => options.map(option => option.id === 'turn-out' ? { ...option, note: `${option.note}${armyArrivalWords(world, entity, call.gather, momentOf(world, 'detachment-out'))}` } : option);
    shown.answerers = Object.fromEntries(people.map(id => [id, shown.kind === 'call' ? honest(callOptions(world, householdId, call, world.entities[id]), world.entities[id]) : shown.kind === 'ask' ? homeOptions(world, householdId, world.entities[id], home.askId) : shown.kind === 'supply' ? supplyOptions(world, householdId, world.entities[id]) : shown.kind === 'muster' ? musterOptions(world, householdId, world.entities[id]) : requestOptions(world, householdId, shown, shown.kind, world.entities[id])]));
    shown.options = shown.answerers[shown.actorId || household.principalId] || Object.values(shown.answerers)[0] || [];
  }
  // San Jacinto (sim/san-jacinto.mjs): the same four things, for the spring's battle, from its own director.
  const jacinto = sanJacintoProjection(world, householdId, role);
  if (jacinto?.battle) battle = jacinto.battle;
  if (jacinto?.host) host = jacinto.host;
  const alertShown = jacinto?.battleAlert || shownAlert, accountShown = jacinto?.battleAccount || shownAccount;
  // What the class view films (owner, 2026-09-30: "major historical events, and events that would matter to the players";
  // sim/battle-stage.mjs `filmedAs`): the Host's alone, and only for the fight it is being sent.
  if (role === 'host' && battle?.id) { const film = filmedAs(world, battle.id); if (film) host = { ...host, film }; }
  return structuredClone({ request: shown, battle, ...(alertShown && { battleAlert: alertShown }), ...(accountShown && { battleAccount: accountShown }), host: role === 'host' ? host : null, slice: { title: 'Gonzales', complete: world.director.complete }, historicalDate: dateOf(world, world.minute).toISOString().slice(0, 10),
    // The game's hours of dark, sent only while it is dark: nobody asleep is marked idle on the panel (owner, 2026-10-09,
    // docs/FAMILY_PANEL.md amendment 2026-10-09). The hours are sim/childhood.mjs `WAKING_HOURS` - written out here, because that
    // module cannot be imported from this one without a cycle; tests/short-bar.test.mjs holds the two to the same answer.
    ...(darkAt(world) && { dark: true }) });
}
/** The alert card, while the fight is coming or being fought and this family's person is going or there. */
function alertFor(world, householdId, state, watching) {
  const alerted = world.battles?.gonzales?.alerted?.[householdId];
  if (!alerted || !state || state.over || ['field', 'home'].includes(state.phase?.id)) return null;
  const person = world.entities[alerted.entityId];
  if (!person || ['dead', 'captured'].includes(person.health.condition)) return null;
  return { id: `battle:gonzales:${householdId}`, entityId: person.id, title: state.live && world.minute >= momentOf(world, 'approach') ? 'The fight at Williams’s place' : 'The fight is coming', text: alerted.text, field: fieldCentre(world), watching };
}
/** The account card, for a day after the men leave the field. */
function accountFor(world, householdId) {
  const told = world.battles?.gonzales?.told?.[householdId];
  // A volunteer who came after it is told by the men in the town (`tellTooLate`), on the same card for the same day.
  if (!told || world.minute - told.minute > 1440) {
    const late = Object.entries(world.battles?.gonzales?.late || {}).filter(([, entry]) => entry.householdId === householdId && world.minute - entry.minute <= 1440).at(-1);
    const person = late && world.entities[late[0]];
    if (!person) return null;
    return { id: `account:gonzales-late:${person.id}`, entityId: person.id, title: `What ${person.name} heard in Gonzales`, text: lateAccount(world, person) };
  }
  const person = world.entities[told.entityId];
  if (!person) return null;
  return { id: `account:gonzales:${householdId}`, entityId: person.id, title: `What ${person.name} saw at Williams’s place`, text: told.text };
}
