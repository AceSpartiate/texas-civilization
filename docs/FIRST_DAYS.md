# First days: the new student's checklist, and the tips

**Status: built 2026-12-30.** `sim/first-days.mjs` (what is done), `public/first-days.js` (the words, and what "Show me" finds),
`renderFirstDays` in `public/app.js`, `#first-days` in `public/index.html` and `public/style.css`. Claim `FIC-GONZ-1252`.

## 1. What the owner decided

The study of 2026-12-30 found that a new student met the farm with tips that go away and nothing that says *what comes next*. Asked by
multiple choice whether a short "First days" checklist should stand on the screen, the owner answered **"Yes, as the new tutorial
(Recommended)"**: it ticks itself, it locks nothing, and the old suspended tutorial ([LESSON.md](LESSON.md)) is removed.

What the old one taught us: it held orders back until a step was done, and the owner took it out because "It currently just gets in the
way of things." So the rule here is hard: **the list never refuses, greys, delays or finishes anything.** A student may do the items in
any order, or none, or fold the card away for good.

## 2. The list

| item | ticks when the world says | left out when |
|---|---|---|
| Choose where your house stands | the site is chosen and the family is on it | |
| Give someone a job | anybody of the family is at a work | |
| Get a house up | a house stands (`houseSettled`) | |
| Bring home some food | food came in after the family was on its land, by any road; eating and unloading the wagon do not count (`watchFood`) | |
| Plant a crop | ground is sown | |
| Trade in town | anything bought, sold or paid for at a counter (`noteTrade`) | |
| Bring in the crop | a sown field has been brought in | |
| Clear a second field | more than one plot is cleared | |
| Dig a well | the well is dug | water is close to the house |

- **Ticks are only added.** Spending the food, losing the job or a field going bare unticks nothing. They live in `household.firstDays`, so a
  reload, another Chromebook or a rejoin shows the same list. A class saved before it opens with everything it can read already ticked;
  no save version moved.
- **What it points at** is the first item not done that can be worked at now: a crop still growing is passed over.
- **Who has one:** a student's own family, in the first period, from Start until it leaves home. Not the Host, so never the projector; not a
  family nobody plays; not while watching another family. Finished, it says "All done" for three hours of 1835 and goes.

## 3. On the screen

- Top right, under the connection line: the count, the next thing and one or two short sentences on how. Pressing the title opens the whole
  list; the dash folds it to one line, and the page remembers which (this browser tab). A phone starts folded.
- **"Show me"** opens the houses when one is still to choose; otherwise it brings up the bar of somebody who can do the job now (the
  person already on the bar first) and rings that button for fifteen seconds. It gives no order. With nobody free for it, there is no button.
- It steps aside for every chooser, call, rider, the wagon, the journal, a film and the ending. The two land choosers stand on the left and
  it stays up beside them, because that is what it is talking about (a phone has room for one).
- **Evidence** (same computer, headless Chrome; no Chromebook or real class): `tests/first-days.test.mjs`, the whole list worked through by a
  family on foot in `tests/afoot.test.mjs`, [injections](evidence/first-days-injections.json) (`npm run test:first-days-injections`), and
  `npm run test:first-days` with pictures at 1366x768, 1366x633, 1280x600 and 1024x600.

`ceiling:` it teaches the farm only. What comes after - calls, the army, the flight - is taught by the tips, when each is met.

## 4. Tips at first meeting — owner, 2026-09-28

**The decision.** The design audit's B8: nothing after the ten farm steps taught the calls, the army, the flight, the road or
sickness, and every one of them is met cold, most at the moments of greatest pressure. The owner, asked by multiple choice how
the later systems are taught, chose **"Short tips at first meeting"**: the first time each new thing appears, a one-line tip
shows what to do and what it costs; nothing blocks play; each tip is shown once.

**The tips** (`public/tips.js` `TIPS`; ids in `sim/tips.mjs` `TIP_IDS`, and a test fails if the two part), in the order they
take when several are due at once (the same order as the "!"s):

| id | due when (the family's own projection) | says (abridged) |
|---|---|---|
| `alto` | the soldiers' ¡Alto! is the road's question | answer fast on the ★ card; halting loses the wagon and goods, running risks shots; no answer means you halt |
| `road` | any other road question | answer on the ★ card; each answer says its cost; no answer and nothing is done |
| `flight` | told to leave | load and press Leave, or stay; no answer before the time on the "!" runs out (three real minutes, 2026-09-29) and the family packs and goes |
| `sick` | anybody of the family sick | rest mends; another grown-up's "Nurse the sick" keeps them alive; very sick can die in a day |
| `call` | the settlement's call, answerable by one of the family | press the "!" and tick who goes; each takes powder and the rifle; closes in about 5 minutes |
| `army` | the army's, Houston's camp's or Travis's question | press the "!"; no answer in about a minute and a half and nothing is chosen |
| `watch` | a Watch card for a fight one of the family is in | Watch shows it and changes nothing |
| `rest` | "Stop and rest a day" is offered on the road | the sick mend twice as fast; no miles are made and the army keeps coming |
| `route` | on the road east | the road is quicker and seen farther; across country slower and harder to see |
| `cow`, `milk` | "Drive the milk cow along" offered; the cow with the family | a little food a day at her pace; a careless child loses the day's milk; soldiers take her |
| `baby` | a baby crying | a grown-up stops to pick it up; a child of seven can "Mind the younger ones" |
| `child` | a child with nothing to do has come to talk | tap the child and give a job or a game |
| `enlist` | the winter's enlisting, joining or voting offered, or somebody serving | gone until "Send for"; a soldier takes the rifle |
| `trade` | another family's person where one of ours is, or an offer made | tap their person to offer a trade |
| `store` | the town errand open (shown inside it) | choose before they go; tap a line to read what it does; coin at the end counts toward the score |
| `arrive` | the family on the road in to its land (2026-09-28) | on the way; choose a house and set the family to work |
| `order` | on the land, with a family to set to work (the same) | tap one of the family, then a job along the bottom; a faded picture means nothing to do (owner, 2026-09-30, "Reword for the mark") |
| `house` | on its land, site chosen, still camped, with a plan to choose or the house open to work (owner, 2026-09-28: "Yes, add them") | "Choose a house", then "Work on the house"; where it needs logs one on "Fell trees", with auto on; until it stands the family camps |
| `field` | somebody can clear ground or plant (the server's own `can`) | clear ground, then tap a plot on the map or "Plant the field" (the plot tapped since 2026-09-30, docs/LAND_GRANTS.md §5.3); corn feeds, cotton sells; planting uses seed and the crop takes time to ripen |
| `town` | somebody can be sent to town | "Go to town to trade" buys and sells at the store; they are away for the trip, and coin spent is gone from the score |
| `star` | the family is on its land | ★ is the main person; ☆ changes who; "!" means somebody needs an answer |
| `hungry` | the pantry is short, empty or worse (2026-12-30) | food is running out: hunt, fish, butcher a hog or buy in town; with none left people weaken, then starve |
| `harvest` | a ripe crop somebody can bring in (2026-12-30) | press "Bring in the crop"; the hoe, the wagon and the ox go to the field with them; loose stock take a third of an unfenced crop |
| `clear` | ground can be surveyed and the house is up (2026-12-30) | "Survey ten acres", then "Clear a staked plot"; prairie quick, brush twice as long, timber three times with the axe |
| `well` | a well can be dug, the house is up (2026-12-30) | far water slows heavy work; long, hard work, done once, and everyone can help |
| ~~`tent`~~ | retired 2026-10-03: the tent goes up by itself on arrival (owner, "Automatic on arrival"); kept in `RETIRED_TIPS` so a save that saw it opens | - |
| `cart` | the family could make a carreta but for what it has not got (`world.household.wants['make-carreta']`), and no wagon of its own stands free at home (owner, 2026-09-30; docs/WOODS_AND_BUILDING.md §6.9) | wagon busy? a carreta, a small ox cart, is made at home from the axe, 3 logs and a hide; a hunt brings a hide |

**The rules.**

- **Shown once per family, remembered by the server.** A tip goes away when the student presses "Got it" or Escape on it, or when
  its thing goes while it stands (retired: the student had it in front of them). Either way the page sends `seen-tip`, and
  `household.tipsSeen` keeps it, so a reload, another Chromebook or a rejoin never shows it again. Only the family's own student
  can mark one (the Host has no family; a family whose student has gone is refused). Absent on every save before today — "seen
  none" — and validated as a list of known ids without repeats; **no save version moved**. `seen-tip` is on `ALWAYS`.
- **Decides nothing.** When a thing has appeared is read on the page from the family's own projection, the same fields its
  screen is drawn from; the tip opens nothing and shuts nothing. One at a time: the tip being read is never pulled away for a
  more urgent one; the next comes when it is put away.
- **Not on the projector.** The Host is never due a tip. Not in the lobby, not over the ending, not over the curtain of making
  a family.
- **Never over a popup** (owner, 2026-09-28). The town errand holds every tip but its own (`tipToShow`). The house plan, the house
  plot, how they go, the wagon and a place being chosen (`TIP_HELD_BY`) are placed clear of, and where there is no room the tip
  waits hidden, neither retired nor seen, and stands again when the popup closes.
- **The house, the field and the town are worded to stay true** while the work and the seasons are reworked: no ripening time,
  no count of logs or axes, "where it needs logs" for land with timber and land without.
- **On the screen** (`#tip`, `placeTip` in `public/app.js`): above the action bar, clear of the family's column, centred in what
  is left; beside or above the person's card, the call's menu, a rider or the messages
  when one stands there (`ceiling:` below 200px of room it waits under the card, which the student opened). The words let every
  click through to the map; only "Got it" (36px, keyboard-reachable) takes a press; Enter on it never sends the town errand it
  stands in. The store's tip stands at the top of the errand itself (`#errand-tip`). **While the errand is open, that is the
  only tip** (2026-09-28, `tipToShow`): the popup stands over the map where `#tip` is drawn, and `npm run test:errand` found the
  order tip under it at 1366×768. A tip standing over the map when the errand opens waits, neither retired nor seen, and stands
  again when the popup closes if its thing is still there. The one exception to "never pulled away": the student opened a popup
  over it.
- **Touch has no hover (S6).** What decided a choice and was only in a hover popup is said in a tip (resting on the road, the
  star, the "!"), and each line of the town errand opens what it does on a tap (`public/errand.js`, the doctor's bark and
  calomel among them).

**The "!"s ranked (S33, S35)**, done with the tips: `NEED_KINDS` in `public/family-panel.js` is now the order of urgency —
¡Alto!, the road's question, the order to leave, very sick, a rider, the call, the army's questions, Houston's camp, Travis,
work asking, an offer — and `rankNeeds` puts every row's first need in one order, ties broken by time left. The "!" carries its
number when there is more than one, and the time left where the question lapses ("28s", "4 min"), counted down on the page
between ticks from what the server sends: `request.leftMs` for the call, `decisionLeftMs` on the person for the army's
questions (`sim/decision-budget.mjs`), `flight.ask.ticksLeft` (`sim/road.mjs` `askTicksLeft`) and `flight.ticksLeft` for the
order to leave, turned into seconds at the class's pace. The first to answer is ringed; the others stop bouncing. The Watch
card now waits behind the order to leave, the road's question and ¡Alto! as it already did behind the army's (`public/military-attention.js`).

**Evidence.** `tests/tips.test.mjs`, `tests/need-ranking.test.mjs`, each
injected against in [tips-injections.json](evidence/tips-injections.json) (`npm run test:tips-injections`);
[tips-browser.json](evidence/tips-browser.json) (`npm run test:tips`).

### 4a. The Tips button — owner-decided, 2026-09-29 (triage D16, option A)

**The decision.** Each tip shows once, and "Got it" is often pressed by habit, so a student had nowhere to read one again. The
owner had ruled out the teacher reopening the tutorial (2026-09-27); a reference that gates nothing was not ruled out. From the
triage of 2026-09-29 the owner chose the recommended **A: a Tips button that lists the tips already seen**.

**As built.**

- **Where.** A **Tips** button (a lamp and the word) in the map's buttons at the bottom right, between the sound and the Journal
  (`#tips-toggle`, public/index.html). It is there once the family has put a tip away, on the family's own page only: never the
  Host's (so never the projector), and not while watching another family.
- **What it lists.** `tipsToReread` (public/tips.js): every tip put away - the server's `household.tipsSeen` and what this page
  has put away since - **latest first**, each once, in the tip's own words, numbered. A tip still standing is on the screen and
  not yet in the list.
- **It gates nothing.** The list's only control is its ×. Opening or reading it sends
  nothing (no `seen-tip`, no order), shows no tip again and changes no state; the tips' rules are untouched. No save field, action or projection changed; no save version moved.
- **Keyboard and touch.** The button is in the tab order; Enter or a tap opens the list and puts the keyboard on its ×; Escape,
  the ×, or the button again closes it, Escape giving the keyboard back to the button. The × is 36px.
- **Clear of the rest.** The list opens above the map's buttons at the right, where the sound's sliders do, and the two are never
  open together. While it stands the bar narrows to keep clear of it and the tip over the map waits (as for the sliders,
  public/style.css). Where a card, the messages or a popup stands above the map's buttons, the list is made shorter and scrolls,
  never shorter than 140px (`placeTipsList`, `ceiling:` in public/app.js; found by the proof at 1024x768, where it stood on the
  ¡Alto! card's answers).

**Evidence.** `tests/tips-touch.test.mjs` (the list's order, once each, no word nobody wrote; its only control
the ×, its code sending nothing, the Host given no button, the words written through `setText`), each test failed under an
injection first ([webp-tips-touch-injections.json](evidence/webp-tips-touch-injections.json),
`npm run test:webp-tips-touch-injections`). `npm run test:tips` walks it with the keyboard at 1366x768 and with a finger at
1024x768 ([tips-browser.json](evidence/tips-browser.json); [keyboard](evidence/tips-list-keyboard.png),
[touch](evidence/tips-list-touch.png)); `npm run test:overlap` walks the open list at every student size. Same computer,
headless Chrome: no Chromebook or touch screen.

### 4b. Spaced, and named as the screen names them — owner, 2026-10-09

A play-through as a new student met three tips in the thirty seconds after arriving, a tip over the house-site card and over the house
plans (where its *Got it* pressed the plans' dim and closed them), and the house's tip naming *Work on the house* while the house's card
said *Build house*. The owner asked to **fix the tips' timing and wording**. As built
(public/tips.js `tipToShow`, `TIP_GAP_MS`; `TIP_WAITS_FOR` in public/app.js):

- **One at a time, as before; none while a card or dialog is open** (the house site once a place can be chosen, and the stake, the house plans and placing the
  house, the wagon, how they go, the call's menu, a rider, the rooms, a town scene, the journal, the shot, the ending; not the card beside a person, which opens for the matter a tip explains),
  looked at within the second, not only at the tick; **and fifteen seconds clear after one is put away or its thing goes.** A tip that
  waits is neither retired nor seen. The town errand still holds its own tip inside it.
- **The arrival's tip is the drive in only**: the wagon driven on to the house site once it is chosen is not "on its way to its land".
- **Every tip is one or two short sentences, and every button it names is named exactly as the screen names it**
  (tests/simple-ui.test.mjs reads each quoted name against the works' catalogue, the main person's orders and the page's buttons). The
  first tip names *More*, the tile that holds the rest of a person's work (docs/FAMILY_PANEL.md, amendment 2026-10-09).
