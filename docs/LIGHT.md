# The light on the country

Owner, 2026-12-29: *"Review the visuals for the game and improve them. AAA game studio levels of visuals and animation."* This is the first
part of the answer: light, shadow and motion. Everything here is **presentation**: it changes no rule, no order and nothing a family knows.

## 1. The hour

`public/light.js` `lightAt` gives the colour of the hour: white in broad day (which draws nothing at all), warm at dawn and before sundown,
blue at night. It is laid over the finished scene as one multiply (`drawLight`), **under every name, mark, card and speech bubble**, and never
darker than about half the light, so the dark hides no fact (VISION.md). It eases to the clock over a couple of seconds.

- **The hour is the simulation's** (`dayMinute`): a class that begins with the families arriving counts its minutes from six in the morning of
  September 28 and any other from midnight (sim/clock.mjs `dateOf`). The morning fog was drawn by the bare minute until this day, six hours
  late: it hung over an arrival class from six in the morning until past three in the afternoon. It now goes by the same hour.
- **No hour when the calendar races.** Past `LONGEST_LIT_TICK` (sixty minutes a tick) a day would flicker by in seconds: it stays broad day.
- **A fight keeps its own light** (public/battle-view.js: night, dawn, fog), and the hour's is not laid over it as well.

## 2. Lamps and fires

A soft glow on every fire, flickering, and in the windows after dark. **A lit window says somebody is in**, so one is shown only where the page
already knows that (`windowsLit`, `FIC-GONZ-1247`): a house with somebody at it whom the server sent this page, and a town until the country fled
in March 1836. A neighbour's window therefore stays dark for a student until they go there. The same rule gives a chimney its smoke, heavier at
the morning and the evening meal.

## 3. Shadows

`castShadows` (public/art.js): everything that stands throws a soft shadow to the right, lit from the upper left as the paintings are. The
picture's own silhouette is kept once, small, and stretched back; only the picture standing at its thing's foot throws one, never a tool, a
rider, smoke or something lying down. The trees' are laid into the kept ground, where they cost nothing a frame.
`ceiling:` one direction and one length all day (public/light.js says why). In a fight only where drawing has been cheap.

## 4. Water, ground and air

- **All the water is one body** (public/water-body.js, `layWater` in app.js; owner, 2026-12-29: *"the river doesn't seem to flow naturally from/through
  the lakes and ponds"*, and of a first answer that only blended the two, *"Looks better, but not good enough"*). Rivers, creeks, bays, lakes, ponds and the
  flood were each drawn with an outline and colours of their own. Now they are laid down as one shape, and the damp bank, the sand, the shallows, the deep and
  the near bank's shade are worked out from how far a place is from that shape's edge (a blur of it at a quarter of the size). The two banks of a river are
  rounded off into the shore where it meets a lake (`mouthCorners`); its width wanders a little; small waves lie on all of it alike.
- **A shore wanders** (`naturalShore`): the map's outline goes a quarter mile to a step, so a pond was a ruled diamond. The drawing rounds it and moves it
  by under `SHORE_WANDER` miles, by the place and never by the camera; the data is unchanged. The surveyed box's own edge keeps its corners. No scatter or
  tree stands in the water as it is drawn. Reeds and stones grow along the edge, close in.
- **A river in flood** widens and runs muddy, and its silt spreads from its mouth into the lake in a cloud. It is laid once more over the roads and the
  fords it has shut, on the land only; drift floats on it over its banks. No glints on it: short white lines down a dark band read as a paved road.
- **A wood has an edge, not a side** (public/wood-edge.js; owner, 2026-12-29, the first of five passes). Timber is true to squares of 330 feet
  (docs/WOODS_AND_BUILDING.md §4.1), so close in a wood was a ruled block of trees and further out a blurred green square. Where the timber stands, what can be
  felled and where the game hides are **unchanged**; only the drawing is. Close in, young trees and brush reach out from the sides by a distance that wanders
  (`youngGrowth`, `edgeReach`), and where little grows the wood's own trees step down to the grass (`sideHeight`). At the middle distance the green wash is bent by
  the same kind of wander (`bendPicture`) and filled with the crowns of trees (`canopyPattern`, a tile made once from the library's own trees).
  None of the young growth stands in water, on a town's lot, in a cleared field or by a house. ceiling: nobody can fell it; it is drawn low enough to read as brush.
- **Every road, lane, street and plaza is one trodden ground** (public/trodden.js, `drawTrodden`; owner, 2026-12-29, the second and third of the five passes).
  Each way was laid over the last in strokes of its own with a tile turned to each piece: ruts broke at bends, streets crossed like sticks, a dead end ran out in a
  spike, and plazas were blank ruled squares. Now their shapes are filled together in the one dirt, with a soft worn verge that is a blur of the same shape. Ruts
  are drawn along the way itself and stop where another crosses (`clearOf`); of a road and a street on the same line only the first has them. A surveyed street
  keeps its line, its corners turned (`turned`). A street that simply ends goes out into the grass. A plaza's edge is worn a few feet either way (`wornRing`).
  At each building's foot the ground is bare, with a footway to a street close by, never across water. Close enough for this, a town's old pale ruled wash is
  not drawn. Roads under `THREAD` pixels wide are three plain strokes.
  At a ferry over open water - Lynch's - the road stops at each bank (owner, 2026-12-30: *"Stop at the banks"*): where it meets the shore as drawn is
  worked out once a shore (`landings`; `ferryBanks`, public/app.js), and the ferry's rope runs from the one landing to the other. It had been drawn
  on across the bay under a patch of paler water, with the rope beside it. ceiling: drawn, not walked; people still go over along the road's line.
- **A field is worn into the grass, not cut out of it** (public/field-surface.js; owner, 2026-12-29, the fourth of the five passes). Its sides wander on a slow wave of the plot's own and thin
  into broken ground and weeds, with no line round it; its rows bend one way together; its plants stand at uneven steps, small where the ground is poor and missing where they never came up; and
  nothing is planted in a road that crosses it (`roadsThrough`, `inRoad`). The survey, the acres, the fence and what a click finds are unchanged.
- **The prairie stands in drifts** (public/sward.js, `drawSward`; owner, 2026-12-29, the last of the five passes). It was one green with the same tufts dotted evenly over it. One slow
  noise over the land now says where the grass is tall and tawny and where it is thin with the soil showing, and the map's own tufts gather and thin by it (`thickness`). From 1 March 1836
  it comes into flower over twenty-four days, blue, red or yellow each in its own country (`inFlower`, in quarters, so the kept ground is drawn again only four times for it; `FIC-GONZ-1248`).
  Less grows on sand, in fields and in marsh, by the ground's own class (`SWARD`). Nothing the game reads: grazing, hunting and the crop are unchanged.
- **Light carried downstream** (`riverGlints`) over the rivers each frame. A town's own river (Béxar's) and the invented country still use `drawWater`.
- Redrawing the ground after the five passes costs a tenth to a fifth more than before them (2026-12-29, this computer slowed six times, turn about: 125 to 138 ms
  at Victoria, 137 to 159 at San Felipe, 125 to 148 at Gonzales); a frame that only moves people is unchanged. ceiling: the waves stand still between redraws; the glints are the movement.
- **A norther** drives soft tan dust and dead leaves. Never thin threads: tried, and they read as rain, which the record rules out.
- **Ground** (`drawGroundTone`, `clump`): great soft patches of dry and damp grass, and tufts that grow in drifts with open ground between.
- **Air**: a few birds about once a minute, and the shadows of clouds, by day in fair weather. The clouds only where drawing is cheap.
- **Rain** strikes the ground in small rings, close in only (`drawSplashes`, public/weather-art.js), and only under the rain.

**A river through timber (2026-12-31).** Found by playing: a family's river was gone under the trees whenever it was not in flood (in flood the water is laid
over the wood again). Two causes. The trees were kept off the straight lines between the survey's points and not off the curve the water is drawn along
(`public/curve.js` `curveNear`), which part where the points lie far apart; and the crowns of the trees on the near bank stood over the water. A bank tree is
now drawn only as tall as leaves the middle of the channel in sight (`public/wood-edge.js` `bankShare`), so low growth stands along the water and the timber
behind it. Guarded by `tests/rivers.test.mjs`, `tests/wood-edge.test.mjs` and `npm run test:water-mouths`.

## 5. How often it is drawn

`drawPacing` (public/map-camera.js): **thirty times a second where drawing has lately cost under nine milliseconds, twelve where it has not**, and
never more than half the page's time. A slow Chromebook therefore keeps what it had. Less motion (`prefers-reduced-motion`) holds the water, the
fires, the birds and the clouds still.

## 5b. What is said in a fight

A battle's bubbles go through the same layout as every other (`speechLayout`): never one on another, five at most, and a line with no room waits
up to nine seconds for it, or until the longest line up when it was said has been read (`drawLines`, public/battle-view.js). The Alamo's assault had seven lying in a heap over the fort.

## 6. Checks

tests/wood-edge.test.mjs, tests/trodden.test.mjs, tests/open-water.test.mjs (4), the assault's bubbles in tests/battle-alamo-view.test.mjs, each seen to fail with its fault put in;
tests/light.test.mjs, with `npm run test:light-injections` (15 faults, all caught). `node scripts/look-shots.mjs --out <dir> --hours 12,18,22` takes
pictures of one family's land and town at the hours asked for. Costs: docs/PERFORMANCE_RENDER.md. Same computer only: no Chromebook or projector.

## 7. The buttons and the names

The map's buttons and Play Solo's own are on the panels' walnut (docs/PANEL_FRAMES.md), the chosen one in brass; no size or place moved. In a town
no name is written over another (`drawTownLabels`): the keepers' trades are always written, a house's waits until there is room.
