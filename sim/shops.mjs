/**
 * The shops of the towns: docs/TOWNS.md, owner-decided 2026-09-16.
 *
 * > "each town should have a variety of stores buying and selling things for the game. gunsmith,
 * > blacksmith, etc. don't be afraid to add more as necessary. towns should feel alive."
 *
 * Every settlement has the general store, a smith and a carpenter; the larger towns have the trades
 * their research documents, and Gonzales - the town every class on the invented country has - has a
 * full street of them (docs/TOWNS.md §3). Every keeper is an invented person (the owner's choice, on
 * the terms `FIC-GONZ-009` set for Marta Ibarra); every price and effect is invented (`FIC-GONZ-038`).
 *
 * One chore, `visit-shop`, goes to the family's own town and asks which shop; the shop's counter then
 * offers what it sells or buys, each for coin or for food, each stating what it does before it is
 * chosen (`FIC-GONZ-008`) and refused in words when it cannot be done. What a purchase does is written
 * here, on small household state read at the hooks that already exist:
 *
 *   household.gear   = { shoes, saddle, wagon, blankets }   - read by travel and rest
 *   household.rifle  = { shots }                             - read by the shot
 *   household.resources.hides                                - written by a successful hunt
 *
 * All absent on a class saved before this, which is a family with none of them, so no save version moves.
 */
import { record } from './events.mjs';
import { TOWN_LAYOUTS, townPoint } from './town-layouts.mjs';
import { learn } from './knowledge.mjs';
import { vehicleCarry } from './keeping.mjs';
import { purseOf, purseHeld } from './town.mjs';
import { marketRefusal, marketSale, recordSale } from './market.mjs';
import { addTool, allWorn, toolCount } from './tools.mjs';
import { BEASTS_MOST, BEAST_WORDS, LEAD_MOST, addBeast, beastsOf, kept } from './beasts.mjs';
import { SALE_COIN, SALE_MOST, addToHerd, herdOf } from './stock.mjs';
// What the doctor does for the sick (sim/disease.mjs): used only inside the counter's `give`, so the cycle through it is safe.
import { doctorSees } from './disease.mjs';
/**
 * Rice and tea for sickness at the store (`FIC-GONZ-676`, invented): a real buys this many portions, and a trip brings home at
 * most this many lots. ceiling: a price and a count of the game's own; Harris names the goods and not what they cost.
 */
export const SICK_FOOD_PORTIONS = 3, SICK_FOOD_MOST = 2;

const reales = amount => `${amount} ${amount === 1 ? 'real' : 'reales'}`;
const round = value => Math.round(value * 10000) / 10000;
/** The family's people lying wounded at its house, where the doctor can be brought to them (the `call` offer). */
const lyingAtHome = (world, household) => household.members.map(id => world.entities[id])
  .filter(one => one?.health?.condition === 'wounded' && !one.travel && one.location?.siteId === household.homeSiteId);

/** The most of one tool on one trip to town: plenty for a family, and a load a tool (sim/errands.mjs). ceiling: a cap, not a rule. */
export const TOOL_MOST = 4;
/** A rifle at the gunsmith's (`FIC-GONZ-388`, invented), and the most brought home at once. */
export const RIFLE_COIN = 8, RIFLE_FOOD = 16, RIFLE_MOST = 2;
/** How many shots a rifle put in order by the gunsmith stays true for. */
export const TUNED_SHOTS = 10;
/**
 * The stock pens' prices (owner, 2026-09-24: "players should also be able to buy more horses and other animals. they should be
 * relatively expensive though"; docs/TOWNS.md §4d, `FIC-GONZ-389`). In coin, one real to the dollar of the record's prices:
 * Parker, in Texas the winter of 1834-35 (`HIST-TEX-440`), "a good serviceable horse ... from twenty to thirty dollars; a cow with
 * a calf by her side, for ten dollars; and a yoke of oxen for about thirty dollars" - so a horse 25, an ox 15 (half the yoke), a
 * cow and calf 10, the four sources that give that price agreeing. A hog has no price in the record read; pork was $4.50 the
 * hundredweight at Nacogdoches in 1834 (Woodman), so a hog is 4. ceiling: the scale - a real to the dollar - is the game's own:
 * the game's rifle (8, `FIC-GONZ-388`) was never priced from the record, and the real is the game's coin, not the eighth of a
 * peso it was. It puts a horse at three rifles and an ox near two, as the owner asked; a price for a rifle from the record would
 * set the scale instead.
 *
 * **Coin only for the horse, the ox and the cow and calf**, as the store's hoe is. At the two food a real a dear thing takes at a
 * counter (the rifle, the tools) a horse would be fifty food, and food paid is carried to town (sim/errands.mjs): fifty loads is
 * more than two wagons carry (twenty each), so a food price could never be paid. ceiling: payment in kind - a trade of cattle for a
 * horse, or food brought in over several trips - is the way out; the record has cattle passing as money ("a cow and calf being
 * rated at ten dollars", `HIST-TEX-440`). **A hog for coin or food**: fourteen food, which the wagon carries, and more than the
 * twelve it gives the family butchered (sim/stock.mjs), so food is never turned into more food by buying a hog and killing it.
 */
export const HORSE_COIN = 25, OX_COIN = 15, COW_CALF_COIN = 10, HOG_COIN = 4, HOG_FOOD = 14;
/**
 * A mule at the stock pens (owner, 2026-10-03: "we should also add the ability to buy a mule in town. mules were a lot cheaper than
 * horses."; docs/TOWNS.md §4h, `FIC-GONZ-1110`, on `HIST-TEX-1110`): **eight reales**, the owner's own figure (2026-10-03, asked the
 * price: "8"), a third of a horse. Built at ten the same morning, for the reasons below; the owner chose eight. The record read gives
 * mules in Texas cheap and plentiful: running with the mustangs, "Good jacks bring about twenty dollars in the home market, and
 * mules from two to five" (Holley, *Texas*, 1836, pp. 98-99) - the wild-caught price, beside the mustang's "three or four dollars"
 * (`HIST-TEX-440`) - and "Large quantities of mules are raised annually, many of which are carried to the United States" for the
 * good price they fetched there (Holley p. 67). **No price for a broken mule in Texas was found.** So the game sets a broken mule
 * as it set the horse, above the wild one: the mustang caught is three or four dollars and the broken horse twenty to thirty, so the
 * mule caught at two to five was ten broken - "a lot cheaper than horses", as the owner said. Coin only, as the horse is: sixteen
 * food is most of a wagon load carried to town. ceiling: the price is the game's own; a broken mule's price from the record replaces it.
 */
export const MULE_COIN = 8;
/**
 * A new wagon at the wheelwright's (owner, 2026-09-25: "wheelwright sells one, very expensive."; docs/TOWNS.md §4f,
 * `FIC-GONZ-392`, on `HIST-TEX-441`). **No price for a wagon in Texas before 1836 was found.** The one number the record gives is
 * a cart: "Carts rate at $100, here" (a colonist's letter from the Irish colony, in Woodman 1835, p. 169), and a wagon was the
 * bigger and dearer thing - wagon owners were the neighbourhood's "aristocracy" (Harris) and nobody in Texas made wagons or carts
 * ("There was a wheelwright ... but could not do heavy work", Harris; cart wheels "not yet manufactured in Texas", Holley 1833).
 * So a hundred reales, the cart's price at a real to the dollar: a floor under what a wagon cost, and four horses. Coin only,
 * as the horse and the ox are - at the two food a real a counter takes, two hundred food is ten wagon loads to carry to town.
 * ceiling: the price is the cart's; a wagon's own price from the record replaces it. The wheelwright who builds one is the
 * game's own - Harris's could not - as the owner asked.
 */
export const WAGON_COIN = 100;
/** The most head of cattle (a cow and calf a purchase) and of hogs one person drives home on one trip. ceiling: a cap, not a rule. */
export const COW_CALF_MOST = 2, HOG_MOST = 6;
export const SHOES_SHARE = 0.85;
export const SADDLE_SHARE = 0.75;
export const WAGON_SPEED_SHARE = 1.15;
export const BLANKET_SHARE = 1.25;
/** What a tavern meal takes off the miles in somebody's legs. */
export const TAVERN_REST_MILES = 8;
/** What the miller returns for food carried in: a fifth more, his toll already taken. */
export const MILL_RETURN = 1.2;
/** A hide from a deer taken, sold to the tanner. */
export const HIDE_COIN = 1, HIDE_FOOD = 2;
/**
 * A rawhide bought from the tanner (owner, 2026-09-30, "Tanner sells": "2 reales or 4 food"; docs/TOWNS.md §4g): twice what he pays
 * for one, so a hide is never bought and sold back at a profit. A carreta is lashed with one (sim/carreta.mjs). `FIC-GONZ-038`.
 */
export const RAWHIDE_COIN = 2, RAWHIDE_FOOD = 4, RAWHIDE_MOST = 4;
/**
 * What the store pays in coin for a whole bale of cotton (`FIC-GONZ-047`; sim/chores.mjs `COIN.cottonBale` is this number, for
 * the families nobody plays, who sell by the old errand).
 *
 * **Two reales since 2026-09-27** (owner, by multiple choice over docs/BALANCE.md §6: *"Raise the cotton price"*), one until then.
 * The smallest whole raise, and chosen by measurement (docs/BALANCE.md §9): once the balance measure really planted and sold
 * cotton, a real a bale already made cotton the crop that pays - a plot's five bales five reales against the one real its five
 * food fetch - and two doubles that without making cotton the whole of the economy. Invented, as every price at the store is:
 * no price for a bale is in this project's research, and `HIST-GONZ-022` warns against claiming one. On the game's own scale
 * (a real to the record's dollar, `HIST-TEX-440`) a plot's harvest now fetches what a cow and calf costs at the pens.
 */
export const STORE_BALE_COIN = 2;
/** The weaver pays for a whole bale: the store's coin, and more food than the store. */
export const WEAVER_BALE_COIN = STORE_BALE_COIN, WEAVER_BALE_FOOD = 3;
/** Coin a buying keeper holds for each family near the town. */
export const KEEPER_PURSE_PER_FAMILY = 1;
/**
 * The store buys a family's cotton and food for coin outside its purse (owner, 2026-09-16, docs/MONEY_AND_GLORY.md §8.1): it ships
 * them down to the coast on its own credit. Since 2026-09-28 only as much as it can use (sim/market.mjs).
 */
export const OUTSIDE_PURSE = Object.freeze({ store: Object.freeze(['cotton', 'food']) });

const gear = household => household.gear || {};
const TOOL_NAMES = { axe: 'a felling axe', auger: 'an auger', broadaxe: 'a broadaxe', froe: 'a froe' };

/**
 * What each trade does. An offer is `sell` (the shop sells something: priced in coin and food) or
 * `buy` (the shop buys something from the family: paid in coin from the keeper's purse, or in food).
 * `refuse(world, household, entity)` returns why it cannot be done at all; `give(world, household, entity)`
 * does it and returns the sentence for the family's story.
 */
export const TRADES = Object.freeze({
  // The general store, which every settlement has (docs/TOWNS.md §2). Until 2026-09-17 these were errands of their own on
  // the family panel - fetch seed, fetch powder, sell food, sell the cotton, buy a hoe - so a student had two ways to the
  // same counter and no way to compare them. They are the store's own trades now, at exactly the prices those errands paid,
  // and the errands are left to the families nobody plays (sim/chores.mjs `directorOnly`).
  // The prices are the ones those errands paid (`COIN` in sim/chores.mjs), written out here because chores.mjs reads this
  // table and cannot be read back from it.
  store: {
    name: 'storekeeper', shop: 'the store',
    offers: [
      {
        id: 'seed', kind: 'sell', label: 'Buy seed', coin: 1, food: 3, brings: { seed: 2 }, does: 'Two sacks of seed: enough to plant a cleared plot.',
        refuse: () => null,
        give: (world, household, entity) => { household.resources.seed = round((household.resources.seed ?? 0) + 2); return `${entity.name} bought two seed at the store.`; },
      },
      {
        id: 'powder', kind: 'sell', label: 'Buy powder and lead', coin: 1, food: 2, brings: { powder: 3 }, does: 'Three powder. The gunsmith, where there is one, gives more for the money.',
        refuse: () => null,
        give: (world, household, entity) => { household.resources.powder = round((household.resources.powder ?? 0) + 3); return `${entity.name} bought three powder and lead at the store.`; },
      },
      {
        // A family may own as many hoes as it buys (owner, 2026-09-24, docs/TOWNS.md §4c): a new one beside a worn one goes into
        // use and the worn one waits to be mended (sim/tools.mjs). Coin only, as it always was (the "null food" bug stays mended).
        id: 'hoe', kind: 'sell', label: 'Buy a sound hoe', coin: 2, food: null, most: TOOL_MOST, load: 1, does: 'Iron comes a long way, and the store wants coin for it. Beside a worn hoe, the new one goes into use and the old waits to be mended.',
        refuse: () => null,
        give: (world, household, entity) => { const worn = allWorn(household, 'hoe'); addTool(household, 'hoe'); return `${entity.name} bought a sound hoe at the store${worn ? ', and the worn one waits to be mended' : ''}.`; },
      },
      {
        // Rice and tea kept back "for hard times and sickness" (Dilue Rose Harris's mother, `HIST-TEX-671`; `FIC-GONZ-676`): each
        // portion given to somebody sick counts a day as nursed for the mending, not for the danger (sim/disease.mjs `sickFood`).
        id: 'sick-food', kind: 'sell', label: 'Buy a little rice and tea, for sickness', coin: 1, food: null, most: SICK_FOOD_MOST,
        does: `${SICK_FOOD_PORTIONS} portions kept back for whoever falls sick: each is a day nearer mending. Nobody is kept alive by it; nursing does that.`,
        refuse: () => null,
        give: (world, household, entity) => { household.sickFood = (household.sickFood || 0) + SICK_FOOD_PORTIONS; return `${entity.name} bought a little rice and tea at the store, and the family keeps it for sickness.`; },
      },
      {
        // Five food a real, and the sixth stays in the house: `per` is the lot the keeper pays for, so no part of a real is
        // ever paid. This is the errand's own arithmetic (`COIN.foodPerReal`), moved to the counter.
        id: 'food', kind: 'buy', label: 'Sell food', coinEach: 1, per: 3, good: 'food',
        // Only as much as the store can use, and less as it fills (sim/market.mjs, 2026-09-28).
        does: 'The store pays a real for every three food it can sell on, every six once it is filling, whole reales only; full, it takes no more until it has sold some on.',
        refuse: (world, household) => (household.resources.food ?? 0) >= 3 ? null : 'There is not three food in the house to sell.',
      },
      {
        id: 'cotton', kind: 'buy', label: 'Sell the cotton', coinEach: STORE_BALE_COIN, foodEach: 2, good: 'cotton',
        does: `${STORE_BALE_COIN === 1 ? 'A real' : reales(STORE_BALE_COIN)} a whole bale, or two food, while the store wants cotton; half that as it fills, and none once it has all it can ship. The weaver, where there is one, gives three food.`,
        refuse: (world, household) => (household.resources.cotton ?? 0) >= 1 ? null : 'There is no whole bale of cotton in the house.',
      },
    ],
  },
  blacksmith: {
    name: 'blacksmith', shop: "the blacksmith's",
    offers: Object.entries({ axe: [3, 6], auger: [2, 4], broadaxe: [3, 6], froe: [1, 2] }).map(([tool, [coin, food]]) => ({
      id: `tool-${tool}`, kind: 'sell', label: `Buy ${TOOL_NAMES[tool]}`, coin, food, most: TOOL_MOST, load: 1,
      does: { axe: 'For felling, building and making furniture.', auger: 'For boring holes: a bedstead, a table and shelves want one.', broadaxe: 'For hewing logs flat: a hewn-log house wants one.', froe: 'For riving roof boards.' }[tool],
      // Another of the same (owner, 2026-09-24): a second felling axe lets one carry an axe off the land while another fells at home.
      refuse: () => null,
      give: (world, household, entity) => { const had = toolCount(household, tool); addTool(household, tool); return `${entity.name} bought ${TOOL_NAMES[tool]} from the blacksmith${had ? `; the family has ${had + 1} now` : ''}.`; },
    })),
  },
  gunsmith: {
    name: 'gunsmith', shop: "the gunsmith's",
    offers: [
      {
        id: 'powder', kind: 'sell', label: 'Buy powder and lead', coin: 2, food: 4, brings: { powder: 5 }, does: 'Five powder: more for the money than the store gives.',
        refuse: () => null,
        give: (world, household, entity) => { household.resources.powder = round((household.resources.powder ?? 0) + 5); return `${entity.name} bought five powder and lead from the gunsmith.`; },
      },
      {
        // The rifle goes to the gunsmith and home again: a load each way, and it has to be in the house to go (sim/keeping.mjs).
        id: 'rifle', kind: 'sell', label: "Have the family's rifle put in order", coin: 2, food: 4, once: true, load: 1, carried: 1, takes: 'rifle',
        does: `A rifle that shoots true: a hand that never had the knack makes the long shot, for the next ${TUNED_SHOTS} shots. A tired hand still misses.`,
        refuse: (world, household) => !toolCount(household, 'rifle') ? 'There is no rifle in the house to put in order.' : (household.rifle?.shots ?? 0) > 0 ? 'The rifle is already in order.' : null,
        give: (world, household, entity) => { household.rifle = { shots: TUNED_SHOTS }; return `${entity.name} had the family's rifle put in order by the gunsmith.`; },
      },
      {
        // A rifle of the family's own (owner, 2026-09-24: "send someone to buy more rifles"; docs/TOWNS.md §4c). Sold by the
        // gunsmith, where a town has one, since the rifle is a gunsmith's work; a town with no gunsmith sells none. The price is
        // invented (`FIC-GONZ-388`): ceiling: eight reales or sixteen food - dearer than anything else on the street, as a rifle
        // was the dearest thing a settler owned (`HIST-GONZ-027`: the country could not supply an outfit), and no 1835 Texas price
        // for one was found. A price from the record would replace it.
        id: 'buy-rifle', kind: 'sell', label: 'Buy a rifle', coin: RIFLE_COIN, food: RIFLE_FOOD, most: RIFLE_MOST, load: 1,
        does: 'A long rifle of the family\'s own: two can be out hunting at once, or one at the war while another hunts at home.',
        refuse: () => null,
        give: (world, household, entity) => { addTool(household, 'rifle'); return `${entity.name} bought a rifle from the gunsmith; the family has ${toolCount(household, 'rifle') === 1 ? 'a rifle again' : `${toolCount(household, 'rifle')} rifles now`}.`; },
      },
    ],
  },
  doctor: {
    name: 'doctor', shop: "the doctor's",
    offers: [{
      id: 'see', kind: 'sell', label: 'See the doctor', coin: 2, food: 3, once: true,
      // The sick too, since 2026-09-27 (sim/disease.mjs `doctorSees`, the owner's answer): the bark really helps the chills and
      // fever; for any other sickness the doctor gives calomel and bleeds, as doctors did, and the patient is weaker for it.
      // Said before the choice, so the student is never surprised, and never endorsed.
      does: 'Somebody tired is set right at once; somebody hurt mends in half the time left. For the chills and fever the doctor gives the bark, quinine, which works: half the time. For any other sickness he gives calomel and bleeds, as doctors did then, which does no good and leaves the sick two days further from mending. Rest is what mends.',
      refuse: (world, household, entity) => ['tired', 'minor-injury', 'sick'].includes(entity.health?.condition) ? null : `${entity.name} is well, and the doctor has nothing to do.`,
      give: (world, household, entity) => {
        if (entity.health.condition === 'tired') { entity.health = { condition: 'well' }; entity.exertion = 0; return `The doctor saw ${entity.name}, who is rested and well again.`; }
        if (entity.health.condition === 'sick') return doctorSees(world, entity);
        const left = Math.max(0, (entity.health.recoversAt ?? world.minute) - world.minute);
        entity.health = { ...entity.health, recoversAt: world.minute + Math.round(left / 2) };
        return `The doctor saw ${entity.name}, and the hurt will mend in half the time.`;
      },
    }, {
      // Somebody lying wounded cannot walk to town (sim/world.mjs `beginTravel`), so whoever goes brings the doctor out to the house
      // (triage 2026-09-29, 3.8; design audit M9: VISION §8 names "caring for wounded people"). He dresses the wound, as a doctor
      // did, and it mends in half the time left, as a lesser hurt does when it walks in. Invented price (`FIC-GONZ-038`): a real
      // more than seeing him in town, for the ride out. ceiling: the doctor is there at the counter's moment, not after the ride.
      id: 'call', kind: 'sell', label: 'Bring the doctor to the wounded', coin: 3, food: 5, once: true,
      does: 'The doctor rides out to the house and dresses the wound of whoever is lying wounded there: it mends in half the time left.',
      refuse: (world, household) => lyingAtHome(world, household).length ? null : 'Nobody of the family is lying wounded at home.',
      give: (world, household, entity) => {
        const lying = lyingAtHome(world, household);
        for (const one of lying) {
          const left = Math.max(0, (one.health.recoversAt ?? world.minute) - world.minute);
          one.health = { ...one.health, recoversAt: world.minute + Math.round(left / 2) };
        }
        const names = lying.map(one => one.name).join(' and ');
        return `${entity.name} brought the doctor out to the house. The doctor dressed ${lying.length > 1 ? `the wounds of ${names}, and they` : `${names}'s wound, and it`} will mend in half the time.`;
      },
    }],
  },
  tavern: {
    name: 'tavern', shop: 'the tavern',
    offers: [{
      id: 'meal', kind: 'sell', label: 'A meal, and the talk', coin: 1, food: 1, once: true,
      does: `A hot meal takes some of the road out of the legs, and whatever the town has heard is heard.`,
      refuse: () => null,
      give: (world, household, entity) => {
        entity.exertion = Math.max(0, round((entity.exertion || 0) - TAVERN_REST_MILES));
        let heard = 0;
        for (const [topicId, report] of Object.entries(world.knowledge?.public || {})) {
          if (world.knowledge.households[household.id]?.[topicId]) continue;
          if (learn(world, household.id, topicId, { status: report.status, source: 'Talk at the tavern' })) heard++;
        }
        return heard ? `${entity.name} ate at the tavern and heard the talk: ${heard === 1 ? 'one piece of news' : `${heard} pieces of news`} the family had not had.` : `${entity.name} ate at the tavern. Nobody there knew anything the family had not heard.`;
      },
    }],
  },
  tanner: {
    name: 'tanner and saddler', shop: "the tanner's",
    offers: [
      {
        id: 'hides', kind: 'buy', label: 'Sell the hides', coinEach: HIDE_COIN, foodEach: HIDE_FOOD, good: 'hides',
        does: `${reales(HIDE_COIN)} or ${HIDE_FOOD} food for each hide from a deer taken or a beef killed.`,
        refuse: (world, household) => (household.resources.hides ?? 0) >= 1 ? null : 'There are no hides in the house. A deer taken or a beef killed brings one home.',
      },
      {
        // Owner, 2026-09-30 ("Tanner sells"): the second way to the carreta's lashings, beside a hunt.
        id: 'rawhide', kind: 'sell', label: 'Buy a rawhide', coin: RAWHIDE_COIN, food: RAWHIDE_FOOD, most: RAWHIDE_MOST, brings: { hides: 1 },
        does: 'A dried rawhide: a carreta is lashed together with one. The tanner sells it for twice what he pays for a hide.',
        refuse: () => null,
        give: (world, household, entity) => { household.resources.hides = (household.resources.hides ?? 0) + 1; return `${entity.name} bought a rawhide from the tanner.`; },
      },
      {
        id: 'shoes', kind: 'sell', label: 'Buy shoes for the family', coin: 2, food: 4, once: true, load: 1, does: 'Good shoes: a mile on foot tires the family less.',
        refuse: (world, household) => gear(household).shoes ? 'The family is already shod.' : null,
        give: (world, household, entity) => { household.gear = { ...gear(household), shoes: true }; return `${entity.name} bought shoes for the family from the tanner.`; },
      },
      {
        id: 'saddle', kind: 'sell', label: 'Buy a saddle', coin: 3, food: 6, once: true, load: 1, does: 'A proper saddle: a mile on the horse or the mule tires the rider less.',
        refuse: (world, household) => gear(household).saddle ? 'The family already has a saddle.' : !['horse', 'mule'].some(role => beastsOf(world, household, role).some(kept)) ? 'The family has no horse to put it on.' : null,
        give: (world, household, entity) => { household.gear = { ...gear(household), saddle: true }; return `${entity.name} bought a saddle from the saddler.`; },
      },
    ],
  },
  wheelwright: {
    name: 'wheelwright', shop: "the wheelwright's",
    offers: [
      {
        // The wheelwright works on the wagon itself, so it goes to town (docs/TOWNS.md §4b): the errand takes it.
        // ceiling: put in order once for the family, so every wagon it owns goes the faster; one wagon's own order is the way out.
        id: 'wagon', kind: 'sell', label: 'Have the wagon put in good order', coin: 2, food: 4, once: true, needsMode: 'wagon', does: 'Trued wheels and a greased axle: the ox and wagon go faster.',
        refuse: (world, household) => gear(household).wagon ? 'The wagon is already in good order.' : !beastsOf(world, household, 'wagon').some(kept) ? 'The family has no wagon.' : null,
        give: (world, household, entity) => { household.gear = { ...gear(household), wagon: true }; return `${entity.name} had the wagon put in good order by the wheelwright.`; },
      },
      {
        // A new wagon (owner, 2026-09-25; docs/TOWNS.md §4f): the dearest thing in the game, and driven home. An ox draws it, so an
        // ox from the stock pens goes on the same list (sim/errands.mjs), is yoked to it at the counter, and whoever bought it
        // drives it home at the wagon's pace; the horse they rode in on is tied on behind (`leads`).
        id: 'buy-wagon', kind: 'sell', label: 'Buy a new wagon', coin: WAGON_COIN, food: null, most: 1, newWagon: true,
        does: 'A new wagon, driven home behind an ox from the stock pens - put an ox on the list too. Two wagons are two loads out at once. Whoever fetches it goes on foot or riding.',
        refuse: (world, household) => beastsFull(world, household, 'wagon'),
        // At the counter: the ox bought this trip has to be there to draw it, or nothing is paid for the wagon.
        atCounter: (world, household, entity) => beastsOf(world, household, 'ox').some(beast => entity.leads?.includes(beast.id)) ? null : `There is no ox with ${entity.name} to draw a new wagon home. The wheelwright keeps it until one comes.`,
        give: (world, household, entity) => boughtWagon(world, household, entity),
      },
    ],
  },
  mill: {
    name: 'miller', shop: 'the mill',
    offers: [{
      id: 'grind', kind: 'service', label: 'Have corn ground to meal', coin: 0, food: 0,
      does: 'The miller takes his toll in meal; what comes home goes a fifth further. As much as whoever went can carry.',
      refuse: (world, household) => (household.resources.food ?? 0) >= 1 ? null : 'There is no corn in the house to grind.',
      give: (world, household, entity) => {
        const carried = Math.min(household.resources.food ?? 0, vehicleCarry(world, entity, entity.chore?.mode));
        const gained = round(carried * (MILL_RETURN - 1));
        household.resources.food = round((household.resources.food ?? 0) + gained);
        return `${entity.name} had ${round(carried)} food ground at the mill, and it goes ${gained} further as meal.`;
      },
    }],
  },
  weaver: {
    name: 'weaver', shop: "the weaver's",
    offers: [
      {
        id: 'cotton', kind: 'buy', label: 'Sell cotton to the weaver', coinEach: WEAVER_BALE_COIN, foodEach: WEAVER_BALE_FOOD, good: 'cotton',
        does: `${reales(WEAVER_BALE_COIN)} or ${WEAVER_BALE_FOOD} food a whole bale while the weaver wants cotton, half as the loft fills: the weaver pays more food than the store.`,
        refuse: (world, household) => (household.resources.cotton ?? 0) >= 1 ? null : 'There is no whole bale of cotton in the house.',
      },
      {
        id: 'blankets', kind: 'sell', label: 'Buy blankets', coin: 1, food: 2, once: true, load: 1, does: 'Warm blankets: sleeping by the wagon mends a quarter better.',
        refuse: (world, household) => gear(household).blankets ? 'The family already has blankets.' : null,
        give: (world, household, entity) => { household.gear = { ...gear(household), blankets: true }; return `${entity.name} bought blankets from the weaver.`; },
      },
    ],
  },
  // The stock pens (owner, 2026-09-24: "players should also be able to buy more horses and other animals. they should be
  // relatively expensive though"; docs/TOWNS.md §4d). No town's research lists a livery or a stock dealer, so the trade is added
  // in the documented way - the larger towns, and Victoria, whose colony's wealth was cattle and horses (docs/town-research/
  // victoria.md §7.7) - kept by invented people. The emigrant was told to buy his stock in Texas: "The emigrant had better buy
  // his cattle and horses here" (Parker, `HIST-TEX-440`). A horse or an ox walks home on a halter beside its buyer
  // (sim/beasts.mjs); cattle and hogs are driven home to the herd (sim/stock.mjs).
  stockman: {
    name: 'stock trader', shop: 'the stock pens',
    offers: [
      {
        id: 'horse', kind: 'sell', label: 'Buy a horse', coin: HORSE_COIN, food: null, most: LEAD_MOST, leads: 'horse',
        does: 'A broken saddle horse, led home on a halter. Another rider out at once: two horses are two people on horseback.',
        refuse: (world, household) => beastsFull(world, household, 'horse'),
        give: (world, household, entity) => boughtBeast(world, household, entity, 'horse'),
      },
      // The mule (owner, 2026-10-03; `MULE_COIN`): ridden by one person as a horse is, slower, and carrying a pack (sim/travel.mjs
      // `MODES.mule`). It is no horse where the war asks for one. Since the owner's answer of the same day it draws a vehicle too:
      // the carreta at a good pace, a laden wagon slowly (sim/draught.mjs).
      {
        id: 'mule', kind: 'sell', label: 'Buy a mule', coin: MULE_COIN, food: null, most: LEAD_MOST, leads: 'mule',
        does: 'A broken mule, led home on a halter: far cheaper than a horse. One rider, at four miles an hour to the horse\'s five, and it carries ten loads to the horse\'s seven. It draws the carreta quicker than the ox, a laden wagon slower. The scouts and the mounted companies still want a horse.',
        refuse: (world, household) => beastsFull(world, household, 'mule'),
        give: (world, household, entity) => boughtBeast(world, household, entity, 'mule'),
      },
      {
        id: 'ox', kind: 'sell', label: 'Buy an ox', coin: OX_COIN, food: null, most: LEAD_MOST, leads: 'ox',
        does: "A broken ox, led home at an ox's pace. It drags logs, or pulls the wagon while the family's other ox is out.",
        refuse: (world, household) => beastsFull(world, household, 'ox'),
        give: (world, household, entity) => boughtBeast(world, household, entity, 'ox'),
      },
      {
        id: 'cattle', kind: 'sell', label: 'Buy a cow and calf', coin: COW_CALF_COIN, food: null, most: COW_CALF_MOST, drives: { cattle: 2 },
        does: 'A cow with a calf at her side, driven home to the herd at a walk. They feed themselves on the range; ride out after them or they stray.',
        refuse: () => null,
        give: (world, household, entity) => boughtStock(world, household, entity, 'cattle', 2),
      },
      {
        id: 'hog', kind: 'sell', label: 'Buy a hog', coin: HOG_COIN, food: HOG_FOOD, most: HOG_MOST, drives: { hogs: 1 },
        does: 'A hog for the mast, driven home. Hogs farrow on the autumn mast, and a hog killed salts down and keeps.',
        refuse: () => null,
        give: (world, household, entity) => boughtStock(world, household, entity, 'hogs', 1),
      },
      // The family's own stock sold (owner, 2026-10-03: "it should be a path to making food and wealth too"; sim/stock.mjs
      // `sellStock`, docs/STOCK.md §10): driven in from the range at the cattle's pace and paid by the head at the flesh they are in
      // (`SALE_COIN`), coin only and outside the keeper's purse - the trader drives them on east (sim/errands.mjs `herd` lines).
      {
        id: 'sell-cattle', kind: 'buy', label: 'Sell cattle', herd: 'cattle', coinEach: SALE_COIN.cattle.fair, most: SALE_MOST.cattle,
        does: `Cattle driven in from the range to the stock trader, who drives them on to Natchitoches: ${reales(SALE_COIN.cattle.thin)} a head thin, ${reales(SALE_COIN.cattle.fair)} in fair flesh, ${reales(SALE_COIN.cattle.fat)} fat. A herd minded on the range is fatter.`,
        refuse: (world, household) => (herdOf(household).cattle >= 1 ? null : 'There are no cattle on the range to sell.'),
      },
      {
        id: 'sell-hogs', kind: 'buy', label: 'Sell hogs', herd: 'hogs', coinEach: SALE_COIN.hogs.fair, most: SALE_MOST.hogs,
        does: `Hogs driven in from the timber to the stock trader: ${reales(SALE_COIN.hogs.thin)} a head thin, ${reales(SALE_COIN.hogs.fair)} fair, ${reales(SALE_COIN.hogs.fat)} fattened on the mast.`,
        refuse: (world, household) => (herdOf(household).hogs >= 1 ? null : 'There are no hogs in the timber to sell.'),
      },
    ],
  },
});
/** Why the family can have no more of this beast: it keeps as many as it can (sim/beasts.mjs `BEASTS_MOST`). */
function beastsFull(world, household, role) {
  const n = beastsOf(world, household, role).length;
  return n >= BEASTS_MOST ? `The family has ${n} ${BEAST_WORDS[role][1]}, as many as it can keep.` : null;
}
/** A horse or an ox bought: the family's now, standing in town with its buyer, and led home by them (sim/beasts.mjs). */
function boughtBeast(world, household, entity, role) {
  const beast = addBeast(world, household, role, entity);
  entity.leads = [...(entity.leads || []), beast.id];
  const n = beastsOf(world, household, role).filter(kept).length;
  return `${entity.name} bought ${beast.name} at the stock pens, to lead home; the family has ${n === 1 ? `a ${BEAST_WORDS[role][0]}` : `${n === 2 ? 'two' : n} ${BEAST_WORDS[role][1]}`} now.`;
}
/**
 * A new wagon bought: the family's now, standing in town with its buyer, with the ox bought this trip yoked to it instead of led
 * home on a halter, and the buyer's own way home is the ox and wagon (`chore.mode`). A horse they rode in on walks home tied on
 * behind (`leads`): one person drives one wagon, and leads one animal.
 */
function boughtWagon(world, household, entity) {
  const ox = beastsOf(world, household, 'ox').find(beast => entity.leads?.includes(beast.id));
  const wagon = addBeast(world, household, 'wagon', entity);
  const leads = (entity.leads || []).filter(id => id !== ox?.id);
  // The horse - or the mule (2026-10-03) - they rode in on.
  const horse = [...beastsOf(world, household, 'horse'), ...beastsOf(world, household, 'mule')].find(beast => beast.borrowedBy === entity.id && !beast.travel && beast.location?.siteId === entity.location?.siteId && !leads.includes(beast.id));
  if (horse) leads.push(horse.id);
  if (leads.length) entity.leads = leads; else delete entity.leads;
  if (entity.chore) entity.chore.mode = 'wagon';
  const n = beastsOf(world, household, 'wagon').filter(kept).length;
  return `${entity.name} bought a new wagon from the wheelwright${ox ? ` and yoked ${ox.name} to it` : ''}, to drive home${horse ? ` with ${horse.name} tied on behind` : ''}; the family has ${n === 2 ? 'two' : n} wagons now.`;
}
/** Cattle or hogs bought: onto the family's herd, and driven home at their pace (sim/stock.mjs `addToHerd`). */
function boughtStock(world, household, entity, kind, head) {
  addToHerd(household, kind, head);
  entity.drives = { ...entity.drives, [kind]: (entity.drives?.[kind] || 0) + head };
  return kind === 'cattle' ? `${entity.name} bought a cow and calf at the stock pens, to drive home to the herd.` : `${entity.name} bought a hog at the stock pens, to drive home.`;
}

/** Which trades stand at each settlement beyond the store, the smith and the carpenter (docs/TOWNS.md §3). The stock pens last, so
 * every other keeper in a new class keeps the building they always had (`placesInLayout` hands them out in this order). */
export const TOWN_TRADES = Object.freeze({
  gonzales: ['blacksmith', 'gunsmith', 'doctor', 'tavern', 'tanner', 'wheelwright', 'mill', 'weaver', 'stockman'],
  'san-felipe': ['blacksmith', 'gunsmith', 'doctor', 'tavern', 'tanner', 'wheelwright', 'mill', 'weaver', 'stockman'],
  columbia: ['blacksmith', 'gunsmith', 'doctor', 'tavern', 'tanner', 'wheelwright', 'weaver', 'stockman'],
  mina: ['blacksmith', 'gunsmith', 'tavern'],
  liberty: ['blacksmith', 'tavern'],
  matagorda: ['blacksmith', 'tavern'],
  victoria: ['blacksmith', 'stockman'],
  // The store, the carpenter and a smith, as in every settlement (docs/TOWNS.md §3), for its one family. Left out of this table
  // until 2026-12-28, so they stood in the town and dealt in nothing: a family near Béxar could buy and sell nowhere.
  bexar: ['blacksmith'],
});

/** The invented keepers, per town and trade. Mixed names, as every town here is (FIC-GONZ-009). */
export const KEEPERS = Object.freeze({
  gonzales: { blacksmith: 'Josiah Pike', gunsmith: 'Tobias Rhine', doctor: 'Dr. Felipe Arocha', tavern: 'Hannah Deering', tanner: 'Calvin Oakes', wheelwright: 'Rafael Cantú', mill: 'Micajah Hobbs', weaver: 'Lucía Benavides', stockman: 'Anselmo Treviño' },
  'san-felipe': { blacksmith: 'Ira Pettibone', gunsmith: 'Seth Haverly', doctor: 'Dr. Josiah Crane', tavern: 'Martha Cudworth', tanner: 'Esteban Lerma', wheelwright: 'Obadiah Fenn', mill: 'Silas Garrow', weaver: 'Prudence Lamb', stockman: 'Amos Birdwell' },
  columbia: { blacksmith: 'Jesse Worrell', gunsmith: 'Daniel Hext', doctor: 'Dr. Amos Kellum', tavern: 'Rebecca Tolliver', tanner: 'José María Huizar', wheelwright: 'Levi Stroud', weaver: 'Charity Pruett', stockman: 'Gideon Marsh' },
  mina: { blacksmith: 'Caleb Varner', gunsmith: 'Wiley Pratt', tavern: 'Nancy Blevins' },
  liberty: { blacksmith: 'Moses Tubb', tavern: 'Dolores Ybarbo' },
  matagorda: { blacksmith: 'Horace Pell', tavern: 'Eliza Crump' },
  victoria: { blacksmith: 'Ramón Sosa', stockman: 'Tomás Villarreal' },
  bexar: { blacksmith: 'Teodoro Pérez' },
});
/**
 * Which of those keepers are women, per town and trade; every other keeper is a man. Authored with the names, not read from
 * them (this project infers nothing from what somebody is called), so the map draws each keeper as who they are
 * (sim/town.mjs `seenAs`). Until 2026-09-24 no keeper had a sex and the page chose a figure by a hash of the id.
 */
export const KEPT_BY_WOMEN = Object.freeze({
  gonzales: ['tavern', 'weaver'], 'san-felipe': ['tavern', 'weaver'], columbia: ['tavern', 'weaver'],
  mina: ['tavern'], liberty: ['tavern'], matagorda: ['tavern'], victoria: [], bexar: [],
});
export const keeperSex = (settlementId, trade) => KEPT_BY_WOMEN[settlementId]?.includes(trade) ? 'female' : 'male';

/**
 * Where every keeper keeps shop, in miles from the town's centre (owner, 2026-09-16: "use one of the pre-existing
 * buildings per shopkeeper for places already built. for new locations give each shopkeeper their own place").
 *
 * **Gonzales is already built** (public/gonzales-art.js): each keeper takes one of its drawn buildings, named by its id
 * there and at its exact position - `tests/shops.test.mjs` reads that file and holds the two together. Marta Ibarra keeps
 * the general store and Josiah Pike the ironworker's yard, as the drawing always labelled them.
 *
 * **Every other settlement is new**: each keeper gets a building of their own, placed round the town's centre and drawn
 * from `world.map.shops` with the trade's sprite. ceiling: the places are invented and evenly spread; the measured plans
 * in docs/town-research/ are where each shop's documented or likeliest lot belongs, once those towns are laid out.
 */
export const GONZALES_PLACES = Object.freeze({
  store: { building: 'gonzales-store-art', x: -.16, y: -.13 },
  blacksmith: { building: 'gonzales-iron-art', x: .18, y: .05 },
  tavern: { building: 'gonzales-house-art-16', x: -.25, y: -.15 },
  wheelwright: { building: 'gonzales-house-art-17', x: -.07, y: -.15 },
  gunsmith: { building: 'gonzales-house-art-18', x: .06, y: -.16 },
  tanner: { building: 'gonzales-house-art-19', x: .23, y: -.10 },
  doctor: { building: 'gonzales-house-art-20', x: -.25, y: .14 },
  weaver: { building: 'gonzales-house-art-21', x: .29, y: .15 },
  carpenter: { building: 'gonzales-house-art-22', x: .19, y: .21 },
  mill: { building: 'gonzales-house-art-23', x: -.12, y: .22 },
  // The stock pens at the edge of town, in the drawing's open shed there (docs/TOWNS.md §4d).
  stockman: { building: 'gonzales-outbuilding-art-2', x: -.32, y: .10 },
});
/**
 * Béxar is drawn already too (public/bexar-layout.js): its three keepers have houses on its two plazas, by their ids there and at
 * their exact places (`bexarToSite`) - tests/review-fixes-1228.test.mjs reads that file and holds the two together.
 */
export const BEXAR_PLACES = Object.freeze({
  store: { building: 'plaza-islas-north-14', x: .033, y: -.051 },
  carpenter: { building: 'plaza-islas-south-19', x: -.009, y: .057 },
  blacksmith: { building: 'plaza-armas-south-9', x: -.101, y: .021 },
});
/** A new town's places, in the order store, carpenter, then its trades. */
const NEW_PLACES = [{ x: -.16, y: -.13 }, { x: .18, y: .05 }, { x: .20, y: -.16 }, { x: -.24, y: .10 }, { x: .04, y: .22 }, { x: -.04, y: -.24 }, { x: .28, y: .18 }, { x: -.28, y: -.06 }, { x: -.16, y: .26 }, { x: .30, y: -.04 }];
/** The building each kind of shop is drawn as in a new town, the stock pens (2026-09-24) among them. stand-in: docs/ART_REQUESTS.md, request 2026-09-16 - the shops of the towns. */
export const SHOP_SPRITES = Object.freeze({ store: 'trading-house', carpenter: 'shop-carpenter', blacksmith: 'shop-blacksmith', gunsmith: 'shop-gunsmith', doctor: 'shop-doctor', tavern: 'shop-tavern', tanner: 'shop-tanner', wheelwright: 'shop-wheelwright', mill: 'shop-mill', weaver: 'shop-weaver', stockman: 'shop-stockman' });
export const SHOP_LABELS = Object.freeze({ store: 'General store', carpenter: 'Carpenter', blacksmith: 'Blacksmith', gunsmith: 'Gunsmith', doctor: 'Doctor', tavern: 'Tavern', tanner: 'Tanner & saddler', wheelwright: 'Wheelwright', mill: 'Mill', weaver: 'Weaver', stockman: 'Stock pens' });
/** Where a keeper stands: just in front of the door. */
const DOOR = 0.012;
const place = value => { const fixed = +value.toFixed(3); return fixed === 0 ? 0 : fixed; };
export const keeperId = (settlementId, trade) => `town-${trade}-${settlementId}`;

/**
 * In a town that is drawn (sim/town-layouts.mjs), every keeper keeps one of its buildings, as Gonzales's do (owner,
 * 2026-09-16: "Use one of the pre-existing buildings per shopkeeper for places already built"). A trade the research
 * places in a documented building - San Felipe's smithy, Peyton's tavern - is there; every other trade takes the next
 * of the town's ordinary houses, nearest the centre first. Returns trade -> { x, y, building } in miles from the site.
 */
export function placesInLayout(settlementId, trades) {
  const layout = TOWN_LAYOUTS[settlementId];
  if (!layout) return {};
  const places = {}, used = new Set();
  for (const trade of trades) {
    const building = layout.buildings.find(b => b.trade === trade && !used.has(b.id));
    if (building) { used.add(building.id); places[trade] = { ...townPoint(layout, building), building: building.id }; }
  }
  const houses = layout.buildings.filter(b => b.filler);
  for (const trade of trades) {
    if (places[trade]) continue;
    const building = houses.find(b => !used.has(b.id));
    if (!building) continue;
    used.add(building.id); places[trade] = { ...townPoint(layout, building), building: building.id };
  }
  return places;
}

/**
 * Put the keepers in the towns. On the invented country only Gonzales exists; on the real land every
 * settlement a family lives near. Gonzales's blacksmith is Josiah Pike, who has always been there, so he
 * is given the trade rather than a second smith. Called once, when the world is built.
 */
/**
 * Put the keepers in the towns, each at their own door. On the invented country only Gonzales exists; on the real land
 * every settlement a family lives near. The store and the carpenter were made by sim/town.mjs, and Gonzales's blacksmith is
 * Josiah Pike, who has always been there; they are given their doors here with everybody else, and every shop is written
 * to `world.map.shops` so a town's buildings can be drawn for anybody, whether or not one of their family is standing there.
 * Called once, when the world is built.
 */
export function createShopkeepers(world, near, only = null) {
  for (const [settlementId, trades] of Object.entries(TOWN_TRADES)) {
    if (only && settlementId !== only) continue;
    const site = world.map.sites[settlementId];
    if (!site) continue;
    const families = settlementId === 'gonzales' && !near.length ? (world.playerCount || 15) : near.filter(home => home.settlementId === settlementId).length;
    if (!families) continue;
    const gonzales = settlementId === 'gonzales';
    const existing = gonzales
      ? { store: world.entities['town-ibarra'], carpenter: world.entities['town-carpenter'], blacksmith: world.entities['town-pike'] }
      : { store: world.entities[`town-store-${settlementId}`], carpenter: world.entities[`town-carpenter-${settlementId}`] };
    const shops = [];
    const layoutPlaces = placesInLayout(settlementId, ['store', 'carpenter', ...trades]);
    ['store', 'carpenter', ...trades].forEach((trade, index) => {
      const at = gonzales ? GONZALES_PLACES[trade] : settlementId === 'bexar' ? BEXAR_PLACES[trade] : layoutPlaces[trade] || NEW_PLACES[index % NEW_PLACES.length];
      if (!at) return;
      let keeper = existing[trade];
      if (!keeper && TRADES[trade]) {
        const id = keeperId(settlementId, trade);
        const buys = TRADES[trade].offers.some(offer => offer.kind === 'buy');
        keeper = world.entities[id] = {
          id, name: KEEPERS[settlementId][trade], sex: keeperSex(settlementId, trade), kind: 'person', householdId: null, depth: 'moderate', principal: false,
          resident: trade, deals: [trade],
          ...(buys && { purse: KEEPER_PURSE_PER_FAMILY * families }),
          about: `keeps ${TRADES[trade].shop} at ${site.name}`,
          travel: null, health: { condition: 'well' }, task: 'work',
        };
      }
      if (!keeper) return;
      if (TRADES[trade]) keeper.deals = [...new Set([...(keeper.deals || []), trade])];
      keeper.townSiteId = settlementId;
      keeper.shopSpot = { x: at.x, y: place(at.y + DOOR) };
      keeper.location = { x: place(site.x + keeper.shopSpot.x), y: place(site.y + keeper.shopSpot.y), siteId: settlementId };
      shops.push({ trade, keeperId: keeper.id, x: at.x, y: at.y, label: SHOP_LABELS[trade], sprite: SHOP_SPRITES[trade], ...(at.building ? { building: at.building } : {}) });
    });
    world.map.shops = { ...(world.map.shops || {}), [settlementId]: shops };
  }
}

/**
 * Every keeper of a drawn town back at the door of the building the layout draws them in, where it now draws it: a class saved
 * before the town lots were drawn wider than surveyed (sim/town-layouts.mjs `TOWN_SPREAD`, owner 2026-10-27) kept its keepers
 * at the doors of the surveyed town, a third as far from its heart, and would have drawn them standing in the street between
 * the new lots. Called by server/storage.mjs `readSave`, the one door every save comes through, so no `saveVersion` moves:
 * nothing is added or read another way, and a class saved since is already where this puts it. A keeper away from the town
 * comes back to the new door by `advanceShopkeepers`, which reads `shopSpot`; one standing in it is put at it now.
 */
export function keepersToTheirDoors(world) {
  for (const [settlementId, shops] of Object.entries(world?.map?.shops || {})) {
    const layout = TOWN_LAYOUTS[settlementId];
    if (!layout || !Array.isArray(shops)) continue;
    for (const shop of shops) {
      const building = shop?.building && layout.buildings.find(b => b.id === shop.building);
      if (!building) continue;
      const at = townPoint(layout, building);
      shop.x = at.x; shop.y = at.y;
      const keeper = world.entities?.[shop.keeperId];
      if (!keeper?.shopSpot || keeper.townSiteId !== settlementId) continue;
      keeper.shopSpot = { x: at.x, y: place(at.y + DOOR) };
      const site = world.map.sites?.[settlementId];
      if (site && !keeper.travel && keeper.location?.siteId === settlementId) keeper.location = { x: place(site.x + keeper.shopSpot.x), y: place(site.y + keeper.shopSpot.y), siteId: settlementId };
    }
  }
}

/**
 * A class saved before Béxar's keepers kept shop (2026-12-28), with a family near Béxar, has them open now. Called by
 * server/storage.mjs `readSave`; no `saveVersion` moves, for nothing it holds is read another way.
 */
export function openBexarShops(world) {
  if (!world?.entities?.['town-store-bexar'] || world.map?.shops?.bexar) return;
  createShopkeepers(world, Object.values(world.map.sites).filter(site => site.kind === 'homestead' && site.settlementId), 'bexar');
}

/** Keepers keep to their doors, stepping out and back as the day goes. Deterministic from the tick. */
export function advanceShopkeepers(world) {
  for (const entity of Object.values(world.entities)) {
    if (!entity.shopSpot || entity.travel) continue;
    const site = world.map.sites[entity.townSiteId];
    if (!site) continue;
    // A step out to the street and back: never far enough to leave the door.
    const out = Math.floor(world.tick / 4 + entity.id.length) % 3 === 0 ? 0.008 : 0;
    entity.location = { x: place(site.x + entity.shopSpot.x + out), y: place(site.y + entity.shopSpot.y), siteId: entity.townSiteId };
  }
}

/** The trades with a keeper standing in this town now. */
export const tradesAt = (world, siteId) => Object.keys(TRADES).filter(trade => Object.values(world.entities).some(entity =>
  entity.deals?.includes(trade) && entity.location?.siteId === siteId && !entity.gone && entity.health?.condition === 'well'));

/** Every counter option for a trade: an offer paid in coin and in food, or a sale for coin or food, or a service. */
export function counterOptions(trade) {
  return [
    ...TRADES[trade].offers.filter(offer => !offer.herd).flatMap(offer => offer.kind === 'service'
      ? [{ id: `${trade}:${offer.id}`, label: offer.label, note: offer.does }]
      : offer.kind === 'buy'
        // A keeper who does not pay in food for a thing - the store, buying food itself - offers only the coin (2026-09-17).
        ? [
          ...(offer.coinEach ? [{ id: `${trade}:${offer.id}:coin`, label: `${offer.label} for coin`, note: offer.does }] : []),
          ...(offer.foodEach ? [{ id: `${trade}:${offer.id}:food`, label: `${offer.label} for food`, note: offer.does }] : []),
        ]
        // A thing the keeper sells for coin only - the store's hoe - has no food price, and no food option (found 2026-09-24:
        // the counter offered "Buy a sound hoe: null food", and a worn hoe was replaced for nothing).
        : [
          ...(Number.isFinite(offer.coin) ? [{ id: `${trade}:${offer.id}:coin`, label: `${offer.label}: ${reales(offer.coin)}`, note: offer.does }] : []),
          ...(Number.isFinite(offer.food) ? [{ id: `${trade}:${offer.id}:food`, label: `${offer.label}: ${offer.food} food`, note: offer.does }] : []),
        ]),
    { id: 'leave', label: 'Nothing today', note: 'Nothing spent' },
  ];
}

const parse = optionId => { const [trade, offerId, pay] = optionId.split(':'); return { trade, offer: TRADES[trade]?.offers.find(o => o.id === offerId), pay }; };

/** Why this counter option cannot be taken now, or null. */
export function counterRefusal(world, household, entity, optionId) {
  const { offer, pay } = parse(optionId);
  if (!offer) return 'That is not for sale here.';
  const why = offer.refuse(world, household, entity) || offer.atCounter?.(world, household, entity);
  if (why) return why;
  if (offer.kind === 'sell' && !Number.isFinite(pay === 'coin' ? offer.coin : offer.food)) return pay === 'food' ? `${TRADES[parse(optionId).trade].shop.replace(/^the /, 'The ')} wants coin for it, not food.` : 'That is not sold for coin.';
  if (offer.kind === 'sell' && pay === 'coin' && (household.resources.money ?? 0) < offer.coin) return `It costs ${reales(offer.coin)}, and there is not that much coin in the house.`;
  if (offer.kind === 'sell' && pay === 'food' && (household.resources.food ?? 0) < offer.food) return 'There is not enough food to pay with.';
  // A shop that has all it can use of a good takes no more of it, for coin or for food (sim/market.mjs).
  if (offer.kind === 'buy') { const full = marketRefusal(world, entity.location?.siteId || household.settlementId || 'gonzales', parse(optionId).trade, offer.good); if (full) return full; }
  if (offer.kind === 'buy' && pay === 'coin' && !OUTSIDE_PURSE[parse(optionId).trade]?.includes(offer.good) && purseHeld(world, world.entities[entity.chore?.traderId]) < offer.coinEach) return 'The keeper has no coin left to pay out.';
  return null;
}

/** Take the option: pay, receive, and say it. Called by the `shop` step in sim/chores.mjs. */
export function takeCounter(world, household, entity, optionId) {
  const { trade, offer, pay } = parse(optionId);
  const trader = world.entities[entity.chore?.traderId];
  const why = counterRefusal(world, household, entity, optionId);
  if (why) {
    record(world, 'consequence', { actorId: entity.id, householdId: household.id, importance: 2, text: `${entity.name} could not: ${why}` });
    return;
  }
  if (offer.kind === 'buy') {
    // Sold by the lot: `per` is how many go to one payment (the store's four food a real - five 2026-09-17 to -28; one of anything else),
    // every whole lot carried, and no more than the keeper's purse pays for. What will not make a whole lot stays at home.
    // Since 2026-09-28 (sim/market.mjs) the store and the weaver take only what they can use, at a price that falls as they fill;
    // the store pays for cotton and food outside its purse (owner, 2026-09-16), every other keeper from the purse.
    const carried = Math.floor(Math.min(household.resources[offer.good] ?? 0, vehicleCarry(world, entity, entity.chore?.mode)));
    const siteId = trader?.townSiteId || entity.location?.siteId || household.settlementId || 'gonzales';
    const outside = OUTSIDE_PURSE[trade]?.includes(offer.good);
    const sale = marketSale(world, siteId, trade, offer, carried, pay, { coinLimit: pay === 'coin' && !outside ? purseOf(world, trader) : Infinity });
    const units = sale.sold;
    if (units < 1) return;
    recordSale(world, siteId, trade, offer.good, units);
    household.resources[offer.good] = round((household.resources[offer.good] ?? 0) - units);
    if (pay === 'coin') {
      const got = sale.got;
      if (!outside) trader.purse -= got;
      household.resources.money = (household.resources.money ?? 0) + got;
      record(world, 'consequence', { actorId: entity.id, householdId: household.id, importance: 2, coin: got, text: `${entity.name} sold ${units} ${offer.good} to ${trader.name} for ${reales(got)}.` });
    } else {
      const got = sale.got;
      household.resources.food = round((household.resources.food ?? 0) + got);
      record(world, 'consequence', { actorId: entity.id, householdId: household.id, importance: 2, text: `${entity.name} sold ${units} ${offer.good} to ${trader.name} for ${got} food.` });
    }
    return;
  }
  if (offer.kind === 'sell') {
    if (pay === 'coin') {
      household.resources.money = (household.resources.money ?? 0) - offer.coin;
      if (trader) trader.purse = purseOf(world, trader) + offer.coin;
      record(world, 'consequence', { actorId: entity.id, householdId: household.id, coin: -offer.coin, text: `${entity.name} paid ${reales(offer.coin)} at ${TRADES[trade].shop}.` });
    } else {
      household.resources.food = round((household.resources.food ?? 0) - offer.food);
    }
  }
  record(world, 'property', { actorId: entity.id, householdId: household.id, importance: 2, text: offer.give(world, household, entity) });
}

// ---------------------------------------------------------------------------------------------- what the goods do

/** How much of a mile's weariness this person pays, for what the family owns: shoes on foot, a saddle on the horse or the mule. */
export function gearExertionShare(world, entity, modeId) {
  const household = world.households[entity.householdId];
  if (!household) return 1;
  if (modeId === 'foot' && gear(household).shoes) return SHOES_SHARE;
  if ((modeId === 'horse' || modeId === 'mule') && gear(household).saddle) return SADDLE_SHARE;
  return 1;
}
/** How much faster a family's ox and wagon go, put in good order. */
export const wagonSpeedShare = (world, entity, modeId) => modeId === 'wagon' && gear(world.households[entity.householdId] || {}).wagon ? WAGON_SPEED_SHARE : 1;
/** How much better sleeping by the wagon mends, with blankets. */
export const campRestShare = household => gear(household).blankets ? BLANKET_SHARE : 1;
/** Whether the family's rifle is in order for this shot. */
export const rifleTrue = household => (household?.rifle?.shots ?? 0) > 0;
/** A shot spent: one fewer while the rifle stays true. */
export function spendRifleShot(household) {
  if (!rifleTrue(household)) return;
  household.rifle = { shots: household.rifle.shots - 1 };
}

/** Stored shop state that could not have been bought. */
export function shopsInvalid(world) {
  for (const household of Object.values(world.households)) {
    if (household.gear !== undefined && (!household.gear || typeof household.gear !== 'object' || Object.entries(household.gear).some(([key, value]) => !['shoes', 'saddle', 'wagon', 'blankets'].includes(key) || value !== true))) return 'Invalid gear';
    if (household.rifle !== undefined && (!Number.isInteger(household.rifle?.shots) || household.rifle.shots < 0 || household.rifle.shots > TUNED_SHOTS)) return 'Invalid rifle';
    if (household.resources?.hides !== undefined && (!Number.isInteger(household.resources.hides) || household.resources.hides < 0)) return 'Invalid hides';
  }
  return null;
}
