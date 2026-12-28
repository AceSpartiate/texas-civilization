# The woods on a family's land, hunting it, felling it, and building a house from it

**Status: house plot and staged construction completed 2026-09-15 (§8.1); steps 1 to 4 - the woods, the trees drawn, hunting on the family's land, felling and hauling - built 2026-09-15 (§4.4, §4.5, §5.1, §6.1.1; [evidence](evidence/woods-data.json), [browser](evidence/woods-browser.json), [hunting](evidence/hunt-land.json), [felling](evidence/felling.json)).** Read this in full before changing where timber stands, what a
hunt finds, felling, logs, or how a house is planned and raised. It amends `docs/SETTLING_IN.md` §5–6 (a house is
no longer one of four fixed layouts raised as one bar of work) and `docs/LAND_GRANTS.md` §8.4 (timber is no longer
"within 0.9 miles of a river and 0.2 of a creek" everywhere).

---

## 1. What the owner asked for

> "find resources on forests of Texas locations. I want realistic forest population. players should be able to
> hunt on their own land. players should have to cut down trees to build their houses. construction of a house
> should be more interactive. players can build a prebuilt plan (historically relevant like a dogrun, or they can
> freebuild their house using the construction assets we have."
>
> — 2026-09-15

| Question | Owner's answer, 2026-09-15 |
| --- | --- |
| Where does the woods' pattern come from? | **Download the two government maps**: LANDFIRE's pre-settlement vegetation (Biophysical Settings) and EPA's Level IV ecoregions of Texas, built into a grid the game ships, as the elevation was. The owner's email was given to LANDFIRE's download service, which requires one. |
| How does free building work? | **Rooms on a grid.** A house plot on which the family places period pieces — log pens (round or hewn), an open passage, a chimney, a shed room, a porch, a loft. Every piece states its logs and hours. The historical plans are presets of the same pieces. |
| Real time, or a class-length house? | **Real counts, compressed time.** Real numbers of trees and logs, each tree felled on the family's own land and leaving a stump; minutes of game time a tree and a course of logs, not hours, so a house can stand inside a class. Marked `ceiling:`. |

---

## 2. Resources found

### 2.1 Where the woods stood: data

| Source | What it is | How it is used |
| --- | --- | --- |
| **LANDFIRE Biophysical Settings, LF 2016 (`LF2016_BPS`)**, USGS/USDA, public domain. Requested 2026-09-15 through the LANDFIRE Product Service for 99–94°W, 28–32°N, resampled to 240 m, geographic coordinates; 2,120 × 1,706 cells, 1 MB zipped. | A modelled map of the vegetation that "may have been dominant on the landscape prior to Euro-American settlement". Forty-nine settings occur in the colonies box; by area the largest are Texas-Louisiana Coastal Prairie, Southern Blackland Tallgrass Prairie, East-Central Texas Plains Post Oak Savanna and Woodland, Edwards Plateau Limestone Savanna, Gulf Coastal Plain Floodplain Systems, Tamaulipan Thornscrub, and West Gulf Coastal Plain Pine-Hardwood Forest. It maps the **Lost Pines** (East-Central Texas Plains Southern Pine Forest) round Bastrop, which is Mina. | Which kind of woods stands in each 240 m cell of the real map. Not kept in the repository; `scripts/build-woods.mjs` builds `public/terrain/colonies-woods.bin.gz` from it. |
| **LANDFIRE BpS model descriptions** (Forest Service Fire Effects Information System, `research.fs.usda.gov/sites/default/files/feis/bps/<model>.pdf`), public domain. Read 2026-09-15: 15190 post oak savanna, 14730 floodplain, 14740 small-stream riparian, 13710 pine-hardwood, 13580 southern (Lost) pines, 14340 coastal prairie. | For each setting: its indicator trees, and the share of the land in each **succession class** (open or closed, young or mature) with the largest tree size of each. The floodplain model gives a density outright: **canopy trees 15–30 an acre**, many over 20 inches through. Post oak savanna is 58 in 100 of its land in the open mature class, "large oaks... widely scattered", and 18 in 100 closed thickets. | How many log-sized trees stand per acre in each patch, and which kinds (§4). |
| **EPA Level IV Ecoregions of Texas** (`tx_eco_l4`, 2011), public domain, 4 MB. | Named regions: Northern and Southern Post Oak Savanna, Floodplains and Low Terraces, Northern Humid Gulf Coastal Prairies, and so on. | The region's name in a family's words about its land; a cross-check on the vegetation grid. |
| National Hydrography Dataset flowlines (already in the game, `docs/LAND_GRANTS.md` §8). | Every creek. | 240 m cells miss narrow creek timber, so a creek the map draws keeps a strip of riparian woods through prairie (§4.1). |

### 2.2 Where the woods stood: people who saw them

| Source | What it says | Claim |
| --- | --- | --- |
| Mary Austin Holley, *Texas* (Lexington, 1836), [archive.org](https://archive.org/details/texas00holl), pp. 16–21, 47–51. | Region by region: the Sabine–San Jacinto country "heavily timbered with pine, oak, ash, cedar, cypress", with small prairies of 100–1,000 acres (p. 47); the Brazos, San Bernard and Colorado bottoms three to twenty miles wide and heavily timbered with live oak, red and black oak, cedar, pecan, elm, hackberry and mulberry, with cane-brakes (p. 16); near the coast live oak "of enormous size", from Matagorda Bay to Galveston Bay and seventy miles up the Brazos (pp. 49–50); cottonwood on the river banks, "the least valuable" timber but yielding easily to the axe (pp. 49–50); between the rivers open prairie with "points and islands of timber" (p. 51); the rolling country up the Brazos, Colorado and Guadalupe "diversified with prairie and woodland", the woods round the prairies giving "the best of oak, cedar, ash" for fencing and building, hilltops crowned with cedars or groves of oaks and pecans (pp. 19–20); west of the Guadalupe less timber, and mesquite the size of a peach tree, good for fencing and fuel (pp. 18, 21). | `HIST-TEX-016` |
| Noah Smithwick, *The Evolution of a State* (Austin, 1900), [archive.org](https://archive.org/details/evolutionofstate00smit), p. 232. | A young man with land "could cut down trees and build himself a house"; a proud one built a double cabin "with either a wide passage between or a big double chimney", and later a smoke house. | `HIST-TEX-017` |
| Already registered: `HIST-GONZ-012` (Gonzales country: post oak savannah to live oak, pecan and walnut timber), `HIST-GONZ-025`, `-026`, `-029` to `-035` (log houses, jacal, chimneys, clapboard roofs, dirt and puncheon floors, a house in a week, the dog-run), `HIST-GONZ-039` (clearing timber is three times breaking prairie), `HIST-TEX-015` (deer hunted near the house). | | |

### 2.3 Looked for and not found, or not read

- **A first-hand count of the logs or trees in a Texas cabin**, and how long felling one tree took. Not found in the
  sources read. Every log count and felling time here is invented (`FIC-GONZ-032`). Terry G. Jordan, *Texas Log
  Buildings: A Folk Architecture* (University of Texas Press, 1978) is the standard work on timber choice, notching,
  pen sizes, the dog-run and the saddlebag in Texas; it is in copyright and was not read. It is the first thing to
  read before any number in §6 is claimed as history.
- **General Land Office survey field notes** for the colonies record bearing trees at grant corners (species,
  diameter, distance) and would give real densities and species for particular leagues; the GLO archive holds them.
  Not read.
- The LANDFIRE models for Edwards Plateau savanna (13830), thornscrub (13900), blackland prairie (14220) and the
  coastal fringe live oak woods (13380) were downloaded and not yet read; §4's rows for them are marked so.
- LANDFIRE maps **modelled** vegetation of the present biophysical setting under a reconstructed fire regime, not a
  survey of 1835. Where Holley and the model disagree, the game follows the model's pattern and Holley's trees.

---

## 3. What is history and what is not

**History:** where prairie, savanna, bottomland and pine stood (`HIST-TEX-016` for what travellers saw; the LANDFIRE
grid as the modelled pattern); which trees grew where; that cottonwood is easy to cut and poor timber and mesquite no
building timber; that settlers felled their own trees for their houses (`HIST-TEX-017`); the house pieces that
existed — round and hewn log pens, the passage, stick-and-mud and stone chimneys, clapboard roofs, dirt and puncheon
floors, a double chimney between two pens (`HIST-GONZ-025`, `-029` to `-031`, `-035`, `HIST-TEX-017`).

**Invented, `FIC-GONZ-032` (the woods) and `FIC-GONZ-033` (building):** every trees-per-acre figure except the
floodplain's canopy range; the patch size; how many logs a tree yields and a piece needs; every felling, hauling and
raising time; the grid, its cell size and the rules for placing pieces; every effect a piece has on rest, food and
room; which courses want two people; the jacal's poles.

---

## 4. The woods

### 4.1 Stands

Every point of the real map is one **stand**, read from the vegetation grid:

| Stand | LANDFIRE settings | Log-sized trees | Kinds, most common first | Game in it |
| --- | --- | --- | --- | --- |
| `prairie` | coastal, blackland, saline and calcareous prairies, dune grass, Tamaulipan grassland | none, except a **motte**: 1 patch in 40 is a clump of 3–8 oaks (Holley's "islands of timber") | post oak, live oak (coast) | poor |
| `post-oak` | 15190, 13080 Crosstimbers | patch by patch as the model's classes: open mature 58 in 100 of patches at 6 an acre; closed 18 at 30; young open 4 at 2; thicket 6 and early 14 at none | post oak, blackjack oak, black hickory | good at the edges |
| `bottomland` | 14730, 14710, 11620 floodplains | closed mature 43 at 30 an acre; open mature 31 at 15; closed middle 16 at 40 poles; early 10 at none (**15–30 sourced**) | pecan, elm, ash, hackberry, water and willow oak, cottonwood on the banks; live oak below 70 miles up the Brazos | best |
| `creek` | 14740, 14720, 15250, 14760 riparian; and any creek the map draws through prairie or savanna, within 0.1 mile | closed mature 67 at 30; closed middle 19 at 40 poles; early 14 at none | pecan, elm, hackberry, oak, cottonwood; loblolly and magnolia east of the Brazos | good |
| `pine` | 13580 Lost Pines, 13710, 14580, 13780 pine-hardwood; 13480, 14510 longleaf | open mature 54 at 12; closed 22 (13580) or 4 (13710) at 40; open middle 7–22 at 20; early at none | loblolly pine, shortleaf pine, post oak, blackjack | good |
| `live-oak` | 13380, 13390 coastal fringe | *model not read*: closed 50 at 25, open 50 at 8 | live oak, hackberry, elm | fair |
| `hill-savanna` | 13830, 15230, 15240, 13930 Edwards Plateau | *model not read*: open 60 at 6, closed 40 at 25 | live oak, cedar (Ashe juniper), post oak, pecan by water | fair |
| `brush` | 13900, 13920 thornscrub, 11110 mesquite | mesquite and brush; **no log timber** (Holley p. 21) | mesquite | fair |
| `marsh`, `water`, `barren` | tidal marsh, swamps, open water, barren | none | — | none |

A **patch** is a square about 330 feet (1/16 mile, some 2.5 acres) a side, and its class is drawn by a hash of its
position weighted by the shares above, so every class sees the same patches and the woods are a mosaic, as the
models describe, not an even scatter.

`timber`, `brush` and `open` for the going, clearing and the house site (`sim/ground.mjs` `coverAt`) come from the
stand: timber where the patch has 10 or more log-sized trees an acre, brush in `brush` stands and on steep ground as
now, open elsewhere.

### 4.2 Trees

Inside a patch every tree is **one real tree**, placed by hash on a lattice about 21 feet a side (1/256 mile), so a
tree has a stable id (`t:<column>:<row>`) without being stored. Each has a kind (by the stand's shares), a size
(pole 9–14 inches, log 14–21, large over 21) and so how many logs it gives: pine 3, 2, 3; oak, pecan, elm, ash 1,
2, 2; cottonwood 2, 3, 3 and poor; live oak none (too crooked for walls) but good for sills; cedar 1 and good for
sills; mesquite none. **Only a felled tree is stored**, in `world.woods.felled`.

The invented map keeps its rule — timber within 1.15 miles of water — as one `creek` stand everywhere.

`ceiling:` 240 m cells and 330-foot patches are the grain; a real grove's edge is sharper. The GLO bearing-tree notes
for particular leagues are the way to a truer grain.

### 4.3 Drawn

Close up, the family's map draws each tree from the same function the server uses, fetched for the part of the map
in view (`GET /api/woods?minX&minY&maxX&maxY`, stumps included), with its kind's picture; further out the stand's
tint as now. `stand-in:` post oak and blackjack are `oak-broad`, live oak `oak-spreading`, pecan and elm `pecan`,
cottonwood `cottonwood`, pine and cedar the nearest tree tinted, mesquite `scrub`; stumps are `stump-post-oak` and
`stump-cottonwood`. Pine, cedar, mesquite and cypress are requested in `docs/ART_REQUESTS.md`.

### 4.4 As built: step 1 (2026-09-15)

- **The grid.** `scripts/build-woods.mjs` files LANDFIRE's forty-nine settings in the colonies box into the stands of §4.1 and writes them on the elevation grid (0.63 MB), with the ecoregions on a one-mile grid. Over the whole box: prairie 27 in 100 of the cells, post oak 12, pine 11, hill country 11, bottomland 9, brush 6, creek 5, water 4, marsh 1, live oak under 1, off the data 13. Drawn over the real rivers the floodplains lie on them (checked by eye, 2026-09-15).
- **At the settlements.** Gonzales itself stands in blackland prairie (the grid), its creeks in creek timber; Mina (Bastrop) in floodplain beside the Lost Pines; San Felipe, Victoria, Matagorda and Liberty on coastal prairie, with Liberty's creeks in the eastern pine country; Columbia's Brazos bottom is closed bottomland with live oak.
- **In use.** A class made on the real land records `map.woods: 'landfire-2016'`; its lanes, tracks, fields, survey, clearing, house site facts (the ground and the miles to timber) and the going across country read timber from the patches. A class made before reads timber by the water as it did. The invented map is unchanged.
- The woods polygons a new real-land map still carries are the old bands along the rivers; since step 2 they are not drawn on such a class.
- **Measured:** a thirty-family real-land class with neighbours played 465 ticks in 9.7 s (the old rule: 12.9 s); forty acres of the Lost Pines hold 756 trees and are listed in 3 ms. Tests: `tests/woods.test.mjs` (5); sixteen injected regressions, fifteen caught; the sixteenth (a tree reading its patch at its own point) is the same behaviour, since a patch is always read at its centre.

### 4.5 As built: step 2, the trees drawn (2026-09-15)

- **Tiles** (`sim/woods-view.mjs`, `GET /api/woods?level&tx&ty`, anybody in the class): `shade`, eight miles of one-mile cells, each the share of timber 0-9; `patches`, a mile of its 256 patches as `t`, `b` or `o`; `trees`, a quarter mile of every tree as `[x, y, kind, size]`. Each is worked out from the woods in a millisecond or two and is a few hundred bytes to a few tens of kilobytes. A class that does not read its woods gets a 404. The kinds and tile sizes come once with `/api/chores` (`woods`).
- **The page** (`public/woods-view.js`): close up, when the view covers no more than 0.4 square miles, every tree in view is drawn where it stands, back to front, at a pole's, a log tree's or a large tree's height; at middle distance, out to twelve miles across, timber patches are a canopy wash and brush a paler one under the scattered ground detail, whose trees stand only in timber; further out, to ninety miles, the shade of timber a mile at a time. **Amended 2026-09-17** (owner: *"Rivers and forests pop in and out of their places during zoom"*; [PERFORMANCE_RENDER](PERFORMANCE_RENDER.md) *Zoom*): each layer now hands over across a band instead of at one number (`WOODS_BANDS`, `woodsLayers`) - the trees fade in from 1 square mile to 0.4 over a canopy kept at 45 in 100 under them, the patches hand over to the shade between eight and twelve miles across, and the shade fades out between sixty and ninety - and the patches and the shade are laid down as smoothed pictures of their cells (`smoothCover`) rather than hard squares, so a stand has a soft edge that stays put. The old woods bands along the rivers are not drawn on such a class, and no lone oak stands in prairie the woods have none in. Each tile is fetched once, six at a time, and a new class starts afresh.
- `stand-in:` every kind is drawn as the nearest tree the library has (pine as the cottonwood, cedar as the sapling, mesquite as scrub); requested 2026-09-15 in `docs/ART_REQUESTS.md`.
- `ceiling:` a tree is drawn at the map's symbol size, over a person tall, while it stands at its true spacing, so a closed stand is a solid canopy and savanna of six trees an acre reads a little closer than it is; drawing trees to the ground's scale is the way out if it misleads. `ceiling:` trees are painted with the ground, under people, beasts and houses, so nobody walks behind one; a family's camp in the timber stands among the trees it has not yet felled (step 4).
- **Amended 2026-09-18: the woods past the box** ([MAP_ACCURACY](MAP_ACCURACY.md) §8). The map now reaches the Sabine and the Rio Grande, and its tiles are drawn there too: where the box's grid has no stand, the tiles read one from the country outside the box (`sim/outside-woods.mjs`, `public/terrain/outside-woods.bin.gz`, LANDFIRE filed into the same stands), so the shade, the patches and the trees run on over the box's edge with no seam. Only the tiles do: `standAt` reads the outside only when it is handed `beyond`, which `sim/woods-view.mjs` alone passes, so hunting, felling, clearing, the going and every save see the woods end at the box exactly as before. `ceiling:` no creek strip past the box (the creeks the map draws are the box's), and Mexico, with no LANDFIRE, is mesquite brush (since 2026-09-19 chaparral, delta prairie, river woods and hill oaks, §4.6).
- **Browser** (same computer only, headless Chrome, not LAN): a San Felipe family in the Brazos bottom saw closed timber with gaps round the house and the patches and shade out to twenty-seven miles; a Liberty family in pine woods; a Gonzales family on post oak savanna saw open grass with scattered oaks, thickets and creek timber. No page errors. Tests: `tests/woods-view.test.mjs` (3); fifteen injected regressions, thirteen caught; the other two (a tile's far edge, `- 1e-9`) are the same behaviour, since no tree stands on a tile's edge, and the offset was taken out.

### 4.6 Amended 2026-09-19: the biomes of 1836

Owner, 2026-09-19: *"woods should only exist where woods make sense. some families are going to have a harder time hunting
because there's no woods. thats okay"*; and, by multiple choice, the woods round the Alamo cleared to fields. Built from
[BIOMES](BIOMES.md) §7 (what was built and where it differs: its §13).

- **The stands of a class made since** are the biomes of 1836 (`STANDS` in `sim/woods.mjs`; the grid filed by
  `scripts/build-woods.mjs` through `scripts/terrain/biomes.mjs`): tallgrass, coastal, salt and mixed-grass prairie, dunes,
  mesquite prairie, chaparral, post oak, cross timbers, pine, longleaf, the Big Thicket, bottomland (with cane in the coastal
  bottoms), canebrake, cypress swamp, creek timber, the brush country's river woods, palm groves, live oak mottes, hill country
  savanna, cedar brake, marsh, fields, water. The table in §4.1 is the 2016 grid's and stays true for a class made that week.
- **Creek timber only where a creek runs all year, and as wide as the creek is big**: a running creek big enough to carry a
  name on the map — a bayou or a main creek — keeps a belt 0.14 mile either side through the plains (`CREEK_GALLERY_MILES`,
  `GALLERY_STRIP`, amended 2026-09-19: Almonte's "strips of thick forest" on the Brazos plains, `FIC-GONZ-121`); an unnamed
  running branch, and any running creek in the Hill Country, keeps a fringe one or two patches wide (`CREEK_STRIP_MILES`,
  0.045 either side); an intermittent creek through post oak, cross timbers or the hills a few scattered trees (`creek-draw`,
  open ground); through the prairies and the mesquite, none. A river through a town's fields keeps a line of bank trees
  (`bank`). `ceiling:` whether a creek runs all year is USGS's word for today, not 1835 (`docs/COLONIES.md` §9), and "named
  on the map" is USGS's naming standing in for the size of the stream.
- **Each stand says what may be hunted there** (`quarry`). **Amended the same day** ([BIOME_GAMEPLAY](BIOME_GAMEPLAY.md) §3.1):
  the hunt brings the quarry its place holds, fixed by the patch, its cover and the month, said before the hunter goes, and
  only a deer is drawn. **Amended again 2026-09-19** (§8 there, `FIC-GONZ-120`): a quarry may also have a country of its own —
  the buffalo, the mustang, the wild cow, the antelope and the javelina west of the Lavaca, the ducks and geese within a
  quarter mile of water — so the stand says what could be there and the place says what is. **Amended again 2026-09-20**
  ([BIOMES](BIOMES.md) §16, [BIOME_GAMEPLAY](BIOME_GAMEPLAY.md) §9, `HIST-TEX-260`, `FIC-GONZ-170`, `-171`), when the owner
  asked whether these animals were really in Texas then: a country is now a **share** of a quarry's weight and not a gate, so
  the mustang is thin inside the settlements rather than absent; the **antelope has no country line at all** and is quarry only
  on the chaparral and the mixed-grass prairie, neither of which reaches a settled place; and the buffalo is rare where it
  is at all.
- **A class made from 2026-09-15 to 2026-09-19** recorded `landfire-2016` and keeps reading that grid, byte for byte
  (`public/terrain/colonies-woods-2016.*`, rule `landfire`, `STANDS_2016`): its felled trees are found by their ids where they
  stood. A new class records `biomes-1836`. No save version moved (§7).
- **Timber and game, within three miles of each town** (share of ground that is timber, 2016 grid then biomes): Béxar 18 then 7,
  Goliad 22 then 10, Refugio 25 then 14, Harrisburg 13 then 5, Victoria 39 then 32, San Felipe 40 then 32, Liberty 37 then 31,
  Matagorda 40 then 35, Gonzales 57 then 46, Washington 54 then 43, Mina 67 then 58, Brazoria 81 then 67, Columbia 54 then 42,
  Nacogdoches 82 then 83. Of ninety families in three thirty-family classes, 13 have fewer than fifty sound logs standing on
  their land within a mile of the house (5 on the 2016 grid): a family nobody plays builds them a jacal (§8.1).
- **A family with no timber still builds**: the jacal wants no logs (`pen-jacal`, `sim/houseplot.mjs`); a Matagorda family with no
  timber anywhere on its land raises one (`tests/biomes.test.mjs`). Shops sell no logs (docs/TOWNS.md). **Amended the same
  day** ([BIOME_GAMEPLAY](BIOME_GAMEPLAY.md) §3.2): a family can *Fetch logs from the timber* - the felling axe and the ox and
  wagon to the edge of the nearest timber, off its land if need be, six sound logs a load - at a cost said in hours and miles;
  a family nobody plays does so when that timber is within two miles, and builds a jacal when it is not.

---

## 5. Hunting on the family's own land

- **Anywhere on the grant.** *Hunt* works like *Survey*: pick a person, *Hunt on our land*, tap a place on the family's
  own land, read what is there (*"Bottomland timber a mile north-east of the house, by Peach Creek. Good ground for
  deer."*) or why not, and send them. The old automatic hunting ground stays as the default when nobody taps.
- **What is there depends on the stand.** The chance of a shot and what it brings follow the stand's game column and
  whether the place is within a few hundred feet of a woods edge (deer feed at edges). Prairie is poor; bottomland
  and creek timber best. The deer is placed among the real trees there.
- **Refused:** off the family's land; open water; before the house site; the lobby. Neighbours hunt their own land the
  same way, choosing the best stand within a mile of the house.

### 5.1 As built: step 3 (2026-09-15)

- **`sim/hunting.mjs`.** `huntingPlace(world, point)` reads the stand and cover there (the woods patch on a class whose woods come from the land; creek timber, brush or prairie by `groundAt` on any other), whether it is at an edge of timber (a patch either way whose cover differs), and its game: the stand's game (§4.1), a fifth more at an edge, most 1. `huntFacts` says it in words - *"Creek timber, at the edge of the timber, a quarter mile south-west of the house. Good ground for deer: the wait should not be long."* - or refuses: off the family's land, in the water, in the lobby, before the house site.
- **The chore.** `hunt-land`, *Hunt on our land*, the same stages as `hunt-timber`, sent by its own order with the place (`action: 'hunt-land', x, y`), always on foot. Its two journeys are walks about the family's own land (never the road, never off the place); the stalk stays within a few rods of the place chosen; the deer is placed ahead of the hunter the way from the house; the words say the stand (*"working up through the post oak savanna"*, *"fired in the creek timber"*). **The ground decides the wait, not whether a deer comes:** waiting still takes one tick on the best ground and up to five on the poorest (`stillTicks`), and nothing is left to chance. The old hunt in the timber stays beside it.
- **The page.** *Hunt on our land* opens the same panel as Survey: tap a place inside the dashed line, read what is there, *Hunt there*. The place is ringed. The server's `/api/plot?job=hunt-land` answers.
- **Neighbours** on a class whose woods come from the land hunt their own land: the best ground for game within a mile of the house (`huntPlaces`), the nearer of two as good. On any other class they go to the timber as before.
- **On the channel:** the new chore carries no carry number (on foot, its description says so) and a refusal it shares with the hunt in the timber is sent once; the page reads it there. The lobby is not offered it.
- `ceiling:` on foot only, so a hunt on the family's land brings home what one person carries; taking the wagon out over the family's own land is the way out. `ceiling:` how good the ground is decides only how long the wait is; how many deer a stand holds, and a hunted place growing poorer, are not modelled.
- **Browser** (same computer only, not LAN): *Hunt on our land* on Zadok's panel, the panel *"Where Zadok hunts"*, a tap a sixth of a mile east of the house read *"Prairie beside the house. Open ground that game seldom crosses: the longest wait."*, *Hunt there* sent him walking out, waiting still seven ticks with a deer drawn at the family's line. No page errors. Tests: `tests/hunt-land.test.mjs` (5); twenty-one injected regressions, twenty caught; the twenty-first set the mode inside the chore, which the order already does, and the line was taken out.

### 5.2 The shot aimed by the student — owner-decided 2026-10-02 (not released)

> "when a character goes hunting, when they see an animal the player should see an alert. if players click on it in time, then a
> first person mini game starts where they have to aim and hit the moving animal. if they miss, the animal runs away."
>
> — the owner, 2026-10-02

**The sighting is the hunt's own question** (`shot`, sim/chores.mjs), opened where it always was - waiting downwind, with the quarry the
place holds (`quarryAt`, the season and the range as before) - and every hunt that asks it: *Hunt on our land*, *Hunt in the timber*
and *Hunt from the camp* on the road east. Beside the question the server now keeps **what was sighted** (`ask.sight`, `sightingOf`):
the seed of the animal's run, the quarry, the cover the field is drawn as (timber, brush or open), the month and the sky, and **the
hunter's hand** (`handOf`, sim/hunt-aim.mjs) - his hunting skill, tired or not, the rifle put in order by the gunsmith or not, and the
powder damp or not, the four things the old rule read.

- **The alert.** For a played family at its screen, the hunter's row gets the "!" (`sighting`, ranked with work that asks, after the
  owner's order of ¡Alto!, the road, the order to leave, the sick, the rider, the call and the army) and the messages card goes up in the
  story cards' frame: *On the hunt* - **A deer!** - *"Noah Ruiz is downwind of a deer in the timber. Take the shot yourself, or Noah
  will."* - the seconds left - **Take the shot**. The town's scene and the rooms make way for it (`URGENT`).
- **The window: fifteen real seconds** (`QUESTION_BUDGETS.sighting`, sim/decision-budget.mjs), on the real-time clock every question
  uses: held while the Host pauses, kept in the save, a tick stepped in process counting one Study tick (so two ticks at Study, fifteen at
  Quick). It holds only the one person; the class's calendar goes on.
- **Taken up in time** (the card's button, the "!", or *Take the shot* on the hunter's card): the page sends `aim-shot`, the server notes
  **when, on its own clock** (`ask.aim.startedAt`, the server's `now`), and the field opens over the whole screen - the student's view
  over the hunter's shoulder (public/hunt-aim.js). The animal comes into the view from one side, **stops to look** for a second and a
  half (a deer; a bear a little less, a turkey and the faster quarry less again; flying fowl never), and runs on out of the other side.
  *Wait for it to come closer* and *Leave it* are still on the hunter's card and do what they always did.
- **One shot.** The mouse moves the sights and a click fires; on a touch screen a touch or a drag puts the sights there and **Fire**
  fires (a thumb on the glass is not a trigger); the arrow keys move them (Shift slowly), Space or Enter fires, Escape lets it go. The
  sights **wander** with the hunter's hand - about a deer's body for a hand without the knack, hardly at all for the best shot on the land,
  more when tired, a third less with the rifle put in order - in a slow figure of eight the student can time. **Damp powder hangs fire**:
  the ball goes a third of a second after the trigger, so a running animal must be led; said on the field before the shot.
- **Server authority** (sim/hunt-aim.mjs, `fireShot`). The page sends only *when it fired* (ms from the press that opened the field)
  and *where the sights were held*; the server bounds that moment by what it has itself seen pass (no more than 1.5 s ahead of it, no more
  than 4 s behind), adds the hand's wander itself, finds the animal on **the path it made from its own sighting**, and judges the ball
  against the body. No sighting, no aim opened, a second shot at the same animal, or a shot after it has crossed out of the view: refused
  or let go, never a kill. `ceiling:` the page draws the path, so a page that lies about its moment inside that window can choose it; it
  gains one animal it was shown. A server that streamed the path a frame at a time is the way out, if a class ever cheats.
- **Hit**: the animal goes down where it stood; the shot is fired and spends **one powder**, and the strike brings the kill home exactly as
  every hunt's does (`killYield`: the meat one person carries, the hide, the winter's lean deer and fat turkeys). **Miss**: one powder spent,
  nothing carried, *"Noah fired and missed, and the deer was away into the timber."*, and the animal **runs** - in the field, and on the map,
  where the server's quarry is marked `fled` and drawn bounding away (`deer-bound`, `turkey-bound`, `mustang-gallop`) until the hunter
  turns for home. **Let go** (Escape, *Let it go*, or the animal out of the view unfired): nothing spent, nothing carried. A field opened and
  never fired is let go when its window is out (`QUESTION_BUDGETS.aim`, thirty seconds).
- **Not taken up in time: the hunter takes the shot himself**, at the odds the hunt always had (`lapsedChoice` → `autoChoice`: the shot
  for a steady hand or a rifle put in order, waiting for it to come closer otherwise), and the journal says *"Nobody answered. Noah decided
  alone: take the shot."* Chosen over "the animal moves on" because a slow or absent student's family eats as it did before the mini-game,
  and the hunt's balance (docs/BALANCE.md) is untouched: what a student gives up by not answering is the play, not the food. This amends
  the lapse of 2026-09-27 for the shot alone (`FIC-GONZ-633`); every other question still lapses. **An owner question** (HANDOFF.md).
- **Auto and absence unchanged**: a hunter on auto, a family whose student has gone and a family nobody plays answer the shot the tick it
  is asked, as before; nothing is opened and nothing is timed. A hunter put on auto while the sighting is open is not the student's to aim.
- **Nobody else sees it**: the sighting, the aim and the shot are in the hunter's chore, which only the family's own page is sent; another
  family's map sees the hunter and the drawn quarry as before, and the Host's page nothing of it.
- **Less motion** (the page asks the browser): the animal does not bound, runs at seven tenths, stands half again as long, and the sights
  wander slower and a fifth less; no kick, no flash. The page tells the server (`aim-shot` with `calm`), which judges on the same calm path.
- **Art**: the animals are Astra's own clips at the field's scale; the field and the rifle are painted in canvas (`stand-in:`,
  docs/ART_REQUESTS.md request 2026-10-02, *the hunter's first-person field*). The smoke is the battle's white-grey black powder
  (public/battle-view.js), a cloud bigger than the deer rolling off on the wind; the shot is the battle's musket sound.
- `FIC-GONZ-1080`. Every number - the window, the wander, the speeds, the stop, the body a ball must find - is the game's own, tuned so a
  careful middle-schooler hits a deer standing still and a hurried one misses a running one. No source is claimed for any of it.
- **Gates**: `tests/hunt-aim.test.mjs` (13), each check proved by injection (`node scripts/hunt-aim-injections.mjs`, and `--browser`);
  `npm run test:hunt-aim` - the alert, a hit with the mouse at 1366x768, a miss with the keyboard at 1024x600 from the "!", a touch shot
  with less motion, and nothing of it on another family's page or the Host's ([record](evidence/hunt-aim-browser.json), screenshots
  `docs/evidence/hunt-aim-*.png`). Same computer only.

---

## 6. Felling, logs and the house

### 6.1 Felling

- *Fell trees* sends a person to a place on the family's land and fells the trees there one by one, nearest the house
  first, choosing kinds good for the house the family plans (logs for walls, cedar or live oak for sills). A felling
  axe is wanted. A tree is **one tick** (twenty minutes) for a pole, two for a log tree and three for a large one, at
  an ordinary hand's pace and strength (`ceiling:` real felling and trimming took far longer; a class is under two
  days).
- A felled tree leaves a **stump** and its logs lie where it fell. **Hauling** brings them to the house plot: a person
  drags one log a trip; the ox, or the wagon with the ox, brings six. Logs on the house plot are the family's
  **log pile** (`household.logs`, by kind: wall logs, sill logs, poor logs).
  **Amended by the owner, 2026-09-28 (§6.7):** nothing lies out any more - the logs go onto the pile as each tree comes down,
  the drag folded into the felling - and there is no hauling order.
- Felling on a staked plot is also clearing it: a plot whose trees are all felled needs only the grubbing left.

### 6.1.1 As built: step 4 (2026-09-15)

- **`sim/felling.mjs`.** *Fell trees* (`fell-trees`, sent with a place like the hunt): refused where the trees are not counted one by one (every class but a new real-land one), in the lobby, before the house site, off the family's land, in the water, with no felling axe, or with no timber standing within reach. The family is told what stands: *"Creek timber a quarter mile south-east of the house: 200 trees in reach, 258 logs, 123 of them straight enough for walls. elm, hackberry, pecan."* The person walks out and fells the trees within **260 feet** (`FELL_REACH`) one at a time, wall timber first, then sill, then poor, nearest first; a pole takes one tick, a log tree two, a large tree three, times the kind's effort (cottonwood 0.6, live oak 1.5) at their pace and strength; two people at one place never take the same tree. Each felled tree is stored once, `world.woods.felled[t:column:row] = { by, minute, kind, use, logs, left }`, and the woods drop it; the story says once how many came down and how many logs lie, also when the feller is called in.
- **Hauling** (`haul-logs`, offered only while the family has logs lying out): to the nearest lying logs, a load of six from there and any others within reach behind the ox when the ox is at home and free, or one on the shoulder, to the house and onto the family's log pile (`household.logs = { wall, sill, poor }`), again until none lie out.
- **Seen.** The land line has `logs: { wall, sill, poor, lying }`; the supplies line says *"logs 47 at the house, 12 lying out"*. The trees tile leaves felled trees out and lists `stumps` with the logs still at each; `/api/state` carries `woodsRevision`, and a change makes the page fetch the close-up tiles again, keeping the old ones on screen until the new come. Close up a stump is drawn where each tree stood and a log beside it while any lie there; beside the house a log for every ten on the pile, up to four. `stand-in:` stumps are `stump-post-oak` or `stump-cottonwood`, logs and the pile `log-fallen` (requested 2026-09-15).
- **Old saves:** no `woods` record and no log pile; nothing is offered where the trees are not counted; no save version moved.
- `ceiling:` a tree is felled in one to three ticks, not the hour or more it took. `ceiling:` the ox is not drawn with the hauler nor lent for the trip. `ceiling:` felling does not open a patch for the going or clearing, and clearing a timber plot fells nothing into logs.
- **Browser** (same computer only, not LAN): a colonies family's principal, *Fell trees*, a tap on creek timber read the words above, *Fell there*; twenty seconds later the supplies line read *"logs 0 at the house, 73 lying out"*, the woods revision was 56 and 22 stumps were drawn; watching him, a felled patch of stumps and logs showed in the timber (the stumps were first drawn too small to see, and were made a person's height). No page errors. Tests: `tests/felling.test.mjs` (6) and the chore list test in `tests/chores.test.mjs`; thirty injected regressions, twenty-eight caught; the two not (two fellers reaching for the same tree, and refetching every tile rather than the close-up ones) did not happen in the scenes tested, and the guard against the first is kept.

### 6.2 The house plot and its pieces

The house plot is a grid of **8-foot cells**, 8 wide and 6 deep, round the house site. The family places pieces on it,
sized and placed to the **half cell** (four feet) since 2026-09-24, when the dog-run's passage became twelve feet (§6.4):

| Piece | Cells | Needs | Logs | Work | What it does |
| --- | --- | --- | --- | --- | --- |
| Round-log pen | 2 × 2 (16 ft) | axe | 40 wall | 36 spells | a room for 4; rest 85 in 100; food spoils 1.5 in 100 a day (as `HOUSES` now) |
| Hewn-log pen | 2 × 2 | axe and broadaxe | 40 wall | 58 spells | a room for 4; rest 115 in 100; food keeps |
| Jacal pen | 2 × 2 | none | 0 (30 poles from any stand) | 22 spells | a room for 3; rest 90 in 100; food 1 in 100 |
| Open passage | 1½ × 2 (**12 ft**, `HIST-GONZ-025`; 1 × 2 until 2026-09-24), between two pens in a row | the two pens | 6 wall (as built: 4 a cell, so 6; 4 until 2026-09-24) | 8 spells (as built: 4 of work a cell, so 6) | the pens share one roof; food spoils half as fast in the pens beside it (a cool place, `FIC-GONZ-033`) |
| Stick-and-mud chimney | 1 × 1, outside a pen's end wall | a pen | 0 (sticks and clay) | 6 spells | a fire indoors: rest +10 in 100 in that pen. Can catch fire (`HIST-GONZ-029`; weather later) |
| Double chimney | 1 × 2, between two pens | two pens | 0 | 10 spells | both pens warmed (Smithwick's "big double chimney", `HIST-TEX-017`) |
| Stone chimney | 1 × 1 | a pen; rock within a mile | 0 | 14 spells | as stick-and-mud, never catches fire |
| Shed room | 2 × 1, against a pen's back wall | a pen | 12 poor or wall | 10 spells | room for 2; stores kept: food spoils a third less |
| Porch | 2 × 1, along a pen's front | a pen | 8 poor or wall | 8 spells | a shaded place to work; nothing yet (weather later) |
| Loft | inside a pen | the pen's roof on | 6 wall | 6 spells | room for 2 more in that pen |
| Puncheon floor | inside a pen | a pen | 8 wall | 8 spells | rest +5 in 100 in that pen (drier than earth, `HIST-GONZ-031`) |

Every pen and passage needs a **roof** (riven clapboards weighted with poles, `HIST-GONZ-030`), which is the last stage
of the pen and part of its work. A house is **lived in** when one pen stands with its roof on; everything else can
follow. Crowding, rest and food are worked out from the pieces that stand, through the same two hooks as now
(`shelterOf`).

**Plans** are presets, placed at once and changeable until work begins on a piece: *Round-log cabin* (one pen,
stick-and-mud chimney), *Hewn-log cabin*, *Dog-run* (two pens, passage, two chimneys), *Saddlebag* (two pens, double
chimney), *Jacal*. A family can start from a plan and add, or place pieces one by one.

**Refused, in the words on the control:** off the plot; overlapping; a passage not between two pens; a chimney, shed
or porch not against a pen; a loft before the pen's roof; a piece that wants a tool the family has not got; a stone
chimney with no rock near.

### 6.3 Raising it, stage by stage

Each piece goes up in stages a student sees and sends people to: a pen is **sills** (4 logs, cedar or live oak
best), **walls, course by course** (ten courses of 4 logs, each course drawn), **door and window cut**, **roof**
(rafters, then clapboards), **chinked**. A course above the sixth wants **two people on it at once** (skids and forks);
one person alone raises it at a third of the pace — the reason a house-raising helps (`docs/SETTLING_IN.md` §6, still
invented). Logs come off the pile as each course goes up; a course with no logs on the pile waits and says so (amended by the owner,
2026-10-09, §6.14: the builders fell them). Called
away, the work stays.

The panel says **what the next stage wants** before it is begun, beside what the family has: *"Next: laying the sills on
the round-log pen. It wants 4 sill logs and about 2 hours' work; 3 sound and 1 poor at the house, 6 lying out."* Until
2026-09-17 it said only what the whole plan still wanted - "still wants 26 wall logs" - and a family that hauled eleven in
could not tell why the walls still would not go up (owner, playtesting). A stage already begun wants no more logs: they
went onto it when it started. `stageWants` in `sim/houseplot.mjs`, worded by `nextLine` in `public/house-plot.js`.

A neighbour standing on the plot while any pen's walls are going up can help (the raising as now, per course).

**The sky, added 2026-09-21** (`FIC-GONZ-290`, `docs/WEATHER.md` §10.5). Two of those stages want the rain off them: the
ones that **lay mud** — a pen's chinking, a jacal's daubed wall, the stick-and-mud chimney — and the ones that **put a
roof on** — the rafters and clapboards, the thatch, the passage, the shed room, the porch. On a rain day, in a storm, or
under a norther that brought its rain with it, those stages are **passed over**: the family works the next piece it can,
and the house stands still only when the rain is on everything left, with the land line saying which stage of which piece
is waiting. **Felling, hauling, the sills, the ten courses, framing, the floor, the loft and the stone chimney go on in
any weather** — the record is plain that felling did, and `HIST-TEX-390` records honestly that **no source says the mud
and the roof waited for a dry day**: that half is the game's, not the period's.

### 6.4 Drawn

The plot is drawn as its pieces, each at its stage. `stand-in:` a pen is the `house-round-log` / `house-hewn-log` /
`house-jacal` stage picture scaled to its 2 × 2 cells (site for sills, walls for the courses — cropped by courses
done — roofing, finished); a passage is the gap between; chimneys, shed rooms, porches and lofts are drawn from the
`buildings` sheet's chimney, `lean-to` and `shed-open` until modular art lands. Requested: log pen walls by course
(round and hewn, both faces), the passage roof, stick-and-mud, stone and double chimneys, a shed room, a porch, a
puncheon floor, felled logs and a log pile, stumps of pine and pecan.

**Chimneys against their gable walls (2026-09-23).** Owner: *"Something looks wrong with the chimneys too. Are they
positioned correctly?"* They were not. The single-pen house had an exterior chimney centred in one gable wall
(`HIST-GONZ-025`), the saddlebag *"a big double chimney"* between its two pens (`HIST-TEX-017`), the dog-run a chimney at
each end (`HIST-GONZ-035`). The plan data was right — a chimney's cell is beside its pen's east or west end wall — but the
page drew the chimney at the front of that cell, and the house-modules sheet draws a pen corner-on, about 2.6 cells wide and
1.2 deep on the screen, so the cell beside a pen is not where the picture's wall is. The chimney stood on the grass to the
right of a cabin at 0°, in front of it and below it at 90°, rising alone behind it at 270°, and apart from both pens of
the dog-run. Three causes: no measure of where the picture's walls meet the ground (the atlas had only a ground anchor and,
for roofs, a seat); the chimney placed by its cell and drawn in the order of its cell's front edge; and a chimney drawn 1.55
cells high, which against the gable behind the walls is hidden whole under the roof.

Now: the atlas measures the feet of the full walls' three visible corner posts (`ground`, `groundOf` in
`scripts/build-atlas-manifest.mjs`; the fourth corner closes the figure). The sheet's roof puts its gables over the
left-front face (the door's) and the right-back face — mirrored, right-front (the door's) and left-back. The plan says
which pen and which end; the turn, and the picture each pen is drawn with (below, 2026-09-24), say which face that gable is:

| | 0° | 90° | 180° | 270° |
|---|---|---|---|---|
| east gable | right-back | **right-front** (door) | left-back | left-back |
| west gable | left-back | left-back | right-back | **right-front** (door) |

`standChimneys` in `public/house-plot.js` puts each chimney's foot at the middle of its gable wall on the ground, standing
out `CHIMNEY_STANDS_OUT` (a tenth) of the pen's depth (`ceiling:` a guessed chimney depth), and draws it before its pen when
that gable is behind the walls (the pen hides its foot and it rises over the ridge) and after the pen and its roof when it
faces the viewer. Chimneys are drawn `CHIMNEY_HIGH` (2.1) cells high so one behind the walls clears the ridge. The
saddlebag's double chimney is drawn with the single stick-and-mud chimney's picture (`stand-in:` for its own two-sided
picture, request 2026-09-15; until 2026-09-24 a flat rectangle 0.6 of a cell wide). At 0° and 180° both its gables are back
gables: it stands at the middle between them, drawn before both pens, `CHIMNEY_HIGH` high, in the gap between the two
pictures with their roofs' eaves over its sides. At 90° and 270° the two pens stand one behind the other with ground between:
it stands in line with the far pen's gable toward the viewer, where a single chimney would, brought `DOUBLE_TOWARD` (0.8 of
a cell) down the screen toward the near pen, whose roof hides its foot, and `DOUBLE_RISE` (2.7) high - taller, and so wider,
than a single chimney, so it hides the far pen's door whole; drawn after the far pen and before the near one. A chimney whose pen has no measured walls (a jacal, or no `spriteFrame`) stays at its cell. The
chimney's cell is still the plan's ground and the server's footprint: no plan, footprint or spacing number moved, and every
picture still stands inside `PICTURE_REACH` (`tests/house-spacing.test.mjs`). Test: `tests/house-chimney.test.mjs` holds
every plan at every turn, in the chooser, the preview and the house that stands, to the gable walls read by eye off the sheet.

**No chimney in front of a door (2026-09-24).** Owner: *"fix the chimney standing in front of the door."* Until this date
every pen took the house's mirroring (mirrored at 90° and 270°, not at 0° and 180°), and the sheet's one pen has its door in
the left-front gable, so a chimney on that gable stood in front of the door: the cabins at 90° and 180°, the dog-run's west
pen at 0° and 270°, its east pen at 90° and 180°. The art was checked first: no sheet has a corner-on pen without its door
or with it elsewhere, or a door drawn apart from its wall (house-modules has the one pen, walls and low walls both with the
door in the left-front gable; houses-settling, buildings and architecture-extra are front-on whole houses). So each pen's
picture is now chosen for its chimney (`mirrorPens`): in either picture the gable toward the viewer has the door and the one
behind the walls has none, so a chimney whose gable is to the screen's right stands against the unmirrored pen's right-back
gable, and one to the left against the mirrored pen's left-back. A chimney whose gable is away from the viewer is behind the
walls of either, and the pen keeps the house's mirroring.

What each plan looks like now: the **cabins** at 0° as before (chimney behind to the right, door left-front); at 180°
mirrored, the chimney behind to the left and the door right-front — the same picture as at 270°; at 270° as before. The
**dog-run** at 0° and 180° is two mirror-image pens, each door on the gable facing the passage and each chimney behind its
outer end; at 90° and 270° the far pen's chimney is behind it and its door faces the passage, as before. The **saddlebag**
at 0° and 180° is two mirror-image pens, each door on its outer gable and the double chimney between their back gables. No
source registered here says which way a dog-run pen's door faced: `HIST-GONZ-035` (Smithwick) gives Austin's house a
passage, a porch on the front and "chimney at each end", and `HIST-GONZ-025` the passage under one roof; neither says the
doors opened on the passage (the houses-settling sheet's own dog-run has them on the front long wall). Doors on the passage
here are what the one picture allows, not a historical claim.

`ceiling:` (for the two-pen houses, undone the same day: *One building*, below) a mirrored pen lays its ridge on the other diagonal, so at 0° and 180° a dog-run's or saddlebag's two ridges run
on different diagonals, a V, where the house has one ridge line, and a cabin at 180° is its picture at 270°. A pen's ground
is square and the corner-on picture is 45° off either axis, so no footprint, tap box or spacing number moved; the double
chimney between two back gables is drawn at `CHIMNEY_HIGH`, since at `DOUBLE_RISE` it stood a fifth of a cell above
`PICTURE_REACH.up`. `stand-in:` a chimney whose gable faces the viewer has no picture to stand against — the gable toward
the viewer is the door's in both — so on the **cabins at 90°**, the **dog-run's near pen at 90° and 270°** and the
**saddlebag's far pen at 90° and 270°** the chimney stands in front of the door and **covers it whole**, and the gable reads
as the chimney's end (coordinator, 2026-09-24, on the montage: the cabins and the dog-run read correctly; the saddlebag's
rectangle was narrower than the door, which showed either side of it, and is now the chimney picture above). Until the
sheet has a pen with its door in the other gable (`docs/ART_REQUESTS.md`, *the house from its other sides*). Not guessed around: standing that chimney on the
back gable puts it on the far side of the pen from its cell, and on the long wall under the eaves contradicts
`HIST-GONZ-025`'s "centred in one gable wall". Test: `tests/house-chimney.test.mjs` *no … chimney is drawn over a door*:
every plan at every turn, in the chooser, the preview and the house that stands, finds each pen's door in the picture as
drawn (the sheet's door, read by eye as a four-cornered opening, through the transform its walls were drawn with) and fails
if a chimney drawn after that pen overlaps it — and a chimney whose gable the plan puts toward the viewer (and only that one)
must cover all four of its corners with its outline (read by eye off the chimney pictures).

**The house seen from behind (2026-10-13).** Owner: *"align the rear house views and turn them on."* Astra's rear walls
(2026-10-11, `house-round-back-*`, `house-hewn-back-*`: the near gable blank logs, the door on the long side) now stand in
for the front walls wherever the stand-in above stood a chimney in front of a door: the **cabins at 90°**, and the
**dog-run** and **saddlebag** at every turn, which are drawn from behind whole so that their two roofs meet on one line
(her rear walls stand six courses to the front's seven, and a rear pen's roof sits lower). The chimney stands against the
blank gable, centred, and covers nothing. Her sheet is finer than house-modules (`roofScale`); each rear frame is drawn at
the front walls' pixel scale and placed by the middle of its footprint on the front walls' (`rearFit`), and the roof seat,
the chimney's gable and every stage take the one fitted frame (`penWalls`). While her sheet loads, the front walls and the
old stand-in are drawn, chimney and all. Test: `tests/house-rear.test.mjs` (footprint and the loading fallback);
`tests/house-chimney.test.mjs` *no … chimney is drawn over a door* now holds every pen to be seen from behind exactly where a
chimney stands on the gable toward the viewer, and no chimney over any door. Not a historical claim about where doors were.

**One building: two pens along one ridge (2026-09-24).** Owner: *"the angle of the houses makes it so they don't seem to be
connected single buildings. fix this."* They did not: the page stood a dog-run's or saddlebag's two pens where their cells
are, side by side along the house's long side, and the sheet draws a pen corner-on with its ridge on a diagonal, so the two
ridges ran side by side — at 0° and 180°, each pen mirrored for its own chimney (above), on two diagonals, a V — with grass
between the pictures, and the dog-run's passage a small roof on four posts of its own (at 90° and 270° a separate roof between
two cabins standing one behind the other). A dog-run was "two pens … under one roof" with the passage between (`HIST-GONZ-025`),
Austin's house a double log cabin with a "passage" and a "chimney at each end" (`HIST-GONZ-035`), a saddlebag two pens round
"a big double chimney" (`HIST-TEX-017`).

*The art, checked first.* The houses-settling sheet has a whole dog-run, in all four stages (site, walls, roofing,
finished): one continuous roof over two pens and the open passage, a chimney at each end — but **front-on**, its long side
and ridge across the screen, while every pen the plot draws is house-modules' corner-on pen. Weighed and not used: the jacal
already mixes views (front-on at every turn) and a cabin beside it would still be corner-on; it has no end-on view, so at 90°
and 270° its long side would lie across a footprint that runs into the screen; its roofing picture draws both chimneys and the
passage roof whatever the plot has built, where the plot builds each piece on its own; and it is drawn at the width of a
single cabin, not to the pieces' scale. The saddlebag has no whole picture at all. On house-modules the passage roof
(`house-passage-roof`) is flatter than a pen's roof, nearly square and on four posts, and meets neither pen's roof; no piece
spans between two pens or tiles along a ridge. So the house is composed from the pieces.

*What changed* (`public/house-plot.js`). `housePicture` chooses one picture for the whole house — its pens all drawn the same
way round — the one with fewer chimneys on the door's gable, the house's own quarter-turn mirroring where the two are as
good (it replaces `mirrorPens`, which chose each pen alone; for a cabin the choice is the same as before). `alongRidge` stands
a house of one row of log pens one pen behind the other along that picture's ridge: each piece moves from where its cells
put it along the house's long side to as far along the ridge — a cell of the plan (eight feet) is half the pen's depth, the
walls' own measured ground laid on the finished roof's ridge line (`RIDGE`, read by eye: the sheet's ridge is steeper than
the walls' ground, slope 0.88 against 0.72, and laid along the walls' ground two pens' ridges came out a sixth of a cell
apart). The row's middle (the passage, the double chimney) stays where the pens' feet were at the house's middle, across the
screen the middle of the pens' ground stands there (so the house reaches as far left as right), and the house is drawn back
to front along the ridge: far pen, what stands between, near pen. The end that goes up the ridge is east at 0° and 270°, west
at 90° and 180°. The passage is roofed with the pens' own roof — the finished one, or the partial one while the walls are
still to chink — seated as on a pen standing at the middle of the passage, so it runs on from one pen's roof into the other's
along the one ridge, half a cell over each (`stand-in:`, request 2026-09-24 *one roof over a two-pen house*); its floor is drawn
with its back edge on the far pen's front wall (`PASSAGE_FLOOR_HIGH`, `PASSAGE_FLOOR_BACK`, `ceiling:` read by eye). The
double chimney stands at the middle between the far pen's front gable and the near pen's back gable, which face one another
across its cell, `DOUBLE_RISE` (2.7) high, drawn after the far pen and before the near one, whose roof hides its foot
(`DOUBLE_TOWARD` is gone). The chooser draws its houses 5 pixels lower in their 130-pixel canvas, so the dog-run's far roof is
not cut off at the top.

*What each plan looks like now.* **Cabins**: unchanged at every turn. **Dog-run**: one long house at every turn, one roof over
both pens and the passage, running up the screen to the right at 0° and 180° and to the left at 90° and 270°; the passage shows
as the open gap in the long wall toward the viewer, its floor in it; the far chimney rises behind the far end, and the near
chimney stands against the near end's gable — the door's, in the one picture — and covers that door whole (`stand-in:`,
*the house from its other sides*); the far pen's door faces the passage, behind the near pen. At 0° and 180° the house is the
same picture, the pens' ends swapped, as are 90° and 270°. **Saddlebag**: two pens on one ridge line joined at the double
chimney, which rises over both roofs between them and covers the far pen's door whole at every turn; the near pen's door is
on its outer gable. While the walls go up, the two pens stand along the same line with the end chimneys at their ends.
Montages: `connected-before.png`, `connected-after.png` (session scratchpad; every plan at every turn, finished and with the
walls going up).

*No chimney-door conflict remains* under the "covers the whole door" standard: in every drawing the chimneys drawn over a
door are exactly those against a gable the picture draws with its door, and each covers it whole
(`tests/house-chimney.test.mjs`). A two-pen house has one such gable at every turn — the near end of its ridge — where until
this date it had one at 90° and 270° only; that is the cost of the one ridge, and the door gable reads as the chimney's end.

*Spacing changed.* The house now runs on the art's diagonal while its ground stays its cells (no plan, footprint or cell
moved): at 0° and 180° a dog-run's far pen stands 1.23 cells higher on the screen than its near one, its far roof rising
1.47 cells above its back wall and its near pen's foot 0.77 below its front one (the near pen stands in front of the preview's
outline); at 90° and 270° it reaches 1.25 cells either side. `PICTURE_REACH` went from `{ up: 1, side: 0.9, down: 0.2 }` to
`{ up: 1.5, side: 1.3, down: 0.8 }` (`sim/house-footprint.mjs`): the server now holds two houses side by side 0.8 of a cell
(about 119 feet of the map) further apart and one north of another 1.1 cells (about 164 feet) further — every plan, since
the reach is one for all (`ceiling:`, below). 1.5 × `CELL_MILES` is 0.042 miles, still inside `SITE_MARGIN` (0.05).

Tests: new `tests/house-connected.test.mjs` — for the dog-run and saddlebag, in the chooser, at the site, placed and previewed
at every turn and three zooms: (a) both pens drawn the same way round, the far pen's ridge on the near pen's ridge line
(within 5 frame pixels, a quarter of the ridge log) and carried on beyond it, the ridges read by eye off the roof frames;
(b) the pens' facing gable walls the plan's one cell apart (half a pen's depth, from the corner posts read by eye; the
dog-run's a cell and a half since its passage became twelve feet, below) and every
picture between them touching both pens; (c) the passage roof on the same line, overlapping both pens' ridges; (d) back to
front, the far pen (east at 0° and 270°, west at 90° and 180°) before what stands between and that before the near pen.
Injections, each against the whole house suite: every pen chosen alone again (`mirrorPens`) — the (a) and (b) tests, the
passage test and 10 changed older ones fail; the pieces left where their cells are — all 7 new tests and 2 older ones; the
sheet's four-post passage roof back — only the passage test; the passage drawn last — the (d) test and 5 older ones; the pens
1.4 times as far apart — the (b) and passage tests and 7 older ones.

**The passage twelve feet wide (2026-09-24).** Owner decision: widen the dog-run's open passage from one eight-foot cell to
twelve feet. `HIST-GONZ-025` gives the dog-run as two pens with *"a ten- or fifteen-foot passage"* between them under one roof;
the plan's one cell was narrower than the source's narrowest, and the one-building work above noted it and left it to the
owner. **Now honoured.** Twelve feet is a cell and a half, and it is not rounded to sixteen: the plot's pieces are sized and
placed to the half cell (`sim/houseplot.mjs`: `CELL_FEET` 8, `PASSAGE_FEET` 12, the passage's `w` a cell and a half;
occupancy counted in half cells, a place any whole number of half cells). The dog-run plan is now chimney, pen, passage, pen,
chimney across **7.5 cells (60 feet)** of the plot's 8: the east pen at 4½, its chimney at 6½. The catalogue is the one
width: the server's footprint, placement check and spacing, and the page's drawing, preview, footprint outline and tap boxes
all read the piece's `w` from it.

*What it costs.* The passage's roof is four wall logs and four of work for each cell it covers, so twelve feet takes **6 and
6** where eight took 4 and 4 (`FIC-GONZ-033`, invented as every count is): a dog-run wants two more wall logs and about two
more hours' work in all.

*As drawn.* `alongRidge` needed no change: each piece is placed by its own width along the ridge, so the pens stand a pen and
the passage apart - **1.75 pen depths (28 feet) instead of 1.5** - and the passage's middle stays at the house's middle. The
house still reads as one building at every turn: **one copy of the pens' roof still spans the passage**, two cells of ridge
over a gap of one and a half, a quarter cell over each pen's roof (half a cell with the one-cell passage), so the roof's
stand-in needed no second copy. The floor did: its deck runs about 1.1 cells of the ridge (`PASSAGE_FLOOR_DEEP`, read by
eye), shorter than the passage, so it is laid twice - one with its back edge on the far pen's front wall, one with its foot
at the near pen's back wall, the near pen standing over its front (`PASSAGE_FLOOR_BACK`, 0.6, is gone). Roofs seated,
chimneys against their gables (the near one still covering the door, `stand-in:`), every picture upright, the preview drawn
as built, the zoom merge: unchanged and still tested. Montage: `passage-12.png` (session scratchpad), the dog-run at
0/90/180/270, before and after, finished, roofed but not chinked, and with the walls to course 7.

*Nothing else moved.* The saddlebag's double chimney - the other piece placed `between`, its pens still one cell apart - the
porch, the shed room, the cabins and the jacal keep their sizes and plans (`tests/house-passage.test.mjs`).

### 6.5 Where a house may stand, at the size it is drawn (2026-09-23)

Owner: *"fix the overlapping houses so spacing matches the drawings."* A house is drawn at the map's symbol size —
`CABIN_PEOPLE` (3.3) people high, a person `PERSON_MILES` (0.019 miles) of ground, an eight-foot cell of the plot drawn
0.45 of the house's height — and until this date the server placed and checked it in true feet, an 80 by 64 foot envelope.
An eight-foot cell is drawn about **149 feet** of the map (`CELL_MILES`, 18.6 times true), so two houses the server let
stand a hundred feet apart were drawn one over the other, and a house on dry ground beside a creek was drawn over the water.

**One source.** `sim/house-footprint.mjs` (no imports) holds the numbers — `PERSON_MILES`, `CABIN_PEOPLE`, `CELL_SHARE`,
`CELL_MILES`, `PICTURE_REACH` — and the footprint: `turned`, `houseFootprint` (moved from `public/house-plot.js`, which
re-exports them), `houseCells`, `standingAt`, `houseOnGround`, `spacingRefusal`. The page imports the same file
(`public/app.js` from `/sim/house-footprint.mjs`, `public/house-plot.js` as `../sim/house-footprint.mjs`, which is the same
file from node; `server/app.mjs` serves it at that path). `SIZE.cabin` is `CABIN_PEOPLE` and `plotCell` is `CELL_SHARE`, so
the drawing and the check cannot drift.

**The rule** (`sim/house-placement.mjs` `checkHousePlacement(world, household, placement, layout)`), on the plan's drawn
footprint at its quarter turn:
- *The ground* — every rule a house's point had (on the family's land and set back `SITE_MARGIN` from its line, not in the
  water, not steeper than `STEEPEST_SITE`), read at nine points of the footprint (`siteFacts`); **and** no watercourse within
  `IN_THE_WATER` (0.03 miles) of any part of it, exactly (`landAround().waterNear(box, reach)`, sim/ground.mjs), so a creek
  cannot run between the nine points.
- *Not on the field* — the footprint over a staked or cleared plot is refused, *"That would stand on your field."* The other
  way round, Survey refuses ten acres over any house's drawn footprint as it did the yard round the site, *"That would take in
  the house yard."* (sim/survey.mjs `plotRefusal`).
- *Spacing* — a house **claims** its footprint grown by `PICTURE_REACH`: 1.6 cells up the screen (north) for the roofs and
  chimneys of the three-quarter view that stand above their ground, 1.4 either side for pictures wider than their cells, 0.9
  down the screen (1, 0.9 and 0.2 until 2026-09-24, when a two-pen house came to stand along its ridge, §6.4; 1.5, 1.3 and
  0.8 until the dog-run's passage became twelve feet the same day, which stood its pens a quarter cell further out each). **No two claims may overlap**, *"Leave space between this house and the existing house."* So neither
  house's ground nor its pictures covers the other's: a cabin just south of another is not drawn under that one's roof, and
  two side by side never share a picture's width. It is judged on the ground the pictures stand over, not on the screen, so
  it is the same at every zoom. The reach was measured on every plan at every turn from the house sheets (with the
  twelve-foot passage the dog-run's far roof rises 1.57 cells above its back wall and its near pen's foot stands 0.87 below
  its front one at 0° and 180°, and it reaches 1.36 either side at 90° and 270° - 1.47, 0.77 and 1.25 with the one-cell
  passage; before, the saddlebag's roofs rose 0.9, the jacal's picture was 0.86
  wider each side than its pen and every foot 0.16 below); `tests/house-spacing.test.mjs` holds every picture inside the
  claim.
- *Neighbours* — the claim must lie inside the family's own land. `PICTURE_REACH` × `CELL_MILES` (at most 0.045 miles) is
  less than `SITE_MARGIN` (0.05), so a house set back from its line never stands over a neighbour's ground; holdings do not
  overlap (sim/grants.mjs), so no two families' houses can be drawn over one another.

A second house is judged against every house of the land (the one just finished and the finished ones before it); a first
house changed before work against the finished ones. A house placed nowhere — an old save, a house planned before
placement — is judged where it is drawn: at the site, one cell above the site point (`standingAt`, as `drawLandHouses`
draws it).

**The preview says so.** `placementRefusal` in `public/app.js` runs the same `spacingRefusal` on the same houses while the
student moves the preview: over another house the preview's footprint is tinted red and `#house-placement-note` says the
server's sentence; moved clear, the placing words come back. The ground — water, the line, the slope, the field — is the
server's to read, and its refusal shows in `#house-placement-note` when *Build here* is pressed.

**Is the land still big enough?** Yes, at the drawn size. A round-log cabin (3 × 2 cells) is drawn over about 447 × 298 feet,
3.1 acres, and claims 13.3; a dog-run (7.5 × 2 since its passage became twelve feet) about 1,117 × 298 feet, 7.6 acres, and
claims 23.6. (At the first reach they claimed 7.8 and 14.3, the dog-run 7 × 2 and 7.1 acres; at the ridge's reach with the
one-cell passage, 12.3 and 21.0.) A labor is 177 acres, 2,777 feet a side, and 116 of them lie set back from its line. Laid
out by the rule, a labor holds a dog-run, two round-log cabins and **four** ten-acre plots below them
(`tests/house-spacing.test.mjs`: eight at the first reach, four since the ridge's reach, and still four with the twelve-foot
passage); the docs promise a house, more houses after
it, and a field of at least the three plots automatic families keep (§5.1 of `LAND_GRANTS.md`). A league and a labor is
2.68 miles a side. On the real land the water, the slope and the family's own field take more of it: on one labor of the
`spacing` seed 35 of 400 evenly spread dog-run sites were taken. Worth knowing: a dog-run's drawn footprint is wider than a
ten-acre field (660 feet a side).

**Old saves.** No `saveVersion` moved. Houses already placed stand where they were, even two now drawn one over the other:
nothing moves them and validation does not judge spacing, so every class saved with houses placed under the old envelope
opens as it was. Only a house still to be placed is held to the rule.

**At every zoom (2026-09-23, owner: *"fix the zoom issue"*).** The rule is judged on the ground, so it holds only while
the page draws a house no bigger than that ground. It did not: the house was drawn with the people, whose figure is floored
at 7 pixels, so from about 370 pixels a mile out every house grew past its ground and two as close as allowed were drawn into
each other. Widening the rule instead would have pushed houses a mile apart. Now (`houseScale` in `public/app.js`, carried
on the camera as `camera.house`):
- **A family's house is never floored.** It is drawn `CABIN_PEOPLE` people of `PERSON_MILES` high at every zoom, exactly the
  ground the server spaced it by (`CELL_MILES`), the placed house, its preview and a house at its site alike. People, the
  camp, the log pile, the stock and a town's cabins keep their floor (`yard` in `drawWorld`).
- **`HOUSE_LEGIBLE` = 16 pixels** is the smallest a house is drawn: the smallest height at which the cabin still reads,
  looked at on the house sheets from 8 to 23 pixels (at 12 and under a finished round-log cabin is a brown blot and a
  dog-run two; at 14 the chimney stands off the pen; at 16 the roof's ridge reads). A house reaches it at **about 255
  pixels a mile** (16 / (0.019 × 3.3)).
- **From there out a family's houses are drawn as one house** (`camera.house.one`): its home — the first it finished, whose
  rooms `sim/interior.mjs` opens, or the one it is raising — 16 pixels high where that house stands. So no house can be drawn
  over another of its family. Only the home answers a tap (`drawLandHouses`, `notePlacedHouse`, `houseAt`); a preview is
  drawn at the same size the family's houses are, so the preview of a first house is the home it becomes.
- **Two families.** Close in none can be drawn over another: each family's houses stand inside its own land, a neighbour's
  house as a family last saw it is drawn at its site, 0.35 miles or more off anybody else's grant (`HOUSE_CLEARANCE`), and a
  house is drawn no bigger than its ground. Zoomed out, each family's one house is 16 pixels whatever the ground, and
  leagues can lie 0.085 miles apart (the closest in ten seeds of both maps), so two houses built by the line between them
  — or a family's house built near the site of the neighbour it borders — would be drawn into each other below about 255
  pixels a mile (another family's homestead is drawn only from `HOMESTEAD_LEGIBLE`, 11 pixels a mile). `keptApart` keeps the
  family's own house first and each other family's only where its house, measured as it will be drawn (`landHomeBox`,
  `drawnBox`), would not be drawn over one already kept; the name over it is still drawn.

`ceiling:` (in the code) — one `PICTURE_REACH` for every plan and turn, the widest, measured on whole frames with their
clear edges, so houses as close as allowed show a gap — a round-log cabin east of another could stand about a cell closer
(`PICTURE_REACH`). A house chosen whole (`{ layout, work }`) claims its plan's pieces, and one with neither pieces nor a known
plan claims the whole plot (`houseCells`). Zoomed out, a neighbour's house over one already kept is left out, first kept
first drawn in the map's site order, so on the Host's map the earlier of two families keeps its house (`keptApart`); the
sites of every class laid out so far stand 2.8 miles or more apart, so only houses built far off their sites can meet, and
shrinking both into their own land is the way out if the Host is shown an empty place where a family lives. Zoomed out, the
preview of a second house is drawn 16 pixels high beside the home it will join, and once built it is not drawn separately
until the camera is in past 255 pixels a mile.

**What it looks like zoomed out.** At 218 pixels a mile the home is 16 pixels high and the people at it keep their 7-pixel
floor, with the oxen (1.45 people) and wagon (1.55) at theirs: a family standing at its house, oxen and wagon in hand,
covers most of it (`test-results/houses-zoom-218.png` from the browser proof). Not redesigned: people keep their floor. At
the country's farthest zoom (3.4 pixels a mile on the colonies map) a town's cabins keep their floor too, and a family
settled near Brazoria and Columbia has its home drawn among theirs (`houses-zoom-3.png`).

**Evidence.** `tests/house-spacing.test.mjs` (9 tests): the server's footprint is the page's drawn footprint for all five
plans at 0/90/180/270; every picture inside its claim; a house over another refused and one just clear (east, and north
under the roof) taken and drawn clear; a picture over the other's ground refused; the page's preview refused exactly where
the server's spacing is; a creek running under a dog-run between its nine dry points refused (dry under the old envelope);
house and field kept off each other; a class saved with two houses drawn over one another opens with both where they stood;
the labor's layout. `scripts/house-spacing-injections.mjs` puts back each old behaviour or takes out each rule through node
load hooks, no file edited — true feet, no spacing, pictures not counted, water at nine points only, house on the field,
field over a house, overlapping houses refused as invalid, the preview predicting nothing — and each fails exactly the tests
written for it ([record](evidence/house-spacing-injections.json)). Browser: `scripts/house-plot-browser-proof.mjs` places a
second house over the first (preview tinted, the note says why, and "Build here" is refused by the server in the same words)
and then just clear of it (built, 5 feet of the map clear in the rule's terms), and shoots the two as close as allowed
([record](evidence/house-plot-browser.json)).

`tests/house-zoom.test.mjs` (4 tests), at 83 zooms from the closest the camera goes to the farthest on both maps (`scaleLimits`
on a 1440 × 1000 map) and either side of 255: two houses as close as the server allows — 3 plan pairs × 2 turns × 4 sides —
never drawn with overlapping picture boxes, each no bigger than its ground while two are drawn; the switch to one house at
`HOUSE_LEGIBLE`, the one drawn at the home at 16 pixels, a tap spot for each house drawn and none for one not drawn; the
preview drawn exactly as the built house (every picture, size, footprint and box) for round-log and dog-run at every turn;
two families' houses 0.185 miles apart kept apart, the family's own kept. Each was failed under injection first: the old
floored size fails all four and nothing else in the suite; against that file, never switching to one house fails the switch and the families'
test; drawing every house when one is drawn fails the overlap and switch tests; families not kept apart fails that test
alone; a tap spot for a house not drawn fails the switch test alone. The browser proof then zooms out step by step (35 wheel
steps, 2,883 to 3.4 pixels a mile) with the two houses as close as allowed: never drawn over one another, both drawn at
their ground's size down to 255 and the home alone from there, a tap spot for each house drawn, and the last step the
country's own scale; a montage of five zooms is `test-results/houses-zoom-montage.png` (or `ZOOM_MONTAGE`).

---

### 6.6 The carreta, made at home from the family's own logs — owner 2026-09-25 (evening)

> "what was the cart thing that tejanos used? maybe we could use that? have it be something families can make at home? could
> work the same, just with reduced carrying capacity?"
>
> — the owner, 2026-09-25

**Status: built the same evening** (`sim/carreta.mjs`; [tests](../tests/carreta.test.mjs), [injections](evidence/afoot-injections.json),
[browser](evidence/means-browser.json)). Claims `HIST-TEX-443` (the record) and `FIC-GONZ-398` (the rule). **This amends §6** with a
second thing made from the log pile, and docs/SETTLING_IN.md §4b with a vehicle a family can make.

- **The record** (`HIST-TEX-443`). The Mexican ox cart - the carreta - rode on solid wooden wheels, with an axle of wood, and was
  bound with rawhide: in the Rio Grande towns "Carts with great, clumsy, solid wooden wheels were the only vehicles they had", and
  "Rawhide entered into the construction of pretty much everything they used" (Smithwick p. 47); Woodman's guide of 1835 has "the
  plank-wheeled vehicles now in use" in Texas and "the unhewn sticks which squeak in the holes of the plank wheels in common use"
  (pp. 44, 48); Anglo settlers made their own, "Some of the men sawed wheels from logs and made vehicles called trucks" (Harris,
  *QTSHA* 4:2 p. 114). The word "carreta" is not in these sources, nor its size, its load, or how long one took to make.
- **The recipe.** *Make a carreta* (`make-carreta`, at home, heavy work, the *hands* knack): the **felling axe** (shared at home with
  whoever else works it there), **3 logs from the pile** - two wheels cut as rounds from one, the axle and the frame from two more,
  the poorest logs first, so wall timber is kept for the house - and **1 hide** for the rawhide lashings (a hunt brings one home),
  in **12 ticks** of work at the maker's own pace. The logs and the hide are taken when it is done; called off, nothing is spent and
  nothing is made. One at a time a family; four vehicles at most. Refused in words: *"A carreta wants the felling axe, and there is
  none in the house."* *"A carreta wants 3 logs from the pile at the house: two wheels cut from one, the axle and the frame from the
  others. There are 2. Fell and haul some first."* *"A carreta is lashed together with rawhide, and there is no hide in the house. A
  hunt brings one home."* *"Rosa is already making a carreta."* On the icon (a glyph of two solid wheels, `stand-in:`) and in the
  catalogue: *"Make an ox cart at home from three logs of the pile and a rawhide, which carries less than a wagon."*
- **What it is.** A vehicle like the wagon (`kind: 'wagon'`, `carreta: true`, *"Carreta"*; the family wagon's id for a family that came
  with none): an ox draws it; one person holds it at a time (sim/keeping.mjs `userOf`); a harvest that wants the wagon takes it; the
  errand and the flight go by it. **It carries less**: **12** loads on a trip to the wagon's 20 (`CARRETA_CARRY`, the errand's ways say
  *"With the ox and carreta"* and *"The carreta carries 12, and this is 15 loads."*), **10** spaces in the flight to a cart's 12 and a
  wagon's 16 (`CARRETA_SPACE`), and **2** riders beside its driver, as a cart. The story: *"Vicente made a carreta: two solid wheels
  cut from a log, an axle and a frame of wood, lashed with rawhide. An ox draws it, and it carries 12 loads, where a wagon carries 20."*
- **Who.** Any family of a class on the second table of means (docs/FAMILY_CREATION.md, the second amendment of 2026-09-25), whatever
  its means - above all a family that came with nothing to haul with. The game does not tell a Tejano family from an Anglo one, so
  the poor band's cart stays a cart and the carreta is anybody's to make.
- **Drawn** with the wagon's art a fifth smaller (`stand-in:` in public/app.js `miniWagon`; docs/ART_REQUESTS.md, request 2026-09-25 -
  the carreta), named *Carreta* in the yard.
- `ceiling:` offered only where the trees are counted and logs lie in a pile (every class of the real land); on the invented country
  a family with no vehicle carries its crop in by hand. `ceiling:` one person makes it; the many hands of a raising are not modelled.
  `ceiling:` a cart (the poor band's) still carries a wagon's 20 on a trip, as it always has.

### 6.7 Amended by the owner, 2026-09-28: one wood pile, felling as one press, and felling and building on auto

> "the tasks are way too complicated. Why do we need multiple action buttons for moving logs? That should be consolidated and an
> automatic part of felling trees. Any task that pulls from wood should be able to pull from the universal wood pile. I should be
> able to set one person on felling trees, and one person on building the house, set each to auto, and eventually get a house. If
> I add another person to the task it should speed the task up."
>
> "Apply the logic described for felling trees and building houses to the other tasks too."
>
> — the owner, 2026-09-28

**Status: built the same day** (`sim/felling.mjs`, `sim/woodpile.mjs`, `sim/hands.mjs`, `sim/auto.mjs`; tests
[auto-house](../tests/auto-house.test.mjs), [hands](../tests/hands.test.mjs)). Claims `FIC-GONZ-902` (the drag folded into felling),
`FIC-GONZ-903` (enough, and the margin), `FIC-GONZ-904` (furniture and rails from the pile). **This amends §6.1 and §6.1.1**
(hauling), **docs/BIOME_GAMEPLAY.md §3.2** (fetching logs is no longer an order of its own) and **§6.6** (a second carreta maker
works alongside the first). The panel and auto side is [FAMILY_PANEL.md §21](FAMILY_PANEL.md).

- **One wood pile.** Every log a family has is on one pile at the house (`household.logs = { wall, sill, poor }`, as before). A felled
  tree's logs go **straight onto it**: `fellTree` stacks them and leaves nothing lying (`left: 0`); dragging them in is part of felling
  that tree - **one tick more** a tree (`CARRY_TICKS`), so a pole is two ticks, a log tree three, a large tree four, before the kind's
  effort, the person's pace and the water they carry. Clearing a timber plot puts its trees' logs on the pile the same way
  (`fellStanding`). The story says *"Rosa felled 6 trees a quarter mile south of the house. 11 logs went onto the pile at the house."*
- **No hauling, no fetching.** *Haul logs to the house* (`haul-logs`) is retired: offered to nobody, kept only for somebody saved in the
  middle of a haul, who carries the load in their arms to the house. *Fetch logs from the timber* (`fetch-logs`) is no longer a button:
  *Fell trees* begins it for a family whose land has no timber to fell, or only poor timber when the house is short of sound logs, and
  it glows on the row as felling. The families nobody plays still send it by name (sim/neighbours.mjs), and it works as §3.2 of
  BIOME_GAMEPLAY has it.
- **Fell trees is one press.** No place is tapped on the map any more: the feller goes to **the nearest standing tree on the family's
  own land that gives a sound log** (wall or sill timber), and the nearest of any kind where none is sound (`fellingGround`, looked for
  in growing circles round the house to the edge of the holding, remembered until that tree is down). They fell what stands within
  260 feet of it, as before. A place chosen on the map is still honoured (`fell-trees` with `x`, `y`: the families nobody plays use it).
- **Everything that uses wood takes it from the pile.** The house takes each stage's logs of the kinds the stage wants (§6.3, as
  before). **Nothing else takes a log the house still wants** (`spareLogs`: what is on the pile beyond `houseStillWants`, the poorest
  first): **a piece of furniture** takes one spare log and is made at home, nobody going to the timber and nobody asked how they will go
  (the old trip for a small tree where the pile has none to spare); **a fence** takes six spare logs for its rails **where the rails
  would otherwise be carried from far timber** (`fenceBy`: the plot on the map says *"Rails split from 6 logs off the pile at the
  house: about 3 hours."*) - rails at hand and mesquite on the spot are quicker and cost the pile nothing, so they stay as the country
  gives them. **The carreta** keeps its own rule: three logs of any kind, poorest first. Firewood is not modelled.
- **Felling on auto.** A feller on auto goes out to the nearest timber each time and on **from one stand to the next without walking
  home**, until the pile has **enough**: every kind of log the house still wants (poor logs are no pile for walls) **and ten more**
  (`WOOD_MARGIN`, `pileFull`). A family that has not chosen its house yet is counted for a round-log cabin. Then they work about the
  place, and take the axe up again the tick the pile falls below it - after a carreta, a fence, a piece of furniture.
  `ceiling:` the margin is one number for every family; a margin that grew with the plots staked is the way out.
- **Building on auto.** (Amended by the owner, 2026-10-09, §6.14: the builder fells the logs instead of waiting for them.) A builder
  on auto keeps raising the house from the pile. When the next stage wants logs the pile has not got,
  the row says so - *"Auto: work on the house. Waiting for logs. Laying the sills on the round-log pen wants 4 sill logs, and the log
  pile has not got them. Working about the place meanwhile."* - and they resume the tick the logs are there.
- **The owner's acceptance test** (`tests/auto-house.test.mjs`): one person on felling on auto, one on the house on auto, two presses,
  and left alone the round-log cabin stands (about 270 ticks for one of each on the test's land; about 100 with two of each, because two
  hands also take away the lone builder's third of a pace on the upper courses, §6.3).
- **Old saves.** Logs a class saved before 2026-09-28 left lying are folded onto their family's pile at the save's door
  (`foldLyingLogs`, server/storage.mjs `readSave`); somebody on auto who remembered hauling remembers felling. No save version moved:
  the pile is a field every such class already had, and a log lying out and a log on the pile are the same log to every work now.
- `ceiling:` dragging a tree's logs in is one tick whatever the distance and whether or not the ox is home; the walk out is still
  walked. A drag that grew with the distance, or went quicker behind the ox, is the way out.

**Decided by the owner, 2026-09-28: "Each needs an axe."** Each feller holds a felling axe of their own; a second feller needs a
second axe (docs/TOWNS.md §4b, amended; FAMILY_PANEL.md §21.6). The house's builders share one copy with the lane and clearing, as
before, so a family with one axe takes turns, and one feller and one builder on auto still raise the house. **Amended by the owner,
2026-10-09 (§6.14, "Builders fell their own"):** the house's builders share the axe at home with whoever fells on the family's land,
so neither shuts the other out; each feller still holds a copy of their own.

### 6.8 Amended by the owner, 2026-09-29: every family work at half its length

> "Tasks are taking far too long. Cutting down trees, fishing, building a house, all of those types of tasks are taking too long.
> Reduce the variables need to complete these tasks by 50%"
>
> — the owner, 2026-09-29

**Status: built the same day** (`sim/work-pace.mjs`, `tests/work-pace.test.mjs`; claim `FIC-GONZ-908`). **This amends every length of
work in this document** - §5.1's wait downwind, §6.1's felling, §6.3's spells, §6.6's carreta and §6.7's drag - and the same lengths in
docs/LAND_GRANTS.md (clearing, fencing), docs/BIOME_GAMEPLAY.md (fencing by the country, fetching logs), docs/BIOMES.md §17.3 (the
four gathering works) and docs/STOCK.md; those documents keep their numbers as the tables' and this section says how fast they go.

- **One factor, in one place.** `WORK_PACE = 0.5` multiplies the ticks of every step of a family's work after the person's own pace -
  skill, hidden strength, the water carried, the baby minded - has made them what they are (sim/chores.mjs `advanceChore`, the only two
  places a work's ticks are set: a `work` step and a tree felled). The fraction is not rounded back up to a whole tick: what is left over
  is carried into the next work (`over`), as a crew's extra already was, so a job of many steps comes out at exactly half. A step still
  costs at least the tick it is begun in, so a work of one tick alone is still a tick.
- **The tables keep their numbers.** A house still wants its spells (a jacal 24, a round-log cabin 40; a pen's sills 2, each course 3 or
  4), a clearing its 10, 20 or 30, a tree its `FELL_TICKS` and `CARRY_TICKS`, a fence its `FENCE_TICKS` and four a mile, a well six and
  two a metre, the lane six, sixty or thirty a mile, the carreta twelve, a bedstead eight. **Each spell or tick of them now goes in half
  the time**: a spell is half an hour of the calendar, not an hour. That is why nothing saved moves (§7).
- **What a work makes is unchanged**: the logs a tree gives, the catch, the kill, the crop, the rails, the furniture. So is what it
  takes (logs off the pile, seed, powder, a hide), the walk out and back, the roads, the helpers' diminishing returns (sim/hands.mjs:
  1, 1.8, 2.4, 2.8, and a fifth refused) and the rain's hold on a roof or daubing.
- **Which works**: felling and fetching logs; the house and the neighbours' raising; clearing, fencing, the lane, the well and
  surveying; planting and the harvest (and carrying it in by hand); the hunt (reading the ground, working in, the wait downwind and the
  wait for the close shot); practice at the mark; small game, fishing, oysters and the bee tree; killing a beef or a hog and riding the
  range; furniture, the carreta and mending the hoe. **Not halved**, deliberately: the time at a counter in town (every errand), the
  war's and the winter's choices (enlisting, the garrison, the relief, the vote), the camp's work in the army, the road's and the
  flight's chores (the Scrape keeps its timings), nursing the sick, and a child's jobs and play (they make nothing, and a small child's
  day is docs/CHILDREN.md §12's). The crops' real minutes are not work and are unchanged (corn four, cotton six, a third of the pace in
  the winter).
- **The words follow.** Everything the page says in hours is worked out from the same factor (`workHours`): the house chooser (a
  round-log cabin *"About 20 hours of one person's work"*, was 40), the land line (*"12 of 20 hours of work done"*), the plot's next
  stage (*"about 1 hour's work"*), the whole plan, a fence (*"Rails split from the timber at hand: about 1.5 hours."*, was 3), the four
  gathering works (fishing *"1 hour"*, was 2; small game *"half an hour"*), a piece of furniture (*"About 1.5 hours of work."*, where it
  said "8 spells"), the carreta (about 2 hours, was 4), a wagon load of logs, and a neighbour's hours at a raising. The chore
  descriptions that say "a day's work", "half a day" or "an afternoon" were never counted hours and are left as the period's words; the
  hunt's *"three more hours"* for the close shot was an hour before this and is half of one now, and is left as it was (flagged).
- `ceiling:` one factor for every family work. If a class finds one work now too quick against the war's first news, that work's own
  table is where to lengthen it again, not this number.

**Before and after, one ordinary hand** (skill two, no hidden strength, water at hand), the work only, in ticks and in real minutes
at the Study pace (9.5 s a tick; HANDOFF.md has the whole table): a tree 2-4 ticks → 1-2; fishing 6 (57 s) → 3 (28 s); a jacal on the
invented country 72 ticks (11.4 min) → 36 (5.7 min); a round-log cabin 120 (19 min) → 60 (9.5 min), on the plot 102 (16 min) → 51 (8
min) before its two-handed courses; ten acres of timber cleared 90 (14.3 min) → 45 (7.1 min).

### 6.9 The carreta and the hunt found before they can be done — owner-decided 2026-09-30 (not released)

> "i never saw where i could hunt to get leather to make the little carts, and i really wanted one since i was using me wagon for
> something else."
>
> — the owner, 2026-09-30, after playing the release v2026.09.29.3

**Why he never saw them.** Since 2026-09-22 the bar draws **only what can be pressed** (docs/FAMILY_PANEL.md's rule of that day). A
family starts with the felling axe but **no logs on the pile and no hide**, so *Make a carreta* was refused (*"... There are 0. Fell
some first."*) and **not drawn at all** - not until the logs and a hide were both in the house. Nothing on the screen ever said a
carreta exists, that it wants a hide, or that a hunt brings one: the hunt's own sentence was *"Hunt at a place you choose on the
family's own land, and carry home what they can"*, with no word of a hide, and hides showed nowhere on the supplies line. The hunt
itself was on the bar (*Hunt on our land*) whenever the rifle was at home - but when a man had taken the family's one rifle to the
war (docs/TOWNS.md §4c), or another of the family was out hunting with it, *Hunt on our land* was refused and so **vanished from the
bar** too, with nothing saying where hunting had gone or why. (In the release the shops sell no hide - the tanner only buys them - so
a hunt was the one way, and an invisible one.)

**What changed** (`sim/wants.mjs`, `sim/carreta.mjs` `carretaShort`/`carretaWants`, `sim/chores.mjs` `short`; the page
`public/family-panel.js` `barIcons`/`needsFor`/`nextStep`; docs/FAMILY_PANEL.md §23):

- **Kept on the bar, greyed, while short of what it takes.** A carreta refused **only** for the felling axe, the logs or a hide, and a
  hunt refused **only** for the rifle (with somebody else, gone to the war, or lost), are drawn on every grown person's bar like any
  refused icon - greyed, still focusable - with a dashed edge and **a strip of beads along the icon's foot**: one a thing it wants,
  green for what the family has, ember for what it has not (the carreta: axe, logs, hide). A refusal for anything else (the class
  not begun, the site not chosen, the person busy, too young, too sick) is not kept; and a person with nothing at all to press keeps
  their one line of reason instead (§14 of FAMILY_PANEL.md).
- **Pressed, it says what is missing and points at the work that brings it.** Its popup has the server's refusal (*"A carreta is
  lashed together with rawhide, and there is no hide in the house. A hunt brings one home."*), the wants as chips - *✓ Felling axe
  1/1*, *✓ Logs 3/3*, *Hide 0/1* (ember) - and one button: **Go hunting** for a hide (the hunt's place chooser for the same person),
  **Fell trees** for logs, **Buy one in town** / **Buy a rifle in town** / **Buy powder in town** (the town errand) for the axe, the
  rifle and powder. The popup stays while the pointer goes to it; from the keyboard the button takes the focus.
- **The hunt with the rifle away** is the same: *Hunt on our land* greyed with *Rifle 0/1* and the server's sentence (*"Jethro has
  the rifle, gone with the volunteers to Gonzales."*), pointing at **Buy a rifle in town** (the gunsmith sells them, §4c). With the
  rifle home and **no powder**, the hunt can still be sent (it finds game and cannot take the shot - the rule as it was), and its
  strip shows *Powder* in ember, pointing at **Buy powder in town**. Not refused for powder: that would be a rule change, left to the
  owner (HANDOFF.md).
- **Hides on the supplies line** once there are any (*Hides 1*), as cotton is.
- **A tip at the moment it matters** (`cart`, public/tips.js, once): when the family could make a carreta but for what it has not got
  and **no wagon of its own stands free at home** (out on the road, in somebody's hands, or none): *"Wagon busy? Your family can
  make a carreta, a small ox cart, at home: the axe, 3 logs and a hide. A hunt brings home a hide."*
- **What is sent**: `short: 1` on such a refused entry of `world.work` (one flag), and the household's counts **once a tick, only
  while it is short of something** (`world.household.wants`: `carreta { axe, logs, hide }`, `hunt { rifle, powder }`, each `[have,
  need]`). Not stored: nothing saved changes, no save version. Invented presentation; no historical claim.
- Proof `npm run test:field-click` ([record](evidence/field-click-browser.json)): the carreta greyed with its wants, *Go hunting*
  opening the hunt's chooser, a hunt bringing a deer's hide, *Hides 1*, and the carreta then open and made. Tests
  `tests/field-click-hunt.test.mjs`.
- ~~`ceiling:` only the carreta and the hunt are kept as goals.~~ Widened by the owner the same day to every gettable lack (§6.10,
  docs/FAMILY_PANEL.md §23a). `ceiling:` the ways on are for the first thing missing only, in the order axe, logs, hide.

### 6.10 The owner's answers: a rawhide from the tanner, and no hunt without powder — owner-decided 2026-09-30 (not released)

- **"Tanner sells"**: the tanner sells a rawhide for 2 reales or 4 food (docs/TOWNS.md §4g). A carreta short of its hide offers
  **Go hunting** and **Buy one from the tanner** (where the family's town has a tanner), the second opening the town errand with
  the rawhide on the list.
- **"Refuse it"**: a hunt - *Hunt on our land*, *Hunt in the timber* - with no powder in the house is refused before anybody goes,
  *"There is no powder in the house to hunt with."* (`hunts` in sim/chores.mjs `choreAvailability`, the words auto has said since
  2026-09-25), greyed on the bar with *Powder 0/1* and **Buy powder in town**. Until now the hunter went out, found the game and
  could not take the shot (§5.1). The road's hunt from the camp and small
  game always wanted their powder to begin. A family nobody plays is not sent on a dry hunt either: the same rule refuses its director.
- **Every gettable lack** (docs/FAMILY_PANEL.md §23a): small game and the bee tree, which were hidden with no powder or no axe, are
  now greyed with the powder or the axe they want; felling and furniture with no felling axe the same.

### 6.11 The first house quicker again — owner-decided 2026-10-02 (not released)

> "it takes too long to build the house at the start of the game."
>
> — the owner, 2026-10-02

**Status: built the same day** (`sim/work-pace.mjs` `HOUSE_PACE`, `FELL_PACE`, `houseHours`; `tests/house-pace.test.mjs`; claim
`FIC-GONZ-1090`). This amends §6.8's lengths for the house and the felling, and nothing else.

**Where the time went** (measured first, `scripts/house-time-measure.mjs`: six colonies classes of fifteen rolled families, each
family's round-log cabin planned, its grown people on it on auto, its children on their own auto, counted from the first order to
the pen roofed). A pair - one felling, one building - took a median **159 ticks, 25.2 real minutes at Study** (p90 43.9); every grown
person of the family on it **107 ticks, 16.9 minutes** (p90 38.0); one hand building from a full pile **93 ticks, 14.7 minutes**.
The felling was the larger share: a family's one felling axe fells the fifty logs before or between the courses (the house's
builders share that axe, docs/TOWNS.md §4c), and nothing of the house goes faster than its logs come in. And a lone builder's four
two-handed courses, at a third of a spell a step, were half the walls.

**The target**: the family under its own roof in **about ten to fifteen real minutes at Study** when it works on the house - inside
the first quarter of a class period, and close to the first news of the cannon, about 13 minutes in (§3 of docs/SETTLING_IN.md).

**What changed** - two factors of their own, as §6.8's ceiling asks ("that work's own table is the place"), kept as factors for the
reason §6.8's is one: a house's spells and a piece's progress are saved.

- **`HOUSE_PACE = 0.5`**: every spell on a house, the family's own and a neighbour's raising, half again as quick - a quarter of an
  hour of the calendar. A step is still at least the tick it is begun in, so a lone builder on the two-handed courses (a third of a
  spell a step) is held by the tick, not the spell: **the house-raising still helps**, and a second pair of hands is still what
  makes the upper courses go.
- **`FELL_PACE = 0.5`**: every tree felled and dragged onto the pile, and the felling and loading of a wagon load fetched from off the
  land, half again as quick. Everything else of the felling - the walk out, the logs a tree gives - as it was.
- **The words follow** (`houseHours`): the chooser (a round-log cabin chosen whole *"About 10 hours"*, was 20; a jacal 6), the plan
  (the round-log plan 8.5 hours, was 17), the next stage (the sills *"about half an hour's work"*, was an hour), a neighbour's hours
  at a raising, and a wagon load of logs.
- **Unchanged**: the spells, the logs, the stages and their rain holds (`FIC-GONZ-290`), the two-handed courses, the helpers' curve,
  the shared axe, and every other work's pace.

**After** (the same six classes, the same families):

| Round-log pen roofed, median (p90) | before | **after** |
| --- | --- | --- |
| A pair, one felling and one building, on auto: ticks | 159 (277) | **98 (172)** |
| … real minutes at Study / Brisk / Quick | 25.2 / 10.6 / 2.7 | **15.5 / 6.5 / 1.6** |
| The family's grown people on it: ticks | 107 (240) | **82 (155)** |
| … real minutes at Study / Brisk / Quick | 16.9 / 7.1 / 1.8 | **13.0 / 5.5 / 1.4** |
| One hand building from a full log pile: ticks (minutes at Study) | 93 (14.7) | **47 (7.4)** |

- The **pair** is held now by the lone builder's two-handed courses and by the axe (the builder waits while the feller has it); a
  student who puts a second person on the house when the logs are in has it up in about the family's time.
- The **shelter** of the same day (docs/SETTLING_IN.md §4c) costs a family that is building on a wet day: whoever is called in to
  sit with the children leaves the house a while. Measured with it and without it, the medians do not move and the slowest tenth
  of families take **155 ticks against 131** (the pair, 172 either way); a lone parent on a wet stretch is the family it costs most.
- Old saves: nothing saved moves. A class saved in the middle of a spell keeps the ticks that spell had left (`chore.wait`); every
  spell after it goes at the new pace. **No save version moved.**
- `ceiling:` one factor each for the house and the felling; furniture and the carreta take their logs from the same quicker
  felling. If a class finds felling for them too quick, their own tables are the place.
- Evidence: [house-time-measure.json](evidence/house-time-measure.json); `npm run test:shelter-injections` (the house's and the
  felling's paces and words among its rows).
### 6.12 Nobody walks over a tree, and paths round the timber — owner-decided 2026-10-02, amended 2026-10-03 (not released)

The owner, 2026-10-02: *"it's weird seeing characters walk over trees. paths should be cut to facilitate quick, reasonable movement
on a families land."* The whole rule is docs/LAND_GRANTS.md §10; what it changes in the woods:

- **The trees the map draws are the trees people go round.** The way across the family's land is found on the woods' own grid of tree
  cells, from the same trees (sim/woods.mjs `treeInCell`), so a standing tree is never under a walker's feet unless they are going to
  it - to fell it, or to the hunt's places in the timber. A felled tree is a stump, and stumps are walked over.
- **The paths wind round the trees, and nothing is felled for them** (owner-decided 2026-10-03, *"i don't want players to have to
  micromanage the paths that we added earlier. this should be an automated thing based on where they put things."*, by multiple
  choice "All automatic"; docs/LAND_GRANTS.md §10.2). Every path is trodden on its own from the house to what the family places -
  water, each cleared plot, the yard's gate, the woodpile, where the stock comes in at night - and a trodden way counts a tree's cell
  at a hundred times its ground (somebody walking about counts it at twenty), so it is worn round the trunks. *Cut a path*, which
  felled every tree within about thirteen feet of a straight line onto the pile (2026-10-02), is gone; a path a class cut before
  stays, with its stumps.
- **A tree in front of somebody is drawn over them**, so a person among the trees is seen behind the ones nearer the viewer.
- **Fencing the yard fells the trees standing inside it** (owner-decided 2026-10-03, "Auto kids; fell trees"; docs/LAND_GRANTS.md
  §10.3): at felling's own time each, their logs onto the pile, before the rails; the yard's icon says how many, the hours and the logs.

### 6.13 No tree in cleared ground, and the trees drawn in front of somebody the ground's own — owner, 2026-10-05 (not released)

> "When starting the game, if I put my house somewhere, the starting plot that we can plant is frequently straddling a river, or
> outside of the borders of my property line." ... "Characters that walk through woods sometimes bring the trees with them in a cluster
> as they walk (graphical glitch)."
>
> — the owner, 2026-10-05, playing solo

- **The first ten acres' trees** (docs/LAND_GRANTS.md §5.4, `FIC-GONZ-1165`): the ten acres every family begins with broken began
  "cleared" with their trees still standing in the woods - not drawn (cleared ground draws none) but counted by the way-finding, so people
  walked round trees nobody could see. Now the trees on them come down when they are laid, **marked felled with no log** (`field:
  'plot-1'`, `logs: 0`): the ground was broken before the class began, and the owner refused free logs for the yard (2026-10-03, §6.12).
  They are drawn as stumps, and stand again where they were if the ten acres are laid elsewhere before anybody works them. A tree that
  gives no log (a mesquite, a live oak pole) is felled with use `none` (`fellingInvalid` accepts it).
- **Clearing a plot** (§6.1) takes down its trees that give no log as well, none of them onto the pile (sim/felling.mjs `fellStanding`).
  A class saved before opens with every cleared plot's standing trees down, no log for them (`settleStartingPlots`).
- **The trees drawn in front of somebody** (§6.12, `FIC-GONZ-1167`; public/trees-front.js, public/app.js `treesInFront`). Found: the
  page drew again, over each person on the family's land, every tree near them in the tiles - also those the ground leaves out, in cleared
  ground and in a river's channel, which then came and went round whoever walked there, *"a cluster as they walk"*; in the zoom band where
  the trees fade in it drew each at its fading strength over itself, a darker tree walking with them; it stood them upright where the
  ground leaned them in the wind; and it picked them round the server's point, while the figure is drawn off it (its separation from the
  others, its place at the work). Now the ground keeps the trees it drew, as it drew them (`groundTrees`); a tree is drawn again over
  somebody **only if the ground drew it, only at full strength, with the ground's lean and gale, picked by where the figure's feet were
  drawn, and clipped to the figure** - so it is seen as nothing but the tree in front of them. In the fade band no tree is drawn again
  (`ceiling:` there a person walks over the faint trees in front of them, as before 2026-10-02).
  Tests `tests/trees-front.test.mjs`; browser `npm run test:trees-front`, which also shows the fade-band glitch on the code before.

### 6.14 Builders fell their own — owner-decided 2026-10-09 (not released)

> "'Work on the house' is always on the bar once the house is placed; with no logs on the pile, the builders fell what they need
> themselves. One name everywhere."
>
> — the owner, 2026-10-09, by multiple choice ("Builders fell their own")

**Why.** A play-through as a new student (2026-10-09, one student and seven families nobody plays, at commit 49aa2d76) found three
things. *Work on the house* was **not on the bar** after the house was placed, until logs were on the pile: the bar keeps refused work
only when the server marks it short of something the family could get (§6.9), and the house refused for an empty pile carried no
such mark. The house card said *"assign Build house from your person's actions"*, a name no button had, and the tip said *"Work on
the house"*. And the tip's own advice - one person on *Fell trees*, on auto - put the family's one felling axe in his hands, which
**greyed the house for everybody else** (*"Wiley Hill has the felling axe, felling a post oak."*).

**Status: built the same day** (sim/chores.mjs `houseLogs`, `fellForHouse`, `paidTrees`; sim/keeping.mjs `houseAndFelling`,
`axesAway`; sim/houses.mjs `buildRefusal`, `handsOn`, `FELLS_WORDS`; tests/house-logs.test.mjs). Claims `FIC-GONZ-1235` to `-1238`.
**This amends** §6.3 (*"a course with no logs on the pile waits and says so"*: it is felled for now), §6.7 (*building on auto*
waiting for logs, and the closing decision that the house's builders take turns with the feller for one axe), docs/TOWNS.md §4b's
decision 1 as amended 2026-09-28 (the same turn-taking) and docs/FAMILY_PANEL.md §21 (the house's row waiting on the pile).

- **One name: *Work on the house*** (`FIC-GONZ-1235`). The bar's button, the house card (*"Choose a plan and where on your land it
  stands, then set the family to “Work on the house”."*), the house chooser's hint (*"… Then close this panel and set people to “Work
  on the house”."*, was *"assign Build house"*), the tip (below), the refusal by custom (*"Work on the house is men's work, and Wiley is
  at home."*, was *"Building is …"*) and the journal (*"Wiley set out: work on the house."*).
- **Always on the bar of anybody who may build** (`FIC-GONZ-1235`), from the moment the house is placed until it stands. The pile is no
  longer a reason to refuse it (`buildRefusal`, asked with `fells`), nor is the axe in somebody else's hands (`takenWhat`). It is
  refused only for what the owner called real reasons - **the custom** (docs/CUSTOMARY_WORK.md: off a woman's or girl's bar while a man,
  or since §1f a boy of twelve to fifteen, is home; she may help him at it), **age** (under ten), **very sick**, **away** from home,
  called aside by the little ones - and for the few the house always had: a fifth pair of hands (`MOST_HANDS`), a tool the plan wants
  and the family has not got (the broadaxe of a hewn-log pen), the rain on the only stage left (`FIC-GONZ-290`), or nothing startable
  until the pens are further up. The house card, short of logs, says *"Whoever works on the house fells the logs first."* where it said
  *"… and the log pile has not got them."*
- **From the pile first, then the builder fells what the house wants** (`FIC-GONZ-1236`). As each spell on the house would begin, the
  builder raises it while the next stage's logs are on the pile. When they are not, the same job - set once - goes for them: out to the
  nearest timber on the family's own land that gives a sound log (`fellingGround`, §6.7), felling the trees there one at a time, wall
  timber first, each tree's logs onto the pile as it comes down (`fellTree`), at **felling's own pace** (`FELL_PACE`, §6.11: a tree is
  a tree whoever fells it), on from one stand to the next, **until the pile holds every log the house still wants, and not a log more**
  (`houseNeeds`, no margin: a fence's or a bench's logs are *Fell trees*' work, §6.7). Then back to the house and up with the walls. The
  journal says the felling once, as *Fell trees* does: *"Wiley felled 35 trees beside the house. 65 logs went onto the pile at the
  house."* **Nothing comes free** (the owner's rule of 2026-10-03, §6.12): every log is a tree felled on the family's land in its own
  time; the poor logs a stand gives on the way stay on the pile for a fence or a fire.
- **No timber on the family's land** (or only poor timber while the house wants sound logs): the builder fetches a wagon load from the
  nearest timber off it with the ox and wagon, exactly as *Fell trees* begins `fetch-logs` (§6.7, docs/BIOME_GAMEPLAY.md §3.2), and
  **goes back to the house** when the load is on the pile (`resumeAfter`), and out again while it is short. While the trip is out, the
  row glows *Fell trees*, as fetching always has.
- **The felling axe: the reading of docs/TOWNS.md §4c** (`FIC-GONZ-1237`). §4c says each person holds one copy and a thing is refused
  only when every copy is out, and that *"the work at home shares one copy among all of it"*; §4b's decision 1 (2026-09-24) says that
  at home *"all tools stay shared … so any number of the family work it together"*, and that only a trip **off the land** makes the axe
  one person's. The owner's *"Each needs an axe"* (2026-09-28) answered a question about **fellers**: a second feller needs a second
  axe. Carrying it on to the house - a feller's own copy leaving the builders nothing to share, so that the family "takes turns" - was the
  builder's reading that day (*"checked and kept"*), not the owner's words, and it is what the play-through ran into. So it was not a bug
  against the code as written, but it went beyond the rule. The reading kept now, faithful to both: **at home, whoever raises the walls
  shares the felling axe with whoever fells on the family's land** - the house and its felling are one job now, by the owner's word -
  while **each feller still holds a copy of their own** and **a trip off the land still makes it one person's**. In play:
  - A builder fells for the house only with an axe free for felling: no other feller (on *Fell trees*, or another builder felling)
    holds the family's last copy, and none is off the land. Felling, they hold that copy as their own (`with: ['axe']`, no `shares`).
  - A builder **with no axe free is never locked out**: while the pile has the next stage's logs they raise the walls, sharing the axe
    at home; while it has not, they **drag in the logs** whoever has the axe is felling, beside them (*"dragging in the logs Wiley
    fells"*), using no axe. Their hands count by the one curve (sim/hands.mjs): a tree is at least the tick it is begun in, so what the
    feller and the haulers did past the tree in hand fells the next one on the spot - one more a tick for each hauler at most, and only
    a tree within a few steps (`paidTrees`). Alone, a feller fells exactly as before.
  - *Fell trees* is open to somebody while others raise the walls (until now refused, *"There is no free felling axe: … working on
    the house"*), and the house is open while somebody is on *Fell trees* (until now greyed). Two fellers still want two axes.
  - The walls wait only while **every** felling axe the family owns is off the land (`axesAway`): *"waiting for the felling axe: Rosa
    has the felling axe, on the road to the timber on the Guadalupe River"*.
  - A builder dragging logs in or waiting for them holds no axe, so the axe can go off the land for a wagon load while they wait (found
    measuring the families nobody plays: every builder waiting at the house held it, and nobody could take it to the timber).
  - `ceiling:` the lane, a clearing through timber, the carreta and furniture from the pile keep the turn-taking of 2026-09-28 with a
    feller: only the house is one job with its felling. Worth widening if a class finds the lane greyed by a feller the same way.
- **Auto does the same** (`FIC-GONZ-1238`): somebody on auto at the house takes it up with the pile empty and fells for it; the row says
  *"Auto: work on the house, over and over."*. It is held about the place only for a real refusal - the rain on the roof is one - never
  for the pile: *"Waiting for logs. … the log pile has not got them."* is gone from the row.
- **The families nobody plays** follow from the one gate: the director's plan puts the house before felling, so with an empty pile its
  grown people go on the house, and the first with the axe fells for it while the rest drag in and raise.
- **Old saves** (`FIC-GONZ-1238`). Nothing new is stored but on a builder's work - `forLogs` (`fell`, `haul`, `wait`), `hauls`, and
  felling's own `ground`, `felling`, `trees`, `logs` - and on a wagon load fetched for the house, `then: 'build-house'`. A builder saved
  without them raises the house; the tick its pile is short, they go for the logs. A class saved with somebody on auto held *"Waiting for
  logs"* takes the house up the next tick they are home and free. **No save version moved.**
- `ceiling:` a builder felling for the house is drawn at the house's work stroke (*chop* by its words) a little off the tree, as the
  house's builders stand round its front; the tree going over and the axe's sound are drawn for them as for a feller.

**Measured** (`scripts/house-time-measure.mjs`, its three classes of fifteen rolled families, `--modes pair,house,family`;
[record](evidence/house-logs-measure.json); the code before, the same script and families). Ticks from the first order to the
round-log pen roofed, median (p90):

| Who was set to it | before | **after** |
| --- | --- | --- |
| Two grown people each pressed *Work on the house* once, on auto (`house`) | refused with the pile empty | **38.5 (69)**: 6.1 real minutes at Study |
| One on *Fell trees*, one on *Work on the house*, both on auto (`pair`) | 102 (161) | **58 (102)** |
| The family's grown people, felling and building in turn (`family`) | 63.5 (124) | **37 (102)** |

The pair is quicker because its builder no longer waits for the feller's axe. In `house` two families of 42 never began: neither of
the measure's two hands had any work at the end and no log was felled - the orders were refused at the start (not looked into
further). `pair` leaves 31 of 42 unfinished before and after alike: its second hand's order to build is often refused at the start
(the mother, by the custom, with her husband home), so the feller stops at a full pile and nobody builds - a fault of the measure's
crew, kept as it was.

Evidence: `tests/house-logs.test.mjs` (seven tests, each proved by injection, HANDOFF.md); `tests/house-plot.test.mjs`,
`tests/auto-house.test.mjs` and `tests/tips.test.mjs` brought up to the rule.

## 7. Old saves

A class saved before this has no `woods`, no log pile and its house as `{ layout, work }`. It keeps exactly that: its
timber rule is the old one (`map.woods` is absent), its house is one of the four layouts at the ordinary one-bar
pace, and `shelterOf` reads it as now. A class made from 2026-09-15 recorded `map.woods: 'landfire-2016'` and
`house.pieces`. No save version moves.

**Amended 2026-09-19.** A class made since records `map.woods: 'biomes-1836'` and reads the biomes (§4.6). A class that
recorded `landfire-2016` keeps its own grid, kept beside the new one as it was (`colonies-woods-2016.*`): its felled trees,
logs lying out, hunting ground and trees drawn are exactly what they were. The map's washes (the land's classes) are the new
ones for every class; they are drawing only.

**Amended 2026-09-24: the twelve-foot passage.** A class saved with a dog-run planned or raised while its passage was one
eight-foot cell opens with the dog-run **laid out again at twelve feet**, not kept at eight: the old layout is not a plot
under the new width (the passage would lie over the east pen), and a narrow passage kept for old classes would be a second
width for the server and the page to agree on. `server/storage.mjs` `readSave` - the one door every save comes through, as
for the powder - runs `widenPassages` (`sim/houseplot.mjs`) on the house and every finished house: the east pen, everything
east of the passage in its rows, and whatever stands in, before or behind a pen that moves go half a cell east (the dog-run
plan: east pen 4 → 4½, its chimney 6 → 6½); where that would run off the plot, the west side and the passage go half a cell
west instead. **Nothing is built, pulled down, paid or refunded**: every piece keeps its stage and progress; a roofed passage
stays roofed; one begun keeps the four logs it took and now wants six of work in all; one not begun wants six logs. The house
stands where it was placed and is drawn half a cell longer, exactly as a dog-run planned today at those stages
(`tests/house-passage.test.mjs`); nothing re-judges an old house's ground, water, field or spacing (§6.5), so its longer
ground may reach about 75 feet of the map past what it was placed for. **No save version moved**: no field is added or read
another way. `ceiling:` a free-built plot with no half cell to spare either side of an old passage is left as it was and its
class does not open; no plan is one, and the grid has not been offered since the plans became the whole choice.

**Amended 2026-09-29: work at half its length (§6.8).** Nothing saved is counted in time: a house's `work` and a piece's `progress`
are spells, a plot's `work` is spells, and those are the same spells they were, so every class opens with its house and clearings as
far along as they were and the rest of each goes at the new pace. Somebody saved **in the middle of a step** keeps the ticks that step
had left (`chore.wait`), at the old length, and every step after it is halved; at most one step of one work per person is the old
length. **No save version moved**: no field is added or read another way.

---

## 8. Build order

1. ~~**The woods grid.**~~ **Done 2026-09-15** (§4.4). `scripts/build-woods.mjs`, `public/terrain/colonies-woods.bin.gz`, `sim/woods.mjs` (stand,
   patch class, trees in a box), `coverAt` reading it on the real map; claims `HIST-TEX-016`, `FIC-GONZ-032`;
   evidence of stands near each settlement.
2. ~~**Trees drawn.**~~ **Done 2026-09-15** (§4.5). `/api/woods`, trees and stumps close up, stand-ins, art requests.
3. ~~**Hunting on our land.**~~ **Done 2026-09-15** (§5.1). The tap, the facts, the stand deciding the hunt, neighbours' choice.
4. ~~**Felling and hauling.**~~ **Done 2026-09-15** (§6.1.1). *Fell trees*, stumps, logs, the log pile, the ox and wagon hauling, felling clearing a plot.
5. **Built 2026-09-15: the house plot.** Pieces, placement rules, five presets and free placement, effects through `shelterOf`; `HIST-TEX-017`, `FIC-GONZ-033`.
6. **Built 2026-09-15 with presentation ceilings: raising by stages.** Sills, courses, roof, chinking, two-person courses, logs consumed, neighbouring helpers and automatic families; drawn per piece using stand-ins. See actual scope below.

### 8.1 Completed house update, 2026-09-15

The new landfire classes plan on the eight-by-six grid. Each piece shows its needs and effect before placement. Students can start with a round-log, hewn-log, dog-run, saddlebag or jacal plan, add pieces, and remove only unstarted pieces without stranding attached additions. A loft or floor is added using its explicit button inside a pen. The server validates every command; the client never grants logs or construction progress. Legacy houses keep their old layout/work record.

Stages consume logs once on starting, preserve partial work when interrupted, stop with a reason when the pile is short, and let a finished pen provide shelter before remaining additions finish. Upper courses slow a lone worker to one third; neighbouring helpers count. Automatic households fell, haul and build, or choose a jacal where usable timber is insufficient. Fixed during completion: a helper's story crashed on the new house shape; interior additions had no reachable placement control; the longer supplies line overflowed a phone.

The earlier table is the design proposal. **Shipped tuning** in `sim/houseplot.mjs` is: round pen 50 sound logs/30 spells (four sills, forty wall-course logs, six roof logs); hewn pen 50/40; jacal 0/14; passage 4/4; stick chimney 0/4; stone chimney 0/10; double chimney 0/7; shed 10 any/7; porch 4 any/4; loft 4 wall/3; floor 6 wall/4. One ordinary spell is one game hour; lone upper courses take longer. All these counts remain invented, not historical measurements.

**Ceilings:** stone availability is not enforced because there is no rock layer; porch/weather/fire effects remain future work. Pens are built before their attached additions; door/window cutting and rafters/clapboards are not separate jobs. Ten wall courses are simulated but share one walls-stage sprite, rather than ten distinct drawn courses. **Amended 2026-09-23** (student: *"the roof doesn't seem to stay where it's supposed to be. It slides forward."*): the modular roof was drawn at the walls' ground anchor, which for a roof is the tip of its eaves, so it sat a third of the pen's width forward and down, covering the walls to the ground; it is now seated on the walls by points the atlas measures (`roofSeat` in `public/house-plot.js`), and every stage of a pen is drawn at its full walls' pixel scale (the sill had come out 28% bigger than the walls). `tests/house-roof.test.mjs`. The passage roof between dog-run pens still stands on its own posts at a hand-chosen size, below the pens' eaves. **Amended 2026-09-23 (turned houses):** a placed house's quarter turn turned the canvas, so its pieces lay on their sides at 90 degrees and upside down at 180; it now turns the house on the ground only - each piece upright in its turned cells, back to front, so a dog-run at 90 runs into the screen - and mirrors every piece at 90 and 270, which is the corner-on pen seen after a quarter turn (`drawHousePlot` `rotation`, `tests/house-turn.test.mjs`). **Amended 2026-09-24:** a log pen whose chimney is to its left on the screen is mirrored at 0 and 180 too, so the chimney stands against its doorless back gable (§6.4, *No chimney in front of a door*; `mirrorPens`). `stand-in:` the pen's back gable and the passage, porch and shed room seen end-on are requested (ART_REQUESTS.md, 2026-09-23). Floor/loft benefits and progress are listed in the panel, with no room interior view. Modular replacement art is requested in `ART_REQUESTS.md`; the renderer and supplied art are not finished production building visuals.

**Evidence:** `tests/house-plot.test.mjs` passes seven tests. `scripts/house-plot-regression-proof.mjs` substitutes seven exact regressions through isolated Node loaders; each selected test fails, without editing production files ([record](evidence/house-plot-regressions.json)). The student browser proof `scripts/house-plot-browser-proof.mjs` passed on the same computer ([record](evidence/house-plot-browser.json)), covering plans, interior additions/removal, refusal, phone layout and construction/shelter through the live server. **Amended 2026-09-23:** the component editor is hidden and a plan opens a placement step, so the proof now goes plan, preview over the land, quarter turn, *Build here*, construction and shelter, and holds the preview to the house that stands: the same size in the people's yardstick, turn and footprint (`tests/house-preview.test.mjs`, HANDOFF.md *House placement preview*).

## Amendment, 2026-12-28 — the house first, then its place, in one choice (game review)

A family placed its house twice: the site, then the plan over it. Now the site's chooser (`#site-choose`) opens on the houses, each with its
picture, logs, days of one person's work and beds, all worked out from its pieces (sim/houseplot.mjs `plotCatalogue`). Then the place is
chosen with that house standing half seen where it would go. `choose-site` with a `layout` does both or neither (sim/houses.mjs
`chooseHouseSite`). The place is judged for the whole house, not a post (`houseSiteFacts`), so what is suggested can be built, and the ten
acres are drawn where they will be laid, clear of it. Without a `layout` it works as it did, for the neighbours and for saved classes.
"Your house" on the card still opens the plans, to change the house or turn it until work begins.
