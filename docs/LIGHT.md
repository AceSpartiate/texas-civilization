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

- **Rivers** (`drawWater`): damp grass, sand, a bed that goes from the shallows down to the dark of the channel, the near bank's shade, foam and
  ripples along the river's own curve; and light carried downstream over it each frame (`riverGlints`). A flood now lies the length of its river:
  close in it used to stop short of the screen's edge, or lie beside the river (`weatherCourses`).
- **Bays, lakes and the Gulf** (public/open-water.js): the map's outline of them goes a quarter mile to a step, so close in a bay was a blue
  diamond with ruled sides and oaks standing in it. The drawing rounds the shore (the data is unchanged) and gives it a bank, shallows and foam;
  no scatter or tree stands in it. The surveyed box's own edge keeps its corners and has no bank.
- **A river runs into its lakes** (owner, 2026-12-29: *"the river doesn't seem to flow naturally from/through the lakes and ponds"*, of the pond
  below the San Jacinto). It was laid over them as a road is, banks and all, and a flood ended in the bay with a blunt end. Now its banks stop at
  the shore, and the open water is laid once more over its end, thinning out to the shore (`drawOpenWaterOver`), so the river is lost a little way in;
  creeks, the flood and the woods' green go the same way. A river in flood carries a cloud of silt out at each mouth (`riverMouths`, `drawSilt`). No
  glints or current of the river's own inside open water. Redrawing the ground costs about 5 to 35 ms more where open water is in view, slowed six
  times; a frame that only moves people costs what it did. ceiling: the pond itself is still the map's quarter-mile outline, rounded.
- **A river in flood** is murky green with broken, uneven edges. No glints on it: short white lines down a dark band read as a paved road.
- **A norther** drives soft tan dust and dead leaves. Never thin threads: tried, and they read as rain, which the record rules out.
- **Ground** (`drawGroundTone`, `clump`): great soft patches of dry and damp grass, and tufts that grow in drifts with open ground between.
- **Streets** that simply end run out into the grass.
- **Air**: a few birds about once a minute, and the shadows of clouds, by day in fair weather. The clouds only where drawing is cheap.
- **Rain** strikes the ground in small rings, close in only (`drawSplashes`, public/weather-art.js), and only under the rain.

## 5. How often it is drawn

`drawPacing` (public/map-camera.js): **thirty times a second where drawing has lately cost under nine milliseconds, twelve where it has not**, and
never more than half the page's time. A slow Chromebook therefore keeps what it had. Less motion (`prefers-reduced-motion`) holds the water, the
fires, the birds and the clouds still.

## 5b. What is said in a fight

A battle's bubbles go through the same layout as every other (`speechLayout`): never one on another, five at most, and a line with no room waits
up to nine seconds for it (`drawLines`, public/battle-view.js). The Alamo's assault had seven lying in a heap over the fort.

## 6. Checks

tests/open-water.test.mjs (4), the assault's bubbles in tests/battle-alamo-view.test.mjs, each seen to fail with its fault put in;
tests/light.test.mjs, with `npm run test:light-injections` (15 faults, all caught). `node scripts/look-shots.mjs --out <dir> --hours 12,18,22` takes
pictures of one family's land and town at the hours asked for. Costs: docs/PERFORMANCE_RENDER.md. Same computer only: no Chromebook or projector.

## 7. The buttons and the names

The map's buttons and Play Solo's own are on the panels' walnut (docs/PANEL_FRAMES.md), the chosen one in brass; no size or place moved. In a town
no name is written over another (`drawTownLabels`): the keepers' trades are always written, a house's waits until there is room.
