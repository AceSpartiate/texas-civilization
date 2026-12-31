// Pure deterministic simulation; credentials and renderer state never belong here.
import { part } from './parts.mjs';
import { buildColoniesRegion } from './colonies-region.mjs';
import { armiesSeen } from './armies.mjs';
import { famousSeen } from './famous.mjs';
import { burnedTownsFor, firesSeen } from './advance.mjs';
import { mapForPage } from './province.mjs';
import { advanceNeighbours } from './neighbours.mjs';
import { record } from './events.mjs';
import { reportsFor, deliverReports } from './knowledge.mjs';
import { advanceRoutine } from './routines.mjs';
import { calendarMinutes, dateOf, withCalendarStep } from './clock.mjs';
import { awayProjection, milesATick, roadTicksFor, tooFastToFollow } from './sight.mjs';
import { advanceDirectors, handleChoice, handleMarch, handleRumor, directorProjection, CAMP_SITE } from './directors.mjs';
import { heldByBattle, lyingOnField } from './battle-stage.mjs';
import { abandonChore, advanceChores, answerChore, askProjection, beginAim, beginChore, fireShot, registerChores, choreAvailability, choreJourney, CHORES, choresFor, skillsFor, SKILL_CAP, toolState } from './chores.mjs';
import { GAME } from './hunting.mjs';
import { axeHome, beastFor, bringAlong, hasWords, holderOf, homeAgain, intoTheRoad, keepWithRiders, leaveBehind, modeWith, NOUN, ROLES as BEASTS, teamFor, userOf, usesInvalid } from './keeping.mjs';
import { beastsInvalid, beastsOf, fitOut, kept, lame, ledPace, yardSpot } from './beasts.mjs';
import { SERVING_ACTIONS, recallFromService, recallRefusal, servingWhy, winterInvalid } from './winter.mjs';
import { answerCourier } from './alamo.mjs';
import { advanceRunners, runnerInvalid } from './alamo-runner.mjs';
import { decisionClockInvalid, decisionLeft, decisionPressing, spendDecisionBudget } from './decision-budget.mjs';
// The tips a family has seen go to its own page as `household.tipsSeen`, with the rest of the household (`projectHousehold`).
import { markTipSeen, tipsInvalid } from './tips.mjs';
// The lone parent's path (owner, 2026-09-29; docs/FAMILY_CREATION.md, *The lone parent's path*).
import { advanceCourtship, askNeighbours, courtshipInvalid, courtshipView, markWatched, marriedIn, visitingWhy } from './courtship.mjs';
import { advanceFlight, earlyProjection, flee, flightProjection, householdAsKnown, scrapeInvalid, share, stayHome } from './scrape.mjs';
import { advanceDisease, diseaseInvalid, mendSickness, registerDiseaseChores, sickRefusal, sicknessShown } from './disease.mjs';
import { answerRoad, registerRoadChores } from './road.mjs';
// The family's own route on the Scrape, and the chases the Host watches (owner, 2026-09-27).
import { setRoute } from './flight-route.mjs';
import { chasesForHost, makeForTimber } from './pursuit.mjs';
// What the family does on the Runaway Scrape besides run, children and grown-ups (sim/flight-work.mjs, docs/CHILDREN.md §7).
import { advanceFlightWork, cowLine, flightWorkInvalid, registerFlightWork, walkingShare } from './flight-work.mjs';
import { WATER_HIGH, WATER_SHUT, waterAt, weatherAt, weatherOn } from './weather.mjs';
// The road's chores join the one table here, once every module above is made (sim/road.mjs says why not at its own load).
registerRoadChores();
registerFlightWork();
// Milking the cow, at home and on the road (owner, 2026-10-02; sim/milking.mjs).
registerMilking();
// The tent until the house stands, and going in out of the weather (owner, 2026-10-02; sim/shelter.mjs).
registerShelter();
// Resting a day on the road, camping apart from a crowd, nursing at home (sim/disease.mjs), on the same terms.
registerDiseaseChores();
// Keeping house, the kitchen garden and the wash (owner, 2026-10-03; sim/housework.mjs).
registerHousework();
// Who acts for a family, a child who steps up and goes for help, a family taken in, and anybody left behind (sim/acting.mjs,
// owner 2026-09-28: "The oldest child steps up").
import { FAMILY_DECISIONS, actingFor, actingInvalid, advanceStragglers, advanceTakenIn, registerActingChores, registerTakenInLedger, takenInRefusal, withTheFamily } from './acting.mjs';
// A student with no family left to play follows another and watches it (owner, 2026-09-29; sim/watching.mjs).
import { projectWatching, watchOf, watchRefusal } from './watching.mjs';
registerActingChores(registerChores);
registerTakenInLedger({ owes: (world, debtorId, creditorId) => owes(standings(world), debtorId, creditorId), recorded: (world, takerId, familyId, ids) => recordTakenIn(world, takerId, familyId, ids, { quiet: true }) });
import { firstDaysInvalid, firstDaysProjection, markAllFirstDays, markFirstDays } from './first-days.mjs';
import { roadAutoRefusal, withFamilyOnRoad } from './auto-road.mjs';
import { FLIGHT_IF_UNANSWERED, REPEATED, advanceAuto, flightLeftMs, autoShown, autoJobs, giveJob, noteOrder, setAuto, waitForTask, waitingWork } from './auto.mjs';
import { advanceCamp, answerCampQuestion, campInvalid } from './camp.mjs';
// The children's own works (sim/children.mjs, docs/FAMILY_CREATION.md §3's amendment of 2026-09-21). Imported here as well
// as for its gates, because importing it is what registers them into the chore table.
import { childAction, childrenInvalid } from './children.mjs';
// A child's day when nobody is telling them what to do, and the family's babies (owner, 2026-09-26; docs/CHILDREN.md): the idle
// child who goes to a parent, a child's own automation and obedience, and a baby that crawls, cries and is held.
import { advanceChildhood, autoOffAsking, childAutoShown, childLine, childhoodInvalid, isSmallChild, released, setChildAuto, talkLines } from './childhood.mjs';
import { advanceBabies, babiesInvalid, babyLine, babyLines, babyWord, carryBabies, hipPace, isBaby, settleTheUnable, takeBabyAlong } from './babies.mjs';
import { asideRefuses, asideWhy } from './aside.mjs';
import { hostLiveProjection } from './host.mjs';
import { advanceTown, createTownspeople, observedBy, seenAs } from './town.mjs';
import { helpTownScene, townScenesFor } from './town-scenes.mjs';
import { EXCHANGES, ambientFor, hearsayOf } from './ambient.mjs';
import { GOODS, advanceOffers, makeOffer, offersFor, respondToOffer } from './trade.mjs';
// What families did for each other, and the help they offer back (sim/neighbourly.mjs, owner 2026-09-28).
import { advanceNeighbourly, answerNeighbour, neighbourlyInvalid, neighbourlyView, owes, recordTakenIn, standings } from './neighbourly.mjs';
import { buildGonzalesRegion, findPath, polylineLength } from './geography.mjs';
import { advanceDepartures, advanceEncounters, askRider, carriedInPerson, encounterProjection, leaveRider, listeningOf, riderName, riderSceneInvalid, spotName, tellPassing } from './encounters.mjs';
import { DEFAULT_MODE, HIGH_WATER_TIMES, MODES, WADE_WRONG_MINUTES, WADE_WRONG_SHARE, fordMinutes, modeOf, offeredModes, moveOnGround, propertyId, RIDER_SPEED } from './travel.mjs';
import { paceOf } from './ground.mjs';
import { findWay } from './ways.mjs';
import { STATES as IMPROVEMENT_STATES, improvementProjection } from './improvements.mjs';
import { OLD_PATCHES, plotAt } from './fields.mjs';
import { advanceArrivals, putOnTheRoad, sayTheArrival, shelterProjection, tentPoint } from './settling.mjs';
import { settleStands, standOf, yardProjection } from './yard-layout.mjs';
import { MEANS_TABLE, applyMeans, meansInvalid, meansProjection, settleMeans } from './means.mjs';
// Who a family is as well as where it starts (owner, 2026-09-29; sim/starts.mjs, docs/FAMILY_CREATION.md *The family's start*).
import { STARTS_RULE, namingOf, startProjection, startsInvalid } from './starts.mjs';
import { advanceStarts, startStoryInvalid } from './start-story.mjs';
import { tejanoInvalid } from './tejano.mjs';
import { advanceAges, agesInvalid } from './ages.mjs';
import { HOME_ANSWERS, advanceHomeAsks, answerHomeAsk, homeAnswerChore, homeAsksInvalid } from './home-asks.mjs';
import { SUPPLY_ANSWERS, advanceSupplies, answerSupply, suppliesInvalid } from './supplies.mjs';
// The carreta a family makes at home (owner, 2026-09-25): its chore registers itself into the one table (sim/chores.mjs).
import './carreta.mjs';
import { seatOfTravel } from './company.mjs';
import { defaultLoad, donePacking, householdFromLoad, loadForWagons, loadInvalid, setLoad, wagonProjection } from './wagon.mjs';
import { chooseHouseSite, editPlot, houseInvalid, houseProjection, houseSettled, noteLandSeen, planHouse, recordHelpDone } from './houses.mjs';
// The way across the family's own land, its paths and its yard (owner, 2026-10-02).
import { advanceLandPaths, landPathsInvalid, landPathsProjection, pathOrderRefusal, walkRouteInvalid, walkedShown } from './land-paths.mjs';
import { grantInvalid, grantProjection, layOutGrants, setStock } from './grants.mjs';
import { chooseSite, siteInvalid, siteProjection } from './homesite.mjs';
import { plotProjection, plotRefusal, plotWorkRefusal, plotsInvalid } from './survey.mjs';
import { advanceExpresses, expressesInvalid } from './expresses.mjs';
import { callsInvalid, handleCall } from './calls.mjs';
import { answerQuestion, answerDetachment, armyInvalid, armyProjection, callHome, callHomeRefusal, sendMendedHome } from './army.mjs';
import { endingProjection } from './ending.mjs';
import { endSequenceInvalid } from './end-sequence.mjs';
import { hostOverview } from './overview.mjs';
import { appearanceInvalid, setAppearance } from './appearance.mjs';
import { furnitureInvalid } from './furniture.mjs';
import { interiorInvalid, interiorProjection, placeItem } from './interior.mjs';
import { gearExertionShare, shopsInvalid, wagonSpeedShare } from './shops.mjs';
import { errandOffers, errandQuote, errandsInvalid } from './errands.mjs';
import { marketsInvalid } from './market.mjs';
import { CROPS, cropSummary, fieldInvalid } from './crops.mjs';
import { quickestOf, quickestWay, shownWays, waysFor } from './going.mjs';
import { toolsInvalid } from './tools.mjs';
import { fellingInvalid, logsLeftOut, logsProjection, recordFelling } from './felling.mjs';
import { foragedInvalid } from './gathering.mjs';
import { milkingInvalid, registerMilking } from './milking.mjs';
// Men's work and women's work, and the women's own (owner, 2026-10-03, "Custom, necessity opens"; docs/CUSTOMARY_WORK.md).
import { advanceWash, gardenProjection, houseCue, houseworkInvalid, registerHousework, remarkLines, washShown } from './housework.mjs';
import { customInvalid } from './custom.mjs';
import { herdInvalid, herdingOf, ranchShown } from './stock.mjs';
import { advanceShelter, registerShelter, shelterInvalid, shelterLine, shelterShown } from './shelter.mjs';
import { advanceHunger, diedQuietly, hungerInvalid, hungerShown, hungerStride, larderShown } from './hunger.mjs';
import { liftWants } from './wants.mjs';
// Away at the war (owner, 2026-10-05; sim/militia.mjs): the volunteer's pack, rounds, shelter, camp work and what he overhears.
import { MUSTER_ANSWERS, answerMuster, joinArmyLater, musterInvalid } from './muster.mjs';
import { DEFAULT_PACK_DAYS, PACK_DAYS, advanceMilitia, atWar, hearNewsFrom, homeRefusal, militiaInvalid, militiaShown, overhear, overheardFor, packOptions, packWords, takePack, walkHome } from './militia.mjs';
import { HOUSEHOLD_SHAPE, NAME_LIMIT, ROLES, TRAIT_RANGE, defaultNames, familyProjection, familyRoll, FAMILY_DIE, FAMILY_TABLE, tableOf, compositionFor,rolledWords, householdName, kinFor, mainPersonId, rename, rolledPeople, rollRefusal, tooYoung, tooYoungWhy } from './family.mjs';
export { HOUSEHOLD_SHAPE, ROLES, householdName, sanitiseName } from './family.mjs';
export { clearedOf, improvementsOf, ruin } from './improvements.mjs';
export { MODES, MODE_IDS, DEFAULT_MODE, carryCapacity, modeOf } from './travel.mjs';
export { record } from './events.mjs';
// What a volunteer away at the war may overhear: the talk's war news, as far as word has walked (sim/militia.mjs `hearNewsFrom`).
hearNewsFrom({ exchanges: EXCHANGES, hearsayOf });
export function seededRandom(seed) {
  let value = 2166136261;
  for (const char of String(seed)) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return () => { value ^= value << 13; value ^= value >>> 17; value ^= value << 5; return (value >>> 0) / 4294967296; };
}
export function createWorld(seed = 'gonzales', playerCount = 15, { map = 'gonzales', neighbours = false, zoneDeal = true, starts = false } = {}) {
  if (!Number.isInteger(playerCount) || playerCount < 5 || playerCount > 30) throw new Error('Class size must be 5–30');
  const random = seededRandom(seed);
  const world = { schemaVersion: 3, seed: String(seed), playerCount, tick: 0, minute: 0, status: 'lobby', entities: {}, households: {}, map: { sites: {}, routes: {}, terrain: [] }, events: [], nextEventId: 1, nextCourierId: 1, truth: {}, knowledge: { households: {}, public: {} }, barriers: [], offers: {}, nextOfferId: 1, encounters: {}, nextEncounterId: 1 };
  // Geography is researched pattern with invented coordinates; see sim/geography.mjs.
  // A class on the real land of the colonies (docs/COLONIES.md) or on the invented Gonzales country every class had before.
  if (!['gonzales', 'colonies'].includes(map)) throw new Error('Unknown map');
  // `zoneDeal: false` is a class dealt as before 2026-09-26, half inside the burn zone or not (sim/colonies-region.mjs): an old save, for tests.
  // `starts`: who each family is as well as where - Anglo-American, Tejano at Victoria, free Black near Liberty (sim/starts.mjs,
  // owner 2026-09-29). Only on the real land, and only in a class made with it (server/main.mjs), marked `world.starts`.
  const region = map === 'colonies' ? buildColoniesRegion(random, playerCount, { zone: zoneDeal, starts }) : buildGonzalesRegion(random, playerCount);
  if (region.heritages) world.starts = STARTS_RULE;
  world.map.sites = region.sites; world.map.routes = region.routes; world.map.terrain = region.terrain; world.map.relief = region.relief; world.map.bounds = region.bounds; world.map.homeBounds = region.homeBounds;
  // A class on the real land carries no province of its own: the page is sent the current one (sim/province.mjs).
  if (region.province) world.map.province = region.province;
  if (region.source) world.map.source = region.source;
  // The woods of the real land (sim/woods.mjs, docs/WOODS_AND_BUILDING.md §4). Absent on every class made before, which keeps timber by the water.
  if (region.woods) world.map.woods = region.woods;
  // Families nobody plays live their own lives in a class made with this on (sim/neighbours.mjs, docs/COLONIES.md §5.9).
  // Absent on every class made before, which keep their unplayed families idle, so no save version moved.
  if (neighbours) world.neighbours = true;
  // A family's means, rolled beside its family (owner, 2026-09-25, later the same day: "introduce rolling for starting wealth.
  // tie it into the extra wagons"; sim/means.mjs, docs/SETTLING_IN.md §4b): the wagons come from the family's means, not its
  // size, and who rides and who walks on its journeys is seated by sim/company.mjs. Marked on the class, so only a class made
  // since rolls anybody's means. A class made earlier on 2026-09-25 carries `wagonsBySize` instead and keeps a wagon for every
  // eight people (sim/beasts.mjs `fitOut`, docs/SETTLING_IN.md §4a); one made before that keeps one wagon a family. No save
  // version moved.
  // Since the owner's second amendment that evening the class rolls on the second table (`MEANS_TABLE`, sim/means.mjs): starting
  // coin on every face, a band with no vehicle, the carreta made at home and the horse ridden on the family's journeys. A class
  // made that afternoon keeps `true` and the first table.
  world.meansRoll = MEANS_TABLE;
  for (let i = 1; i <= playerCount; i++) {
    const householdId = `hh-${i}`;
    const site = world.map.sites[`home-${i}`];
    // Corn or cotton, fixed at founding: `HIST-GONZ-013` documents both for this
    // locality and nothing else, so a household grows one of the two and never changes.
    const drawn = random() < .5 ? 'corn' : 'cotton';
    // A Tejano family of De León's colony plants corn (sim/starts.mjs, `FIC-GONZ-983`): its settlers "farmed and raised horses and
    // cattle" (`HIST-TEX-780`), and no cotton was found grown there. The draw is still taken, so the class's stream is unchanged.
    const crop = region.heritages?.[i - 1] === 'tejano' ? 'corn' : drawn;
    // The wagon, packed with the sensible default, and the stores, tools and belongings that
    // follow from it (docs/SETTLING_IN.md step 3, sim/wagon.mjs). A student may repack it in the
    // lobby; one who never does has this. Its one draw is the one the founding food used to take.
    const load = defaultLoad(random, crop);
    // No `name`. A household nobody has named is named for its own principal - "Jethro's
    // family" - which is a real family rather than a row number, and follows along if a
    // student renames him. A class saved when every household was `Family N` keeps that,
    // because a stored name is a name somebody chose. See sim/family.mjs.
    // On the real map a family belongs to the settlement it was dealt to (docs/COLONIES.md §5.1): its town for trade and its
    // neighbours. Absent on the invented map, where every family's town is Gonzales.
    const household = { id: householdId, homeSiteId: site.id, ...(site.settlementId && { settlementId: site.settlementId }), ...(region.heritages && { heritage: region.heritages[i - 1] }), members: [], principalId: `${householdId}-thomas`, property: [], ...householdFromLoad(load), field: { crop, state: 'bare', changedTick: 0 }, relationships: { neighbor: 0 }, commitments: [], memories: [] };
    world.households[householdId] = household;
    world.knowledge.households[householdId] = {};
    // Names are dealt across the class so fifteen families are not fifteen copies of one;
    // kin says who these four are to each other, which is the question the first person to
    // play this asked and the game could not answer. **Ids keep the founding names** and
    // never change, because skills and faces are derived from them and a rename must not
    // move either - so `hh-3-thomas` may be a student's Bartolo. See sim/family.mjs.
    const names = defaultNames(world.seed, i - 1, namingOf(household));
    const kin = kinFor(householdId);
    for (const [j, person] of HOUSEHOLD_SHAPE.entries()) {
      const id = `${householdId}-${person.key}`;
      addPerson(world, household, site, j, { id, name: names[j], kin: kin[id], adult: j < 2 });
    }
    // The yard is west of the cabin. The cropland runs east and south of it, so property
    // left at these coordinates used to stand in the middle of the corn - invisible when
    // a field was a flat green rectangle, and obviously wrong once it grew rows.
    // `species` is what tells the renderer an ox from a horse. A class saved before
    // there were horses has neither the field nor the animal, and an ox is the right
    // thing to draw for every animal such a save contains - the absent field has a
    // correct empty value, so no save version moved. `sim/trade.mjs` is the precedent.
    for (const beast of [
      // A few rods from the house, not a quarter mile: the yard was drawn round figures six times the size they are now
      // (public/app.js `PERSON_MILES`), and the ox stood in the next field.
      { role: 'ox', kind: 'animal', species: 'ox', name: 'Juniper the ox', dx: -.035, dy: .02 },
      { role: 'horse', kind: 'animal', species: 'horse', name: 'Bess the mare', dx: -.06, dy: .01 },
      { role: 'wagon', kind: 'wagon', name: 'Family wagon', dx: -.045, dy: .05 },
    ]) {
      const id = propertyId(householdId, beast.role);
      world.entities[id] = { id, name: beast.name, kind: beast.kind, ...(beast.species && { species: beast.species }), householdId, depth: 'aggregate', location: { x: site.x + beast.dx, y: site.y + beast.dy, siteId: site.id }, travel: null, condition: 'sound', borrowedBy: null };
      household.property.push(id);
    }
    record(world, 'household-founded', { householdId, text: 'Your family lives here, with food, an ox, a horse, and a wagon.' });
  }
  // The land marked out for every family, fixed from the start (sim/grants.mjs, docs/LAND_GRANTS.md).
  const grants = layOutGrants(world.map.sites);
  for (const household of Object.values(world.households)) household.grant = grants[household.homeSiteId];
  // Each beast and wagon at its own stand in the yard, clear of the house, the woodpile and each other (sim/yard-layout.mjs).
  for (const household of Object.values(world.households)) {
    for (const id of household.property) { const beast = world.entities[id], stand = beast && standOf(world, household, beast); if (stand) beast.location = { ...beast.location, x: stand.x, y: stand.y }; }
  }
  // The town has people in it. They belong to nobody and are commanded by nobody.
  createTownspeople(world);
  validateWorld(world); return world;
}
/**
 * One person into a household, standing in the yard. The first person added is the principal.
 *
 * Skills are fixed at founding and derived from the person's own id, so the members of a
 * family differ and a household may simply not contain anyone handy. `sex`, `age` and the
 * hidden `traits` exist only on a rolled family (`docs/FAMILY_CREATION.md`); a household
 * nobody rolled, and every class saved before rolling existed, simply has none.
 */
function addPerson(world, household, site, j, { id, name, kin, adult, sex, age, born, traits }) {
  world.entities[id] = {
    id, name, kind: 'person', householdId: household.id, depth: j === 0 ? 'detailed' : 'moderate', principal: j === 0,
    location: { x: site.x + j * .012, y: site.y + (j % 2) * .012, siteId: site.id }, travel: null, health: { condition: 'well' },
    task: adult ? 'work' : 'rest', skills: skillsFor(id), chore: null, kin, relationships: {}, propertyRefs: [`${household.id}-wagon`], commitments: [],
    ...(sex && { sex }), ...(Number.isFinite(age) && { age }), ...(born && { born }), ...(traits && { traits }),
  };
  household.members.push(id);
}
/**
 * The die, rolled, and the family it makes put in place of the default one.
 *
 * `FIC-GONZ-021`. Refused unless nothing has yet happened to this family (`rollRefusal`).
 * The founding four are removed outright rather than kept as strangers: nothing refers to
 * them yet, which is exactly what the refusal guarantees.
 */
export function rollFamily(world, household) {
  const why = rollRefusal(world, household);
  if (why) throw new Error(why);
  const index = Number(household.id.slice(3)) - 1;
  const roll = familyRoll(world.seed, household.id);
  const site = world.map.sites[household.homeSiteId];
  for (const id of household.members) delete world.entities[id];
  household.members = [];
  // Born counting back from the day the die is rolled, so everybody's age is their age that day (FIC-GONZ-361).
  // Named from the pools of the family's start, or of its place where the class deals none (sim/starts.mjs `namingOf`).
  rolledPeople(world.seed, household.id, index, roll, FAMILY_TABLE, dateOf(world, world.minute), namingOf(household)).forEach((person, j) => {
    addPerson(world, household, site, j, { ...person, adult: person.age >= 16 });
  });
  household.principalId = household.members[0];
  // Wagons for the family it is now (sim/beasts.mjs `fitOut`), and the load packed again into them (sim/wagon.mjs), before it
  // goes on the road in: a family of nine or more comes in with a wagon for every eight and an ox to draw each.
  if (world.wagonsBySize && fitOut(world, household) > 1) loadForWagons(world, household);
  // The second die, thrown by the same press (sim/means.mjs): what the family has to start with - its wagons or cart, the oxen
  // to draw them and its coin - and the load packed again for the room it has. A class made before has no means to roll.
  if (world.meansRoll) applyMeans(world, household);
  // A main person chosen among the founding four names somebody who is gone; the principal is the main person again.
  delete household.mainId;
  household.roll = roll;
  household.die = FAMILY_DIE;
  // Read on the 2026-09-22 table, and marked so: a class rolled on the 2026-09-14 one has `die` 20 and no table, and keeps it.
  household.rollTable = FAMILY_TABLE;
  // A family rolled while it is still on the road in goes on the road beside its wagon.
  if (household.arriving) { putOnTheRoad(world, household); sayTheArrival(world, household); }
  // The number, and nothing about what it means: the owner's direction is that the rule is
  // never explained.
  record(world, 'family-rolled', { householdId: household.id, text: `Your family rolled ${rolledWords(roll)}${household.means ? `, and ${rolledWords(household.means.roll)} for what it has` : ''}.`, importance: 2, claimId: 'FIC-GONZ-021' });
  return roll;
}
export { WALK_SPEED, HORSE_SPEED, MULE_SPEED, RIDER_SPEED, WAGON_SPEED } from './travel.mjs';
// Three shots at the founding (`FIC-GONZ-016`); now what the default wagon load packs.
export { STARTING_POWDER } from './wagon.mjs';
/**
 * How much of a family's remembered story rides on each tick.
 *
 * Twice what the journal shows, so nothing a student can read is ever missing, and a hard
 * ceiling on the one part of this channel that would otherwise grow all afternoon. Forty
 * was the first number tried and was still six kilobytes on a busy family's tick.
 *
 * ceiling: an append-only log resent whole is the textbook case for sending only what is
 * new. BrowserQuest's incremental visible-set sync is already recorded in
 * docs/REFERENCE_ARCHITECTURES.md §2 as held until visibility broadens, and this is the
 * second reason to want it. A ceiling is the cheap answer; a delta is the right one.
 */
export const PROJECTED_EVENTS = 24;
// How far one person carries a piece of news before somebody else takes it on.
//
// `LIVING_INFORMATION.md`: "A rider must start at the actual source or a modeled relay
// point... Relays preserve source ancestry and observation age." This is that number, and
// it is invented (`FIC-GONZ-013`). The reason it exists is not stamina: it is that a rider
// has their own life, and word travels as far as somebody happens to be going and then
// waits for the next person going further. At twelve miles the near families around
// Gonzales meet somebody who saw it, and the far ones meet somebody who was told.
export const LEG_MILES = 12;
// A person carries at most two tiring days of walking; beyond that more miles change
// nothing, so a very long journey cannot become a rest debt nobody can ever pay off.
export const EXERTION_CAP = 40;
export function routeLength(points) {
  return points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);
}
export function pointAt(points, distance) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], length = Math.hypot(b.x - a.x, b.y - a.y);
    if (distance <= length) { const f = length ? distance / length : 0; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; }
    distance -= length;
  }
  return { ...points.at(-1) };
}
// The ford is the only way over the Guadalupe (`HIST-GONZ-007`), so a route that uses it
// is the one journey a wagon is turned back from.
const usesFord = (world, path) => path.routeIds.some(id => world.map.routes[id]?.kind === 'crossing');
/**
 * Whether this person can set out this way, and if not, why - in the words the student
 * will read on the control. This is a permission, so like `choresFor` it is computed on
 * the server and never inferred by the client.
 *
 * `path` is passed in when the caller already has one, because the destination decides
 * one of these answers and running Dijkstra twice for one button is waste.
 */
export function modeAvailability(world, entity, modeId, path = null) {
  const mode = MODES[modeId];
  if (!mode) return { can: false, why: 'No such way of going.' };
  // A child under ten is sent nowhere - except the oldest child at home running on foot to the neighbours for help, the one
  // child's work with a road in it (sim/acting.mjs `child-help`, owner 2026-09-28: "The oldest child steps up").
  if (tooYoung(entity) && !(modeId === 'foot' && entity.chore?.id === 'child-help')) return { can: false, why: tooYoungWhy(entity) };
  for (const role of mode.needs) {
    // What draws the wagon, cart or carreta is an ox or, since 2026-10-03, a mule (owner: a mule pulls, "but speed should adjust if
    // it's too heavy"; sim/draught.mjs): either free for this person will do, and the refusals below are about the ox only when
    // there is no mule to say anything of.
    if (mode.id === 'wagon' && role === 'ox' && teamFor(world, entity).team.length) continue;
    if (mode.id === 'wagon' && role === 'ox' && !beastsOf(world, world.households[entity.householdId], 'ox').some(kept)) {
      const mules = beastsOf(world, world.households[entity.householdId], 'mule').filter(kept);
      if (mules.length) {
        const holder = userOf(world, world.households[entity.householdId], 'mule', entity);
        return { can: false, why: holder ? hasWords(holder, ['mule'], world, entity) : 'The mule is not here to draw it.' };
      }
    }
    // A class saved before there were horses has no horse, which is a true thing about
    // that class rather than a broken one, and the control says so plainly.
    const owned = beastsOf(world, world.households[entity.householdId], role);
    if (!owned.length) return { can: false, why: `Your family has no ${NOUN[role]}.` };
    // Somebody else has it: on the road with them, standing where they are, marching with them, or held by work they were
    // given - a journey their work will make, hauling logs behind the ox, a harvest that wants the wagon (sim/keeping.mjs
    // `userOf`, the one rule). Said in their own name with what they are doing, and for the wagon both beasts at once when
    // one person has both - the ox pulls the wagon, so using one is using the other.
    const household = world.households[entity.householdId];
    const holder = userOf(world, household, role, entity);
    if (holder) {
      // The same people holding every copy of the other part too - "Alvin and Mateo have both oxen and wagons." - are one holder.
      const held = mode.needs.filter(other => { const by = userOf(world, household, other, entity); return by === holder || (by?.kind === 'group' && holder.kind === 'group' && by.name === holder.name); });
      return { can: false, why: hasWords(holder, held.length ? held : [role], world, entity) };
    }
    // The one this person would take (sim/keeping.mjs `beastFor`): theirs already, or one standing here that nobody has. With
    // more than one (a horse bought in town, sim/beasts.mjs) any of them will do.
    if (beastFor(world, entity, role)) continue;
    const free = owned.filter(beast => !holderOf(world, beast) && !entity.leads?.includes(beast.id));
    if (free.length && free.every(beast => beast.condition && beast.condition !== 'sound')) return { can: false, why: `The ${NOUN[role]} is in no state to go.` };
    // Lamed by a ball in a chase (sim/beasts.mjs `lame`): said as it is, not "not here" (2026-10-03, with the mule, which is lamed
    // as a horse is). Until then a family with its lame horse in the yard was told the horse was not there.
    if (free.length && free.every(beast => lame(world, beast) && beast.location?.siteId === entity.location?.siteId)) return { can: false, why: `The ${NOUN[role]} is lame and carries nobody until it mends.` };
    // The whole point of property being rivalrous: it is somewhere, and if it is not
    // where you are then you cannot take it. Walk to it, or go without it.
    return { can: false, why: `The ${NOUN[role]} is not here.` };
  }
  // ceiling: today the only road a student can order that uses the ford is the march
  // upriver, and the wagon is refused there before anything moves - so in ordinary play
  // this line turns nobody back yet. It is kept because the moment the west bank is
  // reachable it is the whole difference between a river that is a barrier and a river
  // that is a line on a picture. `stillWalking` in sim/directors.mjs is kept for the same
  // reason. Remove it only if the ford stops being the only crossing.
  if (path && !mode.crossesFord && usesFord(world, path)) {
    return { can: false, why: 'That road crosses at the ford, and the ford is no place for a wagon.' };
  }
  return { can: true, why: '' };
}
/** Every way this person could set out right now, with the reason for any that are not open. */
export function travelModesFor(world, entity, destination = null) {
  if (entity.kind !== 'person' || !entity.householdId) return [];
  // The mule only for a family that has one (sim/travel.mjs `offeredModes`, 2026-10-03).
  const household = world.households[entity.householdId];
  return offeredModes(Object.keys(MODES), role => beastsOf(world, household, role).some(kept)).map(id => {
    // Each way of going takes its own way there (sim/ways.mjs): the wagon keeps to the road where the others cut across.
    const path = destination && entity.location.siteId ? findWay(world, entity.location.siteId, destination, id) : null;
    const { can, why } = modeAvailability(world, entity, id, path);
    return can ? { id, can: true, carry: MODES[id].carry } : { id, can: false, why, carry: MODES[id].carry };
  });
}
/** The sentence to refuse a journey with, or null if it can be made. Used before any state moves. */
export function travelRefusal(world, entity, destination, modeId = DEFAULT_MODE) {
  if (!world.map.sites[destination]) return 'No known route to that destination.';
  if (!entity.location.siteId) return 'Already traveling.';
  if (entity.location.siteId === destination) return 'Already there.';
  if (!MODES[modeId]) return 'No such way of going.';
  const path = findWay(world, entity.location.siteId, destination, modeId);
  if (!path) return 'No known route to that destination.';
  return modeAvailability(world, entity, modeId, path).why || null;
}
/**
 * The ox, the horse and the wagon go where the person takes them.
 *
 * They get their own travel record on the same route at the same speed, so they are drawn
 * moving - the library has had `ox-walk`, `horse-walk` and `wagon-travel` since the art
 * landed and nothing had ever set travel on a piece of property, so a family's animals
 * had never once been seen to leave the yard. `borrowedBy` has existed just as long and
 * was always null. This is what both of them were for.
 *
 * `silent` keeps the family's event log about the family: three more arrival lines for
 * one trip to town would bury the one that matters.
 */
function harness(world, entity, mode, path, causeId, taking, drawn = null) {
  for (const beast of taking) {
    beast.borrowedBy = entity.id;
    const pace = path.pace || paceOf(path.points, path.ground, mode.id);
    // The beasts in harness say what they draw (sim/draught.mjs), so the page yokes the mule or the ox that is really drawing it.
    const draws = drawn?.vehicle && drawn.team.includes(beast) ? drawn.vehicle.id : null;
    beast.travel = { from: entity.travel.from, to: entity.travel.to, points: path.points, progress: 0, distance: path.distance, speed: entity.travel.speed, mode: mode.id, purpose: 'harness', causeId, silent: true, ...(pace.length && { pace }), ...(draws && { draws }) };
    beast.location = { ...path.points[0], siteId: null };
  }
  // What they bought and lead home on a halter walks beside them (sim/beasts.mjs): on the same road at the same pace, theirs
  // until it is in the yard. It walks, whatever way its leader goes, so it is drawn walking and never under a rider.
  for (const id of entity.leads || []) {
    const beast = world.entities[id];
    if (!beast || beast.travel) continue;
    beast.borrowedBy = entity.id;
    beast.travel = { from: entity.travel.from, to: entity.travel.to, points: entity.travel.points, progress: 0, distance: entity.travel.distance, speed: entity.travel.speed, mode: DEFAULT_MODE, purpose: 'lead', causeId, silent: true, ...(entity.travel.pace && { pace: entity.travel.pace }) };
    beast.location = { ...entity.travel.points[0], siteId: null };
  }
}
/** Further from a place's point than this, somebody is standing somewhere else in it. */
export const STANDING_APART_MILES = 0.25;
export function beginTravel(world, entity, destination, causeId, purpose = 'visit', modeId = DEFAULT_MODE) {
  // Somebody severely or dangerously wounded lies where the surgeon has them until they mend (sim/army.mjs `WOUND_GRADES`).
  if (entity.health?.condition === 'wounded') throw new Error(`${entity.name} is lying wounded and cannot travel yet.`);
  // Very sick: too sick to get up (sim/disease.mjs, the owner 2026-09-27). Somebody only sick may go, and the row says what it costs.
  { const why = sickRefusal(entity); if (why) throw new Error(why); }
  if (entity.travel || !entity.location.siteId) throw new Error('Already traveling.');
  if (!world.map.sites[destination]) throw new Error('No known route to that destination.');
  if (entity.location.siteId === destination) throw new Error('Already there.');
  const from = entity.location.siteId;
  // A courier rides their own horse and owns no household property. This file has always
  // given them the mounted speed by looking at the report rather than at a mode, and that
  // stays exactly as it was: relays must never start depending on whether some family
  // happens to own an animal.
  // An express rider between settlements (sim/expresses.mjs) rides the same way, for the same reason.
  // So does a rider whose errand is done, riding home (sim/encounters.mjs `advanceDepartures`).
  const riding = Boolean(entity.report || entity.express || entity.leaving);
  const mode = riding ? MODES.horse : MODES[modeId];
  if (!mode) throw new Error('No such way of going.');
  // A rider carrying word keeps to the roads, where word is carried and met (sim/geography.mjs `findPath`). Anybody else
  // goes the quickest way they can for how they are going: by the road, across country, or across country to the road
  // (sim/ways.mjs). A path may run through several roads, so reaching the far bank still means using the ford.
  const path = riding ? findPath(world.map, from, destination) : findWay(world, from, destination, mode.id);
  if (!path) throw new Error('No known route to that destination.');
  // A horse that marched with them is set down beside them to go on with them (sim/keeping.mjs). Anything of theirs this
  // journey does not take is left where it stands, and is free for whoever is there - but only once the journey is sure.
  if (!riding) bringAlong(world, entity);
  if (!riding) {
    const { can, why } = modeAvailability(world, entity, mode.id, path);
    if (!can) throw new Error(why);
  }
  const how = riding || mode.id === 'foot' ? '' : mode.id === 'horse' ? ', riding' : mode.id === 'mule' ? ', on the mule' : ', with the ox and wagon';
  // The ferries on the way, said with the going: each is an hour's wait for the boat (sim/travel.mjs `FERRY_MINUTES`).
  const ferries = (path.ferries || []).map(id => world.map.sites[id]?.name?.replace(/^The /, 'the ')).filter(Boolean);
  const over = ferries.length ? ` The way goes over ${ferries.length === 1 ? ferries[0] : `${ferries.slice(0, -1).join(', ')} and ${ferries.at(-1)}`}, with a wait for the boat${ferries.length > 1 ? ' at each' : ''}.` : '';
  const departure = record(world, 'departure', { actorId: entity.id, householdId: entity.householdId, text: `${entity.name} left for ${world.map.sites[destination].name}${how}.${over}`, causes: causeId ? [causeId] : [] });
  // A journey starts where the person is standing. Somebody who stood with the Texian force
  // is a third of a mile from the camp's point, and starting their road at the point drew
  // them jumping there as they set off. A family in its own yard stands a few hundred feet
  // from the cabin's point and always has; that is drawing, not distance, and it is left
  // alone so nobody's walk home grows by the width of a yard.
  const here = entity.location, start = path.points[0];
  const gap = Math.hypot(here.x - start.x, here.y - start.y);
  const points = gap > STANDING_APART_MILES ? [{ x: here.x, y: here.y }, ...path.points] : path.points;
  const distance = gap > STANDING_APART_MILES ? path.distance + gap : path.distance;
  // The going over the lanes and tracks of the real land (sim/ground.mjs); the step in from where somebody stood is open ground.
  const apart = gap > STANDING_APART_MILES;
  const pace = path.pace ? path.pace.map(([segment, factor]) => [segment + (apart ? 1 : 0), factor])
    : paceOf(points, path.ground && (apart ? [null, ...path.ground] : path.ground), mode.id);
  // The fords on the way and how far along the road each is (sim/travel.mjs): the wade is already in the pace, and this is
  // what lets the road say what happened at the water when the river is up.
  const fords = (path.fords || []).map(id => world.map.sites[id]).filter(Boolean)
    .map(site => ({ id: site.id, waterKind: site.waterKind || 'river', at: alongAt(points, site.over || site) }))
    .filter(ford => Number.isFinite(ford.at)).sort((a, b) => a.at - b.at);
  // An ox led home on its halter, or cattle and hogs driven, set the pace home: whoever brings them walks at theirs (sim/beasts.mjs
  // `LEAD_PACE`). A led horse keeps up with anybody.
  // With the wagon, cart or carreta: what draws it, and its pace for the weight (sim/draught.mjs; owner, 2026-10-03). The ox draws
  // every vehicle at `WAGON_SPEED`, laden or not, as it always has; a mule the carreta quicker, a laden wagon slower.
  const drawn = !riding && mode.id === 'wagon' ? teamFor(world, entity) : null;
  const own = riding ? RIDER_SPEED : (drawn?.team.length ? drawn.pace : mode.speed) * wagonSpeedShare(world, entity, mode.id);
  const led = riding ? null : ledPace(world, entity);
  entity.travel = { from, to: destination, points, progress: 0, distance, speed: led ? Math.min(own, led) : own, mode: mode.id, purpose, causeId: departure, ...(pace.length && { pace }), ...(fords.length && { fords }) };
  // Whatever beasts the work held for this road are on it with them now, held by the road; any it does not take are let go
  // with the rest (sim/keeping.mjs `intoTheRoad`). The rifle a hunt holds stays with the hunt.
  const taking = riding ? [] : drawn?.team.length ? [...drawn.team, drawn.vehicle] : mode.needs.map(role => beastFor(world, entity, role));
  if (!riding) { leaveBehind(world, entity, taking); intoTheRoad(entity, BEASTS); }
  entity.location = { ...points[0], siteId: null }; entity.task = 'travel';
  // Whoever leaves is let go of the family's little ones: a child talking with them, a baby they held; and the last woman of
  // age at home does not leave a baby behind - she takes it with her (sim/babies.mjs, owner 2026-09-26). On foot with a baby
  // on her hip she goes a quarter slower (owner 2026-09-27, `hipPace`) - before anything she leads is put on the road at her pace.
  if (entity.kind === 'person' && world.households[entity.householdId]) { takeBabyAlong(world, entity); hipPace(world, entity); }
  if (!riding) harness(world, entity, mode, path, departure, taking, drawn);
}
/** How far along a line a point stands, in miles: the nearest place on it, measured from the start. */
function alongAt(points, point) {
  let best = Infinity, at = NaN, walked = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], dx = b.x - a.x, dy = b.y - a.y, length = Math.hypot(dx, dy);
    const t = length ? Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.y - a.y) * dy) / (length * length))) : 0;
    const q = { x: a.x + dx * t, y: a.y + dy * t }, off = Math.hypot(q.x - point.x, q.y - point.y);
    if (off < best) { best = off; at = walked + length * t; }
    walked += length;
  }
  return at;
}
/**
 * The water at a ford this traveller has just come down to (owner, 2026-09-19: "a wade that can go wrong", and high water
 * costs more). The ordinary wade is in the pace of the road already; this is what the river being up adds.
 *
 * What it reads is how high the river is running (`water`, sim/weather.mjs), not whether it rained today: a river stays up
 * for days after the rain that raised it, which is why Gray could have "quite summer heat" on the bay while the Brazos was
 * still swelling at Groce's forty miles off (`HIST-TEX-068`, `HIST-TEX-237`). Past `WATER_HIGH` the wade takes up to
 * `HIGH_WATER_TIMES` as long and may go wrong, both scaled by how high the water is; past `WATER_SHUT` a river's ford is
 * **not to be crossed at all** and whoever came down to it waits on the bank for the water to fall - "sudden rains made the
 * Medina unfordable" on 21 February 1836 (`HIST-TEX-237`), and Mill Creek was "still too high to ford" for three days.
 *
 * The share is hashed from the class, the person, the crossing and the day (`share`), never drawn from a stream: the same
 * class replays the same, and a student who saves and reloads gets the river they had.
 * ceiling: a creek's ford never shuts, only a river's. Nothing a traveller carries is lost in a bad wade, and the waiting is
 * the traveller's own: a family does not go round by a ferry instead, which is what the record has some of them do.
 */
function wadeAt(world, entity, ford) {
  const travel = entity.travel, day = Math.floor(world.minute / 1440);
  const site = world.map.sites[ford.id], name = site?.name || 'the water';
  // How high the river is running where the ford is, not whether it rained today (sim/weather.mjs `water`, `FIC-GONZ-133`):
  // a river stays up for days after the rain that raised it, which is what Gray's fine warm days above a swollen Brazos are.
  const water = waterAt(world, site || entity.location, day);
  if (water < WATER_HIGH) return;
  // Going over with a force that crossed that night (sim/directors.mjs, `HIST-GONZ-003`): the men got over, and so does
  // whoever went with them. The wade itself is in the road's pace already.
  if (travel.withForce) return;
  // The river is over the crossing: nobody is fording it today. Waited out on the bank, a day at a time.
  if (water >= WATER_SHUT && ford.waterKind !== 'creek') {
    travel.waitUntil = Math.max(travel.waitUntil || 0, (day + 1) * 1440);
    travel.progress = Math.max(0, ford.at - 0.01);
    entity.location = { ...pointAt(travel.points, travel.progress), siteId: null };
    if (travel.shutAt !== day) {
      travel.shutAt = day;
      record(world, 'consequence', {
        actorId: entity.id, householdId: entity.householdId, importance: 2, claimId: 'FIC-GONZ-133',
        text: `The water is over the crossing at ${name.replace(/^The /, 'the ')}. Nobody is fording it today: ${entity.name} waits on the bank for it to fall.`,
        causes: travel.causeId ? [travel.causeId] : [],
      });
    }
    return;
  }
  const wrong = share(world, entity.id, `wade:${ford.id}:${day}`) < WADE_WRONG_SHARE * (water / WATER_SHUT);
  const minutes = fordMinutes(travel.mode, ford.waterKind) * (HIGH_WATER_TIMES - 1) * (water / WATER_SHUT) + (wrong ? WADE_WRONG_MINUTES : 0);
  travel.waitUntil = Math.max(travel.waitUntil || 0, world.minute + minutes);
  if (entity.kind === 'person' && entity.householdId) entity.exertion = Math.min(EXERTION_CAP, Math.round(((entity.exertion || 0) + (wrong ? 1 : 0.25)) * 10000) / 10000);
  record(world, 'consequence', {
    actorId: entity.id, householdId: entity.householdId, importance: wrong ? 2 : 1, claimId: 'FIC-GONZ-094',
    text: wrong
      ? `The water is up at ${name.replace(/^The /, 'the ')}. ${entity.name} was swept off the crossing and had to go up the bank to find a place to get over: an hour and more lost.`
      : `The water is up at ${name.replace(/^The /, 'the ')}. ${entity.name} waded it slowly.`,
    causes: travel.causeId ? [travel.causeId] : [],
  });
}
// How far the next tick carries a traveller, kept in sim/sight.mjs with the rule that reads it, and named here as it
// always has been: `progressTravel` below, sim/time.mjs and the tests all ask world.mjs for it.
export { roadTicksFor, milesATick } from './sight.mjs';
/**
 * Where one of a family's own people is, as that family is allowed to see it.
 *
 * Standing still, or on a road slow enough to follow: their point on the map and the road under them, as it always was.
 * On a road that one tick would carry them further down than the page can draw a walk (sim/sight.mjs `tooFastToFollow`,
 * owner 2026-09-21): **nothing**. No point, no route, no progress, no pace - only where they were going, how far is left
 * and roughly when they get there. The page cannot draw what it is not sent, so there is no client-side rule to get
 * wrong and nothing for a student to read out of a payload (`VISION.md` §4).
 *
 * The Host is not filtered here and never was: the teacher sees the class where it truly is (sim/overview.mjs).
 */
export function seenTravel(world, entity) {
  const travel = entity.travel;
  if (!travel) return { location: entity.location, travel: null };
  const step = milesATick(world, entity);
  if (tooFastToFollow(travel, step, world.minute)) {
    return {
      location: null,
      travel: { from: travel.from, to: travel.to, distance: travel.distance, mode: travel.mode, ...awayProjection(world, travel, { milesATick: step, minutes: calendarMinutes(world) }) },
    };
  }
  // Who drives, rides and walks on a family's journey together (sim/company.mjs): the family's own, so its page draws them there.
  return { location: entity.location, travel: { from: travel.from, to: travel.to, points: travel.points, progress: travel.progress, distance: travel.distance, speed: travel.speed, step, mode: travel.mode, ...seatOfTravel(travel), ...(travel.draws && { draws: travel.draws }) } };
}
/** A route as sent by a page: the stops as place ids and a way for each, nothing else read. */
const routeInput = raw => ({ stops: Array.isArray(raw?.stops) ? raw.stops.map(String).slice(0, 12) : [], ways: Array.isArray(raw?.ways) ? raw.ways.map(String).slice(0, 12) : [] });
export function progressTravel(world, entity, units = 1) {
  const travel = entity.travel; if (!travel) return;
  // A rider who has stopped to speak with somebody is still on a journey - `siteId` stays
  // null and the route is still theirs - but the ground stops going past. Nulling `travel`
  // instead would put an entity nowhere, which `validateWorld` rightly refuses.
  if (travel.halted) return;
  // Held at a ford while the water is up (`wadeAt`): the road does not go past until the crossing is made.
  if (travel.waitUntil) {
    if (world.minute < travel.waitUntil) return;
    delete travel.waitUntil;
  }
  const wasAt = travel.progress;
  // How fast the ground goes past is a fact about the land and the horse, not about the
  // lesson: three miles in an hour of 1835 in every phase (sim/clock.mjs, docs/COLONIES.md
  // §5.7). So when a tick carries an hour of the calendar instead of twenty minutes, it
  // carries three times the miles with it. A tick longer than that carries its share of a day
  // on the road instead - seven hours of going in twenty-four - because nobody but a rider with
  // word goes all night and all day (sim/travel.mjs `roadTicks`, `HIST-TEX-093`, `FIC-GONZ-059`). That is what keeps the letters reaching San
  // Felipe and Goliad on the days `HIST-TEX-006` puts them there, keeps a volunteer able
  // to reach a gathering that history has dated, and keeps the march to Béxar the fortnight
  // it was rather than something the game has to fake. The miles tire whoever walks them at
  // the same cost a mile always had, below, so a longer day on the road is a harder one.
  //
  // What does *not* scale is effort and attention: a spell of work yields what it always
  // did, and a rider waits the same number of ticks for an answer (sim/encounters.mjs).
  const paced = units * roadTicksFor(world, entity);
  // A rider who is made and reaches the door inside one tick was never on the road at all,
  // and news that materialises at the moment it is spoken has no approach - the thing
  // `SIGHT_MILES` exists to prevent (sim/encounters.mjs). Seeing further does not fix it,
  // because on a short leg he is already inside sight when he is made; what fixes it is that
  // his first tick never carries him past halfway, so there is always a tick of road to
  // watch him coming up. It binds only on a leg shorter than two ticks' riding - an ordinary
  // ride is far longer and is not slowed by it - and it costs that leg one tick.
  // Only where the calendar is stretched: at twenty minutes a tick a leg is longer than a
  // tick's riding anyway, and a family a mile and a half off has always heard on the tick the
  // rider reached it. Nothing about a class on the invented country changes.
  const stretched = paced > units;
  // Weak or starving with hunger, slower on the road; the family's road east at its weakest walker's pace (sim/hunger.mjs).
  const stride = entity.householdId ? hungerStride(world, entity) : 1;
  const reach = entity.courier && stretched && wasAt === 0 ? Math.min(travel.speed * paced, travel.distance / 2) : travel.speed * paced * stride;
  // Slower over hard ground where the journey has any (sim/ground.mjs); what is left past the end goes on with a relayed word.
  const moved = moveOnGround(travel.points, travel.pace, travel.distance, travel.progress, reach);
  travel.progress = moved.progress;
  // Ground covered on somebody's own feet is what tires them out, and it is the only
  // thing that does. A courier is on a horse and is nobody's family; a chore's `walk`
  // step moves a person about their own yard and never comes through here. So this
  // counts exactly the journeys a student chose to send somebody on - to town, to the
  // timber, to the gathering, up the river - which is what makes how far a family lives
  // from Gonzales finally cost something. `advanceRoutine` turns miles into a condition.
  //
  // How they go decides how much of it they pay for. A mile in the saddle costs a third
  // of a mile on foot and a mile beside the wagon half of one, which is most of why the
  // horse is worth having to a family nineteen miles out - quite apart from the speed,
  // they arrive fit to do something. A tired principal is the one who risks hurt upriver.
  if (entity.kind === 'person' && entity.householdId && !entity.report) {
    // Shoes on foot and a saddle on the horse take some of it off (sim/shops.mjs).
    // Beside the wagons on a family's journey (sim/company.mjs): a walker pays for a mile as a walker does, and a baby carried
    // pays nothing. Riders and drivers pay the wagon's share, as the whole family on the road in always did; somebody the family
    // put on the horse (`saddle`, owner 2026-09-25: "the horse should carry a rider") pays a rider's.
    const how = travel.saddle ? MODES.horse : travel.afoot ? MODES.foot : modeOf(travel);
    // And less on the road east while somebody of the family sings them along (sim/flight-work.mjs `road-sing`).
    const cost = travel.carried ? 0 : (travel.progress - wasAt) * how.exertion * gearExertionShare(world, entity, how.id) * walkingShare(world, entity);
    entity.exertion = Math.min(EXERTION_CAP, Math.round(((entity.exertion || 0) + cost) * 10000) / 10000);
  }
  // The fords come down to this tick's stretch of road: each is waded as it is reached (`wadeAt`).
  for (const ford of travel.fords || []) {
    if (ford.at <= wasAt || ford.at > travel.progress) continue;
    wadeAt(world, entity, ford);
  }
  entity.location = { ...pointAt(travel.points, travel.progress), siteId: null };
  if (!travel.loggedProgress && !travel.silent) {
    travel.loggedProgress = true;
    travel.progressEventId = record(world, 'travel', { actorId: entity.id, householdId: entity.householdId, text: `${entity.name} is on the road.`, causes: [travel.causeId] });
  }
  if (travel.progress === travel.distance) {
    // Ground this tick would have covered past the end of the road. It matters to nobody
    // except a report that is about to change hands, and it goes with the word.
    if (entity.report) entity.report.overflow = moved.left;
    // The stretch ridden this tick has not been looked at for anybody standing on it yet (sim/encounters.mjs). The leg is
    // kept until it has, and is gone again by the end of the tick.
    if (entity.report?.inPerson) entity.report.lastLeg = { ...travel };
    // A journey that knows where in the place its traveller stands and what they do there -
    // today only the family's arrival on its land (sim/settling.mjs) - ends there. Every other
    // journey ends on the place's own point, at rest.
    // An animal led home from town is set down in the yard a few rods from the house, as the family's first beasts stand
    // (sim/beasts.mjs `yardSpot`), not on the house's own point - and since 2026-09-25 so is every beast and wagon that comes
    // home from a journey, each on its own spot along the rail: a family with two wagons has two wagons standing, not one
    // drawn on the other on the house's point.
    const home = world.households[entity.householdId]?.homeSiteId;
    const homeward = travel.to === home && (travel.purpose === 'lead' || travel.purpose === 'harness');
    // A beast or a wagon coming home - in at the start, over to a new site, or back from anywhere - stands at its own stand, clear of
    // the tent, the woodpile and the others (sim/yard-layout.mjs, owner 2026-10-13: "a lot of assets get put in the same place").
    const stand = travel.to === home && entity.kind !== 'person' && world.households[entity.householdId]
      ? standOf(world, world.households[entity.householdId], entity) : null;
    const spot = stand || (Number.isFinite(travel.settle?.x) ? travel.settle
      : homeward ? yardSpot(world.map.sites[travel.to], entity, world) : world.map.sites[travel.to]);
    entity.location = { x: spot.x, y: spot.y, siteId: travel.to };
    entity.task = travel.purpose === 'help' ? 'help' : travel.settle?.task || 'rest'; entity.travel = null;
    // Home again, so the beast belongs to nobody and anybody of the family may take it. Anywhere else it stays with
    // whoever brought it (sim/keeping.mjs): a man who rode to town has his horse in town, and his wife who walked there
    // behind him cannot ride it home and leave him standing (owner's playtest, 2026-09-16). It does not walk home by
    // itself: a family that left the wagon at the timber has a wagon at the timber.
    if (entity.borrowedBy && (travel.to === world.households[entity.householdId]?.homeSiteId || !world.entities[entity.borrowedBy])) entity.borrowedBy = null;
    if (entity.laden && world.households[entity.householdId]?.homeSiteId === travel.to) entity.laden = false;
    // Home with the felling axe from off the land: it is the family's again, to share at home (sim/keeping.mjs).
    if (entity.kind === 'person' && world.households[entity.householdId]?.homeSiteId === travel.to) axeHome(entity);
    // Home with what they bought on the hoof (sim/beasts.mjs): the led animal is in the yard with them, the family's to use, and the
    // cattle and hogs out on the range with the herd.
    if (entity.kind === 'person' && world.households[entity.householdId]?.homeSiteId === travel.to) { delete entity.leads; delete entity.drives; }
    if (travel.silent) return;
    record(world, 'arrival', { actorId: entity.id, householdId: entity.householdId, text: `${entity.name} arrived at ${world.map.sites[travel.to].name}.`, destination: travel.to, purpose: travel.purpose, causes: [travel.progressEventId || travel.causeId] });
  }
}
export function stepWorld(world, { realMs = null, decisionBudgetMs, callBudgetMs, questionBudgets } = {}) {
  if (world.status !== 'running') return;
  // One tick of everybody's own time; on the real land the calendar it carries can be
  // longer than the twenty minutes of work in it (sim/clock.mjs, docs/COLONIES.md §5.7).
  const calendar = calendarMinutes(world);
  return withCalendarStep(world, calendar, () => {
  world.tick++; world.minute += calendar;
  // Every family of a class made since the means were rolled has them before anything moves: those nobody plays, and any
  // Start rolled for, are given theirs on the first running tick (sim/means.mjs `settleMeans`). Nothing to do after that.
  part('settleMeans', () => settleMeans(world));
  // Birthdays (owner, 2026-09-29, D11: ages advance with the calendar; sim/ages.mjs): before anybody is asked or set to anything.
  part('advanceAges', () => advanceAges(world));
  // The real seconds the server says passed since its last running tick are spent on every open military question, and a
  // question out of time is decided by its documented fallback before anything moves (sim/decision-budget.mjs). A tick
  // stepped in process carries none. The same seconds go on the real-time limits of a student's rider, order to leave, road
  // question, ¡Alto! and work question (owner, 2026-09-29), where a tick stepped in process counts as one at the Study pace.
  // The army's request for supplies waits, its minutes not running, while the family's own man's fight is on its page (owner,
  // 2026-09-30, "Watch goes over it"): the card the page puts up over the request is the family's own `battleAlert`. Only a family
  // with somebody away from home can have one (a volunteer in camp carries no `service`), so no other family's view is worked out.
  const fightUp = household => household.members.some(id => { const one = world.entities[id]; return one?.location && (one.travel || one.location.siteId !== household.homeSiteId); })
    && Boolean(directorProjection(world, household.id, 'student').battleAlert);
  part('spendDecisionBudget', () => spendDecisionBudget(world, realMs, { budgetMs: decisionBudgetMs, callBudgetMs, fightUp, beginTravel, questionBudgets }));
  for (const entity of Object.values(world.entities)) part(`progressTravel:${entity.id}`, () => progressTravel(world, entity));
  // The sick mend by what they did this tick - rested where the road held them, rode or walked where it did not - wherever they
  // are (sim/disease.mjs `mendSickness`, docs/DISEASE.md build step 0 and §3.7).
  part('mendSickness', () => mendSickness(world, calendar));
  // A baby carried on an errand is where its carrier is, and is set down when they are home (sim/babies.mjs).
  part('carryBabies', () => carryBabies(world));
  // Travis's runner crosses the Alamo's plaza (sim/alamo-runner.mjs): before the director, so one sent this tick is seen at
  // the colonel's door before he takes a step, and no question opens and closes in the same update.
  part('advanceRunners', () => advanceRunners(world));
  // A family whose last wagon wheel came in off the road this tick has arrived.
  part('advanceArrivals', () => advanceArrivals(world));
  // A lone parent's family away at the neighbours' comes home at its hour, married and with a house raised (sim/courtship.mjs).
  part('advanceCourtship', () => advanceCourtship(world));
  // What each family's people can see of the homesteads they are standing on (sim/houses.mjs).
  part('noteLandSeen', () => noteLandSeen(world));
  // Anybody a rider came by on the road this tick is met before the word changes hands at a fork: a rider who has given
  // it away has nothing left to say to the man they just rode past.
  part('advanceEncounters', () => advanceEncounters(world));
  // A rider who has just finished their leg gives the word on in the same tick, so news
  // does not sit at a fork of the road for twenty minutes waiting for the simulation.
  part('advanceRelays', () => advanceRelays(world));
  // Expresses between the settlements of the real map arrive, wait while the word is read, and send it on (sim/expresses.mjs).
  part('advanceExpresses', () => advanceExpresses(world, { beginTravel, relayReport }));
  // A man at the camp's work whom the army has marched away from it leaves it off (sim/camp.mjs), before the chores run.
  part('advanceCamp', () => advanceCamp(world));
  // Chores run after travel resolves, so a person who arrived this tick picks up the
  // next step of their work in the same tick rather than idling for one.
  part('advanceChores', () => advanceChores(world, { beginTravel, modeAvailability, realMs }));
  // The family's children (sim/childhood.mjs): play drawn about the yard, a job wandered from, a child's own automation, and a
  // child with nothing to do gone to a parent. Then the babies (sim/babies.mjs), and the little ones kept walking on the road
  // east (sim/flight-work.mjs). Before auto, so a grown-up called aside this tick is not given work by it.
  part('advanceChildhood', () => advanceChildhood(world, { beginTravel, modeAvailability }));
  // The ways a family treads to its water and its plots once its house stands (owner, 2026-10-02; sim/land-paths.mjs).
  part('advanceLandPaths', () => advanceLandPaths(world, houseSettled));
  part('advanceBabies', () => advanceBabies(world));
  part('advanceFlightWork', () => advanceFlightWork(world));
  // In out of the weather (sim/shelter.mjs, owner 2026-10-02): the tent put up, everybody with no task and every child gone in, and
  // somebody of ten or more with the children; out again when it clears. Before auto, so the one sitting with them is not given work.
  part('advanceShelter', () => advanceShelter(world, { beginTravel, modeAvailability }));
  // A beast or a wagon standing idle where the yard's layout last had it is moved to where it has it now (sim/yard-layout.mjs).
  part('settleStands', () => settleStands(world));
  // People on auto take up their last order again, and a family whose main person is on auto goes when told (sim/auto.mjs).
  part('advanceAuto', () => advanceAuto(world, { beginTravel, modeAvailability }));
  // The wash, and what people away from home say of it (owner, 2026-10-03; sim/housework.mjs).
  part('advanceWash', () => advanceWash(world));
  part('advanceTown', () => advanceTown(world));
  // Offers resolve after everyone has moved, because an offer is a thing said face to
  // face and ends the moment the two people part.
  part('advanceOffers', () => advanceOffers(world));
  // Meetings resolve on the same rule as offers and for the same reason: they are a
  // thing that happens between two people who are standing together, so they are settled
  // once everybody has finished moving for the tick.
  part('advanceEncounters', () => advanceEncounters(world));
  // A rider whose errand is done - the word said, handed on or brought in - rides home and is gone, rather than standing about
  // (owner, 2026-09-27; sim/encounters.mjs `advanceDepartures`).
  part('advanceDepartures', () => advanceDepartures(world, { beginTravel }));
  // Days of the calendar: what is eaten, what spoils, what mends, whatever the tick was worth.
  part('advanceRoutine', () => advanceRoutine(world, calendar)); part('deliverReports', () => deliverReports(world, tellPassing));
  // Away at the war (sim/militia.mjs): each volunteer eats from the camp's issue and his own pack, walks to his place in the camp,
  // takes up its work when left alone, and goes home when nothing feeds him; and what is said about him is overheard.
  part('advanceMilitia', () => advanceMilitia(world, { beginTravel, workFor: choresFor, begin: (w, household, person, choreId) => beginChore(w, household, person, choreId, { beginTravel, modeAvailability }, DEFAULT_MODE, { campAuto: true }) }));
  part('overhear', () => overhear(world));
  // Somebody whose wound mended away from home, outside any service, is told to the family and starts home (sim/army.mjs).
  part('sendMendedHome', () => sendMendedHome(world, { beginTravel }));
  // The families on the road east (sim/scrape.mjs): the rivers, the food, the sickness, arriving.
  part('advanceFlight', () => advanceFlight(world, calendar));
  // What the eating at home and on the road left each played family's people (sim/hunger.mjs, owner 2026-09-30): a stage said
  // once, and a death of hunger after a sustained stretch - never inside a real minute of their being said to be starving.
  part('advanceHunger', () => advanceHunger(world));
  // A family with nobody who can act is taken in by its nearest neighbours and goes where they go; and anybody of a family left
  // behind when it went is told where, and follows (sim/acting.mjs, 2026-09-28).
  part('advanceTakenIn', () => advanceTakenIn(world, { beginTravel }));
  part('advanceStragglers', () => advanceStragglers(world, { beginTravel, modeWith }));
  // Sickness for everybody the road's own day did not reach: nursing seen, a sickness caught coming out, the day's roll, the
  // word of the crowded places (sim/disease.mjs, docs/DISEASE.md).
  part('advanceDisease', () => advanceDisease(world));
  part('advanceDirectors', () => advanceDirectors(world, { beginTravel, dispatchReport }));
  // What a family's start adds to its story (sim/start-story.mjs, owner 2026-09-29): the law for a free Black family, Seguín's
  // company for a Tejano family's men, and the people nobody plays on the road east. Journal lines only; nothing is decided here.
  part('advanceStarts', () => advanceStarts(world));
  // What the army before Béxar asks of the families at home (owner, 2026-09-29, D5: "Supply request"; sim/supplies.mjs).
  part('advanceSupplies', () => advanceSupplies(world));
  // The winter's news put as questions, and one in each long quiet stretch at home (sim/home-asks.mjs, 2026-12-28).
  part('advanceHomeAsks', () => advanceHomeAsks(world));
  // Whatever somebody rode to the army marches with them (sim/keeping.mjs), once the army has moved.
  part('keepWithRiders', () => keepWithRiders(world));
  // Whoever went to the war with the rifle and is home again, or is dead or taken, has let it go (sim/keeping.mjs).
  part('homeAgain', () => homeAgain(world));
  // Last of what happens to people this tick: the dead and the taken let go of the little ones, and the very sick and the wounded
  // are put to bed, their work in hand stopped (sim/babies.mjs `settleTheUnable`, interactions M1 and S6).
  part('settleTheUnable', () => settleTheUnable(world));
  // Each student's "First days" ticks what the tick actually did (sim/first-days.mjs): a house that now stands, a crop now in. Last,
  // so nothing is ticked before it is so.
  part('markAllFirstDays', () => markAllFirstDays(world));
  // Families that owe a family in need offer help back (sim/neighbourly.mjs), before the families nobody plays think, so one
  // told to leave this tick holds its going for an answer about room in its wagon.
  part('advanceNeighbourly', () => advanceNeighbourly(world));
  // Families nobody plays decide last, from what the tick has left them able to see, through the actions a student sends.
  part('advanceNeighbours', () => advanceNeighbours(world, { project: id => projectWorld(world, id, 'student', { includeMap: false }), apply: (id, input) => applyAction(world, id, input) }));
  });
}
/**
 * Where this rider stops and somebody else takes the word on.
 *
 * The last place on the route within one person's reach, and never the family's own gate -
 * a hand-off happens at a fork of the road or at the ford, somewhere two people going
 * different ways actually cross. A route with no such place on it is ridden the whole way,
 * which is why a family twenty-four miles out on a straight run can still meet somebody
 * who saw it: the road decides, not the mileage alone.
 */
function legEnd(path) {
  if (!path || path.distance <= LEG_MILES) return null;
  return path.nodes.slice(1, -1).filter(node => node.at <= LEG_MILES).at(-1) || null;
}
// Word loses its footing as it passes from hand to hand. A family that meets the person
// who saw it has a confirmed report; a family at the end of a chain has a rumor, and the
// journal says so. The ladder is `sim/knowledge.mjs`'s own, and `contradicted` does not
// slide - a correction stays a correction however far it travels.
const FAINTER = { confirmed: 'unconfirmed', unconfirmed: 'rumor' };
/**
 * Put one rider on the road with one leg of one report.
 *
 * Used for the first leg out of the source and for every hand-off after it, so a relayed
 * rider is the same kind of thing as an original one and carries the same shaped errand.
 * What distinguishes them is `provenance`: the people who carried this before, oldest
 * first, which is how source ancestry and observation age survive a hand-off.
 */
function sendRider(world, { topicId, audience, status, originSiteId, fromSiteId, provenance, causeId }) {
  const number = world.nextCourierId++;
  const id = `courier-${number}`;
  const from = world.map.sites[fromSiteId];
  // A topic with an authored conversation is carried by somebody with a name, because a
  // student is going to talk to them. Everything else is still "Rider 3".
  const inPerson = carriedInPerson(topicId);
  const homeSiteId = world.households[audience].homeSiteId;
  // Only news somebody actually says out loud changes hands. A topic still delivered the
  // old way is still delivered the old way, all in one ride: converting a report is done
  // by authoring a conversation for it and by nothing else, exactly as before.
  const leg = inPerson ? legEnd(findPath(world.map, fromSiteId, homeSiteId)) : null;
  // `courier` outlives the errand, and `report` does not. Handing over a message does not
  // put somebody off their horse: keyed on the report instead, a rider who had just
  // finished speaking was redrawn as a settler on foot, standing in the yard.
  // Never somebody who already carried this word. There are eight rider names and a class
  // puts dozens of riders on the road, so a hand-off could otherwise read "Ned Falk, who had
  // it from Ned Falk" - which was measured, the first time a second report was converted.
  // ceiling: two different riders on two different errands may still share a name. A longer
  // list is the fix if a class ever takes one rider for another.
  let named = number;
  while (inPerson && (provenance || []).some(hop => hop.name === riderName(named))) named++;
  // `base` is where he rides home to once the word is off his hands (sim/encounters.mjs `advanceDepartures`).
  const entity = { id, name: inPerson ? riderName(named) : `Rider ${number}`, kind: 'person', householdId: null, depth: 'moderate', principal: false, courier: true, base: fromSiteId, location: { x: from.x, y: from.y, siteId: fromSiteId }, task: 'rest', health: { condition: 'well' }, travel: null, report: { topicId, audience, destination: leg ? leg.id : homeSiteId, homeSiteId, status, originSiteId, departedMinute: world.minute, ...(inPerson && { inPerson: true, provenance }) } };
  world.entities[id] = entity;
  beginTravel(world, entity, entity.report.destination, causeId, 'report');
  return entity;
}
/**
 * A rider of a settlement carrying word that came to it by express out to one of its families (sim/expresses.mjs): the same
 * rider, in person, with the express riders in its ancestry, so the family is told where it came from and how.
 */
export function relayReport(world, { topicId, householdId, fromSiteId, originSiteId, status, provenance, causeId }) {
  return sendRider(world, { topicId, audience: householdId, status, originSiteId, fromSiteId, provenance, causeId });
}
export function dispatchReport(world, topicId, householdId, status = 'confirmed') {
  const truth = world.truth[topicId];
  if (!truth || !world.households[householdId]) throw new Error('Invalid report dispatch');
  // A rider starts where the thing happened, not at a convenient place on the map. The
  // report's own site is the source; only a topic with no place falls back to the town.
  const originSiteId = world.map.sites[truth.siteId] ? truth.siteId : 'gonzales';
  return sendRider(world, { topicId, audience: householdId, status, originSiteId, fromSiteId: originSiteId, provenance: [], causeId: truth.eventId }).id;
}
/**
 * News changing hands.
 *
 * A rider who has ridden their leg gives the word to somebody going further and stops
 * being the one carrying it. The new rider's account is second-hand and one step fainter,
 * and it keeps the whole ancestry: where it started, when it was seen, and everybody who
 * has carried it since. That is what makes a distant family's news genuinely older and
 * genuinely worse rather than merely later.
 *
 * The hand-off costs no time at all - the leftover of the arriving rider's tick is handed
 * across with the word, so a relayed report reaches a family on the same minute a single
 * rider would have reached it. That is deliberate: it keeps road distance the one thing
 * that decides *when* a family hears, while hands decide *what* they hear.
 * ceiling: nobody waits at a fork for the next person going east. Modelling that wait
 * would make two families the same distance out hear at different times for reasons a
 * student cannot see on the map, and the single-variable claim is worth more than the
 * realism until a class has actually played against it.
 */
export function advanceRelays(world) {
  for (const carrier of Object.values(world.entities)) {
    const report = carrier.report;
    if (!report?.inPerson || carrier.travel) continue;
    if (carrier.location.siteId !== report.destination || report.destination === report.homeSiteId) continue;
    // Mid-conversation with somebody met at the fork: the word waits until they are done.
    if (Object.values(world.encounters || {}).some(e => e.carrierId === carrier.id && e.status === 'open')) continue;
    if (!world.households[report.audience]) { delete carrier.report; continue; }
    const handed = record(world, 'relay', {
      // No household and no public visibility: the family this is travelling to has not
      // heard it yet, and telling them their news changed hands would be telling them
      // there is news. It is in the causal record, where the reckoning can find it.
      actorId: carrier.id, classification: 'FICTIONAL FOR GAMEPLAY', claimId: 'FIC-GONZ-013',
      topicId: report.topicId, siteId: report.destination,
      text: `${carrier.name} gave the word to another rider at ${spotName(world, report.destination)} and went no further with it.`,
    });
    const next = sendRider(world, {
      topicId: report.topicId, audience: report.audience, status: FAINTER[report.status] || report.status,
      originSiteId: report.originSiteId, fromSiteId: report.destination,
      provenance: [...report.provenance, { id: carrier.id, name: carrier.name, atSiteId: report.destination, minute: world.minute }],
      causeId: handed,
    });
    // The part of the tick the arriving rider could not use goes on with the word. Without
    // it every hand-off would round a rider's arrival up to the next whole tick, and a
    // family whose road happens to fork twice would hear later than one the same distance
    // away whose road does not.
    if (report.overflow > 0) progressTravel(world, next, report.overflow / next.travel.speed);
    delete carrier.report;
  }
}
/**
 * What a family may do before the teacher has begun.
 *
 * The lobby used to refuse everything, and the reason was a real one: if work actually got
 * done while the class filled up, a student who joined at two minutes past would have
 * banked ten minutes of farming over one who arrived at twelve past, and this world is
 * meant to differ by where a family lives and what it chose, never by who clicked first.
 *
 * But that argues for freezing the clock, not the family. `stepWorld` does not run in the
 * lobby, so nothing assigned here advances by a single minute; it simply starts the
 * instant the teacher does, for everybody at once. What stays shut is anything that
 * reaches another household - an offer made to a family that has not joined yet is an
 * offer made to an empty chair - and the historical choices, which do not exist until the
 * news that prompts them has arrived.
 */
/** What a student may still do while the class is paused: name the family and choose its looks, which move nothing (2026-12-30). */
export const PAUSED_ACTIONS = new Set(['rename', 'set-appearance', 'roll-family']);
export const LOBBY_ACTIONS = new Set(['survey-plot', 'hunt-land', 'fell-trees', 'place-piece', 'remove-piece', 'clear-plot', 'fence-plot', 'plant-field', 'roll-family', 'set-appearance', 'load-wagon', 'bring-stock', 'plan-house', 'chore', 'stop-chore', 'answer-chore', 'aim-shot', 'fire-shot', 'rename', 'work', 'rest', 'travel', 'set-main', 'set-auto']);
/**
 * One order from a student's family.
 *
 * The order itself, and then the family's "First days" list is read again (sim/first-days.mjs), because an item can be done by an
 * order as well as by a tick.
 *
 * `now` is the server's own clock in real milliseconds, for the shot a student aims by hand (sim/hunt-aim.mjs).
 */
export function applyAction(world, householdId, input, { now = Date.now() } = {}) {
  const household = world.households[householdId];
  // Watching another family, with nobody of their own to order (owner, 2026-09-29; sim/watching.mjs): refused in words.
  const watching = household && watchRefusal(world, household, input);
  if (watching) throw new Error(watching);
  // *Cut a path* from a page loaded before every path went automatic (owner, 2026-10-03, "All automatic"; sim/land-paths.mjs):
  // refused in words, before the lobby can say anything else of it.
  const trodden = pathOrderRefusal(input);
  if (trodden) throw new Error(trodden);
  applyOneAction(world, householdId, input, now);
  if (household) markFirstDays(world, household);
}
function applyOneAction(world, householdId, input, now) {
  const entity = world.entities[input.entityId];
  const household = world.households[householdId];
  if (input.action === 'rename' && !input.entityId) { rename(world, household, input); return; }
  // A tip put away (sim/tips.mjs, owner 2026-09-28): the family's own, naming nobody in it, and kept so it is never shown again.
  if (input.action === 'seen-tip') { markTipSeen(world, household, input.tip); return; }
  // The lone parent's path (sim/courtship.mjs): the family sets out together to ask the neighbours, and the student's page has
  // walked the scenes. Both the family's own, naming nobody in it.
  if (input.action === 'ask-neighbours') { askNeighbours(world, household); return; }
  if (input.action === 'courtship-watched') { markWatched(world, household); return; }
  // While the family is away visiting, its house waits for it: nothing is planned or placed until it is home.
  if (household?.courtship?.stage === 'away' && ['plan-house', 'place-piece', 'remove-piece', 'choose-site'].includes(input.action)) throw new Error('The family is away at the neighbours\' farms. The house waits until they are home.');
  if (input.action === 'roll-family') { rollFamily(world, household); return; }
  // Packing the wagon is the household's, like the roll, and names nobody in it.
  // A family that changes its load is packing again: the Host's ready mark waits for its next Done packing (`donePacking`).
  if (input.action === 'load-wagon') { setLoad(world, household, input.item, input.amount); delete household.packed; return; }
  // So is whether stock is driven in behind it, which decides how much land the family holds (sim/grants.mjs).
  if (input.action === 'bring-stock') { setStock(world, household, input.stock); delete household.packed; return; }
  // "Done packing" in a class's lobby: the family is ready as far as its wagon goes (sim/wagon.mjs `donePacking`).
  if (input.action === 'done-packing') { donePacking(world, household); return; }
  // So is choosing the house, which can be changed until the first spell of work goes into it.
  if (input.action === 'plan-house') { planHouse(world, household, input.layout, input.additional === true, input.placement); return; }
  // How a parent looks (sim/appearance.mjs). Checked before the rules about who can act, because it is not an act:
  // nothing reads it, and a parent away or hurt still looks like somebody.
  if (input.action === 'set-appearance') { setAppearance(world, household, input); return; }
  // A piece placed on the house plot or an unstarted one taken away (sim/houseplot.mjs).
  if (input.action === 'place-piece' || input.action === 'remove-piece') { editPlot(world, household, input); return; }
  // Setting something out in the house, or putting it away (sim/interior.mjs, docs/SETTLING_IN.md step 7). The family's own
  // arrangement: it names nobody in it and moves nothing in the world.
  if (input.action === 'place-item') { placeItem(world, household, String(input.item || ''), input.spot ? String(input.spot) : null); return; }
  // And where it stands, on the real land, once the wagon is in (sim/homesite.mjs). It refuses in the lobby itself.
  if (input.action === 'choose-site') {
    if (input.layout !== undefined) chooseHouseSite(world, household, { x: input.x, y: input.y }, input.layout);
    else chooseSite(world, household, { x: input.x, y: input.y });
    return;
  }
  // How they go, asked before the order is sent (owner, 2026-09-24: "when sending someone to travel, the game should ask how
  // they'll travel"; sim/going.mjs) and carried by the order itself: a trip to town, the road out to the timber a chore begins
  // with, a call, the march. Checked where the journey is begun, and refused there in the holder's name. An order with no way
  // - the director of a family nobody plays, a command older than the question - goes the quickest way that can (`orderMode`,
  // below, after the order's person is known).
  if (input.mode !== undefined && !MODES[input.mode]) throw new Error('No such way of going.');
  if (world.status === 'lobby' && !LOBBY_ACTIONS.has(input.action)) throw new Error('Your neighbours are still arriving. You can see to your own family now; anything between families waits for the class to begin.');
  if (!entity || entity.householdId !== householdId || entity.kind !== 'person') throw new Error('Choose one of your family.');
  if (entity.health.condition === 'dead' || entity.health.condition === 'captured') throw new Error('This person cannot act.');
  // Away with the family at the neighbours' farms (sim/courtship.mjs): no work, no road and no trade until they are home.
  if (entity.visiting && VISITING_REFUSED.has(input.action)) throw new Error(visitingWhy(world, entity));
  // A child under ten is not sent anywhere (`docs/FAMILY_CREATION.md` §3): not on a road, not to answer for the family.
  // They can still be named, rest, and be spoken to - and, since the owner's amendment of 2026-09-21, be set to the
  // children's own works and call them off again (`childAction`, sim/children.mjs), which are the only work in the game
  // that never leaves the family's own land and never touches an axe or a gun.
  // The family's own decisions - the order to leave, the route, staying, the road's questions and "¡Alto!" - are made by whoever
  // is with the family (sim/acting.mjs `actingFor`, 2026-09-28): with nobody grown there, the oldest child of seven or more
  // (owner: "The oldest child steps up"). A family taken in by its neighbours goes where they go, and decides none of it.
  const deciding = FAMILY_DECISIONS.includes(input.action);
  if (deciding) { const why = takenInRefusal(world, household); if (why) throw new Error(why); }
  const acting = deciding ? actingFor(world, household) : null;
  if (deciding && tooYoung(entity) && acting?.id !== entity.id) {
    const who = acting && world.entities[acting.id];
    throw new Error(`${entity.name} is too young to answer for the family.${who && who.id !== entity.id ? ` ${who.name} ${acting.how === 'child' ? 'is the oldest with the family, and answers for it' : 'answers for it'}.` : ''}`);
  }
  if (tooYoung(entity) && !['rename', 'rest', 'ask-rider', 'leave-rider'].includes(input.action) && !childAction(input) && !(deciding && acting?.id === entity.id)) throw new Error(tooYoungWhy(entity));
  // Somebody away from the family - on the road to the army, in town - does not decide for the family while somebody is with it
  // (interactions B1): the answer is whoever's there. With nobody with the family, whoever is away still may, as always.
  if (deciding && acting && acting.how !== 'away' && acting.id !== entity.id && !withTheFamily(world, household, entity) && !['serving', 'prisoner'].includes(entity.service?.status)) {
    throw new Error(`${entity.name} is not with the family. ${world.entities[acting.id].name} is, and answers for it.`);
  }
  // Somebody the family's little ones have called aside - talking with a child who has nothing to do, holding a crying baby -
  // is not given new work or sent anywhere until the child has something to do or the baby is down (sim/aside.mjs, owner
  // 2026-09-26: "this conversation stops the parent from doing their task until the kid is given a new task"). The family's
  // answers to the calls, the army and the road are not refused: they are the game's questions, and a journey lets them go.
  // Sitting with the children out of the weather is not one of these (sim/shelter.mjs): an order sends them, and somebody else comes in.
  if (asideRefuses(entity) && ASIDE_REFUSED.has(input.action)) throw new Error(asideWhy(entity, id => world.entities[id]?.given || world.entities[id]?.name || 'a child'));
  const mode = input.mode || orderMode(world, household, entity, input);
  // The student's main person (sim/family.mjs `mainPersonId`, docs/FAMILY_PANEL.md §11.3): one at a time, anybody of the
  // family who can act and is old enough to be sent - refused above, in the words every order gets. Choosing another recalls
  // nobody: whoever was main stays in the army or on their road; only who may be given the next order moves.
  if (input.action === 'set-main') { household.mainId = entity.id; return; }
  // The person's auto switch (sim/auto.mjs, docs/FAMILY_PANEL.md §11.7): theirs whether at home or in the ranks.
  // A child's own automation, which does not go on for ever (sim/childhood.mjs, owner 2026-09-26).
  if (input.action === 'set-auto' && input.auto) { const why = roadAutoRefusal(household, entity); if (why) throw new Error(why); }
  if (input.action === 'set-auto') { if (tooYoung(entity)) setChildAuto(world, household, entity, input.auto); else if (input.auto && input.chore !== undefined) giveJob(world, household, entity, input.chore, { beginTravel, modeAvailability }); else setAuto(world, household, entity, input.auto); return; }
  // Somebody who has joined the army, the garrison or the expedition is in one place until the family sends for them (sim/winter.mjs).
  // Asked for one of the family's own decisions, the refusal names who is with the family and answers for it (interactions B1).
  const answersInstead = () => { const who = acting && acting.id !== entity.id && world.entities[acting.id]; return who ? ` ${who.name} is with the family, and answers for it.` : ''; };
  if (entity.service?.status === 'serving' && !SERVING_ACTIONS.includes(input.action)) throw new Error(`${servingWhy(world, entity)}${deciding ? answersInstead() : ''}`);
  // A prisoner of the Mexican army (Fannin's men after Coleto, sim/fannin.mjs) can be given no order at all: he is not the
  // family's to send. Being sent for says its own words (sim/winter.mjs `recallRefusal`). Until 2026-09-25 nothing refused him.
  if (entity.service?.status === 'prisoner' && !['rename', 'winter-recall'].includes(input.action)) throw new Error(`${entity.name} is a prisoner of the Mexican army at ${world.map.sites[entity.service.siteId]?.name || 'Goliad'}, and can do nothing the family asks.${deciding ? answersInstead() : ''}`);
  // Somebody who went to a fight is in it until it is over, and comes back with the men (sim/battle-stage.mjs `heldByBattle`,
  // docs/BATTLES.md §2.6): no order sends them home from the line before the shooting starts.
  const held = heldByBattle(world, entity);
  if (held && input.action !== 'rename') throw new Error(held);
  // Lending a hand in Gonzales before the fight, with the flag or with the cannon (sim/town-scenes.mjs, `FIC-GONZ-412`).
  if (input.action === 'town-help') { helpTownScene(world, household, entity, String(input.scene || '')); return; }
  if (input.action === 'winter-recall') { recallFromService(world, household, entity, { beginTravel, modeWith }); return; }
  // The army's questions to a man with Houston (sim/camp.mjs): leaving after the word of Goliad, the fork of the road.
  if (input.action === 'houston-answer') { answerCampQuestion(world, household, entity, String(input.question || ''), String(input.answer || ''), { beginTravel, modeWith }); return; }
  // Asked inside the Alamo whether they will carry a letter out (sim/alamo.mjs).
  if (input.action === 'alamo-courier') { answerCourier(world, entity, input.answer); return; }
  // The family leaves for the east (sim/scrape.mjs): the household's own decision, given by its main person.
  if (input.action === 'flee') { flee(world, household, { take: input.take || {}, refuge: input.refuge, ...(input.route && { route: routeInput(input.route) }) }); return; }
  // Where the family goes on the road, and by which way (sim/flight-route.mjs): set, or changed, by its own main person.
  if (input.action === 'flight-route') { setRoute(world, household, routeInput(input.route || input)); return; }
  // Off the road for the timber while soldiers are coming (sim/pursuit.mjs): where horsemen will not follow a family.
  if (input.action === 'flight-timber') { makeForTimber(world, household); return; }
  // Or decides to stay and take what comes: its own answer, since silence now packs the wagon after a day (sim/auto.mjs).
  if (input.action === 'flight-stay') { stayHome(world, household); return; }
  // The road's questions (sim/road.mjs): the bogged wagon, the army close behind - the family's answer, given by anybody of it.
  if (input.action === 'road-answer') { answerRoad(world, household, input.option); return; }
  // Farm work is open to the whole family; the historical choice is the principal's.
  // Keeping that split explicit is the point: everyone can be sent to the field, but
  // the decision the story turns on still belongs to one named person.
  // Naming is the household's own, belongs to no one member of it, and is checked before
  // the "choose one of your family" rule below because renaming the *family* names nobody.
  if (input.action === 'rename') { rename(world, household, input); return; }
  // The errand to town carries its whole list in the one order (sim/errands.mjs), checked and planned by the server.
  // Somebody on auto given work that repeats and cannot be done yet takes it as their task, to wait for (sim/auto.mjs).
  if (input.action === 'chore') {
    try { beginChore(world, household, entity, input.chore, { beginTravel, modeAvailability }, mode, input.errand !== undefined ? { errand: input.errand, ...(input.mode && { errandMode: input.mode }), ...(input.town !== undefined && { errandTown: input.town }) } : {}); }
    catch (error) { if (waitForTask(world, household, entity, input.chore, mode, error)) return; throw error; }
    noteOrder(entity, input.chore, mode, {}, household);
    // A child given something to do lets go of the grown-up they were talking with, there and then (sim/childhood.mjs).
    released(world, entity);
    return;
  }
  // Survey, with the place the student chose on the family's own land (sim/survey.mjs). The server decides whether it can be.
  if (input.action === 'survey-plot') {
    const plot = { x: Number(input.x), y: Number(input.y) };
    const why = plotRefusal(world, household, plot);
    if (why) throw new Error(why);
    beginChore(world, household, entity, 'survey-plot', { beginTravel, modeAvailability }, DEFAULT_MODE, { plot });
    return;
  }
  // Felling at a place on the family's own land, chosen on the map (sim/felling.mjs) - the families nobody plays still choose it.
  // A student's *Fell trees* is an ordinary `chore` order since 2026-09-28, to the nearest timber, and one with no place here is
  // the same. Remembered for auto without the place: a feller on auto goes to the nearest timber left each time (sim/auto.mjs).
  if (input.action === 'fell-trees') {
    const placed = input.x !== undefined && input.y !== undefined;
    beginChore(world, household, entity, 'fell-trees', { beginTravel, modeAvailability }, DEFAULT_MODE, placed ? { ground: { x: Number(input.x), y: Number(input.y) } } : {});
    noteOrder(entity, 'fell-trees', DEFAULT_MODE, {}, household);
    return;
  }
  // Hunting a place on the family's own land, chosen on the map (sim/hunting.mjs). The server decides whether it can be.
  if (input.action === 'hunt-land') {
    beginChore(world, household, entity, 'hunt-land', { beginTravel, modeAvailability }, DEFAULT_MODE, { ground: { x: Number(input.x), y: Number(input.y) } });
    noteOrder(entity, 'hunt-land', DEFAULT_MODE, { ground: { x: Number(input.x), y: Number(input.y) } }, household);
    return;
  }
  // Clearing or fencing one of the family's plots, chosen on the map by a point inside it (sim/fields.mjs).
  if (input.action === 'clear-plot' || input.action === 'fence-plot') {
    const plot = plotAt(world, household, { x: Number(input.x), y: Number(input.y) });
    beginChore(world, household, entity, input.action, { beginTravel, modeAvailability }, DEFAULT_MODE, { plotId: plot?.id });
    // On auto, the plot and then the next nearest the house (owner, 2026-09-28; sim/auto.mjs `plotFor`).
    noteOrder(entity, input.action, DEFAULT_MODE, { plotId: plot?.id }, household);
    return;
  }
  // Planting with the crop chosen before anybody goes (owner, 2026-09-30: "i as a player could have corn growing for food as well
  // as cotton to sell"; docs/LAND_GRANTS.md §5.2): one plot, by a point inside it on the map, or every bare plot; corn or cotton
  // for them all, or `crops`, a crop for each plot by id (the neighbours' director). The crop a student chooses is the family's
  // own from then on, what a plot never sown is given by auto (sim/crops.mjs `cropOf`).
  if (input.action === 'plant-field') {
    const one = input.x !== undefined && input.y !== undefined;
    const plot = one ? plotAt(world, household, { x: Number(input.x), y: Number(input.y) }) : null;
    if (one && !plot) throw new Error('Choose one of your bare plots.');
    // The plot tapped is refused in its own words first: not cleared, or already in crop.
    { const why = plot && plotWorkRefusal(world, household, 'plant-field', plot, { entity }); if (why) throw new Error(why); }
    const crops = input.crops && typeof input.crops === 'object' ? Object.fromEntries(Object.entries(input.crops).filter(([, crop]) => Object.hasOwn(CROPS, crop))) : null;
    if (!crops && !Object.hasOwn(CROPS, String(input.crop))) throw new Error('Choose corn or cotton.');
    const extra = { ...(plot && { plots: [plot.id], strict: true }), ...(crops ? { plots: plot ? [plot.id] : Object.keys(crops), sow: crops } : { sow: input.crop }) };
    try { beginChore(world, household, entity, 'plant-field', { beginTravel, modeAvailability }, DEFAULT_MODE, extra); }
    catch (error) { if (waitForTask(world, household, entity, 'plant-field', DEFAULT_MODE, error)) return; throw error; }
    if (!crops && !household.absent) household.field = { ...(household.field || { state: 'bare', changedTick: 0 }), crop: input.crop };
    noteOrder(entity, 'plant-field', DEFAULT_MODE, {}, household);
    released(world, entity);
    return;
  }
  // Trading is a household's own business and any member standing there can do it. It is
  // deliberately not the principal's alone: the whole point is that a family without the
  // handy member can ask the neighbour who is actually present.
  if (input.action === 'offer') { makeOffer(world, householdId, entity, input); return; }
  // Help offered back between families (sim/neighbourly.mjs): whether to offer it, and whether to take it - any of the family.
  if (input.action === 'neighbour-answer') { answerNeighbour(world, household, entity, String(input.askId || ''), input.answer); return; }
  if (['accept-offer', 'decline-offer', 'withdraw-offer'].includes(input.action)) {
    respondToOffer(world, householdId, entity, input.action, input.offerId, input.reason);
    return;
  }
  // Talking to a rider belongs to whoever the rider actually met, which is very often not
  // the principal. That is the whole point of a messenger meeting a family rather than
  // delivering to a household: the person who was at the door is the person who heard it.
  if (input.action === 'ask-rider') { askRider(world, householdId, entity, input.lineId); return; }
  if (input.action === 'leave-rider') { leaveRider(world, householdId, entity); return; }
  // Work can stop and ask something. The answer belongs to whoever is doing the work,
  // not to the principal: it is a question about what this person in this wood should do
  // next, and the family member standing there is the one it was put to.
  if (input.action === 'answer-chore') { answerChore(world, household, entity, input.option); return; }
  // The sighting on a hunt taken up, and the shot aimed by the student (owner, 2026-10-02; sim/hunt-aim.mjs): the field opens on the
  // page with the server's own clock noted, and the trigger is judged here from where the sights were and when - never the page's word.
  if (input.action === 'aim-shot') { beginAim(world, household, entity, { now, calm: input.calm === true }); return; }
  if (input.action === 'fire-shot') { fireShot(world, household, entity, { t: Number(input.t), x: Number(input.x), y: Number(input.y), hold: input.hold === true, now }); return; }
  if (input.action === 'stop-chore') {
    if (!entity.chore) throw new Error('Nothing to call off.');
    // Called home from a neighbour's raising: what they put in is still owed to both stories.
    if (entity.chore.hostHouseholdId && entity.chore.spells > 0) recordHelpDone(world, household, entity, world.households[entity.chore.hostHouseholdId], entity.chore.spells);
    // Called in from the felling: the trees already down are still said, and where their logs lie (sim/felling.mjs).
    // A builder felling for the house the same (owner, 2026-10-09; sim/chores.mjs `houseLogs`).
    if (entity.chore.id === 'fell-trees' || entity.chore.forLogs === 'fell') recordFelling(world, household, entity);
    entity.chore = null; entity.task = 'rest';
    record(world, 'assignment', { actorId: entity.id, householdId, text: `${entity.name} left off the work.` });
    return;
  }
  // The historical calls are answered by whichever parent or grown child the family sends
  // (docs/FAMILY_CREATION.md step 4). Each handler checks who may answer; travelling, the
  // yard and resting are the main person's (`mainPersonId`: the student's choice, the principal until one is made).
  const answering = ['go-upriver', 'stay-in-town', 'go-see', 'stay-home', 'help', 'stay', 'turn-out', 'stay-put', 'send-for', 'detachment-go', 'detachment-stay', 'army-answer', 'join-army', ...SUPPLY_ANSWERS, ...HOME_ANSWERS, ...MUSTER_ANSWERS].includes(input.action);
  if (!answering && entity.id !== mainPersonId(world, household)) throw new Error('Only your main person can be asked that. Choose them with the star on their row.');
  if (['go-upriver', 'stay-in-town'].includes(input.action)) {
    // Going upriver abandons whatever work was in hand, for the same reason answering
    // the first call does: a chore left merely frozen resumes wherever the journey ends.
    if (entity.chore) abandonChore(world, world.households[householdId], entity);
    handleMarch(world, householdId, entity, input.action, { beginTravel, travelRefusal }, mode);
  }
  else if (['go-see', 'stay-home'].includes(input.action)) {
    // A rumor's question, answered the same way the neighbour's call is: going costs the
    // afternoon's work for the same reason.
    if (entity.chore) abandonChore(world, world.households[householdId], entity);
    handleRumor(world, householdId, entity, input.action, { beginTravel, travelRefusal }, mode);
  }
  else if (['detachment-go', 'detachment-stay'].includes(input.action)) {
    // Whether a volunteer goes ahead with Bowie and Fannin (sim/army.mjs, docs/COLONIES.md §6i). The risk is hidden.
    answerDetachment(world, householdId, entity, input.action === 'detachment-go');
  }
  else if (input.action === 'army-answer') {
    // The army's November questions (sim/army.mjs `ARMY_QUESTIONS`, docs/COLONIES.md §6k): storm, pledge, the Grass Fight.
    answerQuestion(world, householdId, entity, String(input.question || ''), input.answer === 'yes', { beginTravel });
  }
  else if (MUSTER_ANSWERS.includes(input.action)) {
    // The muster (owner, 2026-10-06; sim/muster.mjs): whether he joins the army, stays in Gonzales as a volunteer, or comes home.
    if (entity.chore && input.action !== 'muster-stay') abandonChore(world, household, entity);
    answerMuster(world, householdId, entity, input.action, { beginTravel });
  }
  else if (input.action === 'join-army') {
    // A volunteer who stayed in Gonzales goes after the army while it is in the field (sim/muster.mjs `joinArmyLater`).
    if (entity.chore) abandonChore(world, household, entity);
    joinArmyLater(world, household, entity);
  }
  else if (input.action === 'send-for' && !world.army?.members?.includes(entity.id) && atWar(world, entity)) {
    // A volunteer away at the war before there is an army, or not in it - at the gathering in Gonzales, in its camp - is sent for
    // the same way, and starts home on what he came with (owner, 2026-10-05; sim/militia.mjs `walkHome`). Any of the family.
    const why = homeRefusal(world, household, entity);
    if (why) throw new Error(why);
    walkHome(world, household, entity, { beginTravel, why: `The family sent for ${entity.name}, and he left the volunteers and started home.` });
  }
  else if (input.action === 'send-for') {
    // A family sends for its own volunteer, and they leave the army where it stands and start
    // home (sim/army.mjs, docs/COLONIES.md §5.5). Always allowed while the class runs: what it
    // costs is the part they would have taken, not a refusal.
    const why = callHomeRefusal(world, householdId, entity);
    if (why) throw new Error(why);
    callHome(world, householdId, entity, { beginTravel });
  }
  else if (HOME_ANSWERS.includes(input.action)) {
    // What the family is asked at home (sim/home-asks.mjs). An answer that sends somebody begins the work the list has, by the
    // quickest way that can, and he leaves what he was doing for it, as for a call to arms.
    const chore = homeAnswerChore(world, householdId, entity, input.action);
    if (chore) {
      if (entity.chore) abandonChore(world, household, entity);
      beginChore(world, household, entity, chore, { beginTravel, modeAvailability }, input.mode || orderMode(world, household, entity, { action: 'chore', chore }));
    }
    answerHomeAsk(world, householdId, entity, input.action);
  }
  else if (SUPPLY_ANSWERS.includes(input.action)) {
    // What the army before Béxar asks for (sim/supplies.mjs): sent from home by whoever answers, so nobody's work is broken off.
    answerSupply(world, householdId, entity, input.action);
  }
  else if (['turn-out', 'stay-put'].includes(input.action)) {
    // A far settlement's call (sim/calls.mjs): turning out costs the afternoon's work, as every call does.
    if (input.action === 'turn-out' && entity.chore) abandonChore(world, world.households[householdId], entity);
    // With the days of food he carries, chosen on the going popup (owner, 2026-10-05; sim/militia.mjs `takePack`): the smallest
    // when an order names none - a family nobody plays, a page from before.
    const days = Number(input.packDays) || DEFAULT_PACK_DAYS;
    if (!PACK_DAYS.includes(days)) throw new Error('Choose three, seven or fourteen days of food.');
    const pack = { refusal: (w, household, person) => packOptions(w, household, person).find(one => one.days === days)?.why || null,
      take: (w, household, person, { rounds }) => packWords(w, household, person, takePack(w, household, person, days, { rounds })) };
    handleCall(world, householdId, entity, input.action, { beginTravel, travelRefusal, pack }, mode);
  }
  else if (['help', 'stay'].includes(input.action)) {
    // Answering the call costs the afternoon's work. Leaving the chore merely frozen
    // meant it resumed wherever the journey ended - hoeing rows at Gonzales, and then
    // walking "back to the yard" straight across the map without travelling.
    if (entity.chore) abandonChore(world, world.households[householdId], entity);
    handleChoice(world, householdId, entity, input.action, { beginTravel, travelRefusal }, mode);
  }
  else if (input.action === 'travel') beginTravel(world, entity, input.destination, null, 'visit', mode);
  else if (['work', 'rest'].includes(input.action)) {
    if (entity.travel) throw new Error('Still on the road.');
    if (entity.chore) throw new Error('Call off the work first.');
    entity.task = input.action;
    record(world, 'assignment', { actorId: entity.id, householdId, text: `${entity.name} will ${input.action}.` });
  } else throw new Error('Action unavailable');
}
/**
 * The errand popup's facts for one of this family (sim/errands.mjs, docs/TOWNS.md §4b): what the family's own town deals in
 * today, the family's stock, and - for a list - whether it can be sent, the load and how the person would go. Fetched when the
 * popup opens and as the list changes, never on the tick. `shut` is why nobody can be sent at all right now, in the server's
 * words: the person's own refusal. Only the family's own person, and only its own town.
 */
export function errandFor(world, householdId, entityId, list = null, mode = null) {
  const household = world.households[householdId], entity = world.entities[entityId];
  if (!household || !entity || entity.householdId !== householdId || entity.kind !== 'person') throw new Error('Choose one of your family.');
  const open = choreAvailability(world, household, entity, 'visit-shop');
  const shut = open.can ? null : open.why;
  return {
    person: { id: entity.id, name: entity.name }, ...errandOffers(world, household, entity), ...(shut && { shut }),
    ...(Array.isArray(list) && list.length && { quote: errandQuote(world, household, entity, list, { modeAvailability, mode }) }),
  };
}
/** The answer to a call that puts somebody on a road, and where it goes (sim/directors.mjs, sim/calls.mjs). */
const CALL_ROADS = Object.freeze({ help: 'gonzales', 'go-see': 'gonzales', 'go-upriver': CAMP_SITE });
/** The food a person carries to Gonzales when they answer the call to help (sim/directors.mjs `handleChoice`). */
const HELP_FOOD = 2;
/**
 * The journey an order would start, or null when it starts none from where the person stands (owner, 2026-09-24; sim/going.mjs):
 * a journey to a place (`travel`), the answer to a call that goes somewhere, or work with a road in it (sim/chores.mjs
 * `choreJourney`). `to` is where; the rest is what the ways must answer (the food carried, the one way logs come home by).
 */
export function journeyOf(world, household, entity, input) {
  if (!household || !entity || entity.kind !== 'person') return null;
  if (input?.action === 'chore') return choreJourney(world, household, entity, input.chore);
  const to = input?.action === 'travel' ? input.destination
    : input?.action === 'turn-out' ? world.calls?.[household.id]?.gather
    : CALL_ROADS[input?.action] || null;
  if (!to || !world.map.sites[to] || entity.location?.siteId === to) return null;
  return { to, place: world.map.sites[to].name, ...(input.action === 'help' && { load: HELP_FOOD }) };
}
/** The way an order with none goes: the quickest that can make its journey, and on foot when it makes none (sim/going.mjs). */
export function orderMode(world, household, entity, input) {
  const journey = journeyOf(world, household, entity, input);
  return (journey && quickestWay(world, entity, journey, modeAvailability)) || DEFAULT_MODE;
}
/** What the chooser says the person is going to do, in the family's words. */
function journeyWords(world, household, entity, input, journey) {
  const place = (journey.place || 'there').replace(/^The /, 'the ');
  if (input.action === 'chore') return `${CHORES[input.chore].name}${journey.place ? `: to ${place}` : ''}.`;
  if (input.action === 'help') return `To carry ${HELP_FOOD} food to Gonzales.`;
  if (input.action === 'go-see') return 'To Gonzales, to see whether it is true.';
  if (input.action === 'go-upriver') return `Upriver with the men, to ${place}.`;
  if (input.action === 'turn-out') return `With the volunteers, to ${place}.`;
  return journey.to === household.homeSiteId ? 'Home to the family\'s own land.' : `To ${place}.`;
}
/** The jobs somebody of this family may be kept at on auto (sim/auto.mjs `autoJobs`): asked for when the page asks which, never on the tick. */
export function autoJobsFor(world, householdId, entityId) {
  const household = world.households[householdId], entity = world.entities[entityId];
  if (!household || !entity || entity.householdId !== householdId) throw new Error('Choose one of your family.');
  return { person: { id: entity.id, name: entity.given || entity.name }, jobs: autoJobs(world, household, entity) };
}
/**
 * The chooser's facts for one order (owner, 2026-09-24: "when sending someone to travel, the game should ask how they'll
 * travel"): every way of going for its journey, quickest first, with the server's facts and, for any that cannot go, why in
 * the holder's own name; `quickest`, which the page marks and chooses; `shut`, why the order itself cannot be given now (the
 * work's own refusal). `journey` is null when the order starts no journey from here, and the page then
 * sends it as it is. Only the family's own person. Fetched when the chooser opens and whenever the family's beasts move, never
 * on the tick (`GET /api/ways`).
 */
export function goingFor(world, householdId, entityId, input) {
  const household = world.households[householdId], entity = world.entities[entityId];
  if (!household || !entity || entity.householdId !== householdId || entity.kind !== 'person') throw new Error('Choose one of your family.');
  const order = { ...(input || {}), entityId };
  const person = { id: entity.id, name: entity.name };
  const journey = journeyOf(world, household, entity, order);
  if (!journey) return { person, journey: null };
  const ways = waysFor(world, entity, journey, modeAvailability);
  const own = order.action === 'chore' ? choreAvailability(world, household, entity, order.chore) : { can: true };
  const shut = (own.can ? null : own.why) || (entity.travel ? 'Still on the road.' : null);
  // One way that can go, and nothing shutting the order (owner, 2026-09-25: "When a journey has only one possible way, skip the
  // 'how will they go?' chooser"): the page sends it that way without asking. The order still carries the way, and the server
  // still checks it where the journey begins. None that can go is still asked, so the refusal is read on the chooser.
  const open = ways.filter(way => way.can);
  // Going to the war, how many days of food he carries out of the store (owner, 2026-10-05: "the going popup asks how many days of
  // food (3 / 7 / 14), taken from the home store"; sim/militia.mjs `packOptions`): asked on the same popup, so it is never skipped.
  const rations = order.action === 'turn-out' ? { options: packOptions(world, household, entity), chosen: DEFAULT_PACK_DAYS } : null;
  return {
    person, journey: { to: journey.to, place: journey.place, says: journeyWords(world, household, entity, order, journey), ...(journey.only && { only: journey.only }) },
    ways: shownWays(ways), quickest: quickestOf(ways), ...(shut && { shut }), ...(!shut && open.length === 1 && !rations && { oneWay: open[0].id }),
    ...(rations && { rations }),
  };
}
// The map is public geography and never changes during a class, so it is fetched once
// rather than repeated in every snapshot. Shaded relief alone was three quarters of a
// student's payload; at thirty clients that is megabytes a second of unchanging ground.
export const projectMap = world => structuredClone(mapForPage(world.map));
/**
 * Who a family is: the answer to the question the first person to play this asked.
 *
 * Fetched rather than sent every tick. It is about four hundred and fifty bytes and it
 * changes only when somebody in the household renames somebody, which is the same shape as
 * the map and the chore catalogue - and the same lesson this project has now learned three
 * times: a thing that does not change does not belong on a channel that fires every tick.
 */
export const projectFamily = (world, householdId) => {
  const household = world.households[householdId];
  // The family's means beside its roll (sim/means.mjs): what the second die gave, in the server's words.
  const means = household && meansProjection(world, household);
  // Where the family has come from and who it is (sim/starts.mjs): said on the card before the dice, in a class that deals starts.
  const start = household && startProjection(world, household);
  // `meansDie`: this class throws the second die with the first, so the page draws two before the roll as well as after.
  return household ? structuredClone({ ...familyProjection(world, household), ...(world.meansRoll && { meansDie: true }), ...(means && { means }), ...(start && { start }) }) : null;
};
/**
 * The household as its family sees it, with its main person resolved (sim/family.mjs `mainPersonId`). `mainId` is sent
 * only when the main person is not the principal: absent means the principal, the correct empty value, so a class that has
 * chosen nobody sends nothing new - the per-tick payload was one byte under its budget (tests/family.test.mjs).
 */
function projectHousehold(world, household) {
  // The farm as the family knows it: burned while nobody of it could see, it is still standing on its page (sim/scrape.mjs).
  const shown = { ...householdAsKnown(household) };
  delete shown.mainId;
  const main = mainPersonId(world, household);
  // Who is with the family and answers its own decisions (sim/acting.mjs `actingFor`): sent only when it is not the main person,
  // and `steppedUp` when it is the oldest child - absent is the main person, so a family whose main person is at home sends nothing
  // new. Taken in by neighbours, whose family it is with, by name (`takenIn`).
  // Only while the family has a flight to decide: nothing else on the page reads it, and the per-tick channel is budgeted.
  const acting = household.flight ? actingFor(world, household) : null;
  const taken = household.takenIn && world.households[household.takenIn.by];
  delete shown.takenIn;
  // The lone parent's path is sent as the page draws it (sim/courtship.mjs `courtshipView`), never as stored: the stored record
  // carries the new parent's hidden stats, rolled at the press.
  delete shown.courtship;
  // The family's start is on the family book (`projectFamily`, fetched), not the tick: it never changes.
  delete shown.heritage;
  // What the story has already said of the family's hunger (sim/hunger.mjs): the server's bookkeeping; the rows carry the stage.
  delete shown.hungerTold;
  // Nor its bookkeeping of the first days (`firstDays` at the top of the view is what the page reads), nor an old save's guided start.
  delete shown.firstDays; delete shown.lesson;
  delete shown.handoverFed;
  // The teacher's Remove (server/app.mjs `remove-student`): a mark for the seats, gone as soon as anybody plays the family.
  delete shown.unseated;
  // The herd's month of minding (sim/stock.mjs): the server's log; the page gets what it draws and tells (`ranch`).
  delete shown.herdCare;
  const ranch = ranchShown(world, household);
  return { ...shown, ...(main !== household.principalId && { mainId: main }), ...(ranch && { ranch }),
    ...(acting && acting.id !== main && { actingId: acting.id }), ...(acting?.how === 'child' && { steppedUp: true }),
    ...(taken && { takenIn: { householdId: taken.id, name: householdName(world, taken), ids: [...household.takenIn.ids] } }),
    // The family's food as a gauge (sim/hunger.mjs `larderShown`): days it lasts at today's eating, and the worst stage among them.
    ...(household.played && larderShown(world, household)) };
}
/**
 * Who of the family could nurse this very sick person right now, each with the work that would do it: nursing at home, or halting
 * the family a day to nurse on the road east (sim/disease.mjs `nurse-home`, sim/road.mjs `tend-sick`). Asked of the one rule every
 * work is asked of (`choreAvailability`), so a person called aside, sick themself, too young or away is not offered.
 */
function nursesFor(world, household, sick) {
  const chore = ['fled', 'refuged'].includes(household.flight?.status) ? 'tend-sick' : 'nurse-home';
  return household.members.map(id => world.entities[id])
    .filter(one => one && one.id !== sick.id && one.kind === 'person' && choreAvailability(world, household, one, chore).can)
    .map(one => ({ id: one.id, name: one.name, chore }));
}
/**
 * A person's work as their family sees it: the question it has stopped on, with what is open now. What the work holds
 * (`with`, sim/keeping.mjs) and an errand's list (`errand`, sim/errands.mjs) are the server's bookkeeping - the family chose
 * the list and reads who has what in the refusals - and stay off the per-tick channel, whose size is budgeted.
 */
function choreShown(world, household, e) {
  if (!e.chore) return e.chore;
  // A child's day of play (`allDay`, sim/child-day.mjs) is the server's clock: the row says what they are doing, not until when.
  const { with: held, shares, errand, allDay, ...shown } = e.chore;
  return e.chore.ask ? { ...shown, ask: askProjection(world, household, e) } : (held || shares || errand || allDay ? shown : e.chore);
}
export function projectWorld(world, householdId, role, { includeMap = true, copy = true } = {}) {
  const household = world.households[householdId];
  // The last few a family can see, not every one it has ever seen.
  //
  // This used to be the whole history, resent on every tick for the length of a class, and
  // it is the only genuinely unbounded thing on this channel - a busy family's log grows
  // all afternoon and none of it changes. The journal shows twelve and the screen-reader
  // log the same, so this is the visible record with room to spare. The household's own
  // event list in `world` is untouched, which is what the epilogue is built from
  // (VISION.md §20) and what a save carries.
  //
  // Read from the newest back until there are enough, rather than filtering the whole history: a class has thirty thousand
  // events by the spring, and this runs for every page on every commit and for every automatic family that thinks
  // (docs/PERFORMANCE_SERVER.md). The same events in the same order as filtering all of them and keeping the last few.
  const visibleEvents = [], saidBefore = new Map();
  for (let index = world.events.length - 1; index >= 0 && visibleEvents.length < PROJECTED_EVENTS; index--) {
    const e = world.events[index];
    // A sealed event - glory, today - belongs to the family's story and is revealed only at
    // the end of the game. It is dropped before the slice, so it cannot even displace a line.
    if (e.visibility === 'sealed') continue;
    // The family's little ones' comings and goings (sim/childhood.mjs, sim/babies.mjs): kept in the family's story, but not sent in
    // this window, where a child going to a parent all afternoon would push out the news a family must read. The rows and the
    // bubbles say them as they happen.
    if (e.ambient) continue;
    // Nor its day's round - who set out, went to work alongside, finished and came home (importance 1; the game review, 2026-12-28):
    // a family writes some forty such lines a day, and they pushed out the sale, the sickness and the harvest. The rows show them.
    if (householdId && role !== 'host' && e.importance < 2) continue;
    if (householdId && e.householdId === householdId) {
      // A line said again is sent once, the newest, with how often it has been said (`times`): a hunter who turned down twelve shots
      // filled the whole window with two lines.
      const again = saidBefore.get(e.text);
      if (again) { again.times += 1; continue; }
      saidBefore.set(e.text, { times: 1 });
      visibleEvents.push(e);
    } else if (role === 'host' && e.visibility === 'public') visibleEvents.push(e);
  }
  visibleEvents.reverse();
  const knownIds = new Set(visibleEvents.map(e => e.id));
  const events = visibleEvents.map(e => ({ id: e.id, type: e.type, minute: e.minute, text: e.text, ...(saidBefore.get(e.text)?.times > 1 && { times: saidBefore.get(e.text).times }), actorId: e.actorId, householdId: e.householdId, causes: e.causes.filter(id => knownIds.has(id)) }));
  const cue = household && role !== 'host' ? houseCue(world, household) : null;
  const entities = Object.values(world.entities).filter(e => e.householdId === householdId && householdId).map(e => ({ id: e.id, name: e.name, ...(e.given && { given: e.given }), kind: e.kind, householdId: e.householdId, depth: e.depth, principal: e.principal, ...(e.kind === 'person' && seenAs(e, world)), ...(Number.isFinite(e.age) && { age: e.age }), ...seenTravel(world, e), health: e.health, task: e.task, skills: e.skills, ...(e.kind === 'person' && (world.households[e.householdId]?.herd || world.households[e.householdId]?.stock) && { hand: herdingOf(e), ...(e.herding && { rangeDays: e.herding.days }) }), chore: choreShown(world, household, e), condition: e.condition, species: e.species, laden: e.laden, ...(e.cart && { cart: true }), ...((e.carreta || e.style === 'carreta') && { carreta: true }), borrowedBy: e.borrowedBy, ...(e.marks && { marks: e.marks }), ...(e.service && { service: { kind: e.service.kind, status: e.service.status, siteId: e.service.siteId, ...(e.service.acres && { acres: e.service.acres }), ...(e.service.besieged && { besieged: true }), ...(Number.isFinite(e.service.fellAt) && e.service.fellAt <= world.minute && { seenFall: true }), ...(Number.isFinite(e.service.offMap) && { offMap: true }), ...(e.service.riding && { riding: true }), ...(['coming', 'open'].includes(e.service.courier) && { courier: e.service.courier }), ...(e.service.drilled && { drilled: e.service.drilled }), ...(e.service.bound && { bound: true }), ...(e.service.leave === 'open' && { leave: 'open' }), ...(e.service.road === 'open' && { road: 'open' }), ...(e.service.down && { down: true }), ...(e.service.kind === 'matamoros' && (e.service.fight || e.service.fate) && e.service.status === 'serving' && { unreachable: recallRefusal(e, world) }) } }), ...(e.voted && { voted: true }), ...(e.kind === 'person' && heldByBattle(world, e) && { held: heldByBattle(world, e) }), ...(e.kind === 'person' && lyingOnField(world, e) && { fallen: true }), ...(e.auto && { auto: true, autoTask: autoShown(world, world.households[e.householdId], e) }), ...(e.order && !e.auto && { keeps: e.order.chore }), ...(e.kind === 'person' && decisionPressing(world, e.id) && { pressing: true }),
    // How many real milliseconds their soonest open question has left before it lapses (sim/decision-budget.mjs), for the
    // countdown on the "!" (docs/audits/2026-09-28-design.md S33). Absent when nothing is spending, the correct empty value.
    ...(() => { const left = e.kind === 'person' ? decisionLeft(world, e.id) : null; return left === null ? {} : { decisionLeftMs: left }; })(),
    // Which way somebody a rider has reined in for is turned, and whether they are the one talking (sim/encounters.mjs
    // `listeningOf`): the other half of the rider's own `facing`/`speaking`, so the page can draw the delivered speaking
    // and listening poses. Absent for everybody not in an open meeting, which is the correct empty value and why no save
    // version moved. It carries no word of what is being said.
    ...(e.kind === 'person' ? listeningOf(world, e) || {} : {}),
    // The family's little ones and what they are doing to it (sim/childhood.mjs, sim/babies.mjs): the line the row says, and what
    // the map draws - a child talking and with whom, a grown-up called aside, a baby's state and who carries it. Never a child's
    // obedience and never how long their automation has left.
    ...(e.kind === 'person' && household ? littleOnes(world, household, e) : {}),
    // The points walked about the family's own land this tick, round its trees (sim/land-paths.mjs): the page draws them along these.
    ...(() => { const walked = walkedShown(world, e); return walked ? { walked } : {}; })(),
    // The sickness in words (sim/disease.mjs): the row's line, very sick for the "!", the warning for work, and who has had the
    // measles for the card. Never a chance or a weight.
    ...(e.kind === 'person' ? sicknessShown(world, e) : {}),
    // Hungry, weak or starving (sim/hunger.mjs): the stage the row is coloured by, and while a starving person's minute runs, its
    // real time left for the "!". Absent while fed.
    ...(e.kind === 'person' ? hungerShown(world, e) : {}),
    // Away at the war (sim/militia.mjs): days of food in his pack, his powder and ball, his shelter. Absent for everybody else.
    ...(e.kind === 'person' ? militiaShown(world, e) : {}),
    // Clothes that want washing (owner, 2026-10-03; sim/housework.mjs): the flies drawn over them. Absent while clean.
    ...(e.kind === 'person' ? washShown(world, e) : {}),
    // The house's work wanting doing, on the one idle person who may begin it (owner, 2026-10-04, "Prompt the student";
    // sim/housework.mjs `houseCue`): 'keep-house' or 'wash-clothes', drawn as a cue on the portrait and the icon. Absent otherwise.
    ...(cue?.personId === e.id && { cue: cue.work }),
    // Somebody very sick: who of the family could nurse them now (design audit S34, 2026-09-28), which the sick person's "!" opens.
    ...(e.kind === 'person' && e.health?.grave && household && { nurses: nursesFor(world, household, e) }),
    // Somebody of the family who died of a sickness is told in one plain sentence and not drawn (the owner, 2026-09-27): sent with
    // no place, as somebody away is, so the page has nothing to draw them at and nothing to decide.
    ...(e.kind === 'person' && diedQuietly(e) && { location: null }),
    // Away with the family at the neighbours' farms (sim/courtship.mjs): sent with no place, as somebody away on the road is, so
    // the family's own map draws them nowhere until they are home.
    ...(e.visiting && { visiting: true, location: null }),
  }));
  // What each person could be asked to do, with the reason for anything refused, is
  // computed on the server. The client must never decide for itself what is possible:
  // that is the same rule as fog of war, applied to a control instead of a fact.
  // Anyone else standing where one of this household's people is standing. Filtered on
  // the server, at the level of detail that being in the same place would give you.
  //
  // The Host is not a family and has no fog (owner, 2026-09-16): everybody in the class, where they truly are, at the level of
  // detail a map needs and no more (sim/overview.mjs). A student's `others` is exactly what it always was.
  const overview = role === 'host' ? hostOverview(world) : null;
  const others = overview ? overview.everyone : observedBy(world, householdId);
  // How many logs lie out is asked of every person's work list; counted once for the family here.
  const logsOut = household ? logsLeftOut(world, household) : 0;
  // Somebody on auto may also be given refused work that repeats, to wait for (sim/auto.mjs `waitingWork`, owner 2026-09-25).
  const work = household ? Object.fromEntries(household.members.map(id => [id, waitingWork(world.entities[id], choresFor(world, household, world.entities[id], logsOut), household)])) : {};
  // What the family is short of for the work refused for want of a thing it could get (sim/wants.mjs, owner 2026-09-30, "Every
  // gettable lack"): lifted off every entry onto the household once, and only while it is short of something.
  const wants = household ? liftWants(world, household, work) : null;
  // Which ways each person could set out, on the same rule as the work: a permission, so
  // it is decided here and never guessed at by the client.
  // What the family has made of this land, and what state it is in. The renderer draws
  // the field at the size this says and the fence only when there is one to draw.
  // As the family knows it (sim/scrape.mjs `householdAsKnown`): a farm the Mexican army's foragers burned while nobody of the
  // family could see is drawn as they left it until the smoke or the word reaches them.
  const known = household && householdAsKnown(household);
  const land = household ? { ...improvementProjection(known), ...shelterProjection(known), ...houseProjection(world, known), ...grantProjection(world, known), ...siteProjection(world, known), ...plotProjection(world, known), ...landPathsProjection(world, known), crops: cropSummary(world, known), ...logsProjection(world, known, logsOut), interior: interiorProjection(known), ...gardenProjection(world, household), ...(known.tent && { tent: tentPoint(world, household) }), ...yardProjection(world, household) } : null;
  // What is in the wagon, and whether it can still be repacked. The catalogue comes once, from /api/chores.
  const wagon = household ? wagonProjection(world, household) : null;

  const travelModes = household ? Object.fromEntries(household.members.map(id => [id, travelModesFor(world, world.entities[id])])) : {};
  const toolCondition = household ? Object.fromEntries(Object.entries(known.tools || {}).map(([tool, wear]) => [tool, { wear, state: toolState(wear) }])) : {};
  const offers = offersFor(world, householdId);
  const encounter = encounterProjection(world, householdId, role);
  const armies = armiesSeen(world, householdId, role);
  // The "First days" checklist, for a student's own family and nobody else's (sim/first-days.mjs): the ids, which are done and the one
  // to point at. It locks nothing. Absent once the list is finished, the family has left home or the first period is over.
  const firstDays = household && role !== 'host' ? firstDaysProjection(world, household) : null;
  const view = { tick: world.tick, minute: world.minute, status: world.status, role, householdId, ...(includeMap && { map: mapForPage(world.map) }), household: household && { ...projectHousehold(world, household), ...wants }, entities, others, offers, encounter, events, work, travelModes, land, wagon, toolCondition, reports: reportsFor(world, role === 'host' ? 'public' : householdId), ...directorProjection(world, householdId, role, { seen: (others || []).map(other => other.id) }),
    // The weather, region by region (sim/weather.mjs, docs/WEATHER.md): what kind of day it is in each of the three
    // countries, how high their rivers are running, and where the wind is from. The page draws it and says nothing
    // (owner, 2026-09-20: "Players should see the weather. If implemented correctly, no text should be required"), so the
    // whole map goes to every page - the Host looks at all three countries at once, and a student's family may be in any.
    weather: weatherOn(world),
    ...(firstDays && { firstDays }),
    // Gonzales in the days before the fight (sim/town-scenes.mjs): what the town is doing and saying now, sent only while
    // one of this family is standing where it can be seen, and to the Host. Absent otherwise, which is also a class saved
    // before it existed.
    ...townScenesView(world, householdId, role),
    // The lone parent's path (sim/courtship.mjs): the ability while it is offered, and the scenes while the family's student has
    // not walked them. The family's own page only: never the Host's, never another family's.
    ...courtshipView(world, householdId, role),
    // The family's neighbours, the help offered back and room kept in a wagon (sim/neighbourly.mjs). Absent for the Host and for a
    // family with none of it.
    ...neighbourlyView(world, householdId, role),
    // What the family's own children and babies are saying, over them, for its own page only (sim/childhood.mjs, sim/babies.mjs).
    ...(() => { if (!household || role === 'host') return {}; const lines = [...talkLines(world, household), ...babyLines(world, household), ...remarkLines(world, household)]; return lines.length ? { familyTalk: { lines } } : {}; })(),
    // The army, once there is one: where it is, how many went, and which of them are this family's (sim/army.mjs).
    ...(world.army && householdId ? { army: armyProjection(world, householdId) } : {}),
    // The armies standing in the country, as far as this page may know of them (sim/armies.mjs): the page draws their camps
    // and the Mexican columns, so a man who joins an army is not alone in the middle of nowhere (owner, 2026-09-17).
    ...(armies.length && { armies }),
    // The famous people on the map between their battles, where this page could see them (sim/famous.mjs, docs/BATTLES.md
    // §2c): drawn with their names. Absent when there is nobody to see, which is also a class saved before they were followed.
    ...(() => { const famous = famousSeen(world, householdId, role); return famous.length ? { famous } : {}; })(),
    // Smoke over a burning town or farm, where this page could see it (sim/advance.mjs `firesSeen`): the Host all of it, a
    // family what its own people are near enough to see. Absent when there is none, which is also every class before.
    ...(() => { const fires = firesSeen(world, householdId, role); return fires.length ? { fires } : {}; })(),
    ...(() => { const burnedTowns = burnedTownsFor(world, householdId, role); return burnedTowns.length ? { burnedTowns } : {}; })(),
    // The family's flight east, once it has been told to go (sim/scrape.mjs).
    // With, while the order to leave stands unanswered, the real milliseconds left before the family is packed off by silence
    // (its three real minutes, owner 2026-09-29; sim/auto.mjs `flightLeftMs`), for the countdown on the "!"
    // (docs/audits/2026-09-28-design.md S33).
    ...(household?.flight ? { flight: { ...flightProjection(world, household), ...(() => { const left = flightLeftMs(world, household); return left === null ? {} : { leftMs: left, ifUnanswered: FLIGHT_IF_UNANSWERED }; })() } } : {}),
    // Before its order, a family that has heard of the Alamo's fall or the Mexican army's advance may go now, at a cost (owner,
    // 2026-09-29, D9 (b); sim/early-word.mjs): its card, beside the flight it has not got. From its own knowledge only.
    ...(household && !household.flight && role !== 'host' ? (() => { const early = earlyProjection(world, household); return early ? { early } : {}; })() : {}),
    // Every family's land as it truly stands, and where the army is, for the Host's map only (sim/overview.mjs).
    ...(overview && { overview: { lands: overview.lands, ...(overview.army && { army: overview.army }) } }),
    // The Host's live page (sim/host.mjs): the class in words, the Rumor Mill and the spotlight. Never a student's.
    ...(role === 'host' && { live: hostLiveProjection(world) }),
    // Every family's chase on the Scrape, for the Host's map (sim/pursuit.mjs): the family's own is on its flight. Absent when
    // there is none, which is also every class saved before.
    ...(() => { if (role !== 'host') return {}; const chases = chasesForHost(world); return chases.length ? { chases } : {}; })(),
    // The end of the game, and only once it has ended: each family's coin and glory revealed, and the
    // Host's closing view (sim/ending.mjs, docs/MONEY_AND_GLORY.md steps 4-5).
    ...endingProjection(world, householdId, role),
    // Whether this class began with the families arriving, which is what a family knows of a
    // neighbour's land it has not been to see: at dawn on the 28th nobody had a house. Land it has
    // seen since is in `household.seenLand`, as it stood then (sim/houses.mjs, `noteLandSeen`).
    ...(world.director?.arrival && { arrivalClass: true }) };
  // A copy, so that nothing holding a view can change the world through it. `copy: false` is for a caller that only
  // serialises the view at once (server/app.mjs `view`), where the copy was a sixth of the projection's time and changes
  // not one byte of the text (docs/PERFORMANCE_SERVER.md; tests/save-text.test.mjs).
  // Ambient life (sim/ambient.mjs, docs/AMBIENT.md; owner, 2026-09-28): what everybody idle this page is sent is doing, put on
  // each of them as `amb`, the camps' men and the crowd at a refuge, and this tick's few words between neighbours - read from
  // the view just built, so nothing is drawn busy that this page could not already see. A picture only: never stored, never read.
  const ambient = ambientFor(world, householdId, role, view);
  if (ambient) view.ambient = ambient;
  // What the family's volunteer overheard in the camp this tick (owner, 2026-10-05; sim/militia.mjs `overhear`), said over two of the
  // volunteers' camp's men drawn on this page - the family's own page only. Elsewhere (the army's camp, Victoria) the journal has it.
  // ceiling: only where the volunteers' camp at Gonzales is drawn; the army's camp men (sim/ambient.mjs `campAmbient`) are the way out.
  // In an army's camp it is two of the camp's own men drawn by the page (sim/ambient.mjs `campAmbient`), as the camp's talk is.
  if (role !== 'host' && householdId && world.overheard?.[householdId]) {
    const speakers = view.townScenes ? ['gz-volunteer-6', 'gz-volunteer-7', 'gz-volunteer-8'].filter(id => view.townScenes.people.some(person => person.id === id)) : [];
    const camp = !speakers.length && Object.keys(view.ambient?.camps || {})[0];
    const said = overheardFor(world, householdId, speakers.length ? speakers : camp ? [`camp:${camp}:0`, `camp:${camp}:1`] : []);
    if (said && speakers.length) view.townScenes.lines = [...said, ...view.townScenes.lines];
    else if (said) view.ambient.lines = [...said, ...(view.ambient.lines || [])];
  }
  return copy ? structuredClone(view) : view;
}
/**
 * The page a student is sent (server/app.mjs `view`): their family's own (`projectWorld`), or - with nobody of their family left to
 * play, or their little ones taken in by a neighbour family - the family they follow, read-only, with a line saying why (owner,
 * 2026-09-29; sim/watching.mjs). The families nobody plays think from `projectWorld` itself (sim/neighbours.mjs), never from this.
 */
export function projectPage(world, householdId, role, options = {}) {
  const household = role === 'student' && householdId ? world.households[householdId] : null;
  const watch = household && watchOf(world, household);
  if (!watch) return projectWorld(world, householdId, role, options);
  const view = projectWatching(world, household, watch, { project: projectWorld, ending: endingProjection, options });
  return ownWar(world, household, view);
}
/**
 * The student's own family's war stays theirs on a page watching another family, as their ending does (docs/FAMILY_PANEL.md
 * §20a, docs/BATTLES.md §2.7-2.8): the fight their own man is in, the card through him (Palm Sunday's muster through a prisoner
 * of Coleto), and the account of what became of him when the word comes, with its line in the journal. A lone father killed at
 * San Patricio, his little ones taken in by the neighbours, is the case: the page turns to the neighbours' the moment he falls,
 * and until this it lost the rest of the fight and the account the word brings - both are his family's, and nobody else's is
 * sent (each is the family's own projection, sim/directors.mjs `directorProjection`). Found by `test:battle-south`,
 * 2026-09-29. Nothing is sent when their own family has no fight and no word: the page is the watched family's, exactly, as
 * before.
 */
function ownWar(world, household, view) {
  const own = directorProjection(world, household.id, 'student', { seen: (view.others || []).map(other => other.id) });
  if (own.battle) view.battle = own.battle;
  // Marked as the family's own: the watched family's people are on the rows, not the man it comes through (public/military-attention.js).
  if (own.battleAlert) view.battleAlert = { ...own.battleAlert, householdId: household.id };
  if (own.battleAccount) {
    view.battleAccount = own.battleAccount;
    // The journal keeps it (§2.8): the family's own line of it, newest back, within the few days the card is shown.
    for (let index = world.events.length - 1; index >= 0 && world.events[index].minute >= world.minute - 3 * 1440; index--) {
      const e = world.events[index];
      if (e.householdId !== household.id || e.text !== own.battleAccount.text) continue;
      if (!view.events.some(one => one.id === e.id)) view.events = [...view.events, { id: e.id, type: e.type, minute: e.minute, text: e.text, actorId: e.actorId, householdId: e.householdId, causes: [] }];
      break;
    }
  }
  return view;
}
const townScenesView = (world, householdId, role) => { const townScenes = townScenesFor(world, householdId, role); return townScenes ? { townScenes } : {}; };
/** The orders refused to somebody called aside by the family's little ones: their own work and their own journeys. */
const ASIDE_REFUSED = new Set(['chore', 'travel', 'work', 'survey-plot', 'fell-trees', 'hunt-land', 'clear-plot', 'fence-plot', 'plant-field', 'town-help']);
/**
 * The orders refused to somebody away with the family at the neighbours' farms (sim/courtship.mjs): the same work and journeys,
 * and a trade, which is made standing with another family. The game's own questions are not refused: they are the game's.
 */
const VISITING_REFUSED = new Set([...ASIDE_REFUSED, 'offer']);
/** One person's share of the family's little ones, for the family's own projection (sim/childhood.mjs, sim/babies.mjs). */
function littleOnes(world, household, e) {
  // The child with the milk cow on the Scrape says so on their row (sim/flight-work.mjs `cowLine`, owner 2026-09-27).
  const life = babyLine(world, household, e) || cowLine(world, household, e) || childLine(world, e) || shelterLine(world, e);
  // A baby's one short word, for its row when the column is too tight for the sentence (owner, 2026-09-27: "Show a short word").
  const lifeWord = life && babyWord(world, household, e);
  return {
    ...(life && { life }),
    ...(lifeWord && { lifeWord }),
    ...(e.talk && { talk: { with: e.talk.withId, phase: e.talk.phase } }),
    ...(e.aside && { aside: { kind: e.aside.kind } }),
    // In out of the weather (sim/shelter.mjs): where, whether in yet, and whether they sit with the children. The picture says the rest.
    ...shelterShown(e),
    ...(isBaby(e) && { baby: { state: e.carriedBy ? 'carried' : e.baby?.state || 'awake' } }),
    ...(e.carriedBy && { carriedBy: e.carriedBy }),
    // A child on their own automation is shown what they are at, and never how long it has left (that is their roll).
    ...(e.auto && isSmallChild(e) && { autoTask: childAutoShown(e) }),
    // With the family on the road east auto is off, and the page's switch says why (sim/auto-road.mjs).
    ...(withFamilyOnRoad(world.households[e.householdId], e) && { noAuto: true }),
    // Their automation went off and they have been given nothing since: the "!" on their row (owner, 2026-09-29).
    ...(autoOffAsking(e) && { autoOff: true }),
  };
}
export function validateWorld(world) {
  if (world.schemaVersion !== 3 || !Number.isInteger(world.tick) || world.tick < 0 || !Number.isFinite(world.minute) || world.minute < 0 || !['lobby', 'running', 'paused', 'ended'].includes(world.status)) throw new Error('Invalid world');
  // Absent on every class saved before a second period existed, which were all in the first (sim/periods.mjs).
  if (world.period !== undefined && ![1, 2, 3].includes(world.period)) throw new Error('Invalid class period');
  // Absent on every class made before wagons went by the family's size (2026-09-25), which keeps one wagon a family.
  if (world.wagonsBySize !== undefined && world.wagonsBySize !== true) throw new Error('Invalid wagon rule');
  // Absent on every class made before the means were rolled (2026-09-25), whose families have none (sim/means.mjs).
  { const badMeans = meansInvalid(world); if (badMeans) throw new Error(badMeans); }
  { const badStart = startsInvalid(world) || startStoryInvalid(world) || tejanoInvalid(world); if (badStart) throw new Error(badStart); }
  // Absent on every class that has not ended for good, and on every class that ended before there was one (sim/end-sequence.mjs).
  { const badEnd = endSequenceInvalid(world); if (badEnd) throw new Error(badEnd); }
  const ids = new Set();
  for (const [id, entity] of Object.entries(world.entities)) {
    if (id !== entity.id || ids.has(id)) throw new Error('Duplicate or mismatched entity ID');
    ids.add(id);
    if (!Number.isFinite(entity.location.x) || !Number.isFinite(entity.location.y)) throw new Error('Invalid location');
    if (entity.travel && entity.location.siteId !== null) throw new Error('Traveling entity cannot also occupy a site');
    if (!entity.travel && !world.map.sites[entity.location.siteId]) throw new Error('Entity needs a canonical site');
    if (entity.householdId && !world.households[entity.householdId]) throw new Error('Missing household');
    // Absent on a class saved before walking tired anybody, which is the correct empty
    // value and why no save version moved. Present, it must be a real distance.
    if (entity.exertion !== undefined && (!Number.isFinite(entity.exertion) || entity.exertion < 0)) throw new Error('Invalid exertion');
    // Absent on a class saved before there was any choice about how to go, which is the
    // correct empty value: everybody walked. Present, it must name a way that exists.
    if (entity.travel?.mode !== undefined && !MODES[entity.travel.mode]) throw new Error('Invalid travel mode');
    // Absent on a class saved before the game knew who anybody was to anybody, which reads
    // correctly as a household it cannot describe rather than a broken one.
    if (entity.kin !== undefined) {
      if (!ROLES.includes(entity.kin.role)) throw new Error('Invalid kin role');
      for (const relative of [entity.kin.spouse, ...(entity.kin.parents || []), ...(entity.kin.children || []), ...(entity.kin.stepchildren || [])]) {
        if (relative && !world.entities[relative]) throw new Error('Kin names somebody who does not exist');
      }
    }
    // A first name and the family's last name, each within the limit (sim/family.mjs `nameFamily`).
    if (typeof entity.name !== 'string' || !entity.name.trim() || entity.name.length > (entity.given === undefined ? NAME_LIMIT : NAME_LIMIT * 2 + 1)) throw new Error('Invalid person name');
    if (entity.given !== undefined && (typeof entity.given !== 'string' || !entity.given.trim() || entity.given.length > NAME_LIMIT)) throw new Error('Invalid first name');
    // Present only on a rolled family. Absent reads as the founding household, which had no
    // stated ages and no hidden stats, and is why no save version moved.
    if (entity.purse !== undefined && (!Number.isInteger(entity.purse) || entity.purse < 0)) throw new Error('A purse holds whole reales');
    if (entity.sex !== undefined && !['male', 'female'].includes(entity.sex)) throw new Error('Invalid sex');
    if (entity.age !== undefined && (!Number.isInteger(entity.age) || entity.age < 0 || entity.age > 80)) throw new Error('Invalid age');
    // A birth date, on everybody rolled since 2026-09-22 (sim/family.mjs `bornOf`). Absent on everybody rolled before, whose
    // date is worked out from their age and never written back, so no save version moved.
    if (entity.born !== undefined && (typeof entity.born !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entity.born) || entity.age === undefined)) throw new Error('Invalid birth date');
    for (const [trait, value] of Object.entries(entity.traits || {})) {
      const range = TRAIT_RANGE[trait];
      if (!range || !Number.isInteger(value) || value < range[0] || value > range[1]) throw new Error(`Invalid hidden ${trait}`);
    }
    // Skills were dealt at founding and one of them can now be practised up, so the range
    // has to be held here rather than trusted to the dealer.
    for (const [skill, level] of Object.entries(entity.skills || {})) {
      if (!Number.isInteger(level) || level < 1 || level > SKILL_CAP) throw new Error(`Invalid ${skill} skill`);
    }
    // The auto switch and the one task it repeats (sim/auto.mjs): absent on every class saved before, which is off. A class
    // saved before 2026-09-25 remembered only a hunt, in the same shape, so it opens with that hunt as the task; the list of
    // work that repeats only grew, so no saved order becomes invalid and no save version moved.
    if (entity.auto !== undefined && entity.auto !== true) throw new Error('Invalid auto switch');
    if (entity.order !== undefined && !REPEATED.includes(entity.order?.chore)) throw new Error('Invalid remembered order');
    if (entity.order?.held !== undefined && typeof entity.order.held !== 'string') throw new Error('Invalid remembered order');
    // Property is lent to somebody who exists - a person who took it on a journey, or a
    // whole household it is out with. A dangling borrower is how an ox ends up
    // permanently unusable, because nothing will ever hand it back.
    if (entity.borrowedBy && !world.entities[entity.borrowedBy] && !world.households[entity.borrowedBy]) throw new Error('Property is lent to nobody');
    // Somebody helping raise a neighbour's walls is helping a family that exists (sim/houses.mjs).
    if (entity.chore?.hostHouseholdId !== undefined && (!world.households[entity.chore.hostHouseholdId] || entity.chore.hostHouseholdId === entity.householdId)) throw new Error('Helping a family that is not there');
    // A hunt on the family's own land knows where it is and how good the ground is (sim/hunting.mjs). Absent on every other chore.
    const hunted = entity.chore?.id === 'hunt-land' ? entity.chore.ground : undefined;
    if (entity.chore?.id === 'fell-trees' && (!Number.isFinite(entity.chore.ground?.x) || !Number.isFinite(entity.chore.ground?.y))) throw new Error('Invalid felling place');
    // A way across the land is points (absent when nobody walks one). A path being cut in a class saved before 2026-10-03 is not
    // checked: the work is gone, and whoever was at it leaves off on the first tick (sim/chores.mjs `RETIRED`).
    { const badWay = walkRouteInvalid(entity); if (badWay) throw new Error(badWay); }
    if (hunted !== undefined && (!Number.isFinite(hunted?.x) || !Number.isFinite(hunted.y) || !(hunted.game >= 0 && hunted.game <= 1) || typeof hunted.cover !== 'string' || !Number.isFinite(hunted.toward?.x) || !Number.isFinite(hunted.toward?.y) || (hunted.quarry !== undefined && !GAME[hunted.quarry]))) throw new Error('Invalid hunting place');
    // A sighting on a hunt and the aim taken up (sim/hunt-aim.mjs, 2026-10-02): what was seen, and when the student began to aim.
    // Absent on every question saved before, which is given its sighting when it is taken up (sim/chores.mjs `beginAim`).
    const sight = entity.chore?.ask?.sight, aim = entity.chore?.ask?.aim;
    if (sight !== undefined && (typeof sight?.seed !== 'string' || !GAME[sight.quarry] || !['timber', 'brush', 'open'].includes(sight.cover) || !(sight.hand?.sway >= 0) || !(sight.hand.hangMs >= 0))) throw new Error('Invalid sighting');
    if (aim !== undefined && (!sight || !Number.isFinite(aim?.startedAt))) throw new Error('Invalid aim');
    if (entity.travel && (!Array.isArray(entity.travel.points) || entity.travel.points.length < 2 || !Number.isFinite(entity.travel.progress) || !Number.isFinite(entity.travel.speed) || entity.travel.speed <= 0 || entity.travel.progress < 0 || entity.travel.progress > entity.travel.distance)) throw new Error('Invalid travel');
    // Absent on every journey over open road and every class saved before the going (sim/ground.mjs), which travels as it did.
    if (entity.travel?.pace !== undefined && (!Array.isArray(entity.travel.pace) || entity.travel.pace.some(run => !Array.isArray(run) || !Number.isInteger(run[0]) || run[0] < 0 || run[0] >= entity.travel.points.length - 1 || !Number.isFinite(run[1]) || run[1] <= 0))) throw new Error('Invalid going');
  }
  for (const household of Object.values(world.households)) {
    if (!world.entities[household.principalId] || [...household.members, ...household.property].some(id => !world.entities[id])) throw new Error('Dangling household reference');
    // The main person, once chosen, is one of the family; absent, the principal is (sim/family.mjs `mainPersonId`), so no save version moved.
    if (household.mainId !== undefined && !household.members.includes(household.mainId)) throw new Error('The main person is not one of the family');
    // Each roll is read on the table it was rolled on (sim/family.mjs `tableOf`): since 2026-09-22 `die` 20 and `table`
    // 'd20-size', the number the size; 2026-09-14 to -22 `die` 20 and no table, each face a set family; before that no `die`,
    // six sides, the number the size. Absent roll: a household nobody rolled.
    if (household.die !== undefined && household.die !== FAMILY_DIE) throw new Error('Invalid family die');
    if (household.rollTable !== undefined && (household.rollTable !== FAMILY_TABLE || household.die !== FAMILY_DIE)) throw new Error('Invalid family table');
    if (household.roll !== undefined) {
      let size = null;
      try { const { parents, children } = compositionFor(household.roll, tableOf(household)); size = parents + children; } catch { size = null; }
      // And one more once a lone parent has married (sim/courtship.mjs): the new parent is of the family, and was not rolled.
      if (size === null || household.members.length !== size + marriedIn(household)) throw new Error('A rolled family must be the size it rolled');
    }
    // Coin is counted in whole reales. A class saved before there was coin has none, which is
    // the correct empty value, so no save version moved.
    if (household.resources.money !== undefined && !Number.isInteger(household.resources.money)) throw new Error('Coin is counted in whole reales');
    for (const [resource, amount] of Object.entries(household.resources)) {
      if (!Number.isFinite(amount) || amount < 0) throw new Error(`Invalid resource ${resource}`);
    }
    if (!household.tools) throw new Error('Invalid tool condition');
    // A class saved before the wagon was packed by choice always had a hoe, and still must: it
    // is not on that household's load to say otherwise. A household with a load may have left it
    // behind, and sim/chores.mjs is where that is felt.
    if (household.load === undefined && (!Number.isInteger(household.tools.hoe) || household.tools.hoe < 0)) throw new Error('Invalid tool condition');
    for (const wear of Object.values(household.tools)) if (!Number.isInteger(wear) || wear < 0) throw new Error('Invalid tool condition');
    // Absent on a class saved before the wagon was packed by choice (sim/wagon.mjs), which is the
    // correct empty value: it has what it was founded with. So no save version moved.
    // Absent on every class saved before "First days" (sim/first-days.mjs, 2026-12-30): the list reads the world, so no save version
    // moved. A `lesson` in an older save is the tutorial it replaced, kept and read by nothing.
    const badLoad = loadInvalid(household) || houseInvalid(world, household) || grantInvalid(world, household) || siteInvalid(world, household) || plotsInvalid(world, household) || firstDaysInvalid(household)
      // Absent on every class saved before tips (sim/tips.mjs, 2026-09-28): "seen none", so no save version moved.
      || tipsInvalid(household)
      // Absent on every family that has not taken the lone parent's path, and every save before it (sim/courtship.mjs).
      || courtshipInvalid(world, household)
      // Absent on every class saved before paths and yards (owner, 2026-10-02; sim/land-paths.mjs): none, so no save version moved.
      || landPathsInvalid(household);
    if (badLoad) throw new Error(badLoad);
    // Absent on a class nobody has named, which is the correct empty value and why no save
    // version moved. Present, it is a name somebody typed and has to stay one.
    // Present only while a new class's family is still on the road in (sim/settling.mjs).
    if (household.arriving !== undefined && household.arriving !== true) throw new Error('Invalid arrival marker');
    if (household.played !== undefined && household.played !== true) throw new Error('Invalid played marker');
    // Thrown as its late student joined (server/app.mjs `/api/join`, 2026-09-30): true or absent, and only on a rolled, played family.
    if (household.rolledAtJoin !== undefined && (household.rolledAtJoin !== true || !household.roll || !household.played)) throw new Error('Invalid join roll marker');
    // Taken over from the computer by a late student (server/app.mjs `/api/join`, owner 2026-09-30): true or absent, on a played
    // family that was never rolled.
    if (household.joinedBegun !== undefined && (household.joinedBegun !== true || household.roll || !household.played)) throw new Error('Invalid late family marker');
    // Absent is true or absent, never false (sim/absence.mjs), and only a played family can be absent.
    if (household.absent !== undefined && (household.absent !== true || !household.played)) throw new Error('Invalid absent marker');
    // Done packing (sim/wagon.mjs `donePacking`): true or absent.
    if (household.packed !== undefined && household.packed !== true) throw new Error('Invalid packed marker');
    if (household.settlementId !== undefined && world.map.sites[household.settlementId]?.kind !== 'town') throw new Error('A family belongs to a settlement that is not there');
    if (household.name !== undefined && (typeof household.name !== 'string' || !household.name.trim() || household.name.length > NAME_LIMIT)) throw new Error('Invalid household name');
    if (household.surname !== undefined && (typeof household.surname !== 'string' || !household.surname.trim() || household.surname.length > NAME_LIMIT)) throw new Error('Invalid family last name');
    // Corn or cotton, and since 2026-09-28 the real time a crop in the ground has stood (`grownMs`, sim/crops.mjs): absent on every class
    // saved before, whose crop is read as having stood its ticks at the Study pace. No save version moved.
    { const bad = fieldInvalid(household.field); if (bad) throw new Error(bad); }
    // Absent on a class saved before a family could break new ground, and the empty value
    // is the one every family used to have: the first patch, and no fence. So no save
    // version moved. Present, both have to mean something. A class whose field has become plots
    // (sim/fields.mjs) no longer reads it, and it is left as it was.
    if (household.field.cleared !== undefined && (!Number.isInteger(household.field.cleared) || household.field.cleared < 1 || household.field.cleared > OLD_PATCHES)) throw new Error('Invalid cleared ground');
    for (const [kind, state] of Object.entries(household.improvements || {})) {
      if (!['cabin', 'fence'].includes(kind) || !IMPROVEMENT_STATES.includes(state)) throw new Error(`Invalid improvement ${kind}`);
    }
  }
  // Offers are optional state, so a class saved before trading existed validates as one
  // with no offers rather than as a broken world.
  for (const [id, offer] of Object.entries(world.offers || {})) {
    if (id !== offer.id) throw new Error('Mismatched offer ID');
    if (!world.households[offer.fromHouseholdId] || !world.households[offer.toHouseholdId] || offer.fromHouseholdId === offer.toHouseholdId) throw new Error('Invalid offer households');
    if (!world.entities[offer.fromEntityId] || !world.entities[offer.toEntityId]) throw new Error('Dangling offer reference');
    for (const side of [offer.give, offer.ask]) {
      const goods = Object.entries(side || {});
      if (!goods.length) throw new Error('An offer must name what it trades');
      for (const [good, amount] of goods) if (!GOODS.includes(good) || !Number.isInteger(amount) || amount < 1) throw new Error('Invalid offer amount');
    }
  }
  // Encounters are optional state, so a class saved before news was carried by people
  // validates as one where nobody has met anybody.
  for (const [id, encounter] of Object.entries(world.encounters || {})) {
    if (id !== encounter.id) throw new Error('Mismatched encounter ID');
    if (!world.households[encounter.householdId]) throw new Error('Unknown encounter household');
    if (!world.entities[encounter.carrierId] || !world.entities[encounter.listenerId]) throw new Error('Dangling encounter reference');
    if (world.entities[encounter.listenerId].householdId !== encounter.householdId) throw new Error('An encounter must be heard by the household that owns it');
    // `waiting`: a rider who came by while the family was listening to another, his word said, waiting his turn (2026-10-05).
    if (!['open', 'closed', 'waiting'].includes(encounter.status)) throw new Error('Invalid encounter status');
    const badScene = riderSceneInvalid(world, encounter);
    if (badScene) throw new Error(badScene);
    if (!world.truth[encounter.topicId]) throw new Error('An encounter must be about something that happened');
    if (!Array.isArray(encounter.said) || !Array.isArray(encounter.asked)) throw new Error('Invalid encounter transcript');
    // Absent on a class saved before word changed hands, which correctly reads as an
    // account nobody relayed. Present, every hand must name a person and a real place on
    // the map: a chain that cannot be walked back is not provenance, it is decoration.
    if (encounter.provenance !== undefined) {
      if (!Array.isArray(encounter.provenance)) throw new Error('Invalid encounter provenance');
      for (const hop of encounter.provenance) {
        if (!hop.name || !world.map.sites[hop.atSiteId] || !Number.isFinite(hop.minute)) throw new Error('A hand-off must name somebody, somewhere, at a time');
      }
    }
    // Riders whose same word was taken into this visit (sim/encounters.mjs `joinVisit`). Absent on every visit nobody joined,
    // and on every class saved before 2026-09-29.
    if (encounter.joined !== undefined && (!Array.isArray(encounter.joined) || encounter.joined.some(one => !world.entities[one?.carrierId] || !Number.isFinite(one.minute)))) throw new Error('Invalid joined riders');
  }
  const badExpress = expressesInvalid(world);
  if (badExpress) throw new Error(badExpress);
  const badCall = callsInvalid(world) || suppliesInvalid(world) || homeAsksInvalid(world) || agesInvalid(world);
  if (badCall) throw new Error(badCall);
  const badShops = shopsInvalid(world) || errandsInvalid(world) || marketsInvalid(world);
  if (badShops) throw new Error(badShops);
  const badUse = usesInvalid(world) || toolsInvalid(world) || beastsInvalid(world);
  if (badUse) throw new Error(badUse);
  const badFurniture = furnitureInvalid(world);
  if (badFurniture) throw new Error(badFurniture);
  const badInterior = interiorInvalid(world);
  if (badInterior) throw new Error(badInterior);
  const badLooks = appearanceInvalid(world);
  if (badLooks) throw new Error(badLooks);
  const badArmy = armyInvalid(world);
  if (badArmy) throw new Error(badArmy);
  const badFelling = fellingInvalid(world);
  if (badFelling) throw new Error(badFelling);
  const badService = winterInvalid(world);
  if (badService) throw new Error(badService);
  const badFlight = scrapeInvalid(world);
  if (badFlight) throw new Error(badFlight);
  // The named sicknesses (sim/disease.mjs): every field checked only when present, so a class saved before them opens.
  const badSickness = diseaseInvalid(world);
  if (badSickness) throw new Error(badSickness);
  const badCamp = campInvalid(world);
  if (badCamp) throw new Error(badCamp);
  const badRunner = runnerInvalid(world) || decisionClockInvalid(world);
  if (badRunner) throw new Error(badRunner);
  const badChildren = childrenInvalid(world) || childhoodInvalid(world) || babiesInvalid(world) || flightWorkInvalid(world) || actingInvalid(world);
  if (badChildren) throw new Error(badChildren);
  const badLedger = neighbourlyInvalid(world) || hungerInvalid(world) || militiaInvalid(world) || musterInvalid(world) || foragedInvalid(world) || milkingInvalid(world) || houseworkInvalid(world) || customInvalid(world) || shelterInvalid(world) || herdInvalid(world);
  if (badLedger) throw new Error(badLedger);
  const events = new Set(world.events.map(e => e.id));
  if (events.size !== world.events.length || world.events.some(e => e.causes.some(id => !events.has(id)))) throw new Error('Invalid event graph');
  if (world.nextEventId !== world.events.length + 1) throw new Error('Event sequence would duplicate an ID');
  // Glory (sim/glory.mjs) is optional state: a class saved before it existed has none. When it
  // is there, a family's total is exactly the sum of its awards, in whole points.
  for (const [householdId, ledger] of Object.entries(world.glory || {})) {
    if (!world.households[householdId]) throw new Error('A sealed record for a household that does not exist');
    const sum = Object.values(ledger.awards || {}).reduce((total, award) => total + award.points, 0);
    if (!Number.isInteger(ledger.total) || ledger.total !== sum) throw new Error('A family\'s sealed record does not add up');
  }
  for (const [audience, reports] of Object.entries({ ...world.knowledge.households, public: world.knowledge.public })) {
    if (audience !== 'public' && !world.households[audience]) throw new Error('Unknown knowledge audience');
    for (const [topicId, report] of Object.entries(reports)) {
      if (!world.truth[topicId] || !events.has(report.eventId) || report.receivedMinute > world.minute || report.observedMinute > report.receivedMinute) throw new Error('Invalid knowledge state');
    }
  }
}
