# The family panel: managing a family's people

**Current action-bar rule (owner, 2026-09-22; amended 2026-09-30, §23; and 2026-10-09, *"Short bar + More"*: of what is drawn, the works that matter now stand on the bar and the rest wait behind one "More" - the amendment of 2026-10-09 at the end):** Only actions the selected person can currently take are shown - except work refused for want of a thing the family could get (a tool, seed, powder, coin, food, a hide, logs), which stays greyed with what it wants and the ways to get it, as many as two rows leave room for (§23, §23a). Active work remains visible as status. The supported desktop bar uses a compact grid of at most two rows, with no horizontal scrolling. Earlier sections below that describe dimmed/refused icons or a single scrolling row record previous behavior; this rule supersedes them. `panelActions` still computes all candidates, while `public/app.js` filters presentation using server availability and lesson permissions.

**Status: decided by the owner 2026-09-15; built 2026-09-16** ([evidence](evidence/family-panel-browser.json)). It amends
[SETTLING_IN.md](SETTLING_IN.md) in how a family's people are managed: the person panel's list of work and its travel, work
and rest buttons, and the family book's row of Rename buttons, are replaced by one panel on the left of the map. Read this
before changing how a student gives a person an order, the portrait or icon art, or renaming.

**Amended by the owner 2026-09-24 and built the same day** (§15): every order that puts somebody on a road asks first how they
will go, in a chooser of the server's ways, the quickest marked and chosen; the card's *Going by* is gone.

**Amended by the owner 2026-09-16 and built the same day** ([evidence](evidence/family-commands-browser.json)): an "!" on a
row for anybody who needs the student, that takes the camera to them and opens what waits; idle shown; and one person the
student chooses as their main one. See §11, which wins where it and the sections before it differ.

---

## 1. What the owner asked for

> "i'm not a fan of how we currently manage our characters. i'd prefer an interface on the left side of the screen father at
> the top, then mother, then kids descending by age. there'd be a small picture of the character's face, and a list extending
> to the right of icons. each icon will have a picture of an action. if the player hovers over the action, there's a small
> popup that appears giving a one sentence summary of the action. when the player clicks an action it becomes the action the
> character is now doing and the icon glows until the character is done with the action. by clicking on the portrait, the
> camera moves to and zooms in on the character. when renaming family members, the player should be able to change all of
> the names and it shoukd auto save. there should be no need of a bunch of rename buttons."
>
> — 2026-09-15

Nothing in the request changes a rule of the world, and nothing here does: no new action, no new simulation rule, no new
field on the save, no save version moved. The panel sends the orders the page already sent and draws what the server's
projection already says.

---

## 2. The order of the rows

**Father, then mother, then the children oldest first.** Read from the family's own book (`/api/family`, each person's
`role` and `age`), never guessed from a name or a figure.

| Family | Rows |
| --- | --- |
| Two parents and children | father, mother, children by age, oldest at the top |
| A lone mother (a roll of 1–5 can make one) | mother, then the children; there is no empty father row |
| A lone father | father, then the children |
| No children | the parent or parents alone |
| Two children of one age | cannot be rolled (`docs/FAMILY_CREATION.md` §3); if it ever happens, the household's own order decides |
| A person with no stated age (the founding four of a class nobody rolled, a class saved before rolling) | parents first, then the rest in the household's own order, which is father, mother, daughter, son |
| A person with no role at all | after everybody who has one, in the household's order |
| Before `/api/family` has arrived | no panel yet: the book is what says whether the family has been rolled and who is who |

The principal is marked (a rust edge on the portrait, the colour the map already reserves for them), not moved: a lone
mother who is principal is already first.

---

## 3. A row

- **The portrait**, a small picture of the person's face (§6 for the art). A button: pressing it chooses the person and
  **the camera goes to them and zooms in**, using the camera's existing "watch this person" (`watchedId` in `public/app.js`,
  the same follow a name in the journal's roster already starts): it centres on where they are drawn, zooms to at least
  55 in 100 of the closest zoom, and walks with them until the student pans, zooms or presses Follow. The person's card opens
  beside them, as clicking them on the map does. A person who is being asked something, or whom a rider has stopped, has an
  "!" over the corner of the portrait that is a button of its own (§11); the question itself is still answered on their card.
- **The name**, an input labelled with the person's role and age (§5).
- **The icons**, one per action the server offers that person now, in a row extending to the right; on a wide screen a long
  row (a principal has twenty or so) wraps to a second line so nothing is out of sight, and on a phone it scrolls sideways.

---

## 4. The icons

Every icon is a button whose accessible name is the action and its one-sentence summary. Hovering or focusing it shows a
small popup with the summary; when the server refuses the action for this person now, the popup also gives the server's
reason, and when the server quotes a price or a haul for it (*2 seed*; *brings home 4 food of 9*), the popup says that too.
A refused icon stays visible and dimmed, as a refused chore always has (`CLAUDE.md`: valid refusal). Which icons a row has
comes from the projection: `world.work[personId]` for work, `world.travelModes` for how they go, and whether the person is
the principal for the orders only a principal may be given (`applyAction` in `sim/world.mjs`).

### Work: offered to anybody old enough, when `world.work` lists it

| Action (`chore` id) | Summary shown |
| --- | --- |
| Survey ten acres (`survey-plot`) | Walk out to a place you choose on your land and stake out ten acres. |
| Cut the lane to the road (`cut-lane`) | Cut the brush and timber out of the lane between the house and the road. |
| Dig a well (`dig-well`) | Dig down by the house until there is water, so nobody has to carry it from the creek. |
| Plant the field (`plant-field`) | Turn the rows of every cleared plot and put in seed. |
| Bring in the crop (`harvest-field`) | Cut the ripe crop on every planted plot and carry it in. |
| Clear a staked plot (`clear-plot`) | Grub, cut and break a staked plot you choose on the map so it can be planted. |
| Fence a cleared plot (`fence-plot`) | Split rails and fence a cleared plot you choose on the map against the loose stock. |
| Work on the house (`build-house`) | Put work into the house the family has chosen until it stands. |
| Help raise the walls (`help-raise`) | Help the neighbours here raise the walls of the house going up on their land. |
| Hunt in the timber (`hunt-timber`) | Go out to the nearest timber or brush to hunt, and carry home what they can. |
| Hunt on our land (`hunt-land`) | Hunt at a place you choose on the family's own land, and carry home what they can. |
| Practise at the mark (`practise-shooting`) | Spend an afternoon and two powder shooting at a mark to steady their aim. |
| Take small game (`take-small-game`, 2026-09-20, [BIOMES](BIOMES.md) §17.3) | An hour after squirrels and rabbits in the timber: one shot, and nobody comes home empty. |
| Fish the creek (`fish-the-water`, 2026-09-20) | Sit down at the water with a line and bring home what is on it, with no powder and no knack needed. |
| Gather oysters (`gather-oysters`, 2026-09-20) | Walk down to the beds along the shore and gather what can be carried home. **Only on the coast.** |
| Cut a bee tree (`cut-bee-tree`, 2026-09-20) | Take the axe to the tree the bees are working, and bring the honey home. |
| Put a line in the river (`fish-road`, 2026-09-20, [ROAD_EAST](ROAD_EAST.md)) | Sit at the water while the family waits at the crossing, and take food out of the river. **On the road east only.** |
| Kill a beef (`butcher-beef`, 2026-09-20, [STOCK](STOCK.md)) | Kill a beef: the family keeps what it can and the neighbours get the rest, because it will not keep. |
| Kill a hog (`butcher-hog`, 2026-09-20) | Kill a hog and salt it down, which is meat that keeps. |
| Ride the range after the stock (`look-to-stock`, 2026-09-20) | Ride the range and through the timber after the stock, and mark the calves. |
| Mend the hoe (`mend-hoe`) | Set the worn hoe right again at home. |
| Fell trees (`fell-trees`) | Fell the trees at a place in timber you choose on the family's land. |
| Haul logs to the house (`haul-logs`) | Bring the felled logs lying out to the house. |
| Fetch logs from the timber (`fetch-logs`, 2026-09-19, [BIOME_GAMEPLAY](BIOME_GAMEPLAY.md) §3.2) | Take the ox and wagon to the nearest timber, off your land if need be, and bring six logs home. |

**Go to town to trade** (`visit-shop`) opens the errand popup since 2026-09-24 (owner; `docs/TOWNS.md` §4b): what to buy
and sell is chosen first, the server suggests how they will go and the student may choose a slower way that carries the load (owner, 2026-09-24), and the popup sends the order with its list. While it is open the
bar steps aside, by §12.13's rule for a rider. The travel-mode buttons on the person's card now say what the holder of a
thing is doing with it: *"Maria has the horse, on the road to Gonzales."*

The five town errands - fetch seed, buy powder, sell food, take the cotton, buy a hoe - left this table on 2026-09-17:
each of them walked a person to a counter the **Go to a shop** order already reaches, so they are the store's own trades
now (`docs/TOWNS.md` §4). A family nobody plays is still sent on them by its director.
The five that need a place (`survey-plot`, `clear-plot`, `fence-plot`, `hunt-land`, `fell-trees`) start choosing the place on
the map when pressed, exactly as their buttons did; the order is sent with the place. A chore the family's land has no use
for today is not offered at all, and two refusals that are not choices (a sound hoe cannot be mended, a corn family has no
cotton) are hidden, as before.

### Orders only the principal may be given

| Action | Sent as | Summary shown |
| --- | --- | --- |
| Travel to Gonzales | `travel`, `destination: gonzales` | Go into the town of Gonzales and stay there until sent somewhere else. |
| Return home | `travel`, `destination` the family's home | Come back to the family's own land. |
| Go to a neighbour's homestead | opens the card's neighbour list, then `travel` | Choose a neighbour's homestead and go there, to trade or to help raise their walls. |
| Work about the place | `work` | Do the everyday work about the homestead, which brings in a little food each day. |
| Rest | `rest` | Sit still at home, which is the only thing that mends tiredness. |

### While somebody is at work

| Action | Sent as | Summary shown |
| --- | --- | --- |
| Call off the work | `stop-chore` | Stop what they are doing and come away; what is already done stays done. |

**What stays on the person's card, and why.** The card that opens beside a person keeps what is a *question* rather than an
order, or needs more than one press: a call to answer (`#selection-call`), a rider to listen to, work that has stopped to ask
something and its answers, which neighbour's homestead to go to, and trading with somebody standing
there. The army's "send for" control and every call are unchanged; they were never icons of their own.

### What a person has become

Under the name, in a line of its own: **a steady shot**, **the best shot on this land**, **steady in the line**. The first
two are the hunting hand (2 and 3), the third is a man who has drilled his three days at the camp. Added 2026-09-17 after
the owner played: an afternoon at the mark costs two powder and an afternoon, the story said so, and then nothing about the
person showed it. None of it is a hidden stat revealed - a steady hand is already written on the hunt's own controls and the
drill is already said at San Jacinto - it is the same fact where a student looks first. Nothing is shown for a person who
has neither, so the line is earned rather than worn by everybody. `standing` in `public/family-panel.js`; the row keeps its
own line so a phone wraps it instead of pushing the star off the row.
### The glow

An icon glows while **the server's projection says that person is doing that action**, and stops the tick it says they are
not. Nothing is remembered in the page about what was pressed.

| Icon | Glows while |
| --- | --- |
| A work icon | `entity.chore.id` is that chore — including while they walk out to it and back, and while it has stopped to ask something |
| Travel to Gonzales / Return home | they have no chore and `entity.travel.to` is Gonzales / their home (so the drive in to the land at the start of a class glows *Return home*, which is what it is) |
| Go to a neighbour's homestead | they have no chore and `entity.travel.to` is another homestead |
| Work about the place / Rest | they have no chore, are not on the road, and `entity.task` is `work` / `rest` |
| Call off the work | never: it is an order, not a thing anybody is doing |

A glowing icon's popup says *Doing this now.* rather than the busy refusal. A chore that finishes sets the person back to resting on the server, so the chore's icon stops glowing and the principal's
*Rest* glows. An icon that is glowing is shown even if the server has stopped offering that chore, so nobody is doing an
action the panel cannot show. Everything else on the row is refused while a chore is going ("Rosa is already hoeing"),
and says so.

---

## 5. Names: every name editable, saved without a button

- Every person's name is a text input on their row, labelled with their role and age ("daughter, 12"). The family's own name
  and every person's name are also inputs in the family book in the journal; both places save the same way.
- **There are no Rename buttons.** A name is saved when the student leaves the box (blur), presses Enter, or stops typing
  for 1.5 seconds. Only a changed, non-blank name is sent. It goes through the same `rename` command as before, and the server
  still cleans it and has the last word.
- **A refusal is shown**: the server's sentence appears in the page's error line and on the input (`aria-invalid`), and the
  box goes back to the name the world holds once the student leaves it.
- A box being typed in is never overwritten by a tick.
- `ceiling:` every save writes a line into the family's story ("Rosa is called Winnie now"). Saving after a pause rather than
  on every key keeps a slow typist to a line or two; a name typed with long pauses between letters writes more. Undo only if a
  class's story fills with half-names.

---

## 6. Art

Neither exists, and neither blocks the panel (`CLAUDE.md`, missing art). Both are requested in
[ART_REQUESTS.md](ART_REQUESTS.md) and listed there under *Stand-ins in use*.

- **Portraits — stand-in:** the head and shoulders of the person's own figure, cropped from the atlas the map already draws
  them with: the same cast figure `castVariant` chooses (the principal in `rust`, women and girls in `teal`, men in `elder`,
  boys of ten and over in `blue`; since 2026-09-24 asked through `figureOf` in public/motion.js, the one chooser the map uses) and the delivered `girl`, `boy`, `smallchild` and `infant` for children, standing facing
  south. Before the sheets load, or if they fail, a drawn head-and-shoulders silhouette in the same colours.
- **Icons — stand-in:** the nearest thing the library already draws (a survey stake for survey, a rail for fencing, a young
  and a ripe corn plant for planting and harvest, a bucket for the well, a stump for felling and the lane, a fallen log for
  hauling, walls going up for the house, sacks, barrels and crates for the store, tools for mending, a trading house for
  Gonzales, a cabin for home and a wide cabin for a neighbour, a bedroll for rest, a man with a hoe for work), fitted into the
  icon; and a simple drawn glyph where nothing is near: a deer's head for hunting the land, a target for practice, a hoe for
  buying one, a cross for calling off.

---

## 7. Where it sits, and small screens

- **Wide screens:** a column down the left of the map under the status lines, every row showing portrait, name and icons, at
  most 36rem wide. It scrolls inside itself when a large family does not fit, and never covers the map's buttons; the card
  beside a person is kept clear of it when there is room. A child under ten, or somebody still on the road in, whose every
  icon is refused for one reason, shows that reason once instead of a row of dimmed pictures — in the bar at the bottom of
  the screen if they are the main person, and on their own row if they are not (**§14**, owner 2026-09-21).
  beside a person is kept clear of it when there is room. Somebody whose every icon is refused for one reason — somebody
  still on the road in, or an **infant under two** — shows that reason once instead of a row of dimmed pictures
  (`rowReason`). (**Since 2026-09-26 an infant's row says what the baby is doing instead** - crawling, crying, held, asleep -
  the owner having superseded "an infant has nothing": [CHILDREN.md](CHILDREN.md) §6, §18 below.) **Since 2026-09-21 a child of two to nine has a row of icons of their own** and is not collapsed: the
  children's six works (`sim/children.mjs`, [FAMILY_CREATION.md](FAMILY_CREATION.md) §3's amendment), and nothing else —
  a child's row never carries an adult's work, refused or otherwise.
  `ceiling:` the panel covers the left of the map on a wide screen, and a family of ten fills its height; a collapse control
  (portraits only, as on a phone) is the way out if the covered ground turns out to matter in play.
- **A phone (under 760 px wide):** the panel collapses to a column of portraits. The chosen person's row opens beside it with
  their name and a strip of icons that scrolls sideways. It takes no more than the left portrait column and one row, so the
  map stays visible.
- **Keyboard:** portraits and icons are buttons in reading order; the summary popup shows on focus as on hover; the name
  inputs are labelled. Escape closes a popup.
- **The Host** has no family and sees no panel.

## 8. What it replaces, and what stays

| Was | Now |
| --- | --- |
| The work list on the person's card (`#selection-work` buttons) | Work icons on the person's row |
| *Travel to Gonzales*, *Return home*, *Work* and *Rest* on the card | Icons on the principal's row |
| *Call off the work* on the card for a chore that is not asking anything | An icon on the row (it stays on the card beside a chore's question) |
| A Rename button beside each name and the family name in the book | Every name box saves itself |
| Nothing: there was no way to jump to a person except finding them in the journal | The portrait |

**Stays:** the card beside a person (§4), the journal's roster of the family (a second, text way in; the browser proofs use
it), clicking a person on the map, the Host view, refusal lines, calls, rider meetings, trading and the tutorial.

## 9. Build order

1. ~~**The panel, the icons, the glow, the portrait camera and names that save themselves**, with the stand-ins.~~
   **Done 2026-09-16.**
2. **Portrait and icon art** when Astra delivers it: register it, replace the stand-ins, delete their rows.

## 10. Gates

| Gate | What it means |
| --- | --- |
| The order is the family's | Father, mother, children oldest first, for every shape of rolled family, from the family's book. |
| Every action has an icon and a sentence | Every chore in `CHORES` and every principal order has an icon and exactly one sentence; a chore added without one fails a test. |
| The glow is the server's | An icon glows exactly while the projection says the person is doing it, and stops when it says they are done. |
| Nothing new is decided in the page | The panel sends the same commands the card sent; refusals are the server's sentences. |
| No rename buttons | Names save on blur, Enter or a pause, survive a reload, and a refused name says why. |
| The map stays visible | At about 400 px wide the panel is a portrait column and one row. |
| Stand-ins listed | Both art requests written; both stand-ins marked `stand-in:` and listed. |

---

## 11. Commands, the "!" and the main person — as built 2026-09-16

> "Ideally, I should be able to use the Family icons and action bars on the left to quickly give characters commands as to
> what to do. If they need my attention (for example a rider is trying to talk to them) then there should be an exclamation
> point there for me to click on. This exclamation point if clicked on would take my camera to that character and begin the
> interaction that they need me for. I should also be able to select one character to be focused on. That way I can quickly
> give all my characters commands, see that they're all busy, while also using the main one to do more specific tasks like
> decorating in the house, fight in a battle, etc."
>
> — the owner, 2026-09-16

Everything the "!" reads was already sent to the family. **Amended the same day by the owner's two answers (§11.5):** the main
person is the world's — a household field, `set-main`, and the one person the server lets travel, rest and work about the
place — and a call's "!" opens one menu with a tick for everybody who may answer, which the settlement's call can take more
than one of. No save version moved: a class saved without a main person opens with the principal as one. The rules are in
`public/family-panel.js` (`needsOf`, `isIdle`, `focusFor`, `callMenu`, `callPlan`), `sim/family.mjs` (`mainPersonId`),
`sim/world.mjs` (`set-main`, the gate) and `sim/calls.mjs` (`volunteersOf`), tested against the simulation in
`tests/family-commands.test.mjs` and `tests/calls.test.mjs`; the browser proof is `npm run test:family-commands`.

### 11.1 Quick commands

The icons of §4 were already one press each on every row, without finding anybody on the map; that stays. What was missing was
seeing, down the column, who has nothing to do:

- **Idle** is shown on a row as an *Idle* tag beside the name and the word *idle* on a dimmed portrait (so a phone's column of
  faces shows it too). A person is idle when they are alive, not at a chore, not on a road, not with the army, the server's
  `task` for them is resting (not `work` about the place, not `help` where a call sent them), **and** at least one icon on their
  row is open. A child under ten, or somebody every order is refused to, is not called idle: there is nothing to give them.
- Resting counts as idle, including a principal told to *Rest*, whose *Rest* icon still glows. `ceiling:` the server cannot
  tell a rest the student chose from the rest a chore ends in; a separate "resting on purpose" is the way out if students find
  their resting principal nagged.
- **Who may be ordered what.** Every person old enough is offered the chores; travelling, working about the place and resting
  are the **main person's** (§11.3; `applyAction`, "Only your main person can be asked that. Choose them with the star on their
  row."). They were the principal's until the owner answered §11.5. The journeys, the yard and rest are on the main person's
  row and nobody else's, from the same field the server refuses by.

### 11.2 The "!"

A round "!" over the top corner of the portrait, its own button (a button cannot hold a button), bobbing gently unless the
student has asked for reduced motion. Its accessible name says who wants what ("Ned Falk has stopped to speak with Jasper. And
1 more. Go to Jasper and answer."). It is shown while the projection says something waits on that person, and gone the tick it
does not. What raises it, most pressing first — a person with several shows the first:

| Need | Read from the family's own projection | Pressing the "!" opens |
| --- | --- | --- |
| A rider standing with them (a slate "!": a rider will not wait for ever) | `world.encounter`, open, `listenerId` is this person | the conversation, with its questions and *Let them ride on* |
| A question from the army they are with | `world.army.ours[]` for this person: `detachment` open, or a question whose `answer` is open | their card at the army's question and its two answers |
| A call, march or rumour's question they may answer | `world.request`, open, with this person in its `answerers` | **the call's one menu** (below): a row per person who may answer, with a tick |
| Work that has stopped to ask | `entity.chore.ask` | their card at the question and its answers |
| An offer another family made to them | `world.offers[]`, `direction: 'received'`, `ourEntityId` this person | their card at the offer, *Accept* / *No thank you* |

- A call the whole family may answer marks **every** person who may answer it, as the map's own mark over their heads already
  did; answering clears all of them. The map's mark and the "!" read one rule (`requestFor`, `meetingFor`).
- **The call's one menu** (owner, 2026-09-16: *"The ! should appear on anyone that can answer. When it's clicked on however,
  a single interactable menu should appear that lets the player make the choice for each applicable person. Say a series of
  checkmarks so the player can send who they want quickly and easily."*). Pressing any of those "!"s goes to that person and
  opens `#call-menu`: the call's words, then a row for every person in `request.answerers` who is alive — a tick, their name,
  who they are (*Father, 41*), and the server's own note for sending them or its reason they cannot be — then **Send them** and
  **Nobody goes: …** (the keeping answer, in the call's own words). `callMenu(request, { people, entities })` builds it;
  `callPlan(menu, ticked, clickedId)` turns the ticks into the same per-person commands the card's buttons send
  (`turn-out`, `help`, `go-see`, `go-upriver`; `stay-put`, `stay`, `stay-home`, `stay-in-town`), top to bottom, one at a
  time, each carrying how that person travels. Confirm takes the camera to the first person sent; a refusal is said in the
  server's words under the menu and on the error line, everybody already sent stays sent, and the menu stays open for the rest
  until it is closed. Sent without refusal, the menu goes, and the "!" goes from everybody the tick the server says the call is
  answered. On a phone the menu is docked under the top bar and scrolls inside itself.
- **Which calls take several.** A settlement's call (`sim/calls.mjs`) does: once somebody has turned out it is accepted and
  stands for the rest of the family to follow while the class runs (`call.actorIds`, each with the powder and the ride, each
  said to arrive; `actorId` stays the first, which is what a class saved before this reads). Staying is the family's whole
  answer and closes it; once somebody has gone, staying is no longer a question — those not sent simply stay — and somebody
  who has gone is refused a second time in words. The food call, the rumour and the march are put to one person, so their menu
  is a single choice (radio buttons, "One of the family answers this"). `ceiling:` the food call and the rumour could take a
  second person the way the settlement's call does; their settling (`settleHelp`) is written for one, and the card still
  offers the accepted settlement call to nobody, so a second volunteer is sent from the menu at the moment the family answers.
- Pressing the "!" chooses the person, takes the camera to them (the portrait's watch), opens what waits on them and puts the
  keyboard on the first open answer — the first tick for a call, or the conversation panel for a rider, whose questions are
  redrawn every tick.
- The words say who and what, never what an answer risks (`docs/COLONIES.md` §7a).
- **Server-filtered knowledge:** the rule reads only what the server sent this family, so another family's offers, riders and
  questions cannot raise an "!" (tested: another family's projection marks nobody of this one). The Host has no panel.
- What the family rather than a person must decide (the wagon load, the house plan, the house site) is not a person's need and
  has no "!"; those open their own panels.
- **The settlement's call to arms is drawn as well (triage 2026-09-29, 2.5; 2026-10-03, not released).** While a call to arms
  (`request.kind === 'call'`: a settlement's, or Gonzales's at the gathering) is open, the portrait of everybody its "!" is on
  beckons in the "!"'s orange (`data-called`, public/style.css `call-beckon`), the map draws a beacon of spreading rings on the
  ground under each of them with their "!" a size larger (public/app.js `drawCallBeacon`), the messages folded with *Keep playing*
  go on beckoning, and as the call comes in the edges of the screen warm and fade, once for each call (`#call-flash`). Who is the
  same rule as the "!" (`callCue`, public/military-attention.js). Nothing is held or answered for the family and no word is added;
  the food call, the march, the rumour and the army's request for supplies keep their card and "!" alone. With reduced motion the
  beacon and the portraits stand still and there is no flash. `tests/military-attention.test.mjs`, `npm run test:settlement-call`.

### 11.3 The main person

- Every row has a star button. Pressing a hollow star makes that person the student's **main person** and goes to them;
  pressing the main person's filled star takes the camera back to them. **Pressing a portrait does exactly the same** (owner,
  2026-09-29; amendment 2026-09-29 at the end of this document).
- The main person's portrait and row have a gold edge and a star in the corner. Until one is chosen it is the principal.
- **The world's, not the browser's** (owner, 2026-09-16: *"If any character (that's old enough) is selected as the main person
  (only one at a time) then they can be sent on travelling. I should be able to select the dad of the family as the main, send
  him off to war, then switch the main person to the mom so that I can have her take something into town … Let's say that the
  Dad dies at the Alamo, and I have an older son that's old enough, so I select him as the main person and send him to join Sam
  Houston once a rider arrives and it's appropriate."*). The star and the double press send **`set-main`**, which the server
  keeps as `household.mainId` — one at a time; anybody of the family who can act and is old enough to be sent (`tooYoung`),
  refused otherwise in the words every order gets (*"… is too young to be sent."*, *"This person cannot act."*). Nothing is
  kept in the browser any more: the panel reads `world.household.mainId`, sent when the main person is not the principal
  (absent means the principal, so a class that has chosen nobody sends nothing new on the tick).
- **What being main means:** travelling, working about the place and resting are theirs alone (`applyAction`: *"Only your main
  person can be asked that."*); their row alone has those icons; with nobody else chosen the card that opens is theirs, with
  their detailed controls — *Going by*, a neighbour's homestead, trading, the army's question in a battle; and only their row
  has **House**, which opens the rooms of the family's house (`docs/SETTLING_IN.md` step 7). Somebody in the army or on a
  road can be main — that is how their army questions are the student's detailed work — and the chores stay everybody's.
- **Switching recalls nobody.** Choosing the mother while the father marches leaves him marching; choosing him back while she
  is on the road to town leaves her walking. Only who may be given the next order moves (tested).
- **When the main person is gone:** the server resolves it on every read (`mainPersonId`): a chosen person dead or captured
  gives way to the principal if they can act, otherwise to the oldest living member old enough to be sent (with no ages, the
  household's own order), and to nobody only when nobody is left — so a family with anybody in it is never without one, and
  the panel's star moves the same tick. Rolling the family clears a choice made among the founding four.

### 11.4 On a slow computer

The panel is redrawn on each snapshot, not each animation frame, and rows, icons, "!", star and House are kept and changed in
place: an attribute is written only when its value changes. Measured in the browser proof over sixteen quiet ticks: no nodes
added and no attributes changed across ten rows (before the last fix, every row rewrote its name box's `data-current` every
tick).

**Held still under a press (triage 2.14, 2026-10-03; not released).** Kept in place was not enough. A browser sends no click to
an element that left the page between the press going down and coming up - a move by `insertBefore` leaves it for that instant -
nor to one that moved out from under the pointer: the click goes to whatever holds both ends of the press. A snapshot arriving
mid-press did both: an icon the tick took off the bar (its person called aside by a little one, the class paused) and put back
was a removed node, and a row's Auto switch pushed along by a baby's word appearing beside it, or another row's line growing
above, was no longer under the finger. The tap did nothing; `test:solo-game` passed only on a rerun because of it. Now:

- **The panel and its popup** (`#family-panel`, `#panel-tip`) and **the call's menu** (`#call-menu`) are not drawn at all while
  a press is down on them. The snapshot that arrived is drawn, from the latest, once the press's click has run
  (`pressHold` in public/family-panel.js, `panelPress` in public/app.js). A mouse press lasts about a tenth of a second; a tap
  until its click, which a touch screen sends a moment after the finger lifts (600 ms at most without one); any press 8 s at
  most. Space or Enter on a button holds the same way. The map and the other panels go on drawing beside it.
- **Every icon a row has drawn is kept** while it is off the bar (`row.made`), so one coming back is the same button, not drawn
  again; the row's reason and travelling words likewise.
- **The lists still drawn under a press** - the journal's roster and who is here - are kept item by item (`keepList`) and put
  in order around the pressed node, never by moving it; one no longer wanted waits for the press (`arrangeChildren`). The
  family's goods, the story, the call's menu rows and the popup's ways on are kept item by item the same way (the last two are
  not drawn under a press on them at all; a way kept for its own click lingered in the hidden popup, a second element of its
  line beside the errand's, found by `test:field-click`).
- Unchanged: tap, then send (an armed popup stays through snapshots while its icon is on the bar), a goal's pinned popup, hover
  and focus.

Evidence: `tests/panel-press.test.mjs` (the order around a press, the list kept, how long a press holds, and the page's wiring;
each test failed first under its injection) and `npm run test:panel-press` (presses held across the snapshot that takes the
pressed icon off the bar and the one that puts it back, presses held across plain ticks on icons and Auto switches, and
tap-then-send held the same way on emulated touch; it fails at its first press with the panel drawn under the press). Same
computer, headless Chrome; no touch Chromebook.

### 11.5 Answered by the owner (2026-09-16)

- *Should the other grown people also be able to go to town, go home, rest and work about the place from their rows?* — The
  main person can, whoever is chosen, one at a time: §11.3. Built the same day, as a rule of the world (`set-main`, the gate
  in `applyAction`), not of the panel.
- *Should a call any grown person may answer show its "!" on all of them, or only on the main person?* — On all of them, and
  any of them opens one menu with a tick per person: §11.2. Built the same day.

### 11.6 Gates

| Gate | What it means |
| --- | --- |
| The "!" is the server's | Raised only by a need the family's projection carries, on exactly the person it concerns, gone the tick it is answered, never for another family. |
| One press to the interaction | The "!" takes the camera to the person and opens the rider, the question, the call's menu or the offer with the keyboard on it. |
| One menu for a call | Any "!" for a call opens the one menu: a tick per person the server lets answer, their name and age, the server's price or reason; confirm sends one command per tick in order, refusals in the server's words leave it open for the rest; the settlement's call takes several. |
| Idle is visible | A person with something open to them and nothing to do is marked on the row and the portrait; a child too young is not. |
| The main person is the server's | Chosen by the star or a double press (`set-main`), held on the household, refused for the too young and the gone, the only one who travels, rests and works about the place, the card's default, the row with House; falls back to the principal, then the oldest old enough; switching recalls nobody. |
| Cheap | No DOM rewritten on a tick where nothing changed. |
| Stand-ins listed | The "!", star, idle and auto marks are type; requested in `docs/ART_REQUESTS.md` (2026-09-16) and listed. |
| Auto is the server's | The word "auto" on a row sends `set-auto`; the row shows pressed only from the projection's `auto`; on, the person's questions are answered the tick they are asked and their last hunt repeated, with no "!" ever raised on them; off, the game's own windows stand and then auto decides that one question (§11.7). |

### 11.7 Auto — as built 2026-09-16

The owner (2026-09-16): *"for all combat, and hunting, the player should be able to let it automatically happen (autohunt, or
autofight) but the player should have the ability to micromanage their character during hunting or battle. if they fail to
make the character's choices in a timely manner then eventually the auto should take over."* Put to the owner by multiple
choice the same day and answered: **one switch per person**, and a person on auto **repeats the last order given them**;
**auto-fight answers only what the army asks of somebody already in the ranks** (who enlists, turns out, joins Houston or
comes home stays the player's order); **auto-hunt decides only the shot** (the player still sends the hunter); a player by hand
keeps **the game's own windows** and then auto decides that one question; and in the Runaway Scrape, where the family moves as
one behind the parent, **the main person's switch** decides, a family by hand being waited for a day.

- **The switch.** The word *auto* on every row's tools, beside the star, hidden on a row that can be given nothing (a child too
  young). Pressing it sends **`set-auto`** (`sim/auto.mjs`), held on the person as `entity.auto` — absent when off, so no
  saved class changes and no save version moves — and shown back as `auto` on the projection, which is the only thing the
  pressed state is drawn from. Its accessible name says what a press does (`autoLabel` in `public/family-panel.js`). The
  switch is written into the family's record either way.
- **What auto decides, and where.** Each question is decided where it lives, at the share families nobody plays use
  (`FIC-GONZ-040`, `FIC-GONZ-048`), so the switch changes *when* a question is answered and never the odds:
  - *the shot* (`autoChoice`, `sim/chores.mjs`): taken when the hand is steady or the rifle has been put in order, waited for
    when it is not; every other question work stops to ask falls to the family's own fallback; nothing impossible is chosen.
  - *the army's questions* (storm, pledge, the pack train, winter quarters, Milam, the reinforcement) and *the detachment*
    (`sim/army.mjs`): answered the tick they are asked, and what the answer does is done (not pledging starts home).
  - *Travis's couriers* (`sim/alamo.mjs`, `COURIER_OFFERED`, about a third offer): answered the moment Travis asks.
  - *the wagon* (`autoFlee`, `sim/scrape.mjs`): if the main person is on auto the family packs as a neighbour packs — food,
    then seed, cotton, powder, for the nearest refuge east — and goes the tick after the order.
- **The repeat.** *(Superseded 2026-09-25 by §16: one task, repeated, and work about the place while it cannot be done.)* Hunting only (`REPEATED`): the order last given from the panel is remembered on the person (`entity.order`,
  with the ground for a hunt on the family's land) and, on auto, taken up again the tick they are home and free — with a shot
  in the house, as a neighbour hunts; without one, or refused for any other reason, the reason is written down once and tried
  again each tick. Off, the hunt in hand finishes and nobody goes again. `ceiling:` only the hunts repeat; felling, hauling,
  the field and the errands each change what the family has in a way a student should see before the next.
- **By hand, and the windows.** Nothing changes until the window closes: a hunt's question stands `ASK_PATIENCE` (two hours,
  about a minute at the Study pace), an army question until its dated close with the calendar held, a courier ask until the
  riders go, the wagon `FLIGHT_PATIENCE` (a day). Then **auto decides that one question**, said so in the record (*"Nobody
  answered for … in time, and it was decided for them."*) — where silence used to count as a no, a stay, or the first fallback.
  So a class saved before this rule may still carry `'silent'` answers; none are made now.
  **Amended by the owner, 2026-09-27: "questions that are not answered fast enough disappear."** Auto no longer steps in when
  a window closes on a player by hand: **the question lapses** and nothing is chosen (`sim/lapse.mjs`, `FIC-GONZ-633`) — the
  hunter leaves the shot and comes home, the man in the Alamo stays at his post, the volunteer is
  not sent in and does not start home (an army question's answer is `'silent'` again), the man with Houston does not leave,
  and the bogged wagon stays in the mud until the ground dries. The record says *"Nobody answered … in time, and the question
  lapsed. Nothing was chosen: …"* and what that meant. Work the family already ordered goes on as it was begun, by the question's own fallback (the counter paid in food as it always was; the planting
  puts in the family's own crop). The switch itself is unchanged: a person on auto answers at once, at the same shares. The
  wagon's day (`FLIGHT_PATIENCE`) is an order to leave rather than a question, and still packs the wagon when it is out.
  **Amended by the owner, 2026-09-29 ("Real-time limits", `FIC-GONZ-906`): every window a student has is in real seconds,
  the same at every pace and in every phase** (`QUESTION_BUDGETS` in `sim/decision-budget.mjs`, on the military questions'
  clock): a hunt's question (any question in the middle of work) **ninety seconds**, where its two hours of the calendar were
  one tick in the winter and the spring; a rider **ninety seconds** from the last thing said; the road's questions **ninety
  seconds**; ¡Alto! **thirty seconds** with the chase held; and the wagon **three minutes** in place of its day
  (`FLIGHT_PATIENCE` is gone; at Quick the order's day of grace still comes first). What happens when a window closes is
  unchanged. A family nobody plays keeps the old counts. The "!" shows the real time left on every one of them.
- **Refusing to go is an answer.** Since silence now packs the wagon after a day, a family that means to stay says so: *Stay,
  and take the risk* on the flight card (`flight-stay`, `sim/scrape.mjs` `stayHome`), which releases the calendar, keeps the
  farm to be burned when the army passes and the family at risk when the enemy comes, and leaves the road east open.
- **Proof.** `tests/auto.test.mjs` (six tests, each proven by injection: fourteen regressions, each failing only its test) and
  `npm run test:auto` (`scripts/auto-browser-proof.mjs`, same computer): the word pressed, the server holding it, a hunt from
  the panel decided alone with no "!" and repeated, off and nobody going again, nothing scrolling sideways at 400 px.

---

## 12. The screen given back, and the guided start — owner 2026-09-21, built the same day

> **The guided start in this section is removed** (2026-12-30; [FIRST_DAYS.md](FIRST_DAYS.md)): no strip, no gate, no shut icons, no
> `--lesson-room`. The screen given back stands. Where a later section measures "during the guided start", that state no longer exists.

> "the ui covered too much of their screen. the abilities for each character needs to be hidden unless they're selected as
> the main. their abilities should be bottom middle of the screen and spaced out in such a way as to maximize the
> visibility of the screen."
>
> "we need to have the tutorial be an integrated forced part of the game ... one task at a time, guided by the ui and
> unavoidable."
>
> — after a real class played on Chromebooks, 2026-09-21

This amends §4, §7 and §11.1 in **where a person's work is drawn** and in **what the walk-through is**. Nothing about which
orders a person may be given has moved: that is still the server's (`world.household.mainId`, `applyAction`, §11.3).
`FIC-GONZ-220`, `FIC-GONZ-221`, `FIC-GONZ-222`.

### 12.1 What was measured, before and after

Measured in the browser at **1366×768** — the Chromebook the school buys — by rasterising every part of the page that
paints over the map and counting the covered pixels once (`npm run measure:screen`, `docs/evidence/screen-measure-*.json`).

| | Covered | The left column reaches |
| --- | --- | --- |
| Before, in the lobby | **33.4%** | **584 px**, and three of six family rows were hidden behind the walk-through card |
| After, in the lobby | **28.1%** | **264 px** (the family rows); 380 px counting the walk-through card, which is unchanged |
| After, with a lesson running and a person chosen | **27.7%** | 264 px, and **all six rows in sight** where three had been covered |
| After, with a lesson running and nobody chosen | **23.9%** | 264 px |
| After, folded (**Hide names**) | — | **102 px** |

Two of those rows are new since the first pass, and both are measured because both are real: whether the card beside a
person is open is the student's doing, not the interface's, so the last row is what a student who has just joined and
pressed nothing actually sees. The figures moved from 28.3 / 31.9 after the three faults in §12.8 were fixed — the bar's
second row went, and the card's journey block folded.

### 12.2 The ability bar

- **Only the main person's icons are drawn.** Every row still holds its own group in the page — so a row's icons are still
  that person's, to the page and to a screen reader — and the stylesheet draws only `.panel-row[data-focused=true]
  .panel-icons`. Choosing another main person (the star, a double press on a portrait) moves the bar to theirs.
- **Bottom middle**, centred on the screen, 48 px icons 10 px apart, wrapping upward when a principal's twenty will not fit
  in one line. **Nothing is drawn behind them**: a panel across the bottom would cover exactly the ground this was meant to
  give back, so each icon carries its own small shadow over the country instead.
- It rides **above** the map's own buttons rather than beside them: at 1366 px there is not room for both across the bottom,
  and the buttons are the older furniture.
- Everything §4 and §11 say still holds — the hover and focus popup, the server's refusal in its own words, the glow that is
  the projection's, the keyboard order, the sideways scroll on a phone.

### 12.3 Hide names

The `ceiling:` §7 wrote on 2026-09-16 is paid. **Hide names** folds every row to its portrait — which is what a glance down
the column is for, the idle mark and the "!" — and leaves the bar alone, because a fold that took the work away would leave
a student with nothing to press. Remembered per browser and nowhere else.

The star, the auto switch and House fold away with the rest of the row, so while the panel is folded the main person is
changed by the **double press on a portrait** §11.3 already gives (`chooseFocus`), and the "!" is still its own button over
the corner of the face. `ceiling:` a student who only ever folds the panel never meets the star; unfolding is one press and
the fold is remembered per browser, so nothing is lost for good.

### 12.4 The guided start

The lesson is the **server's**, and arrives whole on every snapshot:

```js
world.lesson = {
  step: 'arrive' | 'order' | 'house' | 'survey' | 'clear' | 'plant' | 'harvest' | 'sell' | 'hunt' | 'well' | 'done',
  index: 3, of: 10,
  title: 'Put somebody to work',
  says: 'One sentence telling the student what to do next.',
  did: 'What just happened, or null',
  allow: ['chore:build-house'],   // every action id the student may take now
  done: false,                    // when the lesson is over, `world.lesson` is absent entirely
}
```

- **The page decides nothing about it.** `public/lesson.js` has no memory, no timer and no Next — so the one thing a page
  must never do, tell a student they have finished something the world has not seen, it cannot do. There is no control on
  the strip at all; a test counts them and fails at one.
- **The strip** stands over the top middle of the map: the step's number, its title, its one sentence, a `✓` line for what
  just happened, and a run of pips filled to the step behind the one the world says we are on. The lines the page shouts —
  an error, a save fault — move below it while it stands (since 2026-09-28 they stand in the status column instead, §21).
- **What is shut.** Every icon on the bar that `allow` does not name is dimmed, carries `aria-disabled`, and its popup says
  *"Not this yet. …"* with the step's own sentence rather than a refusal. The one that is named gets a ring and a caret; the
  button itself never moves, because a control a student has to hit with a Chromebook touchpad must hold still.
- **An empty `allow` shuts everything** — that is the step where the only thing to do is watch the wagon come in. **A
  missing `allow` shuts nothing**: a server older than the contract, or one that has not decided, must not lock a student
  out on the page's guess, and the server refuses in words either way.
- Three spellings of an id are accepted (`chore:plant-field`, `order:rest`, a bare `travel-gonzales`), because the contract
  only worked one of them. Accepting more than the server sends cannot open anything the server refuses.
- **The card's own journey is shut by the same rule.** *Go there*, on the person's card, is the `visit` icon reached another
  way, so it reads `allow` too (`shutByLesson` in `public/app.js`): a student led to one step must not find a second way
  round it. What is a *question* rather than an order — a rider, a call, an army's question, work that has stopped to ask —
  is never shut: the lesson decides what a student may start, not what they may answer.
- **The older, skippable walk-through is not offered while a lesson stands.** Two lessons at once is worse than either.
- The Host has no family and is given no lesson; one sent anyway is not drawn.

### 12.5 Gates

| Gate | What it means |
| --- | --- |
| The map is the game | At 1366×768 the interface covers under a third of the screen and the left column reaches under 300 px; folded, under 110 px. |
| One person's work at a time | No icon belonging to anybody but the main person has a box on the screen; the star moves the bar. |
| Bottom middle, spaced out | The bar is centred within a pixel or two of the screen's middle, near its bottom, its icons at least 44 px and at least 6 px apart. |
| Folding keeps the work | With the names folded the faces and the bar are both still there. |
| The lesson is the world's | The strip is the server's words, carries no control, and goes the tick `world.lesson` does. |
| One thing to press | Under a step, exactly the icons `allow` names can be pressed; the rest are plainly shut and say the step's sentence; the one asked for is ringed. |
| Nothing new is decided in the page | `public/lesson.js` has no memory and no timer, and a shut icon sends nothing. |

### 12.6 What is not proved

`world.lesson` is **stubbed** in the proof (`scripts/support/lesson-stub.mjs`) because `projectWorld` does not carry it yet;
that side was being built in parallel on 2026-09-21. What is proved is that the page reads the contract and adds nothing to
it. Nothing here was seen on a real Chromebook, a touch screen or a classroom network: the proof is headless Chrome at the
same pixel size on the same computer.

### 12.7 Stand-ins

`stand-in:` the caret over the ringed icon, the ring itself and the lesson's pips are drawn in CSS, not art. The request is
in [ART_REQUESTS.md](ART_REQUESTS.md) (2026-09-21 — the guided start's marks) and listed there under *Stand-ins in use*.

### 12.8 Three things the first screenshots showed — 2026-09-21, the same day

The two halves of the guided start met on main and the first Chromebook screenshots of them together were read back. Three
faults, all of them the page's:

- **Two bars.** The row was capped at 58rem and wrapped: sixteen icons along the bottom and three floating above and left
  of them, one of them ringed. To a student that is two bars, which is the opposite of what §12.2 says. The row now never
  wraps, may use the whole width bar a gutter, and the icons give up a little size before anything else does
  (`flex: 0 1 48px` with a floor). Nineteen icons sit on one line at 48 px with 8 px between them, and the bar went from
  **9.4% of the screen to 4.8%**. The proof now asserts one line and **one group of icons on the screen at all**, which is
  the check that would have caught it: "nineteen icons" passed straight through two bars.
  `ceiling:` past about thirty-three icons on one person the floor is reached and the row would run off the screen edge at
  1366 px. The longest row this game deals is a principal's twenty-one.
- **The card pushed up under the step.** The guided start's strip was counted among the controls the card has to stay
  *above* — and it stands across the **top**, so the card was shoved to the top of the screen and straight under the one
  thing that has to stay readable. The strip is now **overhead** rather than underfoot in `placementBoxes`, and only the
  part of it the card would actually stand in front of counts, so a card out at the right edge is not pushed down for a
  strip that ends in the middle.
- **The card's journey block ate the right quarter.** *Going by* — three stamps and a paragraph — and the list of
  neighbours are the card's two tallest blocks. While a step is running the card opens **folded**: the person, their
  state and their questions, with *Going by, and the neighbours* one press away. **Nothing is shut.** `sim/lesson.mjs`
  puts `travel` on `ALWAYS` on purpose, so a student may wander mid-lesson; a page that put it out of reach would be
  stopping what the world permits. The card is **3.8% of the screen folded against 10.3% open**.

### 12.9 The id an icon carries is the id the server matches on

`actionIdOf` wrote `order:<key>` for everything that was not a chore. **The server sends no such id.** `actionId` in
`sim/lesson.mjs` writes a chore as `chore:<id>` and everything else as the action's own name, and the three journeys —
Travel to Gonzales, Return home, Go to a neighbour's homestead — are **one** action, `travel`. So the page dimmed every
journey, *Work about the place* and *Rest* on every step, although `ALWAYS` allows all of them throughout. The page now
spells an icon exactly as the server does, and a test walks every shape `panelIcon` builds and holds `actionIdOf` and the
server's own `actionId` to the same answer.

The bare key is still read as well, because `sim/lesson.mjs` writes some of its own steps that way. **See the handoff:**
six of those bare names are chores, and the gate cannot match them — the lesson refuses the very work the step asks for.
That is the server's to fix; the page needs no change when it lands.

### 12.10 Names that piled on each other

A family standing together round the wagon drew four names in the same few pixels. Each name is now placed where it asks
to be; one that would land on a name already placed **steps down a line**, up to three times, and is left undrawn if it
still has nowhere to sit. Nothing is lost by dropping one: the person is still there to press, still marked, and still
named on the family panel. `layOutCaptions` in `public/app.js`; what was drawn and what was dropped is on
`window.__labelsDrawn`, the same contract as `__viewEntities`.

### 12.11 What was drawn over what — owner 2026-09-21

Every piece of this interface is positioned on its own: a strip at the top, the column down the left, the bar across the
bottom middle, panels that open at `left:12px; top:64px`, a card that follows a person round the map. Nothing had ever
asked whether two of them land on the same pixels. `scripts/screen-overlap-study.mjs` asks the browser rather than the
stylesheet — for every control a student can press it samples the control's own points and asks `elementFromPoint` what
is on top — at 1366×768, 1024×768 and 390×844. Three things were wrong, and all three were invisible at the size the
class played on until the study was pointed at the other two.

- **The guided start stood on the family.** Centred, the strip covered the left-hand column at anything under about
  1180px wide: at 1024 it covered the father's star outright, and at a phone's width Chrome *refused a click* on
  "Choose a house" because the strip was over it. It is **top right** now, its left edge held clear of a column that is
  at most 19rem or 44% of a narrow screen, so the two cannot share a pixel at any width. A phone has no room beside the
  column, so there the column starts below the strip instead, by the strip's own measured height (`--lesson-room`).
- **A panel over the family never admitted it.** "Choose a house" covers the whole column — twenty-eight controls at
  1366×768 — while the step's own words say to assign a family member to build it. It still covers them, by the owner's
  decision, but honestly: the map behind goes **dim**, the panel says *"Your family is behind this. Close it when you
  want to give somebody an order."*, and the dim closes it. The strip stays above the dim, because it is the
  instruction. The two panels that ask for a place on the **map** are deliberately excluded: dimming the map there would
  cover the very thing the student has been told to tap.
  `#wagon-load` was given the dim too for a few hours and taken out again: it stands in the same corner and covers the
  same column, but it is a **lobby** step where no order can be given to anybody, so the dim had nothing to explain and
  cost the Journal. `npm run test:looks` caught it by pressing that button.
- **The names under the icons landed on the map's buttons.** While a lesson runs, each icon carries its name below it;
  the rightmost names sat on *Journal* and *Land*, and on a phone — where the bar scrolls sideways — they were clipped
  away entirely, because a box that scrolls shows nothing drawn outside it. The bar rides 30px higher while a lesson
  names its icons, and on a phone the box drops and pads back by 30px so the icons do not move and the names are inside
  what scrolls.

Evidence: `docs/evidence/screen-overlap.json`, `-1024.json`, `-390.json` (0 controls covered at both desktop sizes),
`docs/evidence/screen-overlap-injections.json` (4 of 4 caught, each by the check written for it).

**Still true and not fixed:** on a **phone only**, the docked person card covers a portrait's star. The classroom is
1366×768 Chromebooks, so it is recorded rather than chased. The four panels this section could not reach — `#site-choose`,
`#survey-choose`, `#encounter` and `#call-menu` — are reached and measured in §12.12.

### 12.12 The four panels the overlap study could not reach — 2026-09-21

§12.11 asked the browser, rather than the stylesheet, what is drawn over what, and **four panels were excluded from it**:
the two that ask for a place on the map (`#site-choose`, `#survey-choose`), the meeting (`#encounter`) and the call's one
menu (`#call-menu`). The reason was a good one and is worth keeping in front of whoever reads this next. An earlier turn
of that script simply unhid them; **an empty panel has almost no height, so it covered nothing and the run read as
clean** — worse than not asking. They are reached now, each in a real state with the server's own content in it, and the
first thing every check does is ask whether there is a panel on the screen at all.

`scripts/support/panel-states.mjs` is the one instrument, shared by the study that reports (`npm run study:overlap`) and
the gate that refuses (`npm run test:panels`), so the numbers in the evidence and the numbers held to are the same
numbers — the arrangement §13 built for the wizard, and for the same reason. Two classes on the **real land**, played in
process: one to the morning its settlement's call reaches the family while a rider is standing with somebody of it (which
hands over `#encounter`, `#call-menu` and `#site-choose` at once, because on the real land they really do arrive
together), and one a step further on, with the house site chosen, the cabin up and the guided start on the step that asks
for the stake — the only state in which a student is offered the control that opens `#survey-choose`, because the lesson
shuts every other icon until its own step comes round.

#### 12.12.1 What was measured, and what was wrong

At 1366×768, 1024×768 and 390×844. **Every one of the four was drawn over the guided start's own strip**, which is the
rule §12.11 wrote in words when it said *the strip stays above the dim, because it is the instruction*. The owner's bet
before the run was the meeting and the ability bar; that turned out to be true as well, and to be the one thing here that
is not a repair.

| What | Measured | Now |
| --- | --- | --- |
| The call's menu over the instruction | `top:126px` was a guess at the height of a strip that has since moved and grown. 440×328 at 463,126: **93×94px** of the strip at 1366 and **264×94px** at 1024, where it covered "Show placement controls" **outright**. | It starts below the strip by the strip's own measured height (`--lesson-room`, the number §12.11 already gives the family's column on a phone). 0px shared at all three sizes. |
| The meeting over the instruction | Anchored at the bottom and growing up, 520×**538** reached y=166 and took two of the five points of "Show placement controls" including its centre at 1366, three at 1024, and **all of `#lesson-help` and `#lesson-action`** on a phone — the guided start's only control, unpressable while a rider stood. | Its `max-height` has a third term that stops it at the strip's bottom. 520×**476** on a Chromebook: about 62px less conversation, in a panel that already scrolled. |
| The phone: every panel inside the strip | The strip is `top:8px` and as tall as its words; `#call-menu` sat at 104, `#encounter` at 96, both placement panels at 56 — all three fixed numbers, all three inside it. `#site-choose` was drawn **entirely behind the strip**, so its words could not be read at all, and the strip covered `#survey-choose`'s own **"Not now"**: a panel whose one button a student could not press. | All four take their top from `--lesson-room`. `#site-choose` is 374×240 below the strip, with "Set the house here" on it and the server's description of the ground in it. |

Evidence: `docs/evidence/screen-overlap.json`, `-1024.json`, `-390.json` (the `fourPanels` section),
`docs/evidence/panels-browser.json`, `docs/evidence/panels-overlap-injections.json`, and the screenshots
`test-results/panels-*.png`, which were looked at by eye before any number here was believed.

#### 12.12.2 Two things that are the owner's to decide, not mine

**Both decided by the owner, 2026-09-22, and built — see §12.13.** The meeting: *"The bar steps aside."* The placement
panels: *"The column folds to faces."* What follows is the arithmetic the choice was made over, kept as it was.

Both are recorded with arithmetic rather than settled, because settling either one means giving something up.

- **The meeting and the ability bar want the same pixels.** `#encounter` is 520 wide and runs straight across the bar,
  **520×48px** of it at 1366. Fourteen controls are wholly covered while it stands and **thirteen of them are its own
  doing**: eight icons of the main person's work — *Go to a shop in town*, *Make furniture*, *Buy furniture*, *Fell
  trees*, *Fetch logs*, *Hunt on our land*, *Take small game*, *Fish the creek* — and the five controls of the docked
  person card underneath it, including the "Listen to…" button the meeting was opened from. At 1024 it is **520×42px**
  and **twenty-two**, because there the meeting reaches the family's column as well (**64×390px** of it). It is not a
  placement that can be nudged: at 1366×768 the family's column (316px), a 520px meeting and the 544px strip come to
  **1380px of a 1366px screen**, and a 476px meeting standing on a bottom margin of 64px against a bar whose top is at
  y=616 leaves nowhere to go. The ways out are all decisions: a shorter meeting that scrolls sooner, a bar that hides
  itself while a rider is talking, or the §12.11 answer — let it cover them, dim what it covers and say so in words. The
  last is the precedent, and the dim is why "Choose a house" is allowed to cover the whole column.
- **The two placement panels and the family's column want the same pixels.** `#site-choose` is 384×220 and
  `#survey-choose` 384×159, both at `left:12px; top:64px`, and each shares **304px of width and its whole height** with
  the column at 1366 and at 1024. The site panel covers **ten** controls of it outright — "Hide names", and the father's
  and mother's whole rows: name, star, auto, idle and the "!" that says somebody needs the student — and the stake panel
  covers "Plan a house". These two
  are the pair §12.11 **deliberately excluded from the dim**, because dimming the map would cover the very thing the
  student has just been told to tap, so the §12.11 answer is not available to them. Moving them right is available at
  1366 (316 + 384 + 544 = 1244 of 1366) and **not** at 1024 (304 + 384 + 544 = 1232 of 1024), where they would land on
  the strip instead — which is the fault this section just repaired. A rule that holds at one width and not at the next
  is not a rule.

#### 12.12.3 Recorded, phone only

- **The ability bar's bottom padding takes clicks meant for the map's own buttons.** At 390 the bar drops 30px and pads
  30px back so a lesson's names stay inside the box that scrolls (§12.11), and that padding lies over `Journal`, `Land`,
  `Gonzales`, `Béxar`, `+` and `−`: **three of five points each, centre included**. It is not cosmetic — a `force` click
  on "Land" in the first turn of this study's own instrument was swallowed by the bar and the camera never moved, which
  is how it was found. The classroom is 1366×768, so it is recorded rather than chased, and the instrument sends its
  camera presses to the element rather than to the pixel and says so.
- The docked person card and the meeting overlap heavily at 390 (374×239px). Neither covers the other's own controls.

#### 12.12.4 Gates

`npm run test:panels` is **9 checks** — three at each of three sizes — over four panels reached in a real state: that
each is really drawn, big enough to be a panel, carries a control a student could press and words the server put in it;
that each fits the screen and has nothing over its own controls; and that none of them shares a pixel with the guided
start or covers a word of it. `docs/evidence/panels-overlap-injections.json` is **5 of 5 caught, each by the check
written for it**: the three faults put back one at a time, and two that make a panel *vacuous* rather than wrong — a
panel never unhidden, and a panel drawn with its one button never shown. Those last two matter most here, because reading
an empty panel as clean is the mistake this whole section exists to stop repeating. `npm test` is **879** and is
untouched: nothing here changes a rule of the world.

#### 12.12.5 What is not proved

- **Same computer only.** Headless Chrome, a local classroom server, one browser. No LAN, no Chromebook, no touch screen
  and no classroom.
- **One family, one seed, one lesson step per panel.** `ceiling:` the cabin is put up and the guided start's step is set
  in process for the stake, the way `scripts/family-commands-browser-proof.mjs` hands over a housed class, because
  raising a house takes an afternoon of the world. What the panel *says* is still the server's, every word of it. The
  steps between arriving and the stake are not walked, and neither is a family of one parent or a name long enough to
  wrap a row.
- ~~**The two contested pairs above are measured, not fixed.**~~ Decided and built 2026-09-22 (§12.13). What is still
  open is the meeting over the family's column — the whole of it on a phone, 8px of it at 1024 — which nobody has chosen.
- **A class past the guided start is unchanged, by arithmetic and not by a check.** `--lesson-room` is *removed* when
  there is no lesson, so the meeting's third `max-height` term falls back to `100vh - 82px` — 686px on a Chromebook,
  which `min()` never picks over 70vh — and the three phone rules are inside `body[data-lesson=true]`. Nothing here
  measures that state, because the lesson is on for all ten of a class's first steps and that is where these panels are
  met.
- **No claim ID was needed.** Nothing here invents or changes anything historical or fictional; it is only where things
  are drawn. `FIC-GONZ-270`–`279` were set aside for this work and none was spent.

### 12.13 The bar steps aside, and the column folds to faces — owner 2026-09-22

The owner chose between §12.12.2's ways out by multiple choice:

- **The meeting:** *"The bar steps aside — While a rider is talking, the ability bar is not drawn. Answering the rider is
  the whole of what that moment is for, and the bar comes back the instant the meeting closes."*
- **The placement panels:** *"The column folds to faces — While you are choosing a place, the family column collapses to
  its narrow strip of portraits — a state that already exists as 'Hide names' — and opens again afterwards."*

**As built** (`renderScreenMoments` in `public/app.js`, the last rules of `public/style.css`). Both are read off the
panels themselves, like the §12.11 dim, so no route in can forget them — and one nearly did: `openNeed`, the panel's own
"!", opens the meeting by calling `renderEncounter` directly and never reaches the render that sets the dim, so the flag
is set inside `renderEncounter`.

- `body[data-meeting=true]` hides the focused row's `.panel-icons`. **The selector is the whole of the focused row's**,
  because the rule as first written — `body[data-meeting=true] .panel-icons` — loses on specificity to the rule that
  places the bar: the flag was set, the bar stayed, and only the measurement showed it. That mistake is the second
  injection in the record below.
- `body[data-placing=true]` is raised while `#site-choose` or `#survey-choose` is open. On the change — never on every
  draw, so a student who presses Show names mid-placement is not folded again at the next tick — the column is folded
  with the very function Hide names uses, so the button says Show names while it lasts. Afterwards the student's own
  remembered choice is restored, not "open".
- The panel then stands **beside the faces**, at the folded strip's own measured corner (`--place-left`, `--place-top`),
  and **below the guided start's strip** wherever the strip reaches lower than the faces begin. §12.12.2's objection to
  moving these panels right was arithmetic about a **316px** column: folded, the strip is **94px** at 1366 and the panel
  fits beside it; at 1024 the strip wraps deep enough that the panel is put under it, which the first turn of this did
  not do and `test:panels` refused — 26×51px inside the strip.

**Measured** (`docs/evidence/panels-browser.json`, same computer): the meeting shares **nothing** with the bar at all
three sizes, where it shared 520×48px and 520×42px. The site and stake panels share **nothing** with the faces or the
fold button at any size, where they shared 304px of the column's width. `#hud-left`'s own box still reads 150px of
overlap at 1366 and that is right: its width is its longest status line, and what is under the panel there is empty.
The gate measures the faces themselves (`#family-rows`, `#family-collapse`), not `#family-panel` — which on a phone is a
full-width flex box and read 268px of empty box as covered.

**Gates.** `npm run test:panels` is **15 checks** now: the two moments are asserted at each size, each with its other
half — that the bar **is back, drawn and of real size** once the meeting shuts (a hidden bar and a bar that was never
there both have no box, so the absence alone proves nothing), and that the column is folded during the stake **and open
again** after "Not now". [panels-injections.json](evidence/panels-injections.json) records seven regressions
put back one at a time. One check was corrected on its first run: it counted the family's own parts overlapping each
other — the "!" on a portrait's corner, a round badge's corner points landing on the map, under all four panels alike —
as the placement panel covering them. It now counts by what is on top.

**Not proved.** Same computer only. The fold is shown opening again after "Not now", not after a house site is really
set. The meeting over the family's column — the whole column on a phone — is still open and nobody has chosen it. (On a
desktop it is closed since 2026-09-28: the meeting stands down the right, §21.)

### 12.14 The column folds to faces while a fight is watched (2026-10-27)

The owner, 2026-10-27: *"it was kind of hard to see the battles."* While a student's Watch has the camera (docs/BATTLES.md §17.2) the
column folds to its faces with the same function as Hide names and §12.13's placing, and the card beside the man in the fight, his
bar, a tip and a land chooser are put away (`body[data-film=student]`, public/app.js `screenForFilm`). The student's own Hide names
choice is put back when the film lets go (a pan, a zoom, Follow, Esc, or the fight over). The fight's Watch card is never folded away
under *Open messages* by a person's card (`cardCrowding`), which had left a tip saying *Press "Watch"* with no Watch to press. Proof:
`npm run test:battle-cinema`.

## 13. The family-creation wizard as a thing on a screen — 2026-09-21

§12.11 asked what was drawn over what on the screen a student plays the *game* on. It stopped at the curtain. This is the
same question asked of the five steps in front of it — the title, the die, the family's last name, everybody's first
names, each parent's looks — and of the wagon that follows them, which is the first thing a finger in that classroom ever
meets. The order of the five steps is the owner's and is unchanged; nothing here is about what the wizard says or asks.

`scripts/creation-overlap-study.mjs` (`npm run study:creation`) reports what it finds; `scripts/creation-browser-proof.mjs`
(`npm run test:creation`) refuses to pass when it finds a fault. Both read from one instrument,
`scripts/support/creation-geometry.mjs`, so the numbers in the evidence and the numbers the gate holds to are the same
numbers. The family is rolled from a seed whose first household rolls a **twenty** — two parents and eight children, the
largest family the die makes — because the naming card is the one part of the wizard whose height is the family's. *Since
the owner's roll of 2026-09-22 ([FAMILY_CREATION.md](FAMILY_CREATION.md) §2) the same seed's twenty is two parents and
eighteen children, and `npm run test:creation` passed with all twenty boxes on the card.*

> **Amended 2026-09-22 — where the column stops.** A family of twenty fills the column to its foot, and the foot was 150px
> up, set for the bar of 48px pictures; the bar of 98px tiles (the usability pass of 2026-09-21) reaches about 195px, 235px
> under a lesson, and the youngest children's portraits were under the father's work (`npm run test:family-panel` with its
> seed now rolling fourteen, and `npm run test:family-twenty`). On a screen wider than 760px the column now stops at 200px,
> 240px while a lesson is showing (`public/style.css`, `ceiling:`). A phone was already clear.

### 13.1 What was measured, and what was wrong

At 1366×768, 1024×768 and 390×844, every step. **Nothing was covered and nothing was off the screen at any size** — the
one thing that was already right. Five things were not:

| What | Measured | Now |
| --- | --- | --- |
| The world behind the curtain was never sealed | Tab walked off **every** step onto `#world-map` and, from the last name onwards, **89** controls of a world the student cannot even see. `#surname`, `#names` and `#looks` each told a screen reader `aria-modal="true"`, and it was not true. | Everything of `.map-stage` that is not one of the wizard's own cards is `inert` while the curtain is up. **0** reachable at every step and every size. |
| Focus never arrived on a step's card | The die **disables its own button while it tumbles**, and a browser blurs a control it has just disabled: focus landed on nothing, with no way back but Tab from the top of the document. A screen reader was never given the step's heading. | The card takes focus when its step arrives, and is given it back whenever focus falls to nothing. Measured on the card at every step but the join form. |
| Targets under a finger | The last name's box **37px**, the naming card's boxes **36px**, Continue **43px**, the wagon's `+` and `−` **32px**, its stock rows **20px**. 22 targets under 44px at 1366×768. | **0** under 44px at all three sizes. |
| Two targets a finger cannot tell apart | The looks options **6px** apart; the wagon's two stock rows **4px**. | 8px everywhere. |
| The button that ends a step, below its own fold | **Done packing** sat **771px** down the wagon's list — a student had to scroll the whole load to find it. Continue was **137px** past the fold at a phone's height with a family of ten, and raising every box to 44px would have pushed it past on a Chromebook too. | `#names`, `#looks` and `#wagon-load` are a scrolling list with a **footer**: the button and the line that announces a refusal are outside what scrolls. Every step's button is on its card as the card opens, at every size. |

A **sticky** button was tried before the footer and is worth recording as a wrong answer: it sat on top of the last
child's name box, which is the fault it was meant to cure.

### 13.2 The instrument, and the ways it lied first

- **A hidden control has a box of zero size.** It overlaps nothing, is never off the screen and is never too small, so a
  card whose controls are all invisible reads as perfectly clean. Two guards: every stage asserts its own card is really
  drawn and big enough to be one (`real`), and every step names the smallest number of controls a student must be able to
  press. The seventh injection makes the looks options invisible, and it is the control count that catches it.
- **A `position:fixed` box is not clipped by an ancestor that scrolls**, so a naive ancestor walk reports clipping that
  does not happen. `clipBoxOf` stops its walk at the first `position:fixed` box for exactly that reason.
- A third, found by running it: **a control scrolled out of a box that scrolls is reachable, not covered.** The first run
  called 24 controls of the wagon covered or off the screen, and every one of them was the list simply scrolling. Points
  past the edge of the card, or of the list on it, are not sampled at all now. Every number here was checked against
  screenshots looked at by eye before any of it was believed (`test-results/creation-*.png`).

### 13.3 Gates

`npm run test:creation` is **4 checks** over **24 step-and-size measurements** (eight steps × three sizes), each holding
ten rules. Evidence `docs/evidence/creation-browser.json`; the study's own record is
`docs/evidence/creation-overlap.json`, `-1024.json` and `-390.json`. `docs/evidence/creation-overlap-injections.json` is
**7 of 7 caught, each by the check written for it** — and three of them first read as caught-by-another-check for a
reason worth keeping: the harness's failure-sentence pattern was greedy, so an assertion whose own sentence contained a
colon was recorded by whatever followed its *last* colon. `scripts/screen-overlap-injections.mjs` had the same latent
read and is fixed with it. `npm test` is **869**.

### 13.4 What is not proved

- **Same computer only.** No LAN and no district claim, and no classroom has met any of this.
- **No real assistive technology was run.** What is proved is that each card carries a heading that names it, carries a
  line with `role="alert"`, takes focus when its step arrives, and that Tab cannot leave it. NVDA, JAWS and ChromeVox
  have not been near it.
- **The join form is not focused on arrival**, at any size. It is the only step where focus starts on the page itself.
  The whole page at that moment *is* the form and its first box is the first thing Tab reaches, so it is recorded rather
  than chased.
- **The wagon is not focused when it opens by itself.** Pressing "Repack the wagon" focuses it; the wagon that comes up
  on its own after the curtain does not, so a student on a keyboard tabs past the map to reach it. It is a panel of the
  world rather than a card of the wizard, and it is left to whoever next opens `docs/SETTLING_IN.md`.
- **No claim ID was needed.** Nothing here invents or changes anything historical or fictional; it is only where things
  are drawn. `FIC-GONZ-250`–`259` and `HIST-TEX-350`–`359` were set aside for this work and none was spent.
- `ceiling:` the study walks the wizard once per size with one family. A family of one parent and no children — the other
  end of the die — is never measured, and neither is a name long enough to wrap a row.

### 13.5 Three gates that were already broken, and are not mine

Found while running the proofs around this work, and **checked against the tree before it** — each fails identically at
`4f96879`:

- `npm run test:family-panel`: *"the middle of a phone screen is not the map: DIV"*.
- `npm run test:family-commands`: *"only 2 people could be given work; this seed was chosen for a large family"*.
- `npm run test:furniture`: times out clicking `.panel-focus[data-focus="hh-1-elena"]`.

**All three repaired, 2026-09-21 — and in all three the proof was wrong, not the game.** §13.6 below has each one.

Two more had the same cause and **were** repaired here, because they are the family's own gates: `npm run test:looks`
and `npm run test:family` both clicked **Journal** through the dim that §12.11 put behind a covering panel, and Chrome
refuses a click through it — which is the dim working. Both put the wagon away first now; **8 checks** and **13**.
Eleven other proofs click `#journal-toggle` (`army`, `art`, `browser`, `farm`, `furniture`, `hunt`, `relay` ×3,
`trade-animation`, `travel`) and were not run here; any of them that reaches that line with the wagon open has the same
fault waiting.

### 13.6 Those three gates repaired, and a fourth — 2026-09-21

Each of the four was asked the same question first: **is the proof wrong, or is the game?** In all four the game was
right and the proof was measuring a rule the owner had already replaced, or a screen that had already moved under it.
Nothing in `sim/` or `public/` was changed for any of them. `npm test` **879**, unmoved, because nothing they touch is
in the suite.

- **`test:furniture` — the title curtain.** The proof joined and pressed straight at the family panel. Since
  2026-09-17 the title screen comes first, and `#creation-scene` — the canvas behind **Begin** — takes every click while
  it stands. The panel is drawn under it and reads to Chrome as *visible*, so the failure was a sixty-second timeout on
  a button nobody could have pressed. Every other proof walks `meetFamily`; this one never did. It does now, puts the
  wagon away as `test:looks` learned to, and **says out loud that no lesson stands on a family settled before the
  lesson existed** — so a gate can never be mistaken for a missing icon here. **5 checks.**

- **`test:family-commands` — §11 measured through the guided beginning.** "Only 2 people could be given work" was not a
  small family. The class is one whose cabins stand, and the family was still *arriving*, so `sim/lesson.mjs` started it
  at **arrive**; the first order finished **order**; **house** was already done because the cabin stands, so the family
  landed on **survey**, whose one allowed work wants a place chosen on the map — which this section deliberately never
  does. Every later press was refused in the lesson's own words: *"Not yet - first, stake out ten acres."* The game did
  exactly what [LESSON.md](LESSON.md) says. §11 is about the run of a farm a student already has, which is the state
  every student reaches, so the class is `taught` now (`tests/support/settled.mjs`, written for this) and the section
  **asserts that no lesson stands** before it counts. **23 checks; 7 of 10 people set to work.**
  *A real student is not caught by this:* in a real class the house does **not** stand on arrival, so the step after
  **order** is **house**, whose own sentence is "Set more than one of them to it and it goes faster". The whole family
  can be put to work there. Only a class with cabins raised before the wagons came in — which is a test world and not a
  game — skips over it.

- **`test:family-panel` — one point that stopped being over the map.** §7 says the panel on a phone "takes no more than
  the left portrait column and one row, so the map stays visible", and that was read at a **single point**, 60% across
  and 55% down. §12.11 gave a phone the guided start's strip across the top and started the column below it by the
  strip's own height (`--lesson-room`): the column moved down 220px and the one open row — which §7 allows — landed
  under the probe. The panel was taking **7.5%** of the screen the whole time. Where the column sits was never the rule.
  It is read on a **grid of 288 points** now: every point a *row* holds outside the column of faces must be inside the
  one open row, and below the strip the map must be the top thing at more than two fifths of what is left (it is at
  **57%**). The work bar and **Hide names** are counted rather than judged — they are §12's and the overlap study's.
  **14 checks.**
  Proven by injection, which is the only reason a bigger instrument is worth anything:
  `scripts/family-panel-phone-injections.mjs`, [evidence](evidence/family-panel-phone-injections.json) — **3 of 3
  caught, each by the check written for it**: every row opening at once (caught by `openRows`), a folded row drawing its
  face out over the map (by `strays`, with `openRows` still 1), and the work bar keeping desktop-sized icons and
  wrapping up the map — the fault §12 fixed on 2026-09-21 — (by the map's share, 18% against a floor of 40%).

- **`test:road` — two faults, neither the road's.** Reported failing "at a bog", and it was **two** things.
  (1) The proof waited **sixty seconds** for the wagon to stick. Stepped in process it sticks 35 ticks out — 52 seconds
  at a tick every second and a half — and *served to a browser it took 154*, because the bog is rolled once a day
  against the weather where the family actually is, so a student who spends a few ticks filling in the flee form is a
  different number of days along when each rain day comes. Which day it sticks on moves with how long somebody takes to
  press Confirm, **by whole days**. The wait is the ten minutes the pursuit below it already allowed, it watches the
  server's own world, and the flight is in the message instead of a bare `waitForFunction` timeout that said nothing.
  (2) Past the bog it pressed **Hunt from the camp** on a row that is not the main person's — §12 again, and this proof
  was not one of the ten given `asMain` on 2026-09-21. It chooses the hunter first now and puts the star back after,
  because the road's "!" is raised on the main person and the warning at San Felipe is pressed on them. **7 checks.**
  **The simulation was never at fault**: `stepWorld` bogs this family on a rain day exactly as
  [ROAD_EAST.md](ROAD_EAST.md) describes, every time it is asked.

### 13.5 What the merge of the two wizard passes cost, 2026-09-21

Both wizard passes were right on their own branch and wrong together, which is the whole reason they were merged by hand:

- **The looks card's last row of choices ended 2.7px above Done.** A 66×88 picture button with the end-of-step button
  directly under it is a mis-tap on a touchscreen. The card now keeps 14px under its list and the list 6px of its own.
- **The ability bar ran straight across "Done packing".** The bar is fixed to the bottom middle at `z-index:9`; the wagon
  panel was at 8, so the bar won, and its icons — which belong to a person nobody can give work to until the class starts —
  sat over the button that ends the step. The wagon step is above the bar now.
- **And the geometry instrument had a third trap in it.** A control clipped at the fold of a list that scrolls keeps its
  whole layout box, so a gap measured from it is a gap to a part of a button nobody can see or press. That is what the
  2.7px above was first read as, and no amount of margin moved the number, because the margin was never what the number
  was about. Gaps are cut to the clipping ancestor before they are measured. The two traps the instrument's author had
  already found and written down are (a) a hidden card has a box of zero size and reads as clean, and (b) a `position:
  fixed` box is not clipped by an ancestor that scrolls.

---

## 14. A person who can do nothing says why — owner 2026-09-21, built the same day

The owner, after playing:

> "When I switch characters, the action bar at the bottom should switch to that person's bar. It shouldn't (unless there's
> a good reason) stop another character from doing their action… This philosophy should be followed logically and
> dynamically throughout the experience of the game."

Asked what an empty bar should show, they chose, by multiple choice, **one line saying why, in the person's own terms** —
their example, *"Docia is under two; she is carried."* They rejected a row of greyed icons and they rejected leaving it
blank.

This is the `ceiling:` written into `public/style.css` on 2026-09-21 paid on the first day a class asked for it:

> the one-line reason a whole row is refused (`rowReason`, §7) lives inside the icon group, so a child under ten now
> shows a face and a name and no reason… The way out is a line of its own in `.panel-body`, if a class asks why a child
> has nothing.

### 14.1 Where the line goes

| Whose row | Where the line is | Why there |
| --- | --- | --- |
| The **main person** | in the bar at the bottom middle of the screen, in place of the icons (`.panel-reason`) | their icon group *is* the bar (§12.2); that is where a student is looking when they switch to somebody and nothing appears |
| **Everybody else** | on their own row, under their name (`.panel-why`) | their icon group is not drawn at all, so the row is the only place they have |

It is never in both at once: the main person's row stays quiet while the bar carries it.

### 14.2 The page writes none of the sentences

Every line is the server's own refusal, word for word — `tooYoungWhy` (`sim/family.mjs`), `servingWhy`
(`sim/winter.mjs`), and the per-chore `why` from `choreAvailability` (`sim/chores.mjs`). The page's only judgement is
**which** of them is the reason about *this person* rather than about a field or a hoe, and that is the one the server
put on **every** piece of work it offered them. `rowReason(icons, { offered, entity })` in `public/family-panel.js`:

1. Anything on the bar still open → **no line**. The icons are shown as they always were.
2. Otherwise, the reason shared by **every** work icon, if they share one.
3. With no work icons at all (somebody serving, whose row is one *Send for them*), the reason shared by every icon.
4. With no icons at all — the row `panelActions` empties, which is only somebody **dead or captured** — the reason the
   server sent with the work it refused them, read from `world.work[id]`.

The one refusal the server deliberately sends only once — the land hunt's, which rides on the timber hunt
(`sim/chores.mjs` `choresFor`) — is put back by `whyOf` before any of this, in the same place the icons read it, so the
row's line and the icon a student hovers can never disagree.

### 14.3 Every situation that leaves a bar empty, and the line it now shows

Found by sweeping a played class person by person and tick by tick, not by listing them from memory.

| Situation | The line comes from | What it reads |
| --- | --- | --- |
| A child under ten | `tooYoungWhy` | *"Simeon Proofwright is too young to be sent."* |
| An infant | `tooYoungWhy` — the same rule, not a second one | *"Delia Proofwright is too young to be sent."* |
| Dead, or captured | `choreAvailability` | *"Ezra has died."*, *"Ezra has been taken prisoner."* (2026-12-31; *"This person cannot work."* until then) |
| On the road anywhere | the page's own word since 2026-09-22 (§14.7) | *"Travelling"* |
| Away, carried faster than a student can follow (`sim/sight.mjs`) | `choreAvailability` | *"…is away on the road to Gonzales, about 12 miles off, and should be back…"* |
| Shut in the Alamo, or ridden for it | the serving row's own sentence (`panelActions`) | *"…is shut in the Alamo."* |
| Serving, and marching with the camp (`sim/houston.mjs` `followCamp`) | the camp's work, refused for the road | *"…is on the road."* |

Three situations named when this was asked for turn out **not** to leave a bar empty, and are left alone:

- **Serving in a garrison or with the army, at rest.** Their row has *Send for them*, which is open, so there is a bar.
- **Sick.** Sickness refuses no work at all (`sim/routines.mjs` sets the condition and nothing else); a sick person's bar
  is full, and the family panel is not where a sickness is read.
- **A family that has fled east.** Everybody old enough has the road's own chores (`sim/road.mjs`); only the children
  under ten go quiet, with the line they always have.

### 14.4 What is not said, and why

`ceiling:` **a row refused for several different reasons keeps its line of dimmed pictures.** One line cannot say two
things. The case that deals it is a family halted on the road east: the work at home is refused because the person is on
the road, the work on the road because the wagon is fast in the mud, and choosing between those two would be the page
deciding which of the server's sentences is truer. That row is not an *empty* bar — it is a full one, each icon carrying
its own reason on hover, which is where every refusal in this game is read.

The dead and the captured shared one sentence that did not name them until 2026-12-31. The server's own wording now names the
person and what became of them.

`ceiling:` **on a phone the line follows the body it lives in**, so only the opened row shows it
(`.panel-row:not([data-expanded=true]) .panel-body`). The screen this was built for is 1366x768.

### 14.5 The one thing that had to be told apart

The guided start **shuts** icons and the server **refuses** them, and on a screen those look the same. They are not the
same situation and must not get the same sentence. `sim/lesson.mjs` refuses in `applyAction` and leaves `world.work`
alone, so a step that shuts the whole bar leaves every icon `can: true` — and rule 1 above sends the line back null. A
student mid-lesson reads the step's own words on the icons and is never told there is nothing for that person to do,
while a child under ten **in the same tick** still gets their own line, because the server really did refuse them. Held
by *a bar the guided start has shut is not a person with nothing to do* in `tests/panel-silence.test.mjs` and by four
checks in the browser proof.

### 14.6 Gates

| Gate | What it means |
| --- | --- |
| The sentence is the server's | Every line shown is found word for word among the refusals the server sent for that person; swept over a played day. |
| A bar with anything open says nothing | Somebody at work keeps their glowing icon and their way to call it off — the one case where a whole bar really does share one reason. |
| A shut lesson bar is not an empty bar | With a step shutting everything the icons stay and no line appears, and a child the server refused still gets theirs in the same tick. |
| The main person's line is in the bar | And their own row stays quiet, so it is never said twice. |
| A row with no icons still speaks | Somebody dead or captured is read from `world.work`, not from icons they do not have. |

`npm test` (`tests/panel-silence.test.mjs`, ten tests); `node scripts/panel-silence-injections.mjs` — **8 of 8 caught**,
[docs/evidence/panel-silence-injections.json](evidence/panel-silence-injections.json); `npm run test:panel-silence` —
**39 checks** at 1366x768, [docs/evidence/panel-silence-screen.json](evidence/panel-silence-screen.json); and
`node scripts/panel-silence-browser-proof.mjs --inject` — **3 of 3 caught**,
[docs/evidence/panel-silence-screen-injections.json](evidence/panel-silence-screen-injections.json).
Claims `FIC-GONZ-310` to `-312`.


### 14.7 Travelling — owner 2026-09-22

> "their icon should say 'Travelling' next to it."

Said of somebody walking to Gonzales while the owner was watching the map, and it belongs here rather than anywhere new:
**it goes where §14.1 puts a line, and by §14.1's rule.** In the bar for the main person; on the row, under the name
(`.panel-why`), for everybody else; never in both at once. `travellingLine(entity)` in `public/family-panel.js` decides
it, and it is read beside `rowReason` in `public/app.js`.

Two things are different from a refusal, and both are on purpose.

- **It stands beside the icons when there are icons.** Somebody walking out to a chore is on a journey *and* can still be
  called off while they walk, so their bar keeps its pictures and the word joins them at the end
  (`.panel-travelling`, a `.panel-reason` that does not replace anything). That is the owner's "next to it". When the bar
  is empty anyway — the main person sent to Gonzales, who can be given no order at all until they get there — the word is
  the whole bar, which is what the browser proof's screenshot shows.
- **It is the page's own word, and §14.2 still holds.** §14.2 is about *why somebody may not be given an order*, and every
  one of those lines is still the server's, word for word. This says what they are **doing**, which the row has always said
  in the page's own terms — the glowing icon (`activeKey`) has never been a sentence from the server either. It replaces
  the server's *"Barnabas Proofwright is on the road."* on a row a student can see moving on the map anyway.

**Somebody carried out of sight is not this.** A traveller the class's clock is moving faster than a student may follow
(`travel.away`, `sim/sight.mjs`, docs/MAP_ACCURACY.md §12) keeps the server's fuller sentence — where they went, how far
off, and when they should be there — because that is all their family has of them, and "Travelling" would throw it away.

It reads correctly with the guided start (a step that shuts the bar leaves every icon `can: true`, so the word joins the
shut icons rather than replacing them) and with the ability bar (the word is laid out as one more item in the same flex
row, centred with them, and never a button).

`ceiling:` somebody held on a bank while the water is up (`waitUntil`) or reined in to speak to a rider (`halted`) is
standing still and still says Travelling. Their card says which; a second word on the row would be a second thing to read.

Held by `tests/family-panel.test.mjs` and by `npm run test:travel-drawn`, which reads the row on every painted frame of a
whole journey.

## 15. How they will go, asked before anybody leaves — owner 2026-09-24

> "when sending someone to travel, the game should ask how they'll travel."
>
> — the owner, 2026-09-24

**Status: built the same day** (`sim/going.mjs`, `public/going.js`; [tests](../tests/going.test.mjs),
[page tests](../tests/going-page.test.mjs), [injections](evidence/going-injections.json) 11 of 11 caught,
[browser](evidence/going-browser.json)). It **replaces** §4's *Going by* on the person's card (2026-09-16: a way pressed once,
remembered per person in the page and sent with the next journey), which is gone: one question, one place. No save version.

- **Which orders ask.** Every order that puts somebody on a road off the family's land: *Travel to Gonzales*, *Return home*
  from away, *Go there* to a neighbour's homestead (`travel`); the answers to a call that go somewhere — carrying food to
  Gonzales (`help`), going to see (`go-see`), the march upriver (`go-upriver`), a settlement's call (`turn-out`), from
  the card or the call's one menu (§11.2), which asks each person it sends in turn; and every work with a road in it
  (`sim/chores.mjs` `makesJourney`, sent to the page as `journey: true` on the chore catalogue): hunt in the timber, make
  or buy furniture, fetch logs, the winter's enlisting, joining and voting, Houston's army. **Not asked**: the four short
  works and the hunt on the family's own land (they stroll out over the family's own ground and take no way of going), work
  at home, and the errand to town, whose popup already asks it with the list (`docs/TOWNS.md` §4b) and now draws **the
  same component**. Sending for somebody at the army or recalling them from service is not asked either: they come home
  on what they have with them (`modeWith`), the family's beasts being at home.
- **The chooser** (`#going`, `public/going.js` `mountGoing`). *How will Rosa go?*, the journey in the server's words
  (*"Hunt in the timber: to the timber on the Guadalupe River."*), and a card for each way, quickest first: its pace, about
  how long it takes there, what it carries — and what is carried against it (*2 loads of the 5 it carries*) or what it
  brings home of a good day (*Brings home 5 food of 14; the rest is left behind.*) — and how tiring it is. **The quickest that
  can go is marked *(quickest)* and chosen.** A way that cannot go is shut, with the server's reason on it: *"Keziah has the
  horse, on the road to the timber on the Guadalupe River."*, *"Prudence has the ox and wagon, on the road to Gonzales."*,
  *"That road crosses at the ford, and the ford is no place for a wagon."*, *"The logs come home in the wagon, so the ox and
  wagon go."* Enter sends them the way chosen; Escape sends nobody; the bar steps aside while it is open (§12.13) and the
  card is put away under it. Laid out for 1366×768 and 1024×768 (500×259 at both, measured).
- **The server decides all of it** (`GET /api/ways?entityId&order`, `sim/world.mjs` `goingFor`, `sim/going.mjs` `waysFor`):
  the ways and their facts, why one is shut (`modeAvailability`, which reads `sim/keeping.mjs` `userOf`), the quickest, and
  whether the order makes a journey from where the person stands at all (`journeyOf`; none, and the page sends it as it is).
  Fetched when the chooser opens and again when the person's ways change, never on the tick. **One command carries the way**
  (`mode`); the server checks it where the journey begins and refuses it in the holder's name if it is no longer free, and
  the chooser then says so and asks again with that way shut.
- **The one rule for an order with no way** (`orderMode`, `quickestWay`): the quickest that can go — the horse, then on foot,
  then the ox and wagon, by the same function the chooser's *quickest* is. It is what a **family nobody plays** sends (its
  director gives no way: `sim/neighbours.mjs` `ride` is plain `attempt` now, and its old "the horse, else walk" is the same
  answer), what a **person on auto** takes when they repeat an order (`sim/auto.mjs`, chosen again each time, so a hunter on
  auto whose horse is out walks rather than waiting for it), and what a command older than the question gets. Until today an
  order with none walked. Tests that are *about* walking now say `mode: 'foot'`.
- **The icon's note** for a hunt says what a good trip gives (*"A good trip gives about 14 food; what comes home depends on how
  they go."*); what each way brings home of it is the chooser's.
- **Open for the owner.** ~~(1) A journey with **one** possible way — no horse owned, the wagon out, logs that come home in the
  wagon — still shows the chooser with that way chosen, so the student learns the question; Enter sends it. Skipping it then
  is one line (`goingFor` knows it).~~ **Decided 2026-09-25, below.** (2) Auto chooses the quickest each time (kept by §16, 2026-09-25), not the way the
  student last chose. (3) The errand's popup keeps the ways under its list rather than as a second step.
- **A journey with one way is not asked — owner, 2026-09-25.** *"When a journey has only one possible way, skip the 'how will
  they go?' chooser."* Only a real choice is asked: two or more ways that can go. With exactly one - both horses and the wagon
  out, logs that come home in the wagon, a family with no horse - the server says so (`goingFor` → `oneWay`, only when nothing
  shuts the order) and the page sends the order straight away **with that way** (public/going.js `skipsTheChooser`): no
  chooser is drawn, the bar never steps aside. **The command still carries the mode**, and the server still checks it where the
  journey begins; if it refuses it (somebody took the last way meanwhile), the chooser is drawn with the refusal, and is never
  skipped again for that order. **None that can go is still asked**, so the refusal is read on the chooser as before. The
  errand's popup is unchanged: its ways sit under its list and are not a second step. Built the same day
  ([tests](../tests/wagons.test.mjs), [injections](evidence/wagons-injections.json) - "always ask" on the server and on the page
  each fail their test; [browser](evidence/going-browser.json): the fourth person, with the horse and the wagon both out, is
  sent to make furniture on foot at once).
- **More than one wagon** (owner, 2026-09-25, [SETTLING_IN.md](SETTLING_IN.md) §4a, [TOWNS.md](TOWNS.md) §4f). A family of nine or
  more, or one that bought a wagon, is offered its second wagon on every chooser while the first is out; the way is shut only
  when every wagon or every ox is out, in all their names (*"Ezra and Charity have both oxen and wagons."*).
- **More than one horse or ox** (owner, 2026-09-24, [TOWNS.md](TOWNS.md) §4d). A family that bought a second horse is offered it
  on every chooser while the first is out; a way is shut only when every animal of its kind is out, and says so in all their
  names (*"Alvin and Mateo have both horses."*). On the errand, a way's card also says what comes home on the hoof and, for an ox
  or a drove, the time home at an ox's pace (`leads`, sim/going.mjs).

## 16. Auto keeps at one task, and works about the place while it waits — owner 2026-09-25

> "the autoplay feature on characters (the little green circle) isn't quite visible enough and should glow more when active.
> if it's on, the character should perform that task on repeat, and if it can't, then it should work around the house until
> that task becomes available again. i'm thinking that i could put a character on planting autoplay, and another one on
> harvest. then they'd naturally keep going until i turned off autoplay for them."
>
> — the owner, 2026-09-25

**Status: built the same day** (`sim/auto.mjs`; [tests](../tests/auto-repeat.test.mjs), [injections](evidence/auto-injections.json),
[browser](evidence/auto-browser.json)). It amends §11.7's *repeat* (hunting only) and its switch. No save version.

**What auto did before.** One switch per person (`entity.auto`). A person on auto answered every question at once, as a family
nobody plays answers (the shot, the army, Travis, the wagon east) - that is unchanged. And it repeated **only a hunt**: the hunt
last given from the panel was remembered (`entity.order`) and taken up again the tick the hunter was home and free, if there was
powder; any refusal was written down once and tried again next tick, **with the hunter standing about meanwhile**. Nothing else
repeated. The repeat called the work directly, so **it walked round the guided start**: a hunt given on the step that allows any
work went on through every step after it (found by the browser proof, which stopped hunting once this was fixed).

**The rule now.**

- **One task.** A person remembers the last work at home the student gave them that can be repeated (`REPEATED`): *plant the
  field*, *bring in the crop*, the two hunts, small game, fishing, oysters, a bee tree, riding the range, *work on the house*, the
  lane, the well and hauling logs (*amended 2026-09-28, §21: hauling is gone, and felling, clearing, fencing, the carreta, furniture
  and mending the hoe repeat too*). Each runs out by itself when there is nothing left to do. The next repeatable order replaces
  it; nothing else does. **Not repeated** (`ceiling:` in `sim/auto.mjs`): the errand to town and furniture (coin), practice at the
  mark (powder on purpose), killing a beef or a hog (the herd), survey, clearing and fencing (a plot chosen on the map each time; owner-decided, §16.1),
  felling and fetching logs (the family's timber), enlisting, joining and voting, a neighbour's raising, the road east's work and
  the children's own works. Given to somebody on auto, those are done once and the person goes back to their task.
- **Repeat after finishing.** Every tick, a person on auto who is home and free is asked whether their task can be done now -
  **the guided start's step first** (`lessonRefusal`), then whether it is offered here, then the work's own refusal
  (`choreAvailability`, which reads `userOf`: the rifle, the ox and wagon, the felling axe off the land), and for the two hunts a
  shot in the house. If it can, it begins, the way of going chosen again by the one rule (§15: the quickest that can go; not the
  way the student last chose - still the owner's open question (2)).
- **Work about the place while it cannot be done.** If it cannot, they are set to *work about the place* (`task: 'work'`, the
  everyday work of the homestead: a little food a day, `sim/routines.mjs`) and the reason is written into the family's record
  once (*"Elena is working about the place until they can bring in the crop again: The field is not ready."*). The next tick asks
  again, so the task comes back **the tick it can be done**. One exception, because it is work about the house that makes the
  task possible again: work that wants the hoe, refused because every hoe is worn out, sends them to **mend the hoe** first (one
  person at a time).
- **Given before it can be done.** The owner's picture puts somebody on the harvest at the start of a season, when nothing is
  ripe - an order that was always refused. For a person on auto it is **taken as their task** instead (`waitForTask`): the
  server offers the refused icon to press (`waits` on `world.work`, and the popup says the server's reason and *"On auto, this is
  remembered and done when it can be; until then they work about the place."*), and pressing it sends no chooser, since the way
  is chosen when it goes. By hand the same order is still refused in the server's words. Not the hunt on the family's land (its
  place is chosen on the map and refused for the place), and never past the lesson: a step's refusal is thrown before this is
  asked.
- **Two people, no deadlock.** Planting wants a bare field and the harvest a ripe one, so the planter waits while the crop grows
  and the reaper while it is bare, and the field cycles by itself: bare, planted, ripe, bare, planted. The hoe is the family's at
  home and shared (`docs/TOWNS.md` §4b), so the two never hold it from each other. For things only one person can have at a time
  - the rifle - **whoever has been waiting is asked first**, so two hunters on auto take turns rather than the one home first
  taking it straight back.
- **The exits.** **Off**: the work in hand is finished and nothing more is started; whoever was working about the place goes on
  doing it; the task is kept, so pressing the switch again takes it up. **Called away** - an errand, a call, the march, the army,
  a journey: the switch stays on, nothing is started away from home, and the task is taken up again the tick they are home and
  free. **The family on the road east**: paused the same way until it is home. **Dead or taken**: the switch goes off and the
  task is forgotten, since nobody can press it for them any more (and `set-auto` refuses them). A family whose student has gone
  is the director's (`docs/HOST_PAGE.md`): its orders are not remembered as the student's task.
- **The row says it, in the server's words** (`autoTask.says`, `autoShown`): *"Auto: plant the field, over and over."* while at
  it; *"Auto: bring in the crop. The field is not ready. Working about the place meanwhile."* while waiting; *"Auto: plant the
  field. The hoe is worn out and wants mending. Mending it first."*; *"Auto: hunt in the timber, once the work in hand is done."*;
  *"Auto: plant the field, taken up again when they are home."*; and with nothing remembered, *"Auto: nothing to repeat yet.
  Give Rosa work at home - the field, a hunt, the house - and they will keep at it."* The page writes none of it (`autoLine`).

**The switch, seen** (1). The mark was a 26-pixel winding key and nothing else; off it was a dim key on cream. Now it is the key
**and the word**, always both, so on and off are read and not only seen: off, a light pill with dark letters, *Auto*; on, solid
green with *Auto ✓*, a green ring and a glow that breathes - **green, never the gold** of the icon glowing for the work a person
is doing now, so the two are not confused. `aria-pressed` is the server's `auto`; its accessible name and tooltip say what auto is
doing (*"Rosa is on auto. Auto: plant the field, over and over. What they are asked is answered. Press to take the choices
back."*); the focus ring is every button's, drawn outside the glow; with reduced motion the glow holds still. The portrait of
somebody on auto has a green ring outside its edge (outside the gold one for the main person), which is what shows when the
column is folded to faces and on a phone. The sentence goes on a line of its own under the name, green while at it, straw while
waiting. Measured at 1366×768 and 1024×768 (`npm run test:auto`): every switch shown reads *Auto* off and *Auto ✓* on, the two on
glow green and no other does, and the grown people's names are not cut short by the wider switch. **No switch under ten** any
more: a child with works of their own had no "too young" reason on the row and so still showed a switch the server refuses them.

**Proof.** `tests/auto-repeat.test.mjs` (seven tests): the season with two people (the field bare, planted, ripe, bare, planted,
ripe, bare; three plantings and two harvests; nobody at one piece of work for 40 ticks; both working about the place whenever not
at the task); the worn hoe mended and the field taken up again; the exits (off, called away to Gonzales and home, the family
fled and home, dead); the lesson (a harvest refused on the planting step and not remembered; the field not replanted on the
selling step, in the step's words; taken up the tick the lesson is done); what repeats and what is done once, and the director's
orders not remembered; the page's words from the server and the refused harvest open to press on auto only; an old save's
remembered hunt kept as the task. `tests/auto.test.mjs` changed: the second hunter on auto waits for the rifle and gets his turn;
the held hunter works about the place. [Injections](evidence/auto-injections.json): 18 of 18 regressions caught by the test written
for it, 11 of them by that test alone (the other seven are foundational - forgetting the task, standing about - and fail the old hunt test too). Browser, same computer: `npm run test:auto` (above), and the auto, family-panel (17), panels (10), lesson (33), farm (7) and family-commands (23)
proofs re-run.

### 16.1 Clearing and fencing stay one at a time — owner decision, 2026-09-25

**Overturned by the owner, 2026-09-28** (§21): *"Apply the logic described for felling trees and building houses to the other tasks
too."* Clearing and fencing now repeat on auto - the plot given, then the next nearest the house - and so does felling, which §16 left
out as "the family's timber". What follows is the decision as it stood.

**Owner, 2026-09-25:** autoplay does **not** repeat clearing or fencing; **they stay one at a time.** A plot is staked on the map and
cleared or fenced once, by a student's choice each time; given to somebody on auto, either is done once and the person goes back to
their remembered task, exactly as built (`REPEATED` in `sim/auto.mjs` leaves out `clear-plot` and `fence-plot`). The suggestion that
stood here - *clear the next staked plot* as a small addition for a clearer on auto - was weighed and not taken. No code changed.

**Open for the owner.** (1) Auto takes the quickest way each time, not the way the student last chose (§15's open question (2),
unchanged). (2) ~~Clearing and fencing are not repeated~~ - decided, §16.1: they stay one at a time. (3) A person on auto whom the student tells to *Rest* is back at their
task (or about the place) the next tick; auto means auto, and the switch is how to stop it.

## 17. The column never goes under the bar — owner 2026-09-25 ("Fix it"), built the same day

**What was wrong.** The column stopped at a fixed `bottom:200px` (240px during the guided start), written down on 2026-09-22 for
a bar of one row of 98px tiles, with a `ceiling:` saying so. The bar has since become a compact grid of named tiles, at most two
rows (8e6ecd5), and a tile's name wraps to three or four lines ("Buy furniture from the carpenter"): measured, a two-row bar is
**186px** tall and its top stands **290px** above the foot of the screen (330px during the guided start) - at 1366x768 and at
1024x768 alike. So a full column ran 90px down under the bar at both sizes, and the auto sentences of §16 made the column
fuller. Found at 1024x768 in the auto proof's screenshots (the youngest row's foot under *Survey ten acres*).

**The rule now.**

- **The column is its own scroll region, bounded above the bar by the bar's own measured top**, less 8px - one row, two, lifted
  during the guided start or not, whatever its names make it. Measured by the page every time the panel is drawn and on a resize
  (`fitColumn` in `public/app.js`, `columnRoom` in `public/family-panel.js`), into `--column-room`, the way `--lesson-room` is.
  The column stops above the bar **wherever the bar stands across the screen** (the owner's rule of 2026-09-21, "the left
  column stops above the ability bar"), so choosing somebody with more work, whose bar is wider, cannot slide it under the column.
- **The Journal, Land and Follow buttons** are stopped above only where they stand across the column's width - at both supported
  sizes they stand clear of it to the right. **The screen's edge**: never nearer than 12px.
- **No bar drawn** - while a rider talks, or an errand or a way of going is being chosen - the column keeps the room the bar last
  had, so it does not run down under the meeting for a minute and jump back after it.
- **The main person is scrolled into view** in the column when they are chosen (by portrait, star, or the guided start's finder)
  and when the room changes; at no other time, so a student scrolling down to the youngest is not dragged back up each tick.
  Keyboard focus moves through the rows in page order as before (father, mother, children oldest first), and the browser scrolls
  a focused control into view in the column itself.
- **Tight**: when the rows do not all fit, the auto sentence (§16) goes off every row but the main person's. It is still the
  switch's tooltip and accessible name (`autoLabel` carries it), and the switch keeps *Auto ✓* and its green glow, and the portrait
  its green ring. Nothing else on a row is hidden: portrait, name, the switch, the star, *Idle*, the standing and the reason stay.
- **Found by looking at the screenshots:** the *Hide names* button was a flex item free to shrink (`min-height:0`), and in a
  column too short for its rows it shrank to a sliver under the father's row. It is `flex:none` now.

**Measured** (`npm run test:panels`, a family of twenty rolled by the server, two on auto, same computer): the column ends at
470px above the bar's top at 478px during the guided start and at 510px above 518px with the full bar, at 1366x768 and at
1024x768; five and six rows in view, every one on top at its portrait; the youngest child reached by scrolling; the last grown
child made main with the list at its top scrolled into view. With the old `bottom:200px` put back the proof fails (*"the column
ends at 568px, under the bar's top at 478px"*); with the scroll into view taken out it fails on the main person's row. `npm run test:family-twenty`'s 1366, 1440 and 1024 bar checks pass now (at 1024 they failed before, 528 over 478); its phone check at 400px fails, identically on the tree before this.

**What this does not fix, and is not proved.** A 768px-high screen gives the column five or six rows under the family's status
lines (207px) - the rest is a scroll. Names beside *Idle* and *Auto* on a 10-to-17-year-old's row are cut to a letter or two at
this width (pre-existing since the switch took its word, §16; the name box scrolls, and the portrait's tooltip names them). The
meeting over the column (§12.12) is unchanged and still the owner's. No Chromebook, no touch screen; phones (unsupported) are
untouched - there the column runs across the top and the property is removed.

## 18. A child's own bar, the little ones' lines, and a child's Auto — owner 2026-09-26, built the same day

[CHILDREN.md](CHILDREN.md) is the design; what it changes on the panel:

- **A child's bar is shown when the child's portrait is chosen.** A child under ten cannot be the main person (the server refuses
  `set-main`), and the bar at the bottom was only ever the main person's row, so **no page could show a child's own works at all**
  - the children's works of 2026-09-21 were reachable only by a proof that sent the command itself. Now choosing a child's
  portrait makes that child's row the bar (`barId` in `renderFamilyPanel`, `data-focused` on their row), and the main person stays
  main (`data-main`, the gold edge and the star, their journeys and the house) - the owner's rule of 2026-09-21: "When I switch
  characters, the action bar at the bottom should switch to that person's bar." Choosing the main person's portrait or star
  brings their bar back.
- **A line on every row for the family's little ones** (`.panel-life-line`, the server's `life`): a parent stopped by a child with
  nothing to do says so **in amber**, naming the child and what to do about it - *"Stopped to talk with Tom, who has nothing to
  do. Give Tom something to do and Mary goes back to planting."*; a child says they are going to find somebody or talking,
  dawdling, or that their automation has just gone off; a baby says it is crawling, crying, held or asleep. A stopped row shows
  the line once and not the refusal under it as well; a baby's row shows it instead of "too young to be sent".
  **A tight column** (§17's `data-tight`) folds a baby's sentence away first; since 2026-09-27 (owner, by multiple choice: "Show a
  short word"; docs/CHILDREN.md §9 decision 7) the row says **one short word** in its place, beside the baby's name on the name's
  own line - "crawling", "crying", "held", "napping", "asleep", "carried" - so the row is no taller for it, with the sentence as the
  word's title. The word is the server's (`lifeWord`, sim/babies.mjs `babyWord`); the main person's row, and every row when the
  column is roomy, has the sentence and no word. Held at 1366x768, 1440x950 and 1024x768 for a family of twenty by
  `npm run test:family-twenty`; the roomy row by `npm run test:children`.
- **An Auto switch on a child of two or more** (an infant has none). It goes off by itself, which the row says for six ticks; how
  long it has left is never shown. **Since 2026-09-29** (owner, "Until the day ends"; docs/CHILDREN.md §12) it lasts until the day
  ends, as a child's play does, and when it goes off an **"!"** stands on the child's row - kind `child`, ranked after work that has
  stopped to ask and before an offer - until the child is given a work, play or their Auto again.
- **Icons**: seven kinds of play, the hens and the Scrape's nine works, stroked glyphs until their art lands
  (docs/ART_REQUESTS.md, request 2026-09-26).
- The family's talk is drawn in bubbles over the child and the grown-up at once, for the tick it is said (`familyTalk`), dashed
  because every word is reconstructed; a baby's cry and the lullaby hummed to it likewise.

Proved in a browser by `npm run test:children` at 1366x768 and 1024x768 (docs/evidence/children-browser.json).

## 19. Sickness on the row — owner 2026-09-27 (docs/DISEASE.md), built the same day

- **The row's line** (`.panel-sick-line`, its own line under the others): the server's sentence (`sicknessShown`, sim/disease.mjs,
  sent as `sickness.line`) - what they have, what they are doing, and what rest would do: "Has the measles: resting, well in about
  3 days.", "Has a chill on the chest: riding. Resting would mend it sooner.", "Has the flux: working. Resting would mend it
  sooner, and she may get worse." Very sick is said in bold red: "Very sick with the measles: could die without nursing and
  warmth. Nurse her and let her rest." (in the first period, when nobody dies of it, "the worst is not past"). The page writes none
  of it (§14.2's rule).
- **The badge**: a small disc on the portrait's corner while the server says the person is sick (stand-in: the road's nursing
  picture, request 2026-09-27 in docs/ART_REQUESTS.md); its title is the line.
- **The "!"**: somebody very sick carries it (`needsOf` kind `sick`, last in `NEED_KINDS`), with the line as its words. Since
  2026-09-28 (design audit S34) it opens their card at **who can nurse them** (`#selection-nurse`, public/app.js `renderNurse`):
  one button for each of the family the server says could nurse them now (`nurses` on the sick person, sim/world.mjs `nursesFor`,
  asked of `choreAvailability` for `nurse-home` at home or `tend-sick` on the road), each sending that person to it - "Bernarda
  nurses Gregorio" - or, with nobody, that nobody of the family can right now. Until then it opened their own work, every piece of
  which is refused to somebody too sick to get up. A day to answer: nobody dies the day they are seen very sick.
- **Work while sick**: allowed (the owner: "yes, with a warning"); every work icon of a sick person carries the server's warning
  first in its note ("Mary is sick. Working slows her mending and she may get worse."), except calling the halt to rest. Very sick:
  every work and journey refused, "Mary is too sick to get up."
- **The card** adds the line, and "has had the measles" for anybody who has - dealt by age from the class seed, as a family knew.
- **The new work**: "Stop and rest a day" (`rest-road`) on the road; "Camp apart from the crowd" (`camp-apart`) at a crossing or a
  refuge; "Nurse the sick" at home (`nurse-home`) beside the road's `tend-sick`.


## 20. Who acts for the family, and the oldest child — owner 2026-09-28 ("fix the blockers"; "The oldest child steps up"), built the same day

The owner, 2026-09-28: "fix the blockers", and by multiple choice for a family left with nobody who can act: **"The oldest child
steps up"** - a child of about seven or older can act for the family in an emergency (flee, fetch water, mind the little ones, go
for help), as frontier children really did; with none, the student follows a neighbour family that takes them in. Built in
sim/acting.mjs (`FIC-GONZ-730` to `-734`); the audits are docs/audits/2026-09-28-interactions.md B1, S1, S3, S4, S6, M1,
docs/audits/2026-09-28-design.md B10, S14, S19, S22, S34, S36, and docs/audits/2026-09-28-playthrough.md 7 and 8.

**What was wrong.** The family's own decisions - the order to leave, the route, staying, the road's questions and "¡Alto!" -
were the main person's alone (§11.3). A father starred in October and serving with Houston in March kept the whole flight card
and the "!"; every answer through him was refused ("can only be sent for"), "¡Alto!" lapsed in three ticks and the family was
caught; and with him on auto in the camp the soldiers took the family without asking at all (`attended` read his switch). A
family of children under ten could answer nothing.

**The rule** (`actingFor`). The family's decisions go to whoever is **with the family** - at home before it leaves, on its road,
at its refuge, on the road home: the main person when they are with it and able (not very sick, not lying wounded); else the
next able grown person there, the principal first, then oldest first; else anybody grown there; else **the oldest child of seven
or more** (`STEPS_UP_FROM`). Nobody serving, a prisoner, marching or gone to a call decides for the family. **The main person does
not move**: the star, the camera, the bar and the army's own questions stay theirs (another builder is separating "the portrait
selects" from "set main person", design audit B11; this rule sits beside it, for the family's decisions only).

- **The page** puts the flight card, the route editor, and the "!" for the order and for the road's questions and "¡Alto!" on
  that person's row and card (`actingOf`, public/family-panel.js; the server sends `household.actingId` only when it is not the
  main person, and `steppedUp` when it is a child). A child's card says so: "Jasper Proofwright is the oldest with the family,
  with nobody grown here, and answers for it."
- **The server** takes those five orders from the child who steps up (and refuses a smaller child in words that name who
  answers), refuses them from somebody away from the family while somebody is with it ("Gregorio is not with the family.
  Bernarda is, and answers for it."), and names who answers when it refuses a man serving or a prisoner. Auto's day of patience,
  the road's patience and the chase's `attended` read the same person, so a serving man's switch is his own.
- **The clock** holds for a family told to leave, or asked on the road, only while somebody is with it to answer: a family wiped
  out, with nobody at home but a man away with the army, or taken in holds nobody (playthrough audit 7).
- **Going for help** (`child-help`, a stroked glyph `stand-in:` - docs/ART_REQUESTS.md request 2026-09-28): offered only to the
  oldest child when they are acting for the family at home and a neighbour family is there to go to. A run on foot to the
  nearest neighbours - the one child's work with a road in it (sim/world.mjs `modeAvailability`) - and they take the family in.
- **Taken in** (`advanceTakenIn`): with nobody who can act - no grown person free anywhere, no child of seven or more with the
  family - the nearest neighbour family with somebody grown at home (or at the same refuge) takes the little ones in, said in both
  families' records. They go where that family goes; the flight card says so and offers nothing to decide; when somebody grown of
  their own comes to where they are, the family is its own again (camped at that refuge, or walked home together). The student
  follows them: their own rows are the little ones, with the neighbours. `ceiling:` they can watch; what they may do to help the
  family that took them in is an owner's decision (below).
- **Left behind** (`advanceStragglers`): anybody of the family away when it left and standing idle away from it is told where it
  went and follows it to its refuge on foot, or on the horse they have with them.
- **A baby never goes to the war** (`goingToWar` in `takeBabyAlong`), and a man going to it with only children under ten left at
  home is told so on the control first (`leaves` on the chore's entry, the call's own note): "If Elias goes, nobody older than
  nine is left at home: Benita, 4; Chana, 3 and Rosa, 1. With nobody of seven or more, the nearest neighbour family would take them
  in."
- **Very sick is in bed** (`settleTheUnable`, last in the tick): work in hand at home stops, a held baby is set down, a talking
  child is let go; nobody very sick or wounded is sent to a crying baby or talked to by an idle child. The dead and the taken let go
  in the same tick, so nobody gone is heard.

**Evidence.** tests/acting.test.mjs (13 tests, every one seen failing on the code before it), `npm run test:acting-injections`
(25 of 25 caught), `npm run test:acting` (the father serving, a family of children and the nursing card, in the browser). HANDOFF.md, "Who acts for a family".

**Decisions for the owner**, by multiple choice:

1. **What a student whose little ones were taken in may do for the family that took them in**: (A) watch only, as built; (B)
   their children of three or more may be given the road's children's works (singing, keeping the little ones walking, the fire)
   for the family they are with; (C) the student may answer that family's road questions when nobody plays it. **Decided
   2026-09-29: "Follow and watch"** - the student follows that family and watches it, and gives no orders; and the same for a
   student whose whole family is gone (§20a).
2. **The age a child steps up at**: (A) seven, as built (the pail and the baby's age on the children's ladder); (B) eight; (C) five,
   for the order to leave only.
3. **A lone father sent to the war with only small children at home**: (A) warned on the control, as built; (B) refused, as a
   last woman of age with a baby once was proposed (interactions S3's direction); (C) allowed only once a neighbour has agreed to
   take them in.
## 20b. Story cards: the house, and a family member's big moments — owner 2026-09-29 (not released)

> "The choosing of a house button is hard to miss" [easy to miss]. "I like what you did with the ask the neighbors for help one.
> Let's do the same thing with the house button." — and the same day: "In fact, let's use that same style as the alert for when a
> family member is going through a major event like a battle, etc. Use your best judgement."
>
> — the owner, 2026-09-29

**One frame for the family's big moments** (`.story-card`, public/style.css): warm paper in a framed edge, an icon in a halo, a
small-capitals eyebrow, a title, one line, a primary button, and a slow glow that breathes - the frame of the lone parent's card
(docs/FAMILY_CREATION.md, *The lone parent's path*). Each kind has its own accent (`data-accent`), so two cards on the screen are
told apart at a glance, and urgency shows in how fast the glow breathes.

| Card | Where | Accent | Glow | Icon |
| --- | --- | --- | --- | --- |
| Ask the neighbours for help | head of the family's column | gold and rose | 2.6 s | Claude's `icon-ask-neighbours` |
| **Choose your house** | under it | **moss green** | 2.6 s; still once a house is chosen | `icon-build-house` |
| ¡Alto! | the messages card, top right | alarm red | **0.9 s** | `icon-flee-hide` |
| The road is asking / Told to leave for the east | the messages card | ember orange | 1.6 s | `icon-road-lookout` / `icon-flee-bundle` |
| A call to arms (the march, a request: *Your family is being asked*) | the messages card | deep red | 2 s | `icon-enlist-auxiliary` |
| A rider has stopped to speak | the messages card | leather brown | 2.2 s | `mark-need-rider` |
| Riders wanted at the Alamo, a runner coming | the messages card | dusk violet | 2.4 s | `icon-join-relief` |
| The fighting (Watch/Follow), in camp (the army asks) | the messages card | steel blue | 3.2 s | `icon-camp-guard`, `icon-camp-drill` |
| Somebody very sick | the messages card | sickroom green | 3 s | `icon-nurse-home` |
| Inside the Alamo | the messages card | adobe | 4.2 s | `icon-join-garrison` |
| After the fight (wounded, killed, taken: the account; since 2026-10-02 a death from wounds after the storming, *What became of …*, when the word of it comes, triage 3.9) | the messages card | charcoal | **still** | `icon-travel-home` |

### The house's card

- **Replaces the "Choose a house" pill** that stood above the column (`#house-open`, absolutely placed at `top:104px` and easy to
  miss). The card is `#house-card` in the column's own flow, under Hide names and over the rows; its button is `#house-open`, the
  pill's own id, so it **shows exactly when the pill did and does exactly what it did** (opens the houses, or the house plot).
- **No "Not now", on purpose.** A family must have a roof, and the card stops asking the moment a house is chosen: then it is
  **quiet** (`data-quiet`) - the icon and *Your house* / *House: Round-log cabin* on one line, no glow, no eyebrow - and stays, as the
  pill did, to open the plan again. Folded with the column (Hide names), it is its icon, which opens the houses.
- **Where the house site must be chosen first** (the real land, on arrival), the card is not shown, as the pill was not, and the
  words that say so are the land chooser's, which is always open in that moment: *"Tap a place on your land, inside the dashed
  line, to look it over. Once the place is chosen, you choose the house."* The first turn of this showed the card waiting, a greyed
  icon in the column folded for the chooser; at 1024x600 with a refusal on the screen that made the folded column overflow and
  scroll Hide names out from under the chooser (`test:overlap`, guided-start-refused), so the chooser says it instead.
- **A lone parent on arrival sees both**, the neighbours' card first: taking that path raises the house.
- **Hide names** stays above both cards: the cards stand a little lower (`margin-top`) and the fold sits over any glow
  (`z-index`), which the owner's screenshot showed partly covered.

### The moments: what became a card, and what did not

Converted (`public/military-attention.js` `militaryNotices`, drawn by `renderMilitaryNotice`): **every alert the messages card
already carried** - the rider at the gate, Travis's runner and the call for couriers, the army's and Houston's questions in camp,
inside the Alamo, a fight to Watch or a march to Follow, and the account after it (where a family member's wounding, death or capture
is told) - **and five moments that were only the "!" on a row**: ¡Alto!, the road's question, the order to leave, the settlement's
call to arms (and the march upriver and the other requests, titled for what they are), and somebody very sick. Their words and time
left are the "!"'s own (public/family-panel.js `needsOf`); the card counts the time down each second as the "!" does; its button
goes where the "!" goes (`openNeed`).

**Nothing about timing or ranking moved.** The new cards are added after the rule that holds the Watch card back is read, so the
order to leave, the road's question and ¡Alto! still hold it back (`roadAsking`), the call still does (`request`), and a sickness,
which never did, still does not. Among the cards: ¡Alto!, then the road and the order to leave, then the call, then the rider, the
couriers and camp, then the fight, then somebody very sick, then the account, then the quiet reminder of the Alamo - the "!"s'
own order (`byUrgency`) where they overlap.

**Amended 2026-09-30, owner-decided ("Watch goes over it"):** the army's request for supplies (sim/supplies.mjs: the flour at nine
on November 26, an hour before the Grass Fight's alarm, and the autumn's ask of a family with nobody in the army) **no longer holds
the Watch card back**. The card through the family's own man goes up over it, and the request stays among the cards, ranked after
the fight and before somebody very sick (`SUPPLY_ORDER`, public/military-attention.js), still answerable. Its five real minutes
(sim/decision-budget.mjs) do not run while the family's own fight card is up (`fightUp`, sim/world.mjs: the family's own
`battleAlert`), and run again from where they stood when it is down. The call to arms, a rider, the order to leave, the road's
question and ¡Alto! still hold the Watch card back.

Left as they were, and why: **the tips at first meeting** (they teach, they are not a moment); **the refusal line and the Host's
notices** (a sentence, not an event); **the errand, the way of going, the call's menu and the meeting** (they are the answer, opened
by a card's button, not the alert); **the fall of the Alamo and other news reaching the family** (they come as reports in the journal
and by riders - the rider's card is the moment); **a death by sickness** (one plain sentence in the journal, by the owner's rule of
2026-09-27, never a card on a projector-visible screen); **the Host's page** (the Host has no family, and its spotlight is its own).

### Gates and evidence

| Gate | What it means |
| --- | --- |
| Hard to miss | The house's card glows in its own accent at the head of the column, under the neighbours' card, from the moment the pill would show. |
| The same button | `#house-open` is in the card; every proof that pressed the pill presses it; it opens the houses and the card comes back when they close. |
| One frame, told apart | Every moment is a card of its kind: its accent, eyebrow, icon and glow (the account still); nine accents over eleven kinds. |
| Nothing reordered | ¡Alto! first; the road and the order to leave hold the Watch card back; a sickness does not. |
| Nothing covered | `test:overlap` with both cards and the call's card together, at 1366x768, 1024x600 and a 400 px phone: 0 faults. On a phone the messages card stands below the column's story cards and right of the faces and their "!" (`placeMilitaryNotice`, placed again whenever the column is fitted - a resize in a paused class left it where the wider window had it); once the person card stopped opening for a rider (portrait = star) nothing folded it there any more. On a short column (1024x600, both cards) the cards stand side by side, each its button (`data-short`). On the phone the two column cards are held clear of everything; the phone's other pairs (the bar's two rows over the map's buttons, the messages card over the status lines, the first-meeting tip over the rows) are written to the record as `phoneRecorded` and not held - the phone is not a supported size (`test:panels` does the same) - and the floating person card over the column there is PENDING on the builder removing it. |

`tests/military-attention.test.mjs` (one new test), proved by `node scripts/story-cards-injections.mjs` (5 of 5,
[record](evidence/story-cards-injections.json)); `npm run test:story-cards` ([record](evidence/story-cards-browser.json)) - both
cards, then each of the eleven moments put into a paused page and photographed (`docs/evidence/story-card-*.png`,
`story-cards-both.png`); `test:family-panel` checks the house card (`docs/evidence/house-card.png`); the page's regressions by
`node scripts/story-cards-injections.mjs --browser` ([record](evidence/story-cards-injections-browser.json)). Same computer only.

## 20c. Warn, then allow; and a traveller out of sight is greyed — owner 2026-09-29 (not released)

Two owner decisions of the same day, both about pressing a face on the column now that a portrait is the star (amendment
2026-09-29 below).

### Warn, then allow (the design audit's B11)

*(Since 2026-12-30 nobody is on auto on the road: docs/SCRAPE.md §22. What follows holds for the order to leave.)* On the flight east a main person **on auto answers the order to leave and the soldiers' ¡Alto! themselves** (sim/auto.mjs
`advanceAuto`, sim/pursuit.mjs). The owner chose, of the ways to handle a student making such a person main by their portrait or
star: **warn, then allow**. They still become the main person, and the page's refusal line (`#error`, where the star's refusals are
said, held clear of everything by `test:overlap`) says one plain sentence: *"Bernarda is on auto, so she will answer the soldiers
herself."* - or *"… the order to leave …"* while the family has been told to go and has not. Only when the person is on auto and
the family is on the flight (told to leave, fled, in a refuge, coming home, or with the road's question open); the words are the
page's (`autoFlightWarning` in public/app.js), after the server has accepted `set-main`. No save, action or projection change.

`test:scrape-pursuit` has its B11 step back, as this: a son put on auto in the chase and his portrait pressed - made main, the
warning on the screen - then the student's own main person pressed back (after Follow, below), made main again with nothing said.

### A traveller out of sight is greyed

The owner, verbatim: *"if a character is travelling (they're not rendered because they're moving too fast) their character panel
should be greyed out and the player shouldn't be able to select them until they're rendered again."*

- **When** - exactly while the map draws nothing of them, by the page's own two rules: the server sends no place for somebody too
  fast to follow (sim/world.mjs `seenTravel`, sim/sight.mjs), and the page draws nothing of a figure whose schedule has faded it
  right out (public/motion.js `travelSight`; `sightOf`, alpha 0). `drawWorld` writes who that is each frame (`unseenOnRoad`), so
  the row greys on the frame the figure goes and is live again on the frame it is drawn - including a traveller halted for the
  night, who is drawn and live. The fade depends on the zoom, so a family running flat out can be drawn in the family frame and
  out of sight close in; the row follows what is drawn.
- **Greyed** - dimmed, not hidden: the portrait, name and tools at 45% and grey, with a line of its own: *"On the road to
  Gonzales — back in view when they arrive"* (*"On the road home — …"*). **One of the family with the army** says where he is
  instead (owner, 2026-09-30, *"Greyed, better words"*): *"With the army at the Salado"* - the army's own place wherever it halts
  (its siege camp, else the place it stands at; sim/army.mjs `armyProjection`), *"With the army on the road to Béxar"* on the
  march (public/family-panel.js `armyAwayWords`; the refusal line says the same). Still greyed: the army halted in the middle of
  its march is not drawn. ceiling: the volunteer army of 1835 only; Houston's army and the Alamo's garrison say their road.
- **Not selectable** - the portrait, the star and *Make … the main person* are held (`aria-disabled`), and a press on any of them
  is refused in a quiet line: *"Amos cannot be chosen while out of sight. On the road to Gonzales — back in view when they
  arrive."* So is the journal's roster.
- **Still answerable** - the "!" keeps its colour and works, and so do the story cards' buttons: what waits on them opens (their
  card at the question, the rider's conversation, the call's menu) without choosing their row or moving the camera to them.
  While soldiers are after the family, it frames the chase instead - the horsemen and their order, close enough to read - which
  is what the ¡Alto! is about (`watchChase`).
- **The camera** does not follow them while they are out of sight: a watch on somebody who goes out of sight is let go (the family's
  frame comes back, or the chase's when there is one), and it is not taken up again on its own when they are drawn again; a press
  on their portrait then does it.
- **Unchanged** on the Host's page and on a page watching another family.

`ceiling:` the chase is framed on the server's point for the family, a tick at a time; a drawn chase point is the way out if the
step is ever noticed.

### Gates

`npm run test:travel-sight` (the gathering, four hours a tick): out of sight the row is greyed and says where they went, the portrait
and star are held and a press on either is refused, and the camera that was on him as he set out is not; on arrival in Gonzales the row is live, the camera
not back on them by itself, and their portrait goes to them. On the farming day a walker drawn on the road has a live row.
`npm run test:scrape-pursuit`: the warning, and ¡Alto! still answered from the "!" with the family out of sight. Both proved by
`node scripts/unseen-and-auto-injections.mjs` ([record](evidence/unseen-and-auto-injections.json)). Same computer only.

For the camera check the travel-sight proof puts the camera on the traveller before he sets out and lets its own family's riders go by
command in the fast case: pressing a listener's portrait moves the camera, and the first run of the camera injection was missed for
exactly that.

## 20a. Follow and watch — owner 2026-09-29 ("Follow and watch"), built the same day

The owner, by multiple choice on the triage's D3(a) (docs/audits/2026-09-29-triage.md): a student whose whole family is gone, or whose
little ones have all been taken in by a neighbour family, **follows the family that took them in, or else a neighbour family, and
watches it**. Until this the game coped - a family with nobody living is never ordered out, holds nobody's clock and is never named
winner - but nothing in `public/` said what had happened, possibly for a whole period (playthrough audit #7, triage 2.17), and a
student whose little ones were taken in watched their own rows standing idle at the neighbours'. Built in sim/watching.mjs.

- **Who watches** (`watchOf`). *Taken in* (§20), **with nobody else of the family left to play**: the family that took the little
  ones in, which is where they are. A man of the family serving with the army is still the student's - the army's questions are his,
  and his road home is what fetches the little ones back - so while one lives and is not a prisoner of war the student keeps their own
  page, with the little ones' rows and the flight card saying where they are (§20); the owner's question was "the student with nobody
  left". *Gone*: everybody of
  the family dead or a prisoner - the one meaning of "wiped" the ending uses (sim/ending.mjs `nobodyLeft`, dead or captured) - the
  **nearest neighbour family** with somebody left, by the distance between their lands, one itself taken in passed over while another
  is left. Nothing is stored: it is worked out from the family as it stands, so a family whose little ones are fetched home is its own
  again the same tick. **No save version moved.**
- **What the page shows** (`projectPage`, sim/world.mjs, which server/app.mjs sends every student): **exactly the page that family's own
  student is sent** - its people in the column (father, mother, children oldest first, from `watching.people`), its land, its journal,
  the country as its people see it - and **nothing of the Host's** and nothing of any other family (tests/watching.test.mjs holds the
  page equal to that family's own, byte for byte, less what is taken off). Taken off: its work, its ways of going, its offers, its
  call, its rider's conversation, its neighbours' asks, its guided start. The page's own id stays the student's, so the family they made,
  their tips and their key are theirs; at the class's end the ending is **their own family's**.
- **The line** (`#watching`, in the status column's flow under the family's stores; the server's words, `watching.line`): *"Everybody of
  the Proofwright family has died. You are following Anselmo's family, your nearest neighbours, and watching what becomes of them. You
  cannot give orders."* - "has died or been taken prisoner" when any was taken; taken in: *"Nobody grown of the Proofwright family was
  left to see to the little ones, and Anselmo's family took them in. You are watching Anselmo's family, who have them now. You cannot
  give orders until somebody grown of your family comes for them."*
- **No orders** (`watchRefusal`, from `applyAction`): every order is refused - *"Nobody of your family is left to give an order to."*,
  or for the taken in the words §20 already had, *"The family is with … now, and goes where they go, until somebody grown of the family
  comes for them."* - except putting a tip away and naming the family. On the page (`data-watching`, public/style.css): no "!", no bar,
  no Auto, no star, no house or wagon buttons, no card sections that give work, no chooser of the watched family's own (its house site,
  its survey), no tip; the names cannot be typed in. A portrait still takes the camera to the person and opens their card, which says
  what they are doing and offers nothing.
- **Their own family's war stays theirs** (2026-09-29, found by `test:battle-south`; `ownWar` in sim/world.mjs), as their ending
  does: the fight their own man is in, the card through him (the Palm Sunday muster through a prisoner of Coleto, marked with the
  family's id because he is not on the watched family's rows - public/military-attention.js), and the account of what became of him
  when the word comes, with its line added to the journal. A lone father killed at San Patricio, his little ones taken in, turned the
  page to the neighbours' the moment he fell, and the rest of his fight and the word of his death never reached his student. Each is
  the family's own projection (`directorProjection`), never another family's; with none, the page is the watched family's exactly.
- **The Host's page is unchanged**: the Host sees every family as it always did (docs/HOST_PAGE.md); nothing is added to it.
- `ceiling:` a gone family follows the **nearest** family by its land, not the one its people knew best or last helped; the neighbours'
  ledger (sim/neighbourly.mjs) is the way in, as `hostsFor` already reads it for taking in.

Proved by tests/watching.test.mjs (4 tests; `npm run test:watching-injections`, 13 of 13 caught) and `npm run test:watching` in the
browser at 1366x768 and 1024x768 (docs/evidence/watching-browser.json). HANDOFF.md, "Small children until the day ends; follow and
watch (not released)".

## 21. Nothing stands on anything else — owner 2026-09-28, built the same day

> "Check for UI elements that block others. Move them somewhere else."

`npm run test:overlap` (`scripts/overlap-browser-proof.mjs`, one instrument in `scripts/support/screen-furniture.mjs`) walks
five real classes through everything the student's page and the Host's page put on the screen - the column, the bar and its
tip, the card, the errand, the way of going, the meeting, the call's menu, the land chooser, the journal, a refusal, the
guided start and "Resume tutorial", the lobby and the wagon, a late student's first screen, the town's talk, the ending and
"How it ended", Play Solo's Pause/Save; on the Host the lobby, Classes and Recover open, the spotlight, a fight, the ending -
at **1366x768 and 1366x657, 1280x800 and 1280x689** (a Chromebook full screen and in a browser window with its bars),
**1024x600** (a smaller window) and **1920x1080**; the Host at 1920x1080, 1280x720, 1280x800, 1024x768 and 1366x768. It asks
the browser, never the stylesheet: which pieces share pixels (a pair fails unless it is listed as deliberate, with its reason:
a dialog with its dim, the tip, the house panels with theirs), which controls something else is over, which pieces run off the
screen, which controls a box that does not scroll has cut away, and whether a panel stands over what the canvas draws for a
student to read - the person being given an order (when the student has put the camera on them), the person a rider talks to,
the fight's caption and the speech bubbles.

**Before: 981 faults over 167 screens. After: none** (`docs/evidence/overlap-before.json`, `overlap-after.json`).

| Found | Moved to |
| --- | --- |
| The card beside a person stood on the bar's right-hand icons (1366x768), ran off the foot of a window with the browser's bars (1366x657, 1280x689) over Journal and Follow, and on a small window stood on its own person | Held to the room between the strip and whatever is below it, capped and scrolling; steps sideways off the bar; turns back from the panels down the right (messages, wagon, town scene, house plot, walk-through) as from the screen's edge; narrows to 190px between a land chooser and the messages; goes above or below its own person rather than on them (`positionSelection`) |
| The meeting stood in the bottom middle over the person the rider was talking to, the card and the land chooser | Down the right, under the strip, at most half the screen wide. The bar still steps aside while a rider talks (§12.13) |
| The call's menu stood in the top middle over the person asked, the card, the chooser's words and the bar's top row | Down the right under the strip, stopping above the bar where the bar reaches under it (`--right-foot`) |
| The card stayed open under the meeting and the call's menu, every button covered | Stands aside while either is open (it asked the same question) and is back when it closes |
| The refusal line (`#error`, and the save fault, the stopping line, the Host's notice) sat at `top:118px`, inside the strip, and would have been over the chooser | In the status column, under the status lines, in its flow |
| Packing the wagon stood over the whole family and over the food and seed lines it is packed against; short, its Done button was cut off below a box that did not scroll | Down the right in the lobby; scrolls as a whole, the load list never squeezed to nothing. A message (only possible in a class handed over in the lobby) waits until it is packed |
| "How it ended" sat on Gonzales, + and - | On top of the map's buttons, right-aligned |
| The small print about the map sat under Journal at 1024 | Bottom left |
| The land chooser ran down over the bar at 1024x600 and stood on the chosen person | Stops above the bar (`--bar-room`), and short of the middle of the screen |
| The journal covered the lower half of the strip | Opens under it while a lesson runs |
| The walk-through stood on the bar's right-hand icons at 1024 | Above the bar |
| Messages on a small window with a card open: no room for both | The messages fold to their button while that card is open (`cardCrowding`); a folded message is only as wide as its button; opening them anyway is the student's choice and holds |
| Town talk was 89% under the land chooser (1280x800) | A bubble slides along into the room clear of the panels at its height (`speechRoom`, `drawSpeech`'s `bounds.room`), its tail still to the speaker |

The Host's page is in `docs/HOST_PAGE.md` §2.9.

**After main's tips, sound and tutorial switch-off (merged the same day).** The walk now holds the tip at first meeting
(`#tip`), the sound button and its panel of sliders too:
- **The sound panel** opened up from the sound button into the ability bar (four to eight icons under it at every size): it
  opens over the right-hand end of the map's buttons instead (`#sound-control{position:static}`); the card keeps off both.
- **The tip at first meeting** keeps clear of every popup and panel over the map, not only the card and the questions
  (`TIP_CLEAR_OF` in `placeTip`: the errand, the way of going, the choosers, the wagon, the house panels, a town scene, the
  journal, the ending), is placed again whenever the card moves and on every new size, and tries first to keep off the
  person the card is about. Where there is no room anywhere its builder's rule stands: at the bar, with the card over it
  (listed deliberate, with that reason). **The tip under the open errand is the errand builder's** (the coordinator,
  2026-09-28): it is printed on every run as PENDING with its owner, written to the evidence, and does not fail this gate.
- **The messages** stop above the bar where the bar reaches under them (1024x600), and are pushed down only by what stands on
  their own side of the screen - a land chooser beside the faces pushed them onto the bar.

**Gates.** `npm run test:overlap` - every state and size above, nothing reached-but-empty (each state asserts its own panel is
drawn), no page errors. `npm run test:overlap-injections` (`docs/evidence/overlap-injections.json`) puts eight of the moves
back one at a time: seven caught by the check written for each; the eighth, a bubble no longer sliding out from under a
panel, was missed on its run because no bubble stood behind one when measured - the bubble check is a measurement more than a gate. `test:panels` (14), `test:family-panel` (17) and `test:navigation` (13) pass on the moved layout; the
meeting no longer shares anything with the family's column at 1024, the one pair §12.13 left open.

**Not proved.** Same computer, headless Chrome at emulated sizes: no Chromebook, no projector, no touch screen. The family
frame (Follow) can put a family member under a panel; pressing their portrait brings them to the middle, and that is what is
held. A student's own view of a fight is not reached (the Host's is). `ceiling:` the save fault and the stopping line share
the status column with a refusal and stack in its flow; the reconnecting banner still stands over everything on purpose.

## 21. Amended by the owner, 2026-09-28: fewer buttons, auto on the work at home, and more hands faster

> "the tasks are way too complicated. Why do we need multiple action buttons for moving logs? That should be consolidated and an
> automatic part of felling trees. Any task that pulls from wood should be able to pull from the universal wood pile. I should be
> able to set one person on felling trees, and one person on building the house, set each to auto, and eventually get a house. If
> I add another person to the task it should speed the task up."
>
> "Apply the logic described for felling trees and building houses to the other tasks too."
>
> — the owner, 2026-09-28

**Status: built the same day** (`sim/auto.mjs`, `sim/hands.mjs`, `sim/chores.mjs`, `sim/woodpile.mjs`, `public/family-panel.js`;
[tests](../tests/auto-house.test.mjs), [hands](../tests/hands.test.mjs)). Claims `FIC-GONZ-901` (the hands curve) and `FIC-GONZ-905`
(what repeats, and the plots). **This amends §16 and overturns §16.1**; the wood pile itself is
[WOODS_AND_BUILDING.md §6.7](WOODS_AND_BUILDING.md). No save version moved.

### 21.1 What left the panel, and what was merged

- **Haul logs to the house** - gone. Felling puts the logs on the pile; there is nothing to haul. (Kept, offered to nobody, only for a
  row saved in the middle of a haul; it glows as felling, `GLOWS_AS`.)
- **Fetch logs from the timber** - merged into **Fell trees**, which begins it where the family's land has no timber to fell (or
  only poor timber while the house wants sound logs). It glows as felling. The families nobody plays still send it by name.
- **Fell trees** - **one press**, no longer a place tapped on the map (`ON_MAP` lost it): the nearest timber on the family's land.
- **Make furniture** - no longer a trip to the timber and a "how will they go?" window while the pile can spare a log: a log off the
  pile and the work at home (`noJourney`). Its question - which piece - stays: that is a decision.
- **Kept, and why.** *Survey* then *Clear* stay two orders: where the next ten acres lie is the student's to choose each time. *Mend
  the hoe* stays (auto already mends first when a hoe-work is waiting on it). *Buy furniture* and the errand to town stay separate: the
  carpenter's counter is not one of the errand's shops, and both spend coin. The icons still glow while the server says the person is
  doing that; the one icon for felling glows for fetching too.

### 21.2 What repeats on auto

`REPEATED` now: planting, the harvest, the two hunts, small game, fishing, oysters, a bee tree, riding the range, the house, the lane,
the well, **felling**, **clearing**, **fencing**, **the carreta** (while the family has no cart or wagon at all: `ceiling:` a second
vehicle is a student's order), **furniture** (while a piece is wanted; auto answers which piece as the family would) and **mending the
hoe** (while a hoe is worn). **Not repeated** (`ceiling:` in sim/auto.mjs), because each spends coin, powder or the herd, or is a
decision a student makes each time (owner: less clicking, not less deciding): the errands to town and buying furniture, practice at
the mark, killing a beef or a hog, surveying, enlisting, joining and voting, a neighbour's raising, the road east's work and the
children's own works.

- **Felling** stops when the pile has **enough** - every kind the house still wants and ten logs more (WOODS §6.7) - and the row says
  *"Auto: fell trees. The log pile has enough: 62 logs at the house, and the house still wants 50. Working about the place
  meanwhile."* It takes the axe up again the tick the pile falls below.
- ~~**The house**, waiting on the pile, says **"Waiting for logs."**~~ **Amended by the owner, 2026-10-09** (docs/WOODS_AND_BUILDING.md
  §6.14, "Builders fell their own"): the house no longer waits on the pile - whoever is on it fells the logs, drags them in for whoever
  has the axe, or fetches them - and the row says *"Auto: work on the house, over and over."* Until then it said so in the row's own line (the reason mechanism of §16, `order.held`):
  *"Auto: work on the house. Waiting for logs. Laying the sills on the round-log pen wants 4 sill logs, and the log pile has not got
  them. Working about the place meanwhile."* The carreta says the same when the pile is short of its three logs.

### 21.3 Clearing and fencing on auto (a rule chosen, and an owner question)

The simplest good rule: **the plot the student gave, until its work is done; then the family's next plot with that work in it
nearest the house** - the next staked plot for a clearer, the next cleared plot with no sound fence for a fencer (`plotFor`), remembered
as theirs. **Nothing is surveyed for them**: with no staked ground left the clearer works about the place and says *"There is no staked
ground to clear. Survey ten acres first."* A plot's work refused for that plot (a timber plot wants the felling axe, the hoe worn out)
is said in the plot's own words. Clearing and fencing are never given to wait for (`waitForTask`): they are pressed on the map.

### 21.4 More hands, faster (sim/hands.mjs, `FIC-GONZ-901`)

Any number of the family may be given the same work, and each extra hand speeds it: **the first is a whole hand, the second adds four
fifths of one, the third three fifths, the fourth two fifths** - together 1, 1.8, 2.4 and 2.8 times one person's pace. **Four is the
most**: a fifth of the family is refused in words, *"Thomas, Elena, Rosa and Mateo are at it already. More than 4 of the family at one
work only get in each other's way."* Two kinds of sharing use the one curve:

- **Work into one thing** - the house, a clearing (by the plot), the lane, felling (for the pile). Each hand puts their own spells in, at
  their share of the hands on it (`handShare`: 0.9 each of two, 0.8 of three, 0.7 of four). **Neighbours helping raise the walls count
  among the house's hands** (`handsOn`, sim/houses.mjs, unchanged) and are never refused: a raising is theirs to join. The two-handed
  upper courses (WOODS §6.3) still go at a third alone.
- **One job done together** - planting, the harvest, the well, a fence (by the plot), the carreta, a piece of furniture, mending the hoe,
  riding the range. The first given it **leads**; whoever is given it after **works alongside them** (`chore.alongside`): the job is done
  once - the seed spent once, one fence, one carreta - at the crew's pace, the lead's work quicker by `crewPace`; walking is never
  quicker for company. The row of the one alongside glows at the same work and says what the lead is doing. When the lead finishes,
  everybody alongside finishes with them; when the lead is called away, the one alongside takes the job up as their own. Until
  2026-09-28 two planters each planted, spending the seed twice, and a second fencer or carreta-maker was refused.
- `ceiling:` one curve for every work, and a helper's own knack and strength do not count, only the lead's.

### 21.5 Exclusive property

**Amended by the owner, 2026-09-28 (§21.6, question 1: "Each needs an axe"; docs/TOWNS.md §4b, 1):** each feller holds a felling axe of
their own, so a second feller needs a second axe and is refused without one - *"There is no free felling axe: Mateo has the felling axe,
felling a post oak. Buy another in town."* - and on auto waits about the place. Building, a lane and clearing timber still share one
copy among them at home, so with one axe a feller and a builder take turns. Fetching logs from off the land carries it
away and is one person's, and holds the ox and wagon, so a second feller whose land has no timber waits for the team (on auto, about
the place). The rifle, the ox and the wagon are held as before.

### 21.6 Open for the owner

1. **A second feller with one axe.** ~~(a) The axe is shared at home - built then, recommended~~. **Decided by the owner, 2026-09-28:
   "Each needs an axe" - (b)**, built the same day: every feller holds a felling axe of their own, released when they stop; a feller
   with no free axe is refused, *"There is no free felling axe: … has it. Buy another in town."*, and on auto works about the place until
   one is free (tests/axe-per-feller.test.mjs; `scripts/axe-per-feller-injections.mjs`, 3 of 3 caught). The house builders were checked:
   by the rule as it stood (§21.5) a pen that wants the felling axe holds one copy shared among the builders, the lane and clearing, so a
   family with only its starting axe takes turns - and one feller and one builder on auto still get a house. **Amended by the owner,
   2026-10-09** (docs/WOODS_AND_BUILDING.md §6.14): the house's builders share the axe at home with whoever fells, and no longer take
   turns with the feller.
2. **Clearing and fencing on auto.** (a) The plot given, then the nearest to the house with that work in it; never survey - *built,
   recommended*; (b) the plot given, then the plot touching it, else stop; (c) survey and clear new ground next to the last plot when
   none is staked.
3. **How many hands, and how much each adds.** (a) 1, 0.8, 0.6, 0.4, four at most, a fifth refused - *built, recommended*; (b) the same,
   but a fifth allowed and adding nothing; (c) every hand a whole hand, as the house and clearing were until today, with the cap of four.
4. **Enough logs.** (a) What the house still wants and ten more - *built, recommended*; (b) what the house still wants only; (c) no cap:
   a feller on auto fells until the family's land is bare.

## Usability amendment — 2026-09-21

The owner's subsequent request grants freedom to improve usability. This supersedes the icon-only and double-click selection details above:

- ~~One portrait click (or keyboard activation) selects an eligible family member as main, opens their card, follows them, and switches the action bar. The star remains a shortcut. No chore starts from selection.~~ *Superseded 2026-09-28 (below): a portrait click chooses the person - card, camera, their bar - and no longer makes them main.*
- Young children, dead and captured members remain viewable without sending an invalid `set-main` command. Their existing card and restrictions remain; viewing them does not replace the main person.
- Every action button contains its name. Current work begins with **Now:** and retains its glow. Unavailable work keeps readable text, with a muted picture; pressing it still explains the server's refusal.
- The bar remains one horizontally scrollable row with stable-size targets. Keyboard focus and the lesson locator reveal offscreen actions. A phone conversation reserves the measured bar height, so its last answer is not covered.

No save, simulation, historical information, or progression rules changed. The bar can still be lengthy: grouping actions is a future usability task, particularly alongside young children's card-only work.

## Amendment, 2026-09-28 — a portrait chooses; the main person changes only on purpose (design audit B11)

*The portrait's half of this amendment is reversed by the owner on 2026-09-29 (next amendment): a portrait press is the star.
The "!", a notice's Go to and the bar's* Make … the main person *stand as written here.*

Found by the design audit of 2026-09-28 (B11, [audits/2026-09-28-design.md](audits/2026-09-28-design.md) §7.2) and fixed at the
owner's word, *"fix the blockers when they come in"*. Pressing a portrait sent `set-main` without a word, and the main person is
more than who may be sent on a road: **on auto the main person decides for the family** - the order to leave is answered at
once on an automatic load (`sim/auto.mjs` `advanceAuto`), every road question is answered, and a chase counts the family as
nobody's, so it halts at once and *¡Alto!* is never put to the student (`sim/pursuit.mjs` `attended`). A student who had put a
son on auto to hunt and pressed his face to see where he was had handed him the family's flight.

- **Choosing is not making main.** A portrait press, the "!" and a notice's *Go to* choose the person: the camera goes to
  them, their card opens and **the bar at the bottom is theirs** - anybody alive, grown or a child, as a child's already was
  (§18; `barPerson` in `public/family-panel.js`). Nothing is sent to the server.
- **The main person changes only by the star, or by the bar's own button.** The bar of somebody chosen who is not the main
  person opens with a labelled button, *Make Mary the main person* (`.panel-make-main`), whose title and accessible name say
  why it matters: *"Only the main person travels, rests and works about the place, and on auto the main person decides the
  family's leaving and its answers on the road."* It sends `set-main` through the star's own handler. Their bar shows the work
  anybody old enough is offered; the journeys, the yard and rest stay on the main person's, as the server has always held
  (§11.3), and their card says *"Mary is not the main person: only the main person travels, rests and works about the place."*
- **The guided start's finder** (*Show …*, public/app.js) still sends `set-main` when it takes the student to the person the
  step names, since the step may be a journey only the main person can make; it is pressed on purpose, and in the first hour
  the family is not on the road east. `ceiling:` if that ever runs into the Scrape, send `set-main` only when the pointed
  icon is one of the main person's.
- **Every rule reads one main person.** The chase's `attended` read the raw `household.mainId`, the road's time-out and auto
  read `mainPersonId`: with a chosen main person dead and the principal standing in on auto, the chase asked *¡Alto!* while
  the road counted the family answered for (audit M32). It reads `mainPersonId` now.

No save, action or projection field changed; no save version moved. Proof: `tests/family-commands.test.mjs` (*choosing somebody
shows their bar and leaves the main person as it was*), `tests/scrape-pursuit.test.mjs` (*who answers the soldiers is the main
person every rule reads*), `npm run test:family-panel` (a portrait press sends nothing and leaves the main person; the bar's
button makes them main), `npm run test:family-commands` (a double press on a portrait leaves the main person), `npm run
test:scrape-pursuit` (somebody grown on auto and their portrait pressed in the chase: the main person unchanged and *¡Alto!*
asked); each by injection in `scripts/design-blockers-injections.mjs`.

The audit's second direction, *make the family's decider somebody travelling with it*, was built the same day on another
branch (§20, `sim/acting.mjs` `actingFor`): the chase now reads `actingId`, which keeps the M32 fix above (a dead main person
gives way) and also passes over a main person who is away. The injection for M32 was re-aimed at it.

## Amendment, 2026-09-29 — a portrait is the star (owner-decided)

The owner, 2026-09-29, verbatim: *"When clicking on a character portrait it should be treated the same as clicking on the
star."* This reverses the portrait's half of the 2026-09-28 amendment (design audit B11), and the release notes of
v2026.09.29.1 (*"Pressing a portrait only selects that person. The star makes someone the main person."*) no longer hold.

- **A portrait press is a star press.** Both call one handler (`pressStar` in public/app.js): if the person is not the main
  person, `set-main` is sent; then the camera goes to them and zooms in, their card opens and **the bar at the bottom is
  theirs** - everything the portrait did before. Pressing the main person's own portrait, like their filled star, sends nothing
  and takes the camera back to them. A double press sends `set-main` at most twice for the same person; the second changes
  nothing.
- **Refusals are the star's.** The server refuses `set-main` in its own words for anybody who may not be the main person - a
  child under ten (*"Prudence Proofwright is too young to be sent."*), the dead, the taken - and the page says those words on
  the refusal line, exactly as for the star. The portrait still opens their card and gives them the bar (a child's own bar,
  §18), so a small child's works are still reached from their face; the refusal line says why they are not the main person.
- **What it hands over.** On auto the main person decides the family's leaving and its answers on the road (sim/auto.mjs,
  sim/pursuit.mjs via `actingFor`), which is why B11 had taken this off the portrait. The owner has chosen that a press on a
  face does what the star does; a student who presses a son on auto during the Scrape makes him the main person, as the star
  always has.
- **Unchanged.** The "!" and a notice's *Go to* still only choose (card, camera, bar) and send nothing. The bar's labelled
  *Make … the main person* stays for somebody chosen that way. The portrait's tooltip and accessible name now say what it does:
  *"Make Mary your main person, follow them and show their actions"* (or *"Go back to …"* for the main person).
- **Tips.** Neither public/tips.js nor sim/tips.mjs said a portrait only selects (the only tip naming a picture, the child's
  "!", reads true either way); nothing changed there.

No save, action or projection field changed; no save version moved. Proof: `tests/family-commands.test.mjs` (*… a portrait is
the star*: the portrait and the star call `pressStar`; the "!" still does not change the main person), `npm run
test:family-panel` (one press on an adult's portrait sends exactly one `set-main` for them and makes them main on the server,
opens their card and bar; the main person's own portrait sends nothing; the star still works; a child's portrait is refused in
the same words as the child's star, and still opens their card and bar), `npm run test:family-commands` (a double press on a
portrait makes that person main). Injections in `scripts/design-blockers-injections.mjs`: the portrait back to choosing only is
caught by the unit test alone and by `test:family-panel`; the "!" made to change the main person is caught by the unit test
alone. `test:scrape-pursuit`'s B11 step (a son on auto, his portrait pressed, the main person unchanged) was removed with the
rule it held, and came back the same day as a check of the owner's *warn, then allow* (§20c).

## Amendment, 2026-09-29 — the card beside a person opens only for a matter (owner-decided)

The owner, 2026-09-29, circling the card that opened beside whoever was chosen (*Asa Hollister ×*, *work · Family 1 home · well ·
has had the measles*, a neighbour's homestead and **Go there**): *"The piece of interface that i've circled just gets in the way.
I haven't found a good use for it. Let's remove it if it isn't necessary for something later."*

**What it did, and where each thing is now** (public/app.js `renderSelection`, public/index.html `#selection`):

| On the card | Now |
|---|---|
| The name and a line of how they are (work, where, well or sick) | **Gone from a student's page.** The row says it: the work glowing on the bar, the *Idle* tag, the reason line, the sickness line and badge (§19), the road line. |
| A lasting wound, *has had the measles* | The **portrait's tooltip** (`title`): *Asa Hollister · lost an eye · has had the measles*. |
| A neighbour's homestead and **Go there** | **Gone.** The bar's *Go to a neighbour's homestead* opens the **Neighbours list**, whose *Send … there* is that journey (public/neighbours.js `openNeighbours`). `ceiling:` the list shows the families met and those within its near miles (eight at most), where the card listed every homestead on the map; a far family never met is no longer a destination from the page. |
| *More* / *The neighbours*, the fold the guided start used | **Gone** with the list it folded (the lesson is off; `scripts/lesson-browser-proof.mjs` marks its step stale). |
| *Ask … to…*, *… is not the main person* | Kept only on the Host's look. The portrait's words say it makes them main (amendment above). |

**Kept, opening only for its matter.** The card is still the one place for these, so it opens when one of them is there and at no
other time (`selectionMatter`): a question put to this person (`#selection-call`: a call or ask; `#selection-work`: work that
stopped to ask, Travis's riders, the army's questions to a man with Houston, somebody serving with its *Send for them*, a prisoner's
word), **the family's flight** on whoever answers for it (`#selection-flight`: the load, the route, *Leave*, the road east - opened
by the flight's "!" or the main person's portrait while it is on), **who nurses** somebody very sick (`#selection-nurse`, the sick
"!"), a man away with the 1835 army (`#selection-army`), **a rider waiting** on them (*Listen*), and **a trade** with another
family's person standing where one of yours stands (`#selection-trade`). The "!" opens it at its section as before. Choosing a person
with none of these - portrait, star, a tap on the map, the journal's roster - opens nothing; the map rings them, the bar is theirs.

**Kept whole: the Host's look.** The teacher's read-only card on anybody in the class (whose they are, what they are doing, where,
how they are) is unchanged: the owner circled a student's card, and the Host has no row to carry it. Flagged for the owner.

`TIP_CLEAR_OF` keeps `#selection` (a tip still keeps clear of the card when it is open for a matter). `window.__selected` says who
is chosen, for the proofs that read it off the card (scripts/support/navigation.mjs). No save, action or projection change.

Proof: `npm run test:family-panel` (a portrait on an adult, the main person and a small child: no card), `npm run test:overlap`
(a portrait pressed at the guided start, at home and in Play Solo: the card shut, or holding a matter and measured - a card with
nothing to answer is a fault), `npm run test:neighbours` (the bar's *Go to a neighbour's homestead* opens the Neighbours list, no
card), `test:watching` (a watched family's portrait opens no card); `test:disease`, `test:storming`, `travel-sight-proof` read the
row and the portrait instead of the card. Injections in `scripts/design-blockers-injections.mjs`: the card opening on everybody
again (caught by `test:family-panel` and by `test:overlap`), the bar's way to a neighbour opening the card again (`test:neighbours`).


## Amendment, 2026-09-29 — Offer a trade on the Neighbours list, and no type under 12 px (triage 2.6 and 2.12)

**Offer a trade** (triage 2026-09-29, 2.6; design audit S7). A trade still needs one of yours and one of theirs standing at the
same place (`sim/trade.mjs`, unchanged), and was found only by pressing their person there. Each neighbour on the Neighbours list
now has *Offer a trade* beside *Send … there*: with somebody of theirs already standing with one of the family, it opens the card
beside that person at its trade (`#selection-trade`, a matter the card still opens for); otherwise it sends the same person *Send …
there* would, says *"… is on the way. The trade opens when they get there."*, and opens the trade when they stand with somebody of
that family on its land - or says nobody of that family is at home (public/neighbours.js `tradeArrival`, `tradePartnerAt`).
`ceiling:` the trade waited for is kept by the page only, so a reload on the way forgets it and the student presses *Offer a trade*
again once they are there. Proof: `tests/neighbours-page.test.mjs`, `npm run test:neighbours` (pressed, walked six miles, opened,
offered, and the other family's page shown the offer).

**No type under 12 px on the student's page** (triage 2026-09-29, 2.12; classroom audit M6). The row labels, *Show names*, the
action names under the bar's icons, the eyebrows, the roll's labels and every other rule under 12 px in public/style.css are set at
12 px (the Host's own lines are not held to it). What that moved, and how it was put back: the row's role label is set in words
(*Father, 39*) rather than letter-spaced capitals, which at 12 px left the name beside it no room; the bar's columns are 80 px, not
62, so the names break between words and keep the lines they had at 10 px (at 62 px *neighbour's homestead* broke over five lines
mid-word, the bar stood 35 px higher and the lone parent's column went tight at 1366x768), and only while the sound's sliders are
open does the bar narrow back to its 62 px columns to stay clear of them, the first-meeting tip waiting meanwhile; and the rolled
die's card is tightened for a window 680 px high or less, where *Meet your family* already stood 92 px below the card's fold on main. `npm run test:overlap` reads every piece of text drawn on a student's screen in
every state and size it measures and fails any under 12 px (`readSmallText`, scripts/support/screen-furniture.mjs), and
`npm run test:creation-screen` does the same on every card of making the family.

## Amendment, 2026-09-29 — tap, then send on a touch screen (owner-decided, triage D17, option A)

**The decision.** §4 has an icon's popup - its sentence, the server's price, its refusal or warning - open on hover or focus. A
touch screen has neither, so one tap sent the order before its cost had been seen, and the design audit's S14 warning (a lone
father leaving small children: the server's `leaves` words on the call and the war chores, sim/acting.mjs `leavesLittleOnes`) was
never read on a touch Chromebook. From the triage of 2026-09-29 the owner chose the recommended **A: on touch only, the first tap
shows the cost and a second tap sends**.

**As built** (`iconPress` in public/family-panel.js; `touchPress`, `showPanelTip` and the icon's branch of the click handler in
public/app.js; `#panel-tip-send` in public/index.html):

- **A tap arms.** On a touch press - the press's own pointer is `touch` or `pen`, else the pointer that last went down, else
  `pointer: coarse` or a touch seen on this page - the first tap on an open icon shows its popup with its name, sentence and note
  (the server's cost, and its `leaves` warning first where there is one: the same words the hover shows) and a **Send** button,
  44px tall, and sends nothing.
- **The second tap sends.** A second tap on the same icon, or **Send**, sends the order exactly as a press always did (Send
  presses the icon), including asking how they will go (§15) where the order makes a journey.
- **Put away.** The popup stays when the finger lifts; a press anywhere else (the map, a panel, a portrait) puts it away, and a tap
  on another icon arms that one instead. Escape puts it away. Nothing was sent by any of these.
- **Unchanged for a mouse and the keyboard.** Hover and focus show the popup and a press sends, on any screen - a mouse press on a
  touch Chromebook included. A keyboard press has no pointer (`detail` 0) and is never a tap.
- **Not armed first:** a refused icon (it only ever explains why, as before), and the icons that open a chooser of their own
  before anything is sent - the town errand's list (§15, docs/TOWNS.md §4b), the Neighbours list, the card that asks twice before
  sending for a soldier, and work on the map, which asks for the ground to be tapped. The chooser is the second step.
- No save field, action or projection changed; no save version moved.

**Evidence.** `tests/tips-touch.test.mjs` (`iconPress` for tap, second tap, mouse, keyboard, refused and chooser; the page asking it
on every icon press, the keyboard never a tap, the armed popup kept when the finger lifts), each failed under an injection first
([webp-tips-touch-injections.json](evidence/webp-tips-touch-injections.json)). `npm run test:family-panel` on a 1366x768 touch
screen: a first tap on *Plant the field* shows *Costs 3 seed.* with Send and sends nothing, the second tap sends it; Send on
another icon sends it; a tap on the map after arming sends nothing; a mouse press on the same touch screen sends at once
([family-panel-browser.json](evidence/family-panel-browser.json), [the armed popup](evidence/family-panel-touch-armed.png)).
Same computer, emulated touch in headless Chrome: no touch Chromebook. The `leaves` warning in the popup is the note the hover
already showed (the D-S14 row of docs/audits/2026-09-29-triage.md); no proof here builds a lone father with small children to
see it tapped.

## Amendment, 2026-09-30 — planting chooses the plot and the crop; the field is one task on auto (owner-decided)

Each cleared plot has its own crop (owner, 2026-09-30; docs/LAND_GRANTS.md §5.2). **The *Plant the field* icon opens the plot
chooser** (`ON_MAP`, as clearing and fencing do): every bare plot unless one is tapped on the map, and **Plant corn** or **Plant
cotton** sends it (`plant-field`). Its sentence: *"Put in corn to eat or cotton to sell, on every bare plot or one you choose on the
map."* The harvest icon says each crop it would bring in (*"About 10 food and 3 cotton standing"*). **On auto the field is one
task** (sim/auto.mjs `fieldTask`): a person given planting or the harvest brings in any ripe plot first, then plants each bare plot
with the crop it last grew, and the row says *"Auto: plant the field, over and over."* at either. The owner's picture of §16 - one
on planting, one on the harvest - still keeps the field going; the two now help each other when both can.
## 22. Hunger on the row, and the food as a gauge — owner 2026-09-30 (not released)

> "update the ui to better facilitate player awareness of where the family resources stand and the severity of consequences of
> running out. do it with highlights, colors, etc. don't use text and over explain." — the owner, 2026-09-30

The rules are [HUNGER.md](HUNGER.md); what the panel does (§5 there): the row carries `data-hunger` (`hungry`, `weak`, `starving`)
from the server's `hunger.stage`, which rings and tints the portrait - amber, ember, a pulsing red - and shows an empty bowl in its
top-right corner (`.panel-hunger-mark`, a stand-in drawn in the style sheet; the sick badge keeps the top-left, the idle mark the
bottom-right). The portrait's hover and label gain one word. Somebody starving carries the "!" (kind `hunger`, ranked after very
sick) with the real minute counted down, and the story card (*No food*, accent `hunger`). Above the column the food chip is a gauge
of the days the food lasts, and the line of seed, powder, coin and the field lights each part by where it stands. No new sentence
on the row. Proof: `npm run test:hunger`.

## Amendment, 2026-09-30 — Idle, House and the age off the row, the first tip reworded; the house site chooser folds while the land is off the screen; the phone's column stops above a tip — owner-decided 2026-09-30 (not released)

Found by the browser proofs on the release candidate (HANDOFF.md, *Red proofs on the release candidate*) and decided by the owner
the same day, by multiple choice.

- **The row is one line in the 19rem column, with Idle and House off it** (owner: *"Move Idle and House off"*). Since the 12 px type
  of 2026-09-29 (the amendment above) a row with *Idle*, *House*, *Auto* and the star needed 393 px in a 304 px column: the column cut
  the star in half, the name was squeezed to 10 px, and at 1024x768 the travel chooser stood over the row's end (`test:going`).
  Asked first, the owner chose *"Widen the column"*; shown that this cost 96 px of map, not the 16 px first quoted, he chose this.
  - **Idle** is the portrait's own mark (`.panel-idle-mark`, the drawn `mark-idle`, or the small *idle* tag on the face's corner until it loads),
    as it already was; the word chip beside the name is gone.
  - **House** - the rooms inside, where the furniture and the goods are set out - is the **last icon of the action bar**, *House*,
    on whoever's bar is shown, once the family has a house (`HOUSE_ICON` in `public/app.js`; it sends nothing, opens the rooms as
    tapping the house on the map does, and is never shut or glowing). It was a plain text button on the main person's row with no
    glow of its own. **The house's highlighted prompt is unchanged**: *Choose your house*, the moss-green story card at the head of
    the column that glows until a house is chosen and stays as *Your house* to open the plan again (§20b, *The house's card*).
    Its picture is a stand-in (`icon-build-house`; docs/ART_REQUESTS.md, request 2026-09-30, *the House icon on the bar*).
    One icon more can make a bar of seventeen: with the sound's sliders or the tips list open at 1024 wide, such a bar takes a third
    row of columns at least 55 px wide rather than run under them (found by `test:overlap`, student sound-panel 1024x600: 27 px under
    the sliders).
  - The row's tools are a baby's short word, *Auto* and the star, on one line (`.panel-tools` does not wrap). Summed from the parts
    measured on the page: the four-person family's widest row is 295 px, a family of twenty's (*daughter, 12*, *Lavinia*) 299 px, in
    a column of 300. Beside the role and age, a name of more than about five letters still scrolled inside its box (*Daughter, 20*
    *Pruden…*, *Minerv…*; *Daughter, 15* *Ramon…*), until the next answer.
  - `test:going` holds every row on one line inside the column with its name whole at 1366x768, 1024x768 and 1024x600;
    `test:family-twenty` holds the twenty rows the same way at 1366x768, 1440x950 and 1024x768, and the phone's open row. Both fail
    on the crowded row put back (wrapped onto two lines, or one line with the name cut).
- **The age is off the row** (owner, 2026-09-30: *"Move age off the row"*). The row says the role alone (*Daughter*); the age is
  on the portrait's hover (*Prudence · daughter, 20*) and its spoken label, and in the family book, as it was. The role word stays:
  it fits. Measured in Chrome with the row's own type, the room a name has in the 19rem column with *Auto* and the star beside it
  is **the same at 1440x950, 1366x768, 1024x768 and 1024x600** (the column is 304 px at each): a daughter's 70 px, a mother's 81,
  a father's 87, a son's 100. Of the 161 names the game deals (every start's pools), **158 fit whole**; three do not, at any of
  those widths: *Candelaria* (a daughter, 74 px), *Temperance* (a mother, 84) and *Encarnación* (a mother, 86). On a 400 px phone
  the open row is wider (a father's name 132 px) and every dealt name fits. ceiling: those three, and any name a student types
  longer than its room (up to 24 letters), scroll inside the box and read whole when it is focused; *Mother* and *Daughter* as
  shorter words, or a smaller star, are the way out. The whole-name check now runs on the families whose names were cut:
  `test:family-commands` (the twenty: *Prudence*, *Minerva*, *Tomasa*, *Adela*) at 1440x950, 1366x768, 1024x768 and 1024x600 and
  the longest name opened on a phone, and `test:story-cards` (*Ramona*) at 1366x768, 1024x768 and 1024x600 (`scripts/support/
  row-fit.mjs`). With the age put back on the row, both fail (*Ramona*: box 60 px, name 66; the twenty: *Prudence*, *Minerva*,
  *Tomasa*, *Adela*).
- **The first tip says what the mark means** (owner, 2026-09-30: *"Reword for the mark"*): *"Tap one of your family on the left,
  then tap a job along the bottom to set them to it. A faded picture means nothing to do."* (public/tips.js `order`; it was
  *"“Idle” means they have nothing to do"*, a word no row carries now). An idle person's portrait is faded and carries the idle
  mark (`.panel-idle-mark`).
- **The house site chooser folds while the family's land is off the screen** (owner: *"shrink it, as built"*; `foldSiteChooser` in
  `public/app.js`, read on every frame drawn from the wagon's mark the server sends). It opens by itself as the wagon comes in,
  wherever the student is looking; with the suggested places (triage 2.13) it stood 340 px tall beside the faces, over the middle of
  the map, and a student watching Gonzales could not click the cannon's men under it (`test:gonzales-town`). Folded, it is its title
  and *Your land is not on the screen.* with **Go to your land** (the map's *Land*), 118 px tall; with the land back on the screen it
  opens again with its words and places.
- **On a phone the column stops above a standing tip** (owner: *"keep it, as built"*; `fitColumn`). The tip stands the screen's
  width just above the bar there, and covered the column's last 90 px: the youngest of twenty could not be scrolled out from under
  it. The family-twenty gate counts the tip, which takes no clicks and was looked through, as covering.

## 23. A goal kept on the bar, greyed, with what it wants; and a field clicked — owner-decided 2026-09-30 (not released)

> "when i was playing earlier, there was no mechanism for choosing what crop is planted on each field. let me click on the fields so
> i can select what is grown there. i never saw where i could hunt to get leather to make the little carts, and i really wanted one
> since i was using me wagon for something else."
>
> — the owner, 2026-09-30, after playing the release v2026.09.29.3

**This amends the action-bar rule of 2026-09-22** (only what can be pressed is drawn) for two works, and only for one kind of
refusal. Why the owner could not find them, and the whole of what changed, is docs/WOODS_AND_BUILDING.md §6.9; the field clicked is
docs/LAND_GRANTS.md §5.3. What the panel does:

- **`goal`** (`panelActions`): a refused entry the server flags `short` - *Make a carreta* refused only for the felling axe, the logs
  or a hide; *Hunt on our land* (or *Hunt in the timber*) refused only for the rifle - is an icon kept on the bar (`barIcons`):
  greyed as a refusal always was (`aria-disabled`, focusable), with a **dashed edge** and a **strip of beads** along its foot, one a
  thing it wants, green for what the family has, ember for what it has not (`needs`, from `world.household.wants`, sim/wants.mjs).
  No words on the tile; the beads are read in the popup and in its accessible name (*"Has Felling axe 1 of 1, Logs 3 of 3, Hide 0
  of 1."*).
- **A row with nothing to press keeps its one line** (§14): goals are drawn only beside something that can be pressed, never in
  place of the reason.
- **Pressed** (a refused icon only ever explains, §D17), its popup is **pinned** - it stays while the pointer goes to it - and adds
  the wants as chips and **one way on** (`nextStep`): the work on the same bar that brings the first thing missing - **Go hunting**
  (`hunt-land`, `hunt-timber`) for a hide, **Fell trees** for logs, and the town errand (**Buy one in town**, **Buy a rifle in
  town**, **Buy powder in town**) for the axe, the rifle and powder. Pressing it presses that icon exactly (the hunt opens its place
  chooser). From the keyboard (Enter or Space on the goal) the way on takes the focus. A way on that is not on the bar is not offered.
- **A hunt that can be sent with no powder** keeps its open icon and shows the powder bead in ember (the server's `wants.hunt`); its
  popup points at **Buy powder in town** on a touch screen's armed popup.
- **A field clicked** (docs/LAND_GRANTS.md §5.3): who a plot's work goes to is `plotHand` - the person whose bar is shown, then the
  main person, then the panel's order, the first the server would send - and the chooser's **Who** list (`plotHands`) changes it.
- **Gates**: `tests/field-click-hunt.test.mjs` (the flag, the household's counts, `barIcons`, `nextStep`, `plotHand`, the tip),
  `tests/tips-touch.test.mjs` (a pinned popup is not put away by the pointer leaving the icon), proof `npm run test:field-click`
  ([record](evidence/field-click-browser.json)), each check proved by injection (`node scripts/field-click-injections.mjs`,
  [record](evidence/field-click-injections.json)). Same computer only.
- `ceiling:` two works only. Widening "kept greyed with what it wants" to every refusal for want of a thing (a well with no hoe,
  furniture with no axe, a counter with no coin) is the owner's question in HANDOFF.md, not built.

### 23a. Every gettable lack; the tanner; a dry hunt refused; Fence it — owner-decided 2026-09-30 (not released)

The owner's four answers to §23's questions, the same day: *"Every gettable lack"*, *"Tanner sells"*, *"Refuse it"*, *"Add 'Fence
it'"*. This widens §23 from two works to every one.

- **Every gettable lack** (`sim/chores.mjs` `lacking`, `GOODS_LACKED`): every refusal in `choreAvailability` for want of a thing the
  family could get carries `lack`, what it has of each against what the work takes, and `choresFor` flags the entry `short: 1`;
  the projection lifts the counts onto the household once (`world.household.wants`, now **keyed by work**, sim/wants.mjs
  `liftWants`) with `buy`, the wants the family's own town sells. The lacks: the carreta's axe, logs and hide; the rifle (none, with
  somebody else, at the war); a free felling axe; the felling axe for felling and for making furniture; a hoe, or a hoe worn out
  (mend it, or buy one); powder for a hunt, practice at the mark, small game and the road's hunt; the felling axe for a bee tree;
  seed for planting; coin for a purchase (the road's trade for food); food for selling it. A refusal for anything else - the class
  not begun, the house site not chosen, somebody busy, away, too young or too sick, the wrong season, the wrong place, the wagon
  out with somebody - carries none and is hidden as before. *Take small game* and *Cut a bee tree* were not offered at all with
  no powder or no axe; they are offered where the country holds them and refused for the powder or the axe (`forageFor` with
  `place`). A well wants no hoe in this game (`dig-well` has no tool), so the owner's example of one has nothing to show.
- **The ways** (`public/family-panel.js` `WANT_FROM`, `nextSteps`): the popup offers **every** way to the first thing missing that
  is on the person's bar - a hide by **Go hunting** and **Buy one from the tanner**; logs by **Fell trees**; a hoe by **Mend the
  hoe** and **Buy a hoe in town**; food by **Go hunting**, **Go fishing**, **Take small game**; and **Buy seed / powder / an axe / a
  rifle in town**, **Sell in town for coin**. A buy is offered only where the family's own town sells the thing (`buy`), and opens
  the town errand **with its line already on the list**, lit and scrolled into view (`errandWanted`, public/errand.js).
- **Room** (*"Keep the bar readable at 1024x600"*): goals fill what the pressable icons leave of **two rows of 80 px columns** across
  the bar's width (the screen less 220 px), **six at most** (`goalRoom`, `GOALS_MOST`); a phone's bar scrolls, and keeps six. Goals
  beyond that are left off, the first in the server's order kept (`ceiling:`). A row with nothing to press keeps its reason (§14);
  while the guided start shuts icons no goal is drawn. Proved at 1024x600 by `test:field-click` (two rows, every icon on the screen
  and its name whole) and by `test:overlap`.
- **A dry hunt is refused** (*"Refuse it"*): *Hunt on our land* and *Hunt in the timber* with no powder in the house are refused
  before anybody goes, *"There is no powder in the house to hunt with."* (auto's own words since 2026-09-25), greyed with *Powder 0/1*
  and **Buy powder in town** (docs/WOODS_AND_BUILDING.md §6.10).
- **Fence it** (*"Add 'Fence it'"*): a cleared plot with no sound fence clicked on the map offers **Fence it** beside its crop, bare,
  growing or ripe (docs/LAND_GRANTS.md §5.3).
- **Gates**: `tests/field-click-hunt.test.mjs` (8), `tests/gathering.test.mjs` (small game offered and refused for powder, where it
  was hidden), proof `npm run test:field-click`, every check proved by injection (`node scripts/field-click-injections.mjs`,
  [record](evidence/field-click-injections.json)). Same computer only.

## 24. A sighting on the hunt: the "!", the card, and the shot aimed by the student — owner-decided 2026-10-02 (not released)

> "when a character goes hunting, when they see an animal the player should see an alert. if players click on it in time, then a
> first person mini game starts where they have to aim and hit the moving animal. if they miss, the animal runs away."
>
> — the owner, 2026-10-02

The hunt and the field are docs/WOODS_AND_BUILDING.md §5.2. On the panel:

- **The "!"**: a hunter downwind of something sighted has the `sighting` need (`needsOf`, public/family-panel.js) in place of the
  plain *work has stopped to ask* - *"Noah Ruiz is downwind of a deer in the timber. Take the shot yourself, or Noah will."* - with its
  fifteen seconds counted down on the badge. Ranked with work that asks (`NEED_KINDS`: after the army, the camp and Travis's riders,
  before work that asks), so it never outranks the owner's order of 2026-09-28. **Pressed, the "!" takes the shot**: the field opens
  (`openNeed`), not the person's card. Once the student is aiming, the "!" is gone - nothing waits on them on the panel.
- **The card** (`militaryNotices`, public/military-attention.js): the story cards' frame (§20b), its own accent - the timber's
  green-brown, breathing fast (1.2 s) - the hunt icon (`icon-hunt-land`), the eyebrow *On the hunt*, the title the animal (**A deer!**,
  **A bear!**, **Ducks and geese!**), the time left, and one button, **Take the shot**, which opens the field. Its id carries the
  sighting's seed, so a second deer the same afternoon springs the card open again. It ranks after ¡Alto!, the road, the order to leave
  and the call, before a rider (`ORDER`), and counts as a question that will not wait (`URGENT`: the town's scene and the rooms make way).
  It does not hold back the Watch card, as a sickness does not.
- **The hunter's card** still lists the three answers: **Take the shot** opens the field (the student's own shot); **Wait for it to come
  closer** and **Leave it and come home** do what they always did.
- **The field** (public/hunt-aim.js) is a dialog over the whole page: the words at the top left (*On the hunt* - *A deer! Noah has the
  rifle up.* - the hunter's hand in a sentence), the way to aim at the bottom left, **Fire** and **Let it go** at the bottom right (60 px
  high, for a thumb), and afterwards the result in the card's paper in the upper middle (*A clean shot!*, *Missed!*, *Gone*) with **Back
  to the family**, which takes the focus; it closes by itself after nine seconds. Screen readers hear the animal come in, stop and run
  (`aria-live`), and the result.
- Gates: `tests/hunt-aim.test.mjs` (the need, the card's words and time), `tests/family-commands.test.mjs` (the sighting takes the work
  question's place in the column's order), `npm run test:hunt-aim` and `npm run test:story-cards` (the card photographed with the others).
## Amendment, 2026-10-02 — in out of the weather: a mark on the portrait, and the one line of whoever sits with the children (owner-decided)

docs/SETTLING_IN.md §4c and docs/CHILDREN.md §13 (`sim/shelter.mjs`). A person in out of the weather carries a small mark in the
portrait's top right - a roof for the house, a tent for the tent, the wagon or the open camp (`.panel-shelter-mark`, `data-at`; the
row carries `data-sheltering`) - with its words only on hover and for a screen reader (*"In out of the weather: under the tent, with
the children."*). The person sitting with the children has one line on their row, the server's *"Inside with Tom and Ann, out of the
weather."* (`shelterLine`, through `life`). Their bar is **not** shut: an order sends them, and somebody else comes in (docs/CHILDREN.md
§13). *Put up the tent* (`pitch-tent`) has an icon, a stroked tent until `icon-pitch-tent` is drawn; since 2026-10-03 ("Automatic on arrival") it is on nobody's bar and glows on a row only while somebody puts up a tent the family did not have. `stand-in:` the mark is drawn in
the style sheet until `mark-shelter-house` and `mark-shelter-tent` are (docs/ART_REQUESTS.md, request 2026-10-02).

## Amendment, 2026-10-05 — the militia's bar for somebody away at the war (owner)

The owner, 2026-10-05: *"Why can they still see the tasks they could do back home? They're off to serve as part of the militia and/or
army. They should have skills and tasks for that."* - and by multiple choice, **"Camp duties, auto"** ("A militia bar replaces the home
bar ... He does them on his own when left alone, and you can pick one."). A row whose person is away at the war as a volunteer (the
server's `militia` on the person, sim/militia.mjs `militiaShown`) is drawn with the camp's work the server offers (`CAMP_CHORES`), **Come
home** (`send-for`, with its confirming second press) and calling off - nothing of the farm's work and none of the main person's orders
about the place (public/family-panel.js `panelActions`), whoever of the family it is. One of the camp's duties is changed for another at
one press (sim/chores.mjs). The row's standing line says what he carries: "food N days, M rounds". The page's own House still ends the
bar, as on every bar (§ amendment 2026-09-30). docs/MILITARY_EXPERIENCE.md, *Away at the war*, has the rest.

## Amendment, 2026-10-09 — the short bar and "More"; a mark for nothing to do; a child's face only chooses; the call's "!" on who can go (owner-decided)

A play-through as a new student (2026-10-09; the class of seed `playthrough-1`, eight families on the colonies map, the student's family
rolled 5: a father, a mother and daughters of 13, 10 and 6) counted **18 to 26 icons on every grown person's bar** (the father 24 once
the site was set, the mother 26 with 6 greyed) and a handful of small defects. The owner chose by multiple choice:

> **"Short bar + More"** - "Each bar shows the few works that matter now (field, house, food, town); butchering, carreta, furniture,
> range, wash and the like sit behind a 'More' button."

and kept the guided start off (sim/lesson.mjs `LESSON_ENABLED`, owner 2026-09-28): **tips are the only guidance; fix their timing and
wording.** This amends the action-bar rule at the head of this document, §4's "one icon per action the server offers", §11.1 and §11.6
on idle, §11.2 on the call's "!", and the portrait amendment of 2026-09-29 for a small child.

### The short bar (public/short-bar.js `shortBar`)

The bar still draws only what `barIcons` always drew (what can be pressed, what is going on, and the goals of §23). Of those, a work
**waits behind "More"** only if it is one of:

- **the owner's list and the like** (`MORE_WORKS`): killing a beef or a hog, riding the range, the carreta, making and buying
  furniture, the wash, milking, keeping house, fishing, oysters, a bee tree, practice at the mark, the lane, the well, the yard's
  fence, a plot's fence, mending or buying a hoe; of the main person's orders, *Go to a neighbour's homestead* and *Work about the
  place*; of a small child's, every kind of play but *Play as they please*;
- **a field job that is not the field's job now** (`fieldJob`): of a ripe crop, bare ground, staked ground and new ground, the first
  the person can be given stands (a goal greyed for seed counts); the others wait;
- **a goal greyed for want of a thing** (§23) that is neither the house's work nor the field's job now (a carreta short of its hide, a
  felling axe somebody else holds): the house's work stays greyed on the bar, as the house's card names it;
- **the garden offered only to help** (the helping hands): it stands on the bar of the one whose work it is.

Everything else stands on the bar - the field's job, the house and felling, hunting and small game, the garden if hers, the town
errand, the journeys, rest, calling off, the camp's and the war's work, the road's and the children's own works, and any work the game
adds later until somebody decides it can wait. **Never behind "More", whatever it is**: a work the person is doing or the server marks
active (it glows, set by the student or by auto); a work that glows for another reason (the house's cue, a way to food while the food is
low, the step a guided start points at); and **a work something on the screen names** - the tip standing, the refusal line, the house's
card, the neighbours' card, the messages, the house plans (`namedKeys`, the icon's name as whole words; the house's work outright while
the house's card stands). When only one work would wait, nothing waits.

**"More"** is a tile of the bar's own, the last before *House* (which stays last, amendment 2026-09-30): one press, a button reached by
Tab with Enter or Space, `aria-expanded`, its name saying how many works wait behind it. Pressed, it opens **the full bar in place**, in
the bar's own order, and says *Fewer*; the focus stays on it. Its state is **remembered per person for the session** (`moreMemory`: the
page's memory and the tab's session storage, so a reload keeps it and a new tab starts closed). A goal's way on (§23) that presses a work
behind "More" opens "More" first. `stand-in:` its picture is three fanned tiles drawn in canvas until `icon-more` lands
([ART_REQUESTS.md](ART_REQUESTS.md), request 2026-10-09).

**Measured on the play-through's family** (tests/short-bar.test.mjs on the simulation; `npm run test:simple-ui` in the browser), each
person's bar as their main person, tiles counted with "More" among them:

| | Father | Mother | Ruth (13) | Winnie (10) | Lavinia (6) |
| --- | --- | --- | --- | --- | --- |
| Arrival, before | 15 | 16 | 15 | 16 | 11 |
| Arrival, after | 8 | 9 | 7 | 7 | 5 |
| Site set, before | 21 | 22 | 21 | 22 | 11 |
| Site set, after | 10 | 11 | 9 | 9 | 5 |

The play-through's own counts (18 to 26) were taken later in its game, with the stock in and the house placed; the rule that cuts these
cuts those. The mother's 11 is ten with "More", and the house's cue glowing on *Keep house* beside her *Work about the place* in hand:
both are kept by the rule above, never put behind "More". `ceiling:` ten is the target at the start, not a cap; a person at work on a
"More" work, cued and asked for at once can stand at twelve. A cap would hide what must show.

### A mark for nothing to do (§11.1 amended)

The idle mark was there (the hat and hoe, `mark-idle`, in the portrait's foot) and the play-through could not see it: grey on a greyed
face, half under the horn of a hand with stock. It is now **a token in the house style of the sick and hunger marks** - a cream disc
ringed in amber, on top of every other mark on the face, 21 px - with no words. And **resting on purpose is not idle** (`isIdle`): not
in the game's hours of dark (the server's `dark`, sent while the family sleeps, sim/directors.mjs `darkAt`, the children's
`WAKING_HOURS`), not somebody sick and mending, and not a child under ten, whose own lines and "!" say when they want something to do.

### A small child's face only chooses (amendment 2026-09-29 amended)

A press on the portrait of somebody who cannot be the main person - a child under ten, the dead, the taken (`portraitSetsMain`) - chooses
them (the camera, their bar) and sends nothing, so no *"Lavinia Hill is too young to be sent."* is said in red when the student only
meant to choose her. That line belongs to sending: the star still sends `set-main` and is refused in it. Their portrait says *Choose …*.

### The call's "!" stands on who can answer (§11.2 amended)

*"The ! should appear on anyone that can answer"* (owner, 2026-09-16) is held to its words (`answersRequest`): the "!", and the call's
beckon, stand on everybody the server would let **go** (a sending answer they may give). A mother who "does not go" carries none. When
nobody of the family may go, the "!" stands on the one who gives the family's *Nobody goes*, the person the call's menu sends it for, so
the call can still be answered. A request with no sending answer at all - the army's request for supplies, handed over by whoever is
at home - stands on everybody it is put to, as before. The menu itself is unchanged: every answerer, the greyed ones with the server's
reason.

### Tips, spaced (docs/LESSON.md §9)

At most one tip at a time, as before; **none while a card or dialog is open** - the house site (once a place can be chosen: through the drive in it only says the wagon has not reached the land), the stake, the house plans and
placing the house, the wagon, how they go, the call's menu, a rider, the rooms, a town scene, the journal, the shot, the ending (not
the card beside a person, which opens for the very matter a tip explains: the tip keeps clear of it) (`TIP_WAITS_FOR`, public/app.js) - and **fifteen seconds clear after one is put away** (`TIP_GAP_MS`). A tip waits rather
than being retired. So the arrival no longer meets three tips in thirty seconds, and a tip never stands under the house plans' dim,
where its *Got it* pressed the dim and closed the plans. The arrival's tip is the drive in only, not the camp moving to the house site.
Every tip is one or two short sentences, and every button it names is named as the screen names it (tests/simple-ui.test.mjs holds each
quoted name to a real control).

### Also fixed from the play-through

*Set the house here* is held to the foot of the site card while the card scrolls (it stood 33 px below the card's fold at 1366 wide and
151 px at 1024); an empty last name says *"Type a last name for your family first."*; a family already made opens straight into the
game on another tab, without *Make my family*; and the journal's roster reads in sentences (*"Charity Hill is resting at home."*, not
*"Charity Hill: rest, Family 1 home, well"*; public/roster-line.js).

No save field, action or saved state changed and no save version moved: `dark` is a projection field, absent while it is light.
Evidence: tests/short-bar.test.mjs (9) and tests/simple-ui.test.mjs (7), every one seen failing under its injection;
`npm run test:simple-ui` (docs/evidence/simple-ui-browser.json and its pictures); the regressions put back are
docs/evidence/simple-ui-injections.json (21 unit, 6 in the browser, all caught). Same computer, headless Chrome: no Chromebook.

## Amendment, 2026-12-30 — out of food, somebody on Auto looks for some

Owner, by multiple choice, changing the rule of 2026-09-25 (§16) that a person on Auto whose task cannot be done works about the place: *"#1 [yes, look for
food], but they should still be able to starve without player intervention."* The row says *"Auto: looking for food, for there is none in the house. It will
not be enough."* The rule and its measure are docs/HUNGER.md §12.

## Amendment, 2026-12-28 — Auto asks for a job; two works lit; one hunger warning (game review, "Do 1-6 in order")

- **Auto asks first.** Pressing *Auto* on somebody with nothing to keep at opens `#auto-ask` (public/auto-ask.js): "What should Hiram keep
  doing?", with the jobs the server says they could keep at (`GET /api/auto-jobs`, sim/auto.mjs `autoJobs`). Auto goes on when a job is
  given (`set-auto` with `chore`), and not before. Closing it leaves Auto off. A job that must wait says why. Somebody with a job
  remembered goes straight on, as before; so does a small child, whose Auto chooses for itself.
- **Two works lit at most** (public/short-bar.js `litWorks`). While food was low every way to food was lit, six at a time, which pointed at
  nothing. Now, in order: the guided start's step; food, two ways when the family is out of food or worse; the house wanting doing; the
  surest way to food. Nobody already at food is pointed at more. The ways not lit go behind "More" by the short bar's own rule.
- **One warning for a hungry family** (`needsOf`). The "!" stands on the row of whoever has least time and names everybody starving.
  The faces still show each person's hunger. The story says a family grown weak in one line (sim/hunger.mjs).
- **The journal without the day's round.** The server no longer sends a family its lines of importance 1 (sim/world.mjs `projectWorld`):
  about forty a day of setting out, helping and finishing pushed out the sale and the sickness. A line said again is listed once, with
  how often (`storyLines`). The family's whole story is kept, and the ending still reads it.

## Amendment, 2026-12-30 — clear space on a small screen (the study's fifth suggestion; owner: "I like all eight of your suggestions")

At 1366x633, a Chromebook's page, a family of eight showed three faces with 200 px of map empty under them, and a card or a list of jobs stood over the rest.

- **The whole family is in sight.** The column stops above the ability bar only where the bar stands *across* it (`columnRoom`); beside a bar in the middle of the
  screen it runs down to the foot. This gives way on the 2026-09-21 rule ("the left column stops above the ability bar") only where the two do not meet. A bar that grows
  wide - "More" opened - is stopped above, in the same frame. While the bar steps aside it is remembered where it stood.
- **Two to a line** (`#family-panel[data-faces=true]`). When the rows still do not all fit with the auto sentences gone, everybody but the person chosen is a face with
  a name and the auto switch, two to a line; a baby keeps its one word. Choosing somebody gives them their whole row. Eleven fit at 1024x600, twenty at 1366x768. Making
  somebody else the main person there takes their face first, then the star.
- **Six works, then "More"** (`SHOWN_AT_MOST`). What a person is at, what glows and what is named on the screen is never moved to make six. Travelling to a town
  gives way first where going there to trade is on the bar, then the garden and small game, then the last on the bar.
- **The house's and the field's cards** run down past the bar where they stand clear of it, so five houses can be read without scrolling, and go to the right, under
  First days, where the open names leave no room before the middle of the map (they were 94 px wide at 1024x600).
- **The rider's news stays.** His first words are pinned over the scene once the talk has gone on past them (`#encounter-news`; docs/HOST_PAGE.md is not touched).
- **People stand out.** A soft pale light stands behind the student's own people on the map (`standOut`, public/app.js), one for a crowd standing together.
- **Words only over somebody there.** A bubble whose speaker is off the picture is not drawn (it stood at the top of the screen over nobody), and two children
  talking at once never say the same thing (`talkLines`).

Checks: `npm run test:clear-screen` (three sizes, names shown and hidden), `tests/clear-screen.test.mjs`, `tests/family-column.test.mjs`, `tests/short-bar.test.mjs`,
`npm run test:clear-screen-injections`. On this computer only; a real Chromebook has not been tried.

## Amendment, 2026-12-31 — what a child pressing at random found

Robots pressed every button on a student's page at random through the autumn, the winter and the Scrape, with the contrast of every word
measured under the pointer. No page error in over 4,000 presses. What they did find, all fixed:

- **One question, once.** What the road or the order to leave asks was on the person's card with its answers *and* in the message beside it. The
  message folds while that card is open (`askedOnCard`, `public/military-attention.js`).
- **Boxes give way.** "Place your house" lay over the call to arms, the order to leave and a deer with eleven seconds on it, and stayed up while the
  family was a hundred miles off. The house and plot boxes hide while something asks with a clock, close when the family has left its land, and open
  one at a time (`putAwayPlacing`). The journal and the tips read again no longer lie on each other.
- **Folded messages can always be pressed** beside an open "First days" list, where they were a sliver on the map's foot.
- **No button's words go out under the pointer.** One dark hover colour served every button; the pale ones (the journal's ×, the store's + and Coin,
  the way just chosen) lost their words. A button is now only lighter under the pointer.
- **Nothing is offered that is always refused:** no star on a child under ten, no Rest or Work about the place beside "Call off the work".
- **A room opened for the first time** stayed an empty page until something else was pressed; it draws itself when its pictures come.
- **Auto for a whole class** stopped when a child on Auto died: one flag was left behind (`childAuto`) and the server left Auto out of every tick
  after. `tests/childhood.test.mjs`.
- **The room shows its shelf.** The picture of a room filled the panel on a Chromebook, and what may be set out in it was below the fold; the room is
  drawn smaller so the shelf stands under it (`TRAY_ROOM`, `public/interior.js`). The room closes when the family leaves its land.
- **An army is named once.** The auxiliary volunteers for the war and for the year stand at one place and were written twice, one over the other.
- **No star and no Auto on the dead or a prisoner**, who cannot be asked for either.

The random child is a check of its own now: `npm run test:random-child` (`scripts/random-child-browser-proof.mjs`), through the autumn and the Scrape. It was
seen failing with the old hover colour put back and with a fault thrown inside `advanceAuto`.

## Amendment, 2026-12-31 (b): found by pressing the winter and the last days at random

`npm run test:random-child` plays the winter and the last days with their ending as well, and holds the page to one rule more: **one box to
choose in at a time, and none left up when the story is told** (`crowded`). What it and its pictures found:

- The house's place and a plot's chooser stood one on the other. The house's gives way to the plot's and comes back after it. With both up, a
  press on the map for a hunt had moved the *house* (`siteLooking`).
- After the ending the planting box, *Get ready to leave* and the Auto switches were still there, and could only be refused (`storyOver`).
- Somebody taken prisoner at home stood on in the yard (`takenAway`, `public/motion.js`). A prisoner of a battle is still that battle's to draw.
- A refusal stayed on the screen until the next order went through. It goes after twelve seconds.
- The neighbours, the journal and the tips read again put each other away.
- A message over the map keeps its room: it stands above the job bar as the bar stands now, or beside the lowest box, and is never squeezed to a line.
- A line of words on the job bar lies flat across it. A person's card and a trade's card step clear of the bar and of the boxes on the right; the
  bar is measured again twice a second, for it grows and shrinks between ticks.
- *Show names* moves an open chooser off the rows at once. It had waited for the next tick, nine seconds at Study.
- *Pick a house* can be put off: **Later** folds it to its title and *Choose now*, the names open again and a tap on the map is the map's. On a farm the
  army has burned it begins folded.
- Once the story is told there is no star, no Auto line, no work on the bar and no *Neighbours*; an order sent anyway is answered "The story is told."
  It had said "Wait until the class is running."
- *Get ready to leave* is drawn as the button the card is there for. Its dun looked switched off.
