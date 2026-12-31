**Amended 2026-09-27 ([SCRAPE.md](SCRAPE.md) §11-§16, not released):** a family is no longer overtaken by sitting within five miles
(or moving within a mile and a half) of a column's head. Only a column on its dated road or a cavalry patrol out ahead of one can
see a family, from how far depending on the wagon, the road, the cover, the weather and the hour (sim/pursuit.mjs); the soldiers come
after it, call on it to halt ("¡Alto!"), take it if it halts or they catch it (`overtake`, as before), and fire on it if it runs.
The warning at twenty miles and its question stand (since 2026-09-29 the question's notes say the sighting rule, not a distance, and
it is put once for each column on each stretch of the road: triage 1.10 and 2.3). The family also chooses its own way east and changes it on the road
(sim/flight-route.mjs).

# The road east: what a family does besides run, and what runs behind it

**Amended 2026-09-26 ([SCRAPE.md](SCRAPE.md), not released):** the pursuit's columns are now the record's (docs/battle-research/mexican-advance.md,
`HIST-TEX-580` to `-597`) and live in `sim/advance.mjs`: Sesma at Gonzales on March 14 and on the Colorado from the 20th,
Santa Anna's from Béxar on March 31 by the Atascosito crossing, San Felipe and Thompson's ferry (above Richmond, not below) to
Harrisburg and New Washington, Cos, Gaona, Urrea and Filisola on their own dated roads. The rows below that name the old dated
places and say "the game's burning of a family's farm stays the Texas army's" are superseded: a family's farm burns only when a
column's foragers reach it inside the burn zone. A family warned of one column stays warned of it while it is within reach; one
already stripped where it sits is not taken again until it sets out; and none is overtaken in the day its order gives it.

**Status: owner-asked 2026-09-16, built 2026-09-17 in the owner's absence.** Amends `docs/COLONIES.md` §6p (the Runaway Scrape)
in what happens between leaving and arriving. `sim/road.mjs` (the chores, the questions, the weather, the pursuit; registered
into the chore table by `registerRoadChores`), `sim/scrape.mjs` (the flight's state, which the road writes its fields onto),
`sim/neighbours.mjs`, `sim/auto.mjs`, `sim/clock.mjs`, `sim/host.mjs`, `public/family-panel.js`, `public/app.js`.
Research: `HISTORY.md` `HIST-TEX-068` to `-074`; what is invented, `FIC-GONZ-049` to `-052`.

## 1. What the owner asked for

> "Players that are running during the Runaway Scrape, they need things to do besides just running. Wasn't it wet? Wagon
> could get stuck and they'd need to free it. Hunt for food while at camp? Various things. The Mexican army should be close
> enough that if players spend too much time in one place that they could be caught. Historically accurate consequences."
>
> — the owner, 2026-09-16

## 2. The design choices made in the owner's absence

Each row is **chosen by default; the owner may change it.** The grounding is what the record read on 2026-09-17 says
(`HISTORY.md` rows); the number is this game's.

| Choice | As built | Grounding |
| --- | --- | --- |
| Which days it rains | About half the days of the spring, decided by a share hashed from the class's seed and the day, so the whole class shares one sky (`rainyDay`, `RAIN_SHARE`). | "The weather that spring was unusually cold and wet"; the rivers "swollen and impassable" (`HIST-TEX-068`). The record has no calendar of the rain. |
| When a wagon bogs | A family moving with its wagon on a rain day bogs at one in two, rolled once a day (`BOG_SHARE`); a family on foot never does. | Harris's wagon and four carts fast in the mud on the prairie (`HIST-TEX-069`). |
| Freeing it: dig | Eight hours, everybody grown worn by eight miles' worth, the ox spent - half pace for a day, and a second dig-out in that day takes sixteen hours (`DIG_HOURS`, `DIG_MILES`, `OX_SPENT_HOURS`, `SPENT_PACE`). The family's default and its neighbours'. | "They had to be unloaded and pulled out"; all the oxen together could not move it (`HIST-TEX-069`). |
| Freeing it: wait | Nothing spent; the wagon comes free on the first dry day after. The pursuit does not wait. | Harris's party "had to stay there until morning" (`HIST-TEX-069`). |
| Freeing it: leave the wagon | The wagon and the ox stay in the mud (drawn there, `condition: lost`); the family carries 1.25 of the wagon's room per grown person, food first, then the tools, then the chest and the spinning wheel (since 2026-09-29, docs/SCRAPE.md §18), and goes on on foot - faster than the wagon. Asked twice on the page. At a crossing it fords at once. | "We had to leave the sleigh" (`HIST-TEX-069`); walking is the game's faster pace (`sim/travel.mjs`). |
| Who answers, and when | *(Auto is off on the road since 2026-12-30: docs/SCRAPE.md §22.)* The family's question, on its main person's card with a "!" (`needsOf` kind `road`), each answer with its price; twelve ticks of patience (`ROAD_PATIENCE_TICKS`) with the calendar held at the farming scale for a played family deciding - **since 2026-09-29 ninety real seconds, the same at every pace** (owner, "Real-time limits"; `QUESTION_BUDGETS.road` in `sim/decision-budget.mjs`, `FIC-GONZ-906`), counted down on the "!" - then **the question lapses** (owner, 2026-09-27: "questions that are not answered fast enough disappear"; `lapseRoad`, `sim/lapse.mjs`): nothing is chosen - the bogged wagon stays in the mud until the ground dries, and with the army close behind whatever the family was doing goes on - and the record says so. Until 2026-09-27 it was answered as auto answers, the question's own fallback. A main person on auto or a family nobody is at the screen for is answered the next tick; a family nobody plays by its director through `applyAction`. | The shape every question here takes (`docs/FAMILY_PANEL.md` §11, `FIC-GONZ-048`). |
| The hunt from the camp | One grown hand goes out from wherever the family has halted, or from its refuge; the family halts while they are out (`halts`); the shot is asked as at home, decided by the same steadiness (`autoChoice`); one powder; six food for a hit, more for a good hand (`CAMP_HUNT_FOOD`). | The owner's "Hunt for food while at camp?"; the record has cold corn bread and beef and no hunting (`HIST-TEX-071`), so the yield is modest. |
| Food among the families | At a crossing wait or the refuge, a real buys two food (`CAMP_FOOD_PER_REAL`), against five in town; since 2026-12-30 one trip buys up to ten days of it (docs/SCRAPE.md §22). No skill bears on it. | Those on horseback "supplied with provisions by other campers"; "a scarcity of bread" (`HIST-TEX-071`). |
| Nursing the sick | A day's nursing halts the family; nobody sick dies while it lasts; each sick person is a day nearer mending when it is done (`tend-sick`). **Since 2026-09-27** (docs/DISEASE.md, sim/disease.mjs): the sickness is named, nobody dies of being sick - only of being very sick, which the family is told a day before - and nursing keeps the very sick alive that day and the next, and brings one who is also resting past the worst. | Harris's mother nursed the sick child until she had to rest; a family that stopped at Liberty (`HIST-TEX-072`). |
| Stopping to rest (2026-09-27) | **The owner: "stopping to rest should help characters recover."** "Stop and rest a day" (`rest-road`, anyone of ten or more, offered while somebody with the family is sick or tired and the family is moving) halts the family two ticks, a day at the road's pace; a sick person resting mends two days a day and is half as likely to get worse; riding, one day and the ordinary risk; walking or working, half a day and double. **Every halt is rest** - a crossing's wait, the mud, a camp to hunt or nurse - for all but whoever is at the work. No miles, the food eaten, and the columns do not halt. | Harris's party "resting a few days" at Liberty (`HIST-TEX-671`); `FIC-GONZ-671`. |
| Camping apart (2026-09-27) | At a crossing or a refuge, "Camp apart from the crowd" (`camp-apart`) moves the family's camp upstream: nobody of it takes the measles or whooping cough going round the families at the Trinity or Lynch's ferry in the record's weeks, and the camp's water is its own (no flux); it trades with nobody there, and at a crossing its turn comes half a day later. Word of the sickness goes along the road with the families at fifteen miles a day, into the family's journal. | Harris at the Trinity (`HIST-TEX-639`, `-072`); `FIC-GONZ-670`, `-675`. |
| The pursuit's shape | **Owner, 2026-09-17: "Game's roads, same dates."** Each column a head marching along the map's roads between dated places, at whatever pace on each stretch brings it in on the record's date; across country only where the map's road would be more than 1.6 times the straight line (`ROAD_DETOUR`: Gonzales to the Colorado, which the map has no road for), and from the Columbia road to Thompson's ferry, which is no place on the map (`via`). The dated places: Santa Anna's Gonzales (March 24) → the Colorado (April 1) → San Felipe (April 7) → the Brazos below Richmond (April 12) → Harrisburg (April 15) → Lynchburg (April 20), ending at San Jacinto the afternoon of the 21st; Urrea's Refugio → Goliad → Victoria (March 21) → Matagorda (April 17) → Columbia (April 20) → Brazoria; Gaona's Mina (March 26) → San Felipe (April 12) (`columns`). The settlements' days are `SETTLEMENT_DAYS`; the rest is `ceiling:`. | `HIST-TEX-065`, `-066`, `-073` (Thompson's ferry April 12), `-067`. |
| The warning | A column within twenty miles (`WARNING_MILES`): written into the family's record, shown on the card ("Santa Anna's column is about 14 miles off, making for Harrisburg"), and put to the family once per column (since 2026-09-29, once per column on each stretch of the road: `flight.warned`, cleared at each refuge reached, so a warning that flickered at the edge of the range, or came back as the family set out, is neither written nor asked again) with the choice to **press on** (break camp; from a refuge, go on east to the next), **stay**, or **leave the wagon**. | The owner: "close enough that ... they could be caught"; the families at Lynch's ferry who fled the approaching army (`HIST-TEX-070`). |
| Being overtaken | **Owner, 2026-09-17: kept as it is, "but with a minus glory consequence", "Like a desertion."** A family halted, camped or at its refuge within five miles of a head (`OVERTAKEN_MILES`; a moving family within a mile and a half) is overtaken: the wagon, the ox, the horse and everything in the wagon taken (the tools, the chest and the spinning wheel with it since 2026-09-29, docs/SCRAPE.md §18); grown men taken prisoner at one in two by hashed share (`PRISONER_SHARE`); everybody else let go, on foot with nothing; coin kept; never twice by the same column; and the family loses glory as a desertion costs - twice what enlisting is worth, by the miles from home, once for each column (sealed, told only at the end). A played family is spotlit on the Host's page. **Nobody overtaken dies.** | The ferryman, the printers, the workmen and residents at New Washington, the boy who would not give up his horse, the looted warehouses and torn-up houses (`HIST-TEX-073`); no source read has a family killed on the road. |
| Where the Mexican army's own burnings show | Harrisburg and New Washington are burned by Santa Anna, San Felipe and Gonzales by the Texans. The game's burning of a family's farm stays the Texas army's, as the owner decided. | `HIST-TEX-074`. |

## 3. As built

- **The weather** (`rainyDay`, `weatherOf`): the family's card says *It is raining.*; the projection carries `flight.weather`.
- **The bog** (`advanceRoad`): on a rain day a family moving with its wagon may bog; everybody travelling with it is halted
  (`travel.halted`, recomputed every tick in `advanceFlight` from the river, the mud and the camp together); the question
  `bog` opens on `household.flight.ask` with `dig`, `wait`, `abandon`; the Host's row reads *bogged in the mud on the road
  east to San Felipe de Austin*. Dug out: `flight.oxSpentUntil`, every traveller's `travel.speed` at half the wagon's, the
  diggers' `exertion` up by `DIG_MILES` (so a tired hand misses the next shot); rested a day later. Left: the wagon and ox
  keep a halted `travel` with `purpose: 'lost'` and `condition: 'lost'` where they stood, the people walk (`mode: 'foot'`).
- **A line in the river** (`fish-road`, 2026-09-20, `FIC-GONZ-178`). The camp hunt wants powder and the trade wants coin,
  so a family that fled with neither could not eat at all. At a crossing or at a refuge - the family is standing at the
  water, and every refuge the flight makes for is on a river - two hours with a line brings back `ROAD_FISH_FOOD` (2)
  food for nothing. Two and not the three the same hours bring at the family's own creek, because five thousand people
  are camped on the same bank (`HIST-TEX-238`); and **refused while the river is over its banks** (`WATER_SHUT`,
  sim/weather.mjs), because Dilue Harris's flooded Trinity is why those families were hungry and must not be where they
  are fed. A river merely up is still fished: the flight is in the wet spring, and a line that shut with the water would
  be shut exactly when it is wanted. **Measured** over six classes of thirty families: Columbia 109 → 31 hungry ticks,
  Matagorda 100.5 → 33, Gonzales 52.5 → 6, the median family 8.5 → 4, and the final number, the glory and the hunting do
  not move at all ([study](evidence/biome-balance-road-fish-after.json), [injections](evidence/road-fish-injections.json),
  11 of 11 caught).
- **The camp**: a road chore with `halts` (`hunt-road`, `tend-sick`, `fish-road`) halts the family through its `begin` hook and the
  family goes on the tick it ends; `trade-crossing` needs no halt (the family is already waiting). A road chore runs while
  its person's travel is halted (`advanceChore`), is offered only on the road (`choresFor`), and refuses in words through
  its own `refuse` hook (`roadChoreRefusal`: not on the road; the wagon in the mud; nobody sick; no families camped here).
- **The pursuit** (`columns`, `columnHead`, `pursuit`): the nearest head to the family's point each tick; `flight.danger`
  while one is within `WARNING_MILES` (its name, miles, and the place it makes for), the `danger` question once per column;
  `overtake` when in reach. `flight.overtaken`, `flight.overtakenBy`. A family that pressed on from its refuge sets out again
  by `moveOn` (`status: 'fled'`, the refuge it left counted as crossed).
- **Who decides**: `answerRoad` (action `road-answer`, `option`), `roadAutoAnswer` (the fallback, first open) used by
  `advanceAuto` for an absent family or a main person on auto, by `advanceRoad` after `ROAD_PATIENCE_TICKS` for a family nobody
  is reading (a played family at its screen lapses after ninety real seconds instead, 2026-09-29), and by the
  neighbours' director from the projection's own `fallback` through `applyAction`. The director also sends one grown hand
  to hunt from the camp when food is short and there is a shot in the house, **puts a line in the river when there is no
  shot**, nurses whoever is sick, and buys food with a real at a crossing - none of it while a column is near or the wagon
  is in the mud.
- **The calendar** holds at the farming scale only while a played family has a road question open (`deciding`), never
  for the road itself.
- **The page**: the flight card on the road (`renderFlight`) says where the family is, the weather, the mud, the camp and
  the danger, and lays out the open question's answers with their prices, disabled where the world would refuse them;
  leaving the wagon is asked twice. Three icons on the panel, drawn as glyphs until Astra's frames come (`stand-in:`).
- **The Host**: `whereWords` - *bogged in the mud on the road east to …*, *waiting to get over at …*, *camped on the road
  east to …: hunt from the camp*, *overtaken by the Mexican army on the road east to …*, *at Liberty, fled from home: nurse
  the sick*; `waitingOn` counts the road's question; the spotlight goes to a played family overtaken.
- **Stored** on `household.flight`: `bog` (`minute`, `day`, `freeing`/`waiting`), `bogDay`, `oxSpentUntil`, `ask` (`id`,
  `openedMinute`, `openedTick`), `danger`, `overtaken`, `overtakenBy`; on a beast, `condition` `lost` or `taken`. Every one
  is absent until it happens, validated by `roadInvalid`; no save version moved.

- **The crossings of every road** (2026-09-19, `docs/MAP_ACCURACY.md` §10): the roads now have a ford, a ferry or a bridge
  wherever they meet water, and a ferry is an hour's wait. The flight is not given that hour: its families wait where they
  always did - the Colorado crossing, Beeson's, the Atascosito crossing (ferries now, marked `stage`) and San Felipe,
  Washington, Lynchburg and Liberty - for `CROSSING_HOURS` (half that for a family gone before any order, docs/SCRAPE.md §19), and pass the other fords and ferries as road
  (`findWay(..., { ferries: false })` in `sim/scrape.mjs` and `moveOn`).

### 3b. The road as a picture (2026-12-28)

The road card opens with a painted strip of what the family is in (public/road-scene.js): deep mud, families waiting at the river, a wet
camp, smoke on the horizon with troops near, timber or open prairie. The family's own wagon is set on it. It is read off the flight the
page already had, and tells the family nothing its words do not. The scenes: docs/ART_DELIVERY_2026-12-28-ROAD-EAST.md.

A family on the road is no longer asked where its house will stand: the *Pick a house* card stood over the Scrape for a family that had
not built (sim/homesite.mjs `awayEast`). It is asked again when it is home.

### 3c. The wagon stuck again (2026-12-28)

The game review counted a family asked about the bogged wagon fourteen times in one Scrape. It is asked **twice on a stretch of road**
(`BOG_ASKS`, `FIC-GONZ-1244`); after that the family does as it did the last time, and its journal says so. If that can no longer be done
it waits for the ground to dry. Setting out again from a refuge is a new stretch, and asks again.

## 4. Proof

- `tests/road.test.mjs` (8): the bog, the hold, digging out and the spent ox; waiting and leaving the wagon; the hunt from
  the camp; the warning and pressing on; the overtaking and the spotlight; the director, auto and absence; nursing and the
  trade; the Host's words and a saved road refused. Ten injections (`docs/evidence/road-injections.json`), each failing its
  own test and only it, except the calendar's hold, which three tests guard.
- `npm run test:road` (`scripts/road-browser-proof.mjs`, same computer): the bog's "!" opening the card with three priced
  answers and digging out pressed; the hunt from the camp pressed on the panel and the family halted; the Host's rows in
  the road's words; the warning's "!" and *Go on east to Lynchburg* pressed; nothing sideways at 400 px.
- `npm run test:whole-game` and `npm run test:solo-game` rerun, since both play through the spring.

## 5. Ceilings

- `ceiling:` the columns march the map's roads (owner, 2026-09-17) but the dates between the settlements' days are placed,
  and the pace within a stretch is even; the record's day-by-day marches are the way out. Gonzales to the Colorado went
  across country until 2026-09-17, when the road from Gonzales to Beeson's was put on the map (`HIST-TEX-087`); the
  columns march it now.
- `ceiling:` a column's reach is a circle, so a family a few miles off its road is as much in danger as one on it; the
  record has the ferry crossings taken and the roads' towns looted, not the country between.
- `ceiling:` Washington's `enemy` day in `SETTLEMENT_DAYS` (April 10) has no column here, and Lynchburg's crowd was on the
  east bank of the San Jacinto, which Santa Anna never crossed; both are the settlements' days as decided before this.
- `ceiling:` the rain is one sky for the whole class, uniform over the spring; the record's rains grew heavier from late
  March.
- `ceiling:` the death skipped while somebody nurses is not proved by injection - it is a roll at 2 in 100 a day and no
  seed was searched for a patient whose share would die that day.
- `ceiling:` coin is not taken by the army; a purse taken is the way out if the owner wants it.
- `ceiling:` the line goes in at a crossing or a refuge and nowhere else, though the road crosses bayous the whole way;
  the two are where the family is standing still, which is what makes them the places it can fish. The hunger left at
  Columbia and Matagorda after it (31 and 33 ticks, from 109 and 100.5) is the days between the crossings and the days
  the river is in flood.
