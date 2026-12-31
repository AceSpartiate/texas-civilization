# Battles that happen where people can see them

**Owner direction, 2026-09-25** (after watching every conflict and finding "npc's just standing around … no one worried at
gonzales that the mexicans are coming … no group of women making the come and take it flag … the battle itself never
actually takes place … no smoke from the gunfire. this is true of every conflict i've looked at"):

> go ahead, build it for every conflict. wouldn't the mexican army be in rows, but the texians in unorganized chaos?
> shouldn't there be talking, orders given, taunting etc? it's okay to make battles last longer to show the full
> experience as long as it appears correct to the player. players that have a character there should get an alert to
> watch. if they sent a character, it needs to happen in such a way that their character arrives in time to participate
> and does participate. after each battle different things will happen for each battle. sometimes it might be
> appropriate for them to come home. other times, not. build it reasonably, and interactively for the player. players
> should walk away understanding what happened.

This is the go-ahead `docs/MILITARY_EXPERIENCE.md` step 2 was waiting for. It amends that plan's order (every conflict,
not the Alamo first) and `VISION.md` §16 is the binding frame: formations, marching, musket fire, artillery, advances,
retreat, surrender, soldiers falling and wounded carried; no gore; no general-purpose tactical war game; aggregate
forces that resolve visually into miniature people; player characters individually preserved.

## 1. What was there on 2026-09-25 (the finding)

- **Gonzales** was the only drawn battle: 12 sampled figures a side, `volunteer/regular-fire-reload` played **once** per
  phase (the clip does not loop, so the line froze in the ramrod pose), one puff of smoke for about two seconds, an
  exchange of 10–19 real seconds at Study pace. Formations jumped once a tick. The Host received no live battle; the
  spotlight framed the town, not the field.
- **Every later conflict** — Concepción, the Grass Fight, the storming of Béxar, San Patricio/Agua Dulce, the Alamo,
  Coleto, the Goliad massacre, San Jacinto — resolved in one `once(...)` call inside one campaign tick (~9.5 s), as
  words, a spotlight and `rollFates`. Nothing on the map.
- **Before a battle** nobody reacted: four invented Gonzales residents on a fixed round, no alarm, no flag, no muster.
- The art library already holds march / aim / fire / load / ramrod / injured / reclining / surrender for volunteers and
  regulars, dragoons, cannon with recoil, gun crews, `musket-smoke`, `cannon-smoke`, `muzzle-flash-e/w`, `dust-*`.

## 2. Decisions taken under "build it reasonably" (the owner may overturn any of them)

Put to the owner as multiple choice on 2026-09-25 and dismissed; the owner then said "build it reasonably". These are
the choices this build makes, each recorded so it can be reversed in one place.

1. **Who watches live.** The Host's screen shows every battle live and its spotlight frames the **field**. A student sees
   a battle live when one of their family is in it, or is at a place it can be seen or heard from (the town beside it).
   Nobody else sees it until word reaches them. Fog of war and server-filtered knowledge stand.
2. **How long.** While a battle's fighting phases run, the shared clock is held to small steps so the fighting plays
   for roughly **3–6 real minutes at Study pace** (scaled for Brisk/Quick), and the build-up is paced to be seen. The
   whole class shares one clock; no household gets a private timeline. The clock never runs *faster* during a battle.
   **Since 2026-09-30 (owner: "it happened too fast"; §15.1)** the fighting is also never watched in fewer real seconds than its
   floor at any pace (Gonzales 120 s at Quick, where it was 34).
   **And the smoke and the class view (owner, 2026-09-30; §15.2, §15.3):** black-powder smoke that banks up, drifts and lingers,
   and the Host's camera filming each fight by itself.
3. **Falling.** In battles where people died, soldiers fall and lie still — no blood, no gore, no graphic bodies — and
   the wounded are carried off afterwards (`VISION.md` §16 names both). This reverses the earlier drawing choice in
   `public/motion.js` that no figure is ever drawn lying down, for battles only. Gonzales had no deaths: nobody falls.
4. **Order and disorder.** Each side is drawn as it fought, per engagement, from the research — not one rule for all.
   Mexican regulars generally in drilled ranks, firing by rank on command, officers and drums/bugles; Texian volunteers
   generally loose — scattered, at their own pace, each on his own reload, using cover. Where an engagement differs
   (the Alamo's defenders on the walls, Concepción's men under a riverbank, the Béxar street fighting through houses,
   San Jacinto's line that dissolved into a rout) the engagement's own staging wins.
5. **Talk.** Speech is drawn over the speaker. Three kinds, each labelled in data: **documented** words (with a claim
   ID, only where a source records them), **reconstructed** orders and calls typical of the force (Spanish commands on
   the Mexican side with an English gloss under them; drill words; generic shouts), and **reconstructed** taunts and
   worried talk, **never attributed to a named historical person** (`HISTORY.md` on the cannon's slogan: it is "not
   authorization to invent a spoken taunt or attribute one to a specific person"). A named person speaks only words a
   source gives them. Disputed words (Travis's line, the *degüello*) are labelled as tradition or dispute where shown.
6. **Arriving in time, and taking part.** A person a family sent to a fight is there before contact and is drawn in the
   force, doing what it does (firing, loading, advancing, falling back). If a route or an offer's timing would make
   them late, the offer, the departure or the pace changes — never the historical date. Their fate (where the battle
   had casualties) resolves at a staged moment inside the fighting, visible to those watching, not all at once in a
   tick. The fixed macro-outcome of each battle never depends on who came.
7. **The alert.** A family with somebody in or at a coming fight gets a card through a person before contact — "the
   Mexicans are coming / the army moves at dawn" — with **Watch**, which frames the camera on the field. It never steals
   the camera mid-drag or mid-command, never queues on top of an open decision, and is not sent to a family with nobody
   there.
8. **Afterwards, per battle.** Each battle ends in its own aftermath scene and its own consequences — some people come
   home, some cannot. The families who had somebody there get, through a person, an account in plain words of what
   happened, what their own person did, and why the battle ended as it did, and a choice where the history offered
   one. This is what "walk away understanding what happened" is held to.

**Amended 2026-10-05 (owner: *"When my character reached Gonzales I never received a notification that he was participating in
battle"*; docs/MILITARY_EXPERIENCE.md, *Away at the war*).** §2.6–2.8 now hold for a far family's volunteer too: one who answered his
settlement's call and stands in Gonzales when the men go up the river is enrolled with the force without a second question and is
alerted, placed in the line and given the account (`sim/directors.mjs` `enrolVolunteers`, `FIC-GONZ-1175`); one whose ride brings him
after the fight is told it by the men in the town (`tellTooLate`), since the call reached his settlement too late for any road to
bring him in time - the date never moves. Between fights he is at the volunteers' camp's work, not standing in the town.

## 2b. Decided by the owner, 2026-09-25, by multiple choice over docs/battle-research/staging.md

1. **The Alamo — a student may watch their own man fall.** It is drawn without gore and the camera stays on the wall.
   The rest of the family's story (news, the journal, what the others at home know) learns only when the word reaches
   them.
2. **The worst killing is shown like the battles.** The Goliad massacre and the slaughter after San Jacinto are drawn as
   the battles are: figures fall and lie still, no gore, no graphic bodies (§2.3). The research's gentler recommendation
   (far off, heard, then told) was declined. The escapes, those spared and the facts are still told plainly afterwards.
3. **Béxar as four held episodes**: the entry at 3 a.m. on December 5, the fighting where Milam died, the Priest's House,
   and the white flag, about 12 real minutes in all, with the town fighting at a slower pace between them; a family's
   man's fate lands on a day weighted by the real daily losses.
4. **The map extends south to the Nueces**, so a man who went south is really at San Patricio and the fights at San
   Patricio and Agua Dulce are drawn where they happened.
5. **The Alamo is the longest.** The owner: "I'm assuming that the alamo is the longest since it's a long siege?" The
   thirteen days of siege (February 23 – March 6) are played as a living siege — the daily bombardment and the
   defenders' answer, the Mexican batteries and lines creeping closer, couriers going out, the Gonzales relief riding in
   on March 1 — and the assault itself is the longest held single fight.

6. **The Come and Take It flag is drawn on the field, and the men shout its words** (owner, 2026-09-25, after v2026.09.25.6
   shipped without either: "have the flag be drawn, and have the men say it as a taunt of sorts"). The flag stands over
   the gun with the Texians from the rendezvous to the march home. Unnamed volunteers shout "Come and take it!" at the
   dragoons after the dawn skirmish and as they wheel away, and one of the eighteen calls it across the river after the
   refusal on September 30. Every shout is `tradition`, glossed as remembered later, never in a named mouth — no 1835
   document has anybody say it (`HIST-TEX-469`, `FIC-GONZ-419`).

**Decided by the owner, 2026-09-26, by multiple choice** (put after the south, the Alamo, Concepción, Coleto and San Jacinto were
built):

7. **Superseded the same day by §2b.12 (the creek crossing, about sixteen miles out).** **Agua Dulce Creek is placed twenty-six miles below San Patricio, per the Handbook of Texas (TSHA)** — not Wikipedia's
   point near Banquete, about ten miles out, which the south's build had used. The record gives no bearing, so the distance is
   the walked road's own: the ground is where the least-effort road south from San Patricio measures 26.0 miles (-97.81,
   27.639), a mile and a third short of the end of the walked road where Grant's men wait with the horses. So the drive north
   is short: Grant's party sets out at half past eight (it was half past five) and the charge stays at half past ten; Grant's
   ride south on February 20 is to the same road's end and did not change. The creek the map's NHD calls Agua Dulce is crossed
   by the road about sixteen miles out, not at the ground; the account and `HIST-TEX-512` name the Handbook's placement as the
   one chosen and the other as the dispute. A class saved with the ground near Banquete has it moved at the save's door while
   Grant's drive has not begun (`sim/south.mjs` `moveAguaDulce`); one that has fought there keeps it. No `saveVersion` bump.
8. **The prisoners taken at San Patricio and Agua Dulce are walked south out of sight.** They are seen marched away down the
   road south and at its end (`matamoros-road`) are gone from the map (`service.offMap`: not drawn, not seen by another family
   there, the camera let go) — not left standing at the road's end. Their fate is told later, with the word, and its dispute
   (`HIST-TEX-510`).
9. **Recorded, no change:** Béxar's between-episode pace (`background`) holds the class only while a played, present family has
   a man in the town (`watchedByAFamily`); with nobody there the storming's quiet hours go at the class's own pace.
10. **Recorded, no change:** a family whose man is killed at Béxar learns it from the victory news on December 15
    (`bexar-victory`, `tellStorming`), not at the moment he falls.

**Decided by the owner, 2026-09-26, by multiple choice** (put after the whole class was measured at 3 h 37 min at Study, 84
minutes of it the battles):

11. **"Keep fighting, speed lead-ups."** Every battle's **fighting** still plays at full length on the Host's screen whoever is
    there. The **quiet days and hours around it** - the lead-up, the aftermath, the lulls between a day's assaults - pass at the
    class's ordinary pace **unless a played, present family (not run by the neighbours, not absent) has somebody there**; then
    they are held as before. One generic mechanism: a phase marked `quiet` (§13). A class with nobody's family at the lead-ups
    saves 19 minutes at Study (3 h 37 min to 3 h 18 min); a class with a played family's man at every fight takes as long as
    before but for Agua Dulce's longer drive (§2b.12; five ticks). §13.4.
12. **"At the creek crossing, 16 mi."** Agua Dulce is fought where the road south from San Patricio crosses the creek the map's
    NHD calls Agua Dulce, about sixteen road miles out (15.6) - replacing §2b.7's twenty-six miles, which the integrator had
    placed on the owner's earlier choice. The record gives neither: the Handbook of Texas says "twenty-six miles below San
    Patricio" and Wikipedia's point is near Banquete, about ten miles out. The charge's caption, the account and `HIST-TEX-512`
    say plainly that this telling places it at the creek crossing, that the Handbook gives twenty-six miles and that another
    placement puts it near Banquete. The ground is a quarter mile south of the road's ford on the creek, on the bank Grant's men
    came up to with the herd; the walked road's end, where they wait, is 11.7 road miles on. So the drive north is longer: Grant's
    party sets out at **ten to seven** (it was half past eight at twenty-six miles, half past five near Banquete), a drive of 2 h
    40 min at the herd's three miles an hour, and **the charge stays at half past ten**. A class saved with the ground at either
    earlier place has it moved at the save's door while Grant's drive has not begun (`sim/south.mjs` `moveAguaDulce`, unchanged:
    it moves any ground that is not the built map's); one that has fought there keeps it. No `saveVersion` bump. Only the ground,
    the two roads through it and the creeks drawn round it changed in the map (decoded; the fords are the same fords).

Every other question in `docs/battle-research/staging.md` takes its recommended answer.

## 2c. Famous people — decided by the owner, 2026-09-26

Asked after `docs/battle-research/famous-people.md` found that no famous person is a person in the game. Owner: "famous
npc's: have we taken the time to ensure they do what they're supposed to? they should be labelled, saying and doing the
things that they likely would have, dying the way they should (Travis, Bowie, Crocett come to mind as an example)."
Then, by multiple choice:

1. **Crockett, as de la Peña tells it.** He fights through the dawn assault; after it ends, about 6:30, he is among the
   handful of men found alive and brought before Santa Anna in front of the Alamo, who orders them killed; officers kill
   them with swords, drawn without gore. Labelled as one account and disputed, with the killed-fighting account (Joe,
   Susanna Dickinson, Ruiz) named on screen too, and the dispute over the de la Peña narrative's authenticity stated. (The
   owner first described him fighting all night, captured the next morning and shot by a firing squad while Santa Anna
   ate breakfast; told that no source supports the night, the firing squad or the breakfast, the owner chose de la Peña.)
2. **Names on the map, no cards.** Famous people are drawn with their names; nothing is tapped for a "who was this" card.
   What a student learns of them comes from what they do and say, the captions and the accounts afterwards.
3. **Joe is named, and his actions are carefully recreated** from his own testimony (reviewed sources only; his humanity
   and constrained choices intact — `docs/MILITARY_EXPERIENCE.md`): with Travis at the north wall, back to the quarters
   after Travis fell, firing from there, found and spared, brought before Santa Anna, and sent to Gonzales with Susanna
   Dickinson. No text may say "every man was killed" without Joe.
4. **Famous words nobody wrote down at the time are spoken, labelled tradition** — Travis's line in the sand, Houston's
   "Hold your fire", Santa Anna as "the Napoleon of the West" and the like are said on the field in a dashed bubble with a
   gloss saying they were told later, as "Come and take it!" is at Gonzales (§2b.6). They are never shown as documented.

5. **The Twin Sisters are treated the same way** (owner, 2026-09-26: "Treat the Twin Sisters in a similar fashion."). The
   two cannon sent by the people of Cincinnati are named on the map and followed as famous things across their dated
   itinerary, from their arrival with Houston's army in April 1836 to the skirmish of April 20 and the battle of April 21,
   served by their documented crews and commanders (Neill until he was wounded on the 20th; Hockley and McCulloch on the
   21st — to be checked), firing when and from where the record puts them. What is documented is shown as documented;
   the stories told later (their naming for the Rice twins, the load of broken horseshoes, where they went and where they
   are buried) are spoken or captioned as `tradition`, never as the record.

6. **Emily West is included** (owner, 2026-09-26: "include Emily West"). A free woman of color from New York who came to
   Texas in 1835 under a contract to work for James Morgan at New Washington; taken by the Mexican army when Santa Anna
   burned New Washington on April 16, 1836, and in the Mexican camp at San Jacinto; she applied for a passport to go home
   to New York in 1837 (to be checked against sources before shown). Named on the map and followed along that itinerary
   like the others. The "Yellow Rose of Texas" story — that she kept Santa Anna occupied in his tent when the Texians
   attacked — rests on one hearsay note written years later (Bollaert, 1842) and is widely doubted: it is shown only as
   `tradition`, in plain words fit for a middle-school class, never as the record and never sexualized. Her dignity and
   her constrained choices are kept as `VISION.md` §15 asks; she is a person with her own story, not a device of the
   battle. **How the tradition is staged** (owner, 2026-09-26, by multiple choice, after being told the concern that she
   was a captive and flirting can read as her choosing her captor): on the afternoon of April 21, a picnic laid out in
   Santa Anna's tent area, and she flirts with him — kept light and non-physical: talk, laughter, a meal served — so he is
   there when the attack comes. Captioned as a story told later, with the dashed `tradition` edge; the caption also says
   she had been taken by his army at New Washington five days before. Her flirting lines carry a stage direction in the
   bubble — *sarcastically*, or the like (owner: "maybe in the chat bubbles where emily is flirting with santa anna it says
   *sarcasticly* or something like that?") — so a class reads that she is playing a part with her captor, not sincere.

   **Her words, as built (2026-09-26, §14).** She says five short lines at the picnic, each drawn with a stage direction in
   italics ahead of the words - *sarcastically*, *dryly*, *with a forced smile*, *quietly* - so a class reads that she is playing
   a part with her captor, not sincere. They are the game's words in a named mouth: the one exception, by the owner's choice, to
   the rule that a named person speaks only what a source gives them. Each is `tradition` (dashed), glossed as a story told
   later and that his army had taken her at New Washington five days before; light, never physical, never sexualized; Santa Anna
   is given no words (`FIC-GONZ-458`; `manner` on a line, §6.5; `tests/famous-people.test.mjs`).

   **Implemented art and staging, 2026-09-26:** Emily has a yellow-dress, uncovered-hair directional sheet and a four-pose seated picnic conversation; Santa Anna has paired conversation and alarm poses, and the camp has separate tent and meal props (`scripts/art-deliveries/famous-people.mjs`, `famous-picnic.mjs`). `legendScene` begins at 13:00 on April 21 near the Mexican camp and ends after the first guns. Its battle caption and dashed on-map label say this is a later story. The real outcome does not depend on the scene. Santa Anna is given no words there; Emily West's are the game's, as tradition with their stage directions, by the owner's addition above (`HIST-TEX-560`, `FIC-GONZ-560`, `FIC-GONZ-458`).

Every other question in `docs/battle-research/famous-people.md` takes its recommended answer (about fifteen people carried
across events on a dated itinerary; named deaths drawn without gore; killings after surrender other than Crockett's told,
not drawn; Bowie in his south-side room, lying still when that barrack falls, the manner marked disputed; famous people
on the campaign map under the normal sight rules).

## 3. The shared contract (what every engagement is built on)

- **`sim/battle-stage.mjs`** — the one engine. An engagement is data (`sim/battles/<id>.mjs`): its site, its start
  moment on the director's `TIMELINE`, its **phases** (`alarm → approach → contact … → fallback → aftermath`, the actual
  phases and their game-minute lengths from research), each side's **style** (`ranks`, `loose`, `wall`, `bank`,
  `street`, `column`, `mounted`, `rout`), each side's count (as documented; a drawn sample when it is large), the fire
  each phase carries, the lines spoken in each phase, the moments casualties fall, and the aftermath. State lives in
  `world.battles[id]` and is **recomputed from the clock where it can be** (as `moveFormations` re-anchors), so a save
  opens where the fight is; an old save with no `world.battles` defaults it empty — **no `saveVersion` bump**.
- **Pacing** goes through `sim/military-pacing.mjs` (`militaryMinutes`), not a new clock.
- **Projection** follows §2.1 and the existing knowledge rules; a household's view carries only what its people there
  could see; the Host gets it live. No future phases, no hidden fates before they fall.
- **`public/battle-view.js`** — the one renderer: figures placed by style with a stable per-figure seed; each figure on
  its own looping cycle (aim, fire, load, ramrod; ranks fire together on the officer's word); muzzle flashes; smoke that
  **accumulates, lingers and drifts with the day's wind** and thins when fire stops; cannon served by a crew; figures
  moving smoothly between server positions, never jumping; speech bubbles; falling and carrying; flags where documented.
  It replaces `drawFormations` in `public/app.js`.
- **Nothing in a formation is a person.** Sampled figures are pictures of a count (`FIC-GONZ-006`); a family's own
  people are the real entities, drawn in the force at their own positions.
- Missing art is requested in `docs/ART_REQUESTS.md` and stood in with `stand-in:` per `CLAUDE.md`; deliberate
  simplifications carry `ceiling:`. New claims get IDs in `HISTORY.md` (blocks reserved below).

## 4. Claim blocks reserved for this work

| Block | For |
| --- | --- |
| `HIST-TEX-460`–`-479`, `FIC-GONZ-410`–`-419` | Gonzales: the town before the fight, the flag, the muster, the parley, the fight |
| `HIST-TEX-480`–`-489`, `FIC-GONZ-420`–`-424` | Concepción and the Grass Fight |
| `HIST-TEX-490`–`-499`, `FIC-GONZ-425`–`-429` | The storming of Béxar |
| `HIST-TEX-500`–`-509`, `FIC-GONZ-430`–`-434` | The Alamo assault (the siege's own claims stay in the `-430`–`-449` block) |
| `HIST-TEX-510`–`-529`, `FIC-GONZ-435`–`-444` | San Patricio / Agua Dulce, Coleto, Goliad, San Jacinto |
| `FIC-GONZ-445`–`-449` | The engine itself: pacing, viewers, falling, talk rules |
| `HIST-TEX-540`–`-579`, `FIC-GONZ-450`–`-459` | The famous people (§2c, §14); `HIST-TEX-560` and `FIC-GONZ-560` are the Yellow Rose picnic's |
| `FIC-GONZ-1050`–`-1054` | The fights watched (§15, §16, owner 2026-09-30): `-1050` the real-time floor, `-1051` black-powder smoke, `-1052` the film on the class view, `-1053` the speed inside the fight, `-1054` what is filmed and the hold on a man hit |

## 5. Build order

1. The engine and renderer, rebuilt first on Gonzales's fight (with the arrival guarantee for the upriver march). **Built 2026-09-25, not released: §6.**
2. In parallel: Gonzales's town before the fight (alarm, the flag, the muster at the ford, the cannon), and a staging
   sheet per later engagement from the research already in `docs/battle-research/`.
   **Gonzales's town: built 2026-09-25, not released** - `sim/town-scenes.mjs` and `public/town-scenes.js`, researched in
   `docs/battle-research/gonzales-town.md` (`HIST-TEX-460` to `-469`, `FIC-GONZ-410` to `-413`), described in
   docs/GONZALES_ART.md. It draws Castañeda's camp on the far bank from noon on September 29 to his move upriver on the
   morning of October 1 (`camp-mound`, `camp-leaves`); the fight's engine takes the field from there, and if it draws that
   camp itself the town's two beats come out in one place.
3. The later engagements on the engine, each with its aftermath. **The storming of Béxar: built 2026-09-25, not released: §7.** **San Patricio and Agua Dulce: built 2026-09-25, not released: §6.13-6.15.**
4. Released to live after each wave.

## 6. The engine as built (2026-09-25, wave 1: Gonzales)

Built as §3 described and rebuilt Gonzales's fight on it completely; the later engagements are copies of what follows.
Claims: `HIST-TEX-470`–`-479` (the fight, from docs/battle-research/gonzales.md), `FIC-GONZ-415`–`-419` (its staging) and
`FIC-GONZ-445`–`-449` (the engine's rules). The build order of §5 step 1 is done; not released.

### 6.1 Where it is

| Piece | File | What it does |
| --- | --- | --- |
| The engine | `sim/battle-stage.mjs` | Checks an engagement's data when it loads (`checkEngagement`), dates its phases (`schedule`, `phaseOffset`), reads where it stands off the clock (`battleState`), holds the clock for it (`battleStep`), and builds what a page may see (`projectBattle`). Keeps who of the families was in the force (`armBattle`, `world.battles[id]`) and holds them there (`heldByBattle`). |
| An engagement | `sim/battles/gonzales.mjs` | Data only, and its ground (`gonzalesGround`) read off the map. Imports nothing from the director, so the clock can read it without a cycle. |
| The director's part | `sim/directors.mjs` | Dates the old moments from the engagement (`approach`, `exchange`, `withdrawal`, `resolved`), opens and shuts the call to join (`upriver-call`, `marchCloses`, `joinPlan`), walks people to the men and places them in the line (`endWithTheForce`, `standWithTheForce`), sends the alert, the gun heard in town, the Host's spotlight and the account (`advanceGonzalesFight`, `gonzalesAccount`), and decides who is sent the fight (`directorProjection`). |
| Pacing | `sim/military-pacing.mjs` `battleMinutes`, called from `militaryMinutes` and from `calendarMinutes` on the invented map | The clock held to the phase's step. |
| The renderer | `public/battle-view.js` | Replaced `drawFormations`. Lays sides out by style, runs every figure's own cycle, the volleys' words, flashes, smoke on the wind, the gun, falls, the parley, speech, and poses a family's person (`memberPose`) for `drawFigure`. |
| Talk | `public/speech.js` | One bubble for every scene that talks. |
| The card | `public/military-attention.js` | `battle` (Watch) and `account` notices; `watchField` and `fieldWatch` in `public/app.js` frame the fight. |

### 6.2 Adding an engagement

1. Research it into `docs/battle-research/<id>.md` with a staging sheet (phases with clock times, each side's style,
   counts, fire, lines split documented/reconstructed, casualty moments, aftermath) and claim rows in its reserved block
   (§4).
2. Write `sim/battles/<id>.mjs` exporting one frozen object shaped as §6.3, and add it to `ENGAGEMENTS` in
   `sim/battle-stage.mjs`. It is checked when the module loads; a malformed one stops the server rather than a class.
3. In the director that owns the date, call `armBattle(world, id, momentOf(world, def.startKey))` every tick, date any old
   milestones from `phaseOffset`, and send the projection: `projectBattle(world, id, { members })` to the Host always and
   to a household only while one of its people is with the force (copy `directorProjection`'s Gonzales branch).
4. Put the families' people in the force: at the site, placed by `looseSlot`/`placeFrom` round the side's
   `sidePlace` as `standWithTheForce` does, recorded in `world.battles[id].participants` (`joined`, `fought`). Anybody
   recorded is held (`heldByBattle`) until `released`.
5. Write the aftermath: who goes where, the account through the person, and `participation` for glory (copy
   `advanceGonzalesFight`'s `home` branch and `gonzalesAccount`).
6. Copy the tests of §6.10 and the browser proof; inject each regression (§6.11).

### 6.3 The data

```js
{
  id, name, startKey,            // a key of the director's TIMELINE; phase 0 starts there
  claimId, outcome,              // the fixed macro-outcome, never dependent on who came
  held: name => '…',             // why somebody in the force can be given no other order
  sides: {
    texian:  { name, count, drawn /* ≤ 60 */, claimId, spread: { width, depth } /* miles */, mounted? },
    mexican: { … },
  },
  noFalling: ['texian'],         // sides the record forbids drawing down (checked against every fall)
  cannon: { side, offset: { along, across }, metal: 'iron' | 'bronze', crew, claimId } | null,
  flag:   { side, kind, offset, words, claimId } | null,
  commands: { volley: [{ text, gloss, kind, claimId? }, …] },   // the officer's words each volley
  phases: [{
    id, title, caption, claimId,
    minutes,                     // game minutes, whole
    step?,                       // calendar minutes a tick while it runs; divides `minutes` and 20; absent: not watched
    contact?,                    // true for the fighting a family's person must be in the line for
    texian:  { style, fire, action, at | from/to | keys: [[minute, point], …], face?: 'away', spread? },
    mexican: { … },
    cannon: [minuteIntoPhase, …],            // each shot, dated
    falls: [{ side, count, at, claimId, wounded?, carried? }],
    parley: { part, people: [{ side, name, mounted? }] },
    lines: [{ id, at, side, role, kind, text, gloss?, name?, claimId? }],
  }, …],
  ground: world => ({ pointName: { x, y }, …, toward }),    // every point a phase names
}
```

`action` is `stand`, `hold`, `advance`, `withdraw` or `gone`. A side on the move between keys is drawn marching
(`sideMoving`); `face: 'away'` turns it its back to the enemy.

### 6.4 Styles and fire

| Style | Laid out as | Used for |
| --- | --- | --- |
| `ranks` | two or three even ranks, 0.021 mi apart | drilled infantry |
| `mounted` | the same with horsemen, 0.03 mi apart, rank gap 0.048 | dragoons, lancers |
| `column` | files of four along the line of march | a column marching or withdrawing |
| `wall` | one rank, close | defenders along a wall |
| `loose` | scattered over `spread`, a 0.02 mi minimum gap, thicker at the front, a third kneeling | volunteers |
| `bank` | loose but shallow and wide, most kneeling | men under a riverbank |
| `street` | loose in a square | house-to-house fighting |
| `rout` | loose, wide and deep | a line that has broken |

Fire: `volley` (a rank fires together on the officer's three words, ranks in turn), `scattered` (every man on his own
3.5–12.5 s wait between loads), `picket` (a few at the front), `none`. A mounted side firing is drawn as the shot at the
rider's hands (a stand-in until a mounted firing pose exists). Every shot is a flash and a puff.

### 6.5 Talk

`kind` is `documented` (a claim ID, solid edge), `reconstructed` (dashed) or `tradition` (dashed, for disputed words
shown as disputed). A named person speaks only a `documented` or a `tradition` line, never a `reconstructed` one, and is
named by the roster (`person: '<id>'`, sim/people.mjs), never by text; the person must be drawn in that phase at that minute
(its `people`, its parley or its legend), so the words come out of their own figure; `checkEngagement` refuses anything else
(corrected 2026-09-26: this said "only a `documented` line" while the code allowed tradition, the audit's error 4; the owner's
§2c.4 settled it as tradition allowed). `manner` is an optional stage direction drawn in italics ahead of any line's words
(§2c.6, `FIC-GONZ-458`).
`gloss` is the English under a Spanish order, or a note of where a documented line comes from ("Macomb's account, in
paraphrase"). Lines are sent as the clock reaches them, and drawn at the real moment of the tick they are dated in.

### 6.6 Casualty moments

`falls` are drawn at their minute: a man going down and lying still (`*-reclining`) and, with `carried`, borne off by two
comrades; with `wounded`, sitting hurt and helped back from the line. No blood, no gore (`VISION.md` §16). A side in
`noFalling` never falls. A family's person's fate, in a battle where people died, is to be resolved at a staged moment
inside the fighting (§2.6) - built for the Alamo (§7.2), where it is.

### 6.7 Viewers, pacing, arrival

- **Viewers** (`FIC-GONZ-447`): the Host, live, focus `battle` while it is fought, spotlight on the field; a household
  while one of its people is at the site (with `members` naming the families' people in the force it is standing beside);
  nobody else, and a reconnect the same. The town seven miles off is told the gun in words (`FIC-GONZ-417`).
- **Pacing** (`FIC-GONZ-445`): only ever slower; lands on every phase's start; a Host's jump refuses while it is fought.
  At Gonzales the fighting (first light to the field cleared) is 36 ticks: 5:42 at Study, 2:24 at Brisk, 0:36 at Quick.
  Every step a battle uses is in `public/motion.js` `CALENDAR_STEPS`, so a tick of it is drawn as a walk, not a jump.
- **Arrival** (`FIC-GONZ-446`): the call is put only while a walk reaches the line before the first `contact` phase with
  forty minutes to spare, and is answered only then; the road ends with the men; the ford is crossed with them; nobody in
  the force is sent anywhere else by hand or by auto until `released`.

### 6.8 Aftermath

Gonzales: at the `home` phase every family's person with the men walks back to Gonzales with them (`withForce`, from
where they stood), and the family is given the account through that person - *What happened*, *What X did*, *Why it
ended so*, and what comes next (the gathering on the real map) - on the card for a day and in the journal. Participation
is `fought` for anybody in the line while it fired. Each later engagement writes its own: who comes home, who cannot.

### 6.9 Presentation evidence

`window.__battleView` (read by proofs only): figures drawn per side, their `regularity` (spread of nearest-neighbour
distance over the mean: about 0.32 loose, 0.026 in ranks), `shotsTotal`, `smoke`, `smokeInView`, `bubbles`,
`linesShown`, `members`, `memberClips`, `cannonShots`, `fallen`, `frameMs` (median and 95th percentile of the battle's own
drawing). `window.__battleCaption`, `window.__watchedField`, and `window.__camera.kind === 'battle'` while Watch holds.

### 6.10 The tests to copy

`tests/battle-stage.test.mjs` (the data rules, the clock, save and old save, the pace, nothing from the future),
`tests/battle-arrival.test.mjs` (every path to arriving late, on both maps, on foot and horse, flood, hold, auto, jump),
`tests/battle-viewers.test.mjs` (who is sent what, the alert, the gun heard, the account), `tests/battle-view.test.mjs`
(the renderer on a recording canvas: layouts, cycles, smoke on the wind, volleys' words, falls, the card), and
`scripts/battle-gonzales-browser-proof.mjs` (`npm run test:battle-gonzales`, a real class through the join flow at
1366x768 and 1024x768).

### 6.11 Proving the checks

`scripts/battle-injections.mjs` injects each regression one at a time - exact-once, CRLF-safe, restored byte for byte -
and requires the check written for it, and only it, to fail: the unit tests by name, the browser proof by its message.
Its record is `docs/evidence/battle-injections.json`.

### 6.12 Limits of wave 1

- ceiling: the dawn charge moves the whole Mexican sample, where forty of a hundred charged; the fifty Texian horsemen are
  drawn on foot. A detachment drawn apart from its side is the way out.
- ceiling: figures stand on open ground whatever is under them; the volley's rhythm is each page's own.
- A family's person is drawn in the militia's firing poses (stand-in, `docs/ART_REQUESTS.md` request 2026-09-25).
- The staged fate of a family's person inside a deadly battle is not built (none is at stake at Gonzales). Built for Béxar: §7.2; San Jacinto (§8), the Alamo (§9), Concepción and the Grass Fight (§10) and Coleto and Palm Sunday (§11) use the same
  path.
- The town before the fight (alarm, flag, muster) is a separate build (`sim/town-scenes.mjs`).

## 6.13 The engine's additions for the south (2026-09-25, wave 2: San Patricio and Agua Dulce)

Generic and additive; nothing Gonzales uses changed its meaning. Claims: `FIC-GONZ-435`, `FIC-GONZ-436`.

| Addition | Where | What it does |
| --- | --- | --- |
| Style `camp` | `STYLES` | Men unformed: drawn lying (`*-reclining`). The staging sheet's §9 proposal. |
| A side in **parts** | `phase[side].parts: [{ id, drawn, at \| from/to \| keys, style?, fire?, action?, pose?, spread?, face? }]`; `partView`; `placeOf` | A side drawn in groups at their own places - Johnson's men on the square and in three houses, the dragoons in two groves. Each part keeps the same figures in every phase (a scattered layout per part, whatever its style), and the parts together never draw more than the side's sample (`checkEngagement`). A side with parts and no place of its own stands where its parts stand. The way out of Gonzales's detachment `ceiling:`. |
| **Poses** | `POSES`: `stand`, `asleep`, `hidden`, `surrender` | `hidden` is men shut in a house: nobody drawn, their shots a flash and a puff at its door and windows. `surrender` is hands up (`*-surrender`). |
| A fall in a part | `falls: [{ …, unit }]` (a part is a unit, as Béxar's groups are) | The part's own men go down; a fallen man **lies where he fell** while his part is marched off (`fallenSpots`). |
| Light | `phase.light` / `def.light`: `'night'`, `'dawn'` | A dark wash over the view; lit scenery and flashes glow through it (`drawNight`, `glow`). |
| Scenery | `def.scenery(ground) → [{ id, kind: 'house' \| 'campfire' \| 'grove', sprite?, x, y, lit: bool \| [phaseIds], trees?, spread? }]` | Houses, a fire, groves, drawn behind the fighting. |
| A herd | `phase.herd: { at \| keys, count, scatter? }` | A drove of horses moving with the drive and scattering in a charge (`drawHerd`). |
| Riders on the Texian side | `sides.texian.mounted` | Drawn riding (`mounted-courier-e`, a stand-in); a family's man with them too. |
| A person's part and fate | Béxar's staged fates (§7.2): `stageFate(world, id, person, { fate, unit, minute })` and `projectBattle`'s `units` and `fates` | The page is told which part each of its own people is in (`memberUnits`) and each one's fate **only from its minute** (`memberFates`); `memberPose` draws him asleep, in the house, firing, hands up (`captured`), or hit and lying still. Reconciled onto Béxar's mechanism at the merge of 2026-09-26: one staged-fate mechanism. In the renderer a side's parts are bodies keyed as groups are (`bodiesOf`). |
| Step 1 | `BATTLE_STEPS`, `public/motion.js` `CALENDAR_STEPS` | A minute a tick for San Patricio's quarter hour and Agua Dulce's charge. |

## 6.14 San Patricio and Agua Dulce Creek (built 2026-09-25, not released)

Staged from `docs/battle-research/staging.md` §4 with the owner's S1 (the map to the Nueces) and S2 (Matamoros kept, the dispute
recorded). Claims `HIST-TEX-510`–`-514`, `FIC-GONZ-435`–`-436`. The map is `docs/MAP_ACCURACY.md` §13.

| Piece | File |
| --- | --- |
| The engagements | `sim/battles/san-patricio.mjs` (night 01:00 → the square 03:00 → the houses → the last house → prisoners gathered 03:35 → 04:15), `sim/battles/agua-dulce.mjs` (the drive north 06:50 since §2b.12 - 05:30 near Banquete, 08:30 for a day at twenty-six miles → the last hour 09:30 → the charge **10:30** → six prisoners 10:50 → 11:50) |
| The director's part | `sim/south.mjs`, called from `advanceAlamo` in `sim/directors.mjs` and from `directorProjection` (one line each) |
| The map at the save's door | `openSouth`, called from `server/storage.mjs` `readSave` |
| The join and the recall | `sim/winter.mjs` (`SERVICE.matamoros` at San Patricio, `southClosing`, `recallRefusal`) and the chore's `travel: 'south'` in `sim/chores.mjs` |

- **Arrival.** A man sent south joins at San Patricio (at Refugio on a map without the south). A man still at Refugio walks on
  (`walkOnSouth`). The join is refused, in words, once the family's quickest way would not reach San Patricio half a day before
  the raid. About six in the morning of February 20 Grant rides south with the men put in his party at the record's shares
  (`grantRides`, `JOHNSON_SHARE`) to the end of the walked road, and at 6:50 on March 2 (§2b.12: the ground at the creek crossing,
  11.7 road miles from the road's end; 5:30 near Banquete, 8:30 for the day it stood at twenty-six miles) they drive the herd north
  to the creek.
- **In the force.** Every man of the party at its muster when the fight is armed is put in it before the first shot, in a part:
  the square, a house, the back door; the lead, the middle or the drag of the drive. He is walked to his place at a runner's pace.
- **Fates at staged moments.** His fate is `fightSouth`'s own roll (`southFate`: `SOUTH_RATES`, frailty-weighted), so no class's
  outcome moved; the engine only chooses the moment and the part (`STAGED`, seeded). At that minute `service.fate` is set and the
  glory awarded; the page of his family draws it from then; `health` changes only with the word (`tellSouth`, unchanged). A killed
  man lies where he fell on his family's map (`service.down`).
- **Nobody can be sent for** once his fight is armed: "... is with Johnson's men at San Patricio, and nobody can reach them now";
  once it has begun or he has been resolved: "No word has come from San Patricio. Nobody can reach him now." - which says nothing
  of his fate. The card offers no recall button (`service.unreachable`).
- **Viewers.** The Host every fight live, `focus: 'battle'` from the first shot, the spotlight on the field; a family only while
  one of its people is in the force; nobody else anything.
- **The alert** at the first shot, at the man's side: "Soldiers in the square! They're at the doors!"; "Horsemen in the trees
  ahead!" (staging §4.7). With Watch.
- **Afterwards.** The escaped ride for Fannin at Goliad at once; the dead lie where they fell; the prisoners are held where they
  were taken until Agua Dulce is fought, then walked out of the walked country toward Matamoros, and at the end of its road
  (`matamoros-road`) pass out of sight, gone from the map (§2b.8; `service.offMap`). When the
  word comes (March 3, March 7) each family that had a man there is told, through somebody at home, *What happened*, *What yours
  did*, *Why it ended so*, and where the accounts disagree; the card stays a day and the journal keeps it.
- **Pace.** San Patricio's fighting (03:00-03:35) is 25 ticks, about 4 minutes at Study; Agua Dulce's charge and the minutes after
  it about 3 1/2; San Patricio's night before, and Agua Dulce's drive (2 h 40 min since §2b.12) and last hour, are watched at their
  steps only while a played family has a man there (§2b.11, §13), and otherwise go at the class's pace. The fates are staged in
  minutes from the first shot (`STAGED` in `sim/south.mjs`), so a drive retimed never moves one.

Evidence: `tests/battle-south.test.mjs` (11), `tests/battle-view-south.test.mjs` (5), `tests/south-map.test.mjs` (8),
`npm run test:battle-south` (16 checks, `docs/evidence/battle-south-browser.json`, screenshots in `docs/evidence/battle-south/`),
`scripts/battle-south-injections.mjs` (`docs/evidence/battle-south-injections.json`).

### 6.15 Limits of wave 2

- ceiling: the horse guard at the ranch four miles out is told, never drawn; no family's man is put in it.
- ceiling: the houses, the lit windows, the groves and the herd stand where this build set them (`FIC-GONZ-435`).
- ceiling: the drive north is drawn in a straight line from the end of the walked road to the ground, within a mile of the road.
- ceiling: the Agua Dulce ground is the road's crossing of the creek the map's NHD draws (§2b.12), a placement the record does not
  give (it gives twenty-six miles, and a point near Banquete); a source placing the fight on the ground would undo it.
- ceiling: a prisoner out of sight keeps his last place on the server (the end of the road south); nobody is shown it, and a
  march to Matamoros beyond the walked country is the way out.
- ceiling: the prisoners' guard is not drawn marching with them; a prisoner column on the engine is the way out.
- The night, the riders, the herd and the groves are stand-ins (`docs/ART_REQUESTS.md`, request 2026-09-25 "the south's fights").

## 7. The storming of Béxar on the engine (2026-09-25, wave 2; not released)

Built from `docs/battle-research/staging.md` §3 as the owner decided in §2b.3. Claims `HIST-TEX-490`–`-496` and
`FIC-GONZ-425`–`-429`.

### 7.1 Where it is

| Piece | File | What it does |
| --- | --- | --- |
| The engagement | `sim/battles/bexar-storming.mjs` | Twenty-two phases from Milam's call (18:00 Dec 4) to Cos's army out of the town (11:00 Dec 14); the ground (`BEXAR_OFFSETS`, staged on the illustrated town's houses) and the mill (`MILL_OFFSET`, 0.45 mile north, read by `sim/army.mjs` `SIEGE_CAMPS.mill`). |
| The director's part | `sim/bexar-fight.mjs` | The walk in from the mill at three (`goIn`), each man in his unit (`placeInTheTown`, `unitFor`), his fate at its moment (`FATE_DAYS`, `fateMoment`), the alerts (`EPISODES`), the Host's spotlight (`SPOTS`), who is sent what (`bexarProjection`) and the account (`bexarAccount`). Called from `advanceStorming` in `sim/directors.mjs`, which dates `bexar-roll`, `assault`, `milam-killed`, `reinforce` and `cos-marches` from the phases, shuts Milam's call at the roll and no longer makes the white flag wait on `ugartechea`. |
| The storming's fates | `sim/army.mjs` `stormingFate`, `resolveStormer` | The one roll `fightStorming` always made, read when a man goes in and applied at his moment; `fightStorming` resolves whoever is left at the flag. |
| Tests | `tests/battle-bexar.test.mjs`, `tests/battle-bexar-view.test.mjs`, `tests/support/bexar.mjs` | A class at the eve of December 4 in seconds; the rules, the clock, arrival, fates, viewers, the account, saves. |
| Proof | `scripts/battle-bexar-browser-proof.mjs` (`npm run test:battle-bexar`) | A real class through the page, 1366x768 and 1024x768; `docs/evidence/battle-bexar-browser.json`. |
| Injections | `scripts/battle-bexar-injections.mjs`, `-list.mjs` | `docs/evidence/battle-bexar-injections.json`. |

### 7.2 What the engine gained (generic, additive; every field optional)

- `phase.groups`: bodies drawn apart from their side (`{ id, side, name, count, drawn ≤ 40, style, at | from/to | keys, fire,
  action, cover?, face?, away?, civilians?, mounted? }`), projected as `view.groups`; a phase may draw at most 170 figures.
  `civilians` never fire and are never drawn falling. A line or a fall may name its `unit`.
- `cover` on a side or group: `loophole` (inside a house: only one man in four is drawn, the rest are flashes and smoke at the
  wall), `roof` (stood up on the house), `barricade`, `sandbags` (the cover drawn in front).
- `def.guns` and `phase.guns`: guns standing on named ground, each shot dated (`[minutes]`) or at an interval through a
  background phase (`{ every, from?, to? }`), projected with their shots so far and fired once each by the page.
- `phase.breaches`: a door or wall worked at from `from` and broken at `at`; `phase.flags` (`kind: 'white'`); `fall.point` and
  `fall.name` for a fall the record puts on a named man at a place (Milam); `def.fallsLinger` (days-long fights carry their
  fallen off); `phase.frame`/`def.frame` (the ground a page is framed on; `battlePoints` in `public/app.js` reads it).
- `phase.background`: calendar minutes a tick at most (whole twenties) while a played family has somebody in the force
  (`watchedByAFamily`); with nobody, and between any two phases, `battleStep` still lands a tick on the next watched phase.
  `BATTLE_PACES` joins `BATTLE_STEPS` in `public/motion.js` `CALENDAR_STEPS` (120 added).
- **Staged fates** (§6.6's gap): `stageFate`, `fatesDue` and `world.battles[id].fates`; `projectBattle`'s `units` and `fates`
  options send `memberUnits` and, only once each minute has come, `memberFates`; `memberPose` draws the member hurt or lying
  still at that moment. Built for Béxar; a Concepción builder adding the same should reconcile on merge.
- `directorProjection` takes `{ seen }` (who this page already sees; `sim/world.mjs` passes its `others`).

### 7.3 Numbers

Held episodes, at Study (9.5 s a tick): the entry 27 ticks (4.3 min, with the roll), Karnes, the yard and Milam 19 (3.0 min), the Priest's
House 16 (2.5 min), the flag 12 (1.9 min) - about 12 real minutes, measured by `tests/battle-bexar.test.mjs`. Between them,
with a played family's man in the town, about 47 background ticks (7.4 min); Milam's call and Cos's march out add about 12
(1.9 min). Before this the storming cost about nine campaign ticks. The page draws the storming in at most 6.4 ms at its
slowest 95th percentile in headless Chrome (median 2.1 ms).

### 7.4 Limits

- ceiling: one fight projected at a time (`directorProjection` takes Béxar's while it is fought); December is not October.
- ceiling: night is not drawn; the entry and the Priest's House are fought in the day's own light (art request).
- ceiling: a class saved at the mill before 2026-09-25 keeps its camp a mile out; its men walk the extra half mile.
- ceiling: the reserve's man at the mill watches the storming as the town does; he is never sent in unless he says yes to the
  companies of the 8th.
- The card line for a man still lying wounded at Béxar on February 23 (`HIST-TEX-493`) is not built.
- The illustrated town is not a survey: the houses are staged on its nearest houses and never labelled.
## 8. San Jacinto on the engine (2026-09-25/26, not released)

Staged from `docs/battle-research/staging.md` §8 with the owner's §2b and the recommended J1, J3, J4. Claims `HIST-TEX-522`–`-527`
and `FIC-GONZ-441`–`-444` (the staging sheet's proposed `-517`–`-519`/`-438` belong to the south's and Coleto's blocks).

### 8.1 Where it is

| Piece | File | What it does |
| --- | --- | --- |
| The engagement | `sim/battles/san-jacinto.mjs` | Seventeen phases from noon April 20 (`san-jacinto-field`) to the word at noon April 23; the ground placed from Lynchburg's point by longitude and latitude (`sanJacintoGround`, null on a map without Lynchburg). |
| Its director | `sim/san-jacinto.mjs` | Who is in camp and in the line (`advanceSanJacinto`), each fate staged at its minute (`strikeSanJacinto`, on §7.2's `stageFate`), the two alerts, the guns heard at Lynchburg, the Host's spotlights, the projection (`sanJacintoProjection`) and the account (`tellSanJacintoAccounts`, `sanJacintoAccount`). `sim/directors.mjs` only calls it. |
| Arrival | `sim/houston.mjs` `inTheLine`, `leftWithBaggage`, `fightSanJacinto`, `joinEstimate`; `sim/winter.mjs` `joinService`; `sim/chores.mjs` `join-houston` (`fromFlight`, `estimate`, `begin`); `sim/road.mjs` `withFamily`; `sim/scrape.mjs`; `sim/town.mjs` `observedBy` | staging.md §8.6 fixes a–h. |
| Tests | `tests/battle-san-jacinto.test.mjs`, `tests/battle-view-san-jacinto.test.mjs`, `tests/support/san-jacinto.mjs` | |
| Proof | `scripts/battle-san-jacinto-browser-proof.mjs` (`npm run test:battle-san-jacinto`) | A real spring class, the father pressed to join from the refuge on the panel, 1366x768 and 1024x768. |
| Harness | `scripts/san-jacinto-injections.mjs` → `docs/evidence/san-jacinto-injections.json` | |

`momentOf(world, 'san-jacinto')` is now the `volley` phase (16:30, unchanged) and `santa-anna-taken` the `taken` phase (12:00
April 22, unchanged).

### 8.2 The phases

`arrive` 12:00 Apr 20 (60 min, step 20) · `camped` (180) · `skirmish` 16:00 (60, step 10: Sherman's horsemen as a group, one
hurt) · `night` (960: the breastwork) · `morning` 09:00 Apr 21 (120, step 20: Cos's column in, Deaf Smith's party out for
Vince's bridge, the Host's spotlight on the bridge) · `waiting` (270: "siesta" said as the Handbook's word) · `parade` 15:30
(30, step 5) · `advance` 16:00 (24, step 2: the tune named as tradition, both versions, no sound) · `guns` 16:24 (6, step 2,
contact) · `volley` 16:30 (2, step 1) · `charge` 16:32 (6, step 1: "Remember the Alamo!" / "Remember Goliad!", documented) ·
`rout` 16:38 (10, step 1: both sides `rout`, a share with hands up, "Me no Alamo!" as tradition) · `killing` 16:48 (100, step
20: figures fall in the marsh and lie still, §2b.2) · `prisoners` dusk (60, step 20) · `search` (992) · `taken` 12:00 Apr 22
(60, step 20: Santa Anna before the wounded Houston, the prisoners' documented "¡El Presidente!"; since 2026-09-26 the two
speak Crane's "Napoleon of the West" exchange as tradition, §14) · `held` (1380, to the word). From the volley to the killing is Houston's eighteen minutes.

### 8.3 What the engine gained (generic, additive)

Built on §7.2 (Sherman's, Cos's, Deaf Smith's and Lamar's men are `groups`; the Twin Sisters and the Mexican gun are
`def.guns` on named ground; a man's fall is `stageFate`/`memberFates`), plus:

- style **`camp`** (a force at rest: scattered, a third sitting, fires nothing);
- **`works`** (`breastwork` with its opening for the gun, `fires`, `marsh`, `water`), each `from`/`until` a phase, laid across
  the line between the camps;
- per-phase side `count`, `ragged` ranks, a `surrendering` share drawn with hands raised; `parley.at` (a named point) and a
  person's `pose: 'injured'`; `commands.bySide` (the Texian officers' own words for a volley);
- `rankSlot` (a family's man in a formed line; an undrilled man lags his rank while it walks);
- `startsAt(id, resolve)`: the clock holds to a fight's step before its record exists (an old save opened mid-charge);
  `resolveTimeJump` (`sim/time.mjs`) crosses an engagement's unwatched hours but not a watched phase;
- step 1 (`CALENDAR_STEPS` gains 1);
- renderer: the fallen and the surrendering pinned where they fell while their side runs on, a later fall never landing on a
  man already down, a Texian horseman drawn riding, `drawWorks`.

### 8.4 Arrival (FIC-GONZ-442)

In the line = serving with Houston, at the Lynchburg camp, not travelling, not sick or wounded, not left with the baggage.
At `houston-lynchburg` every well man is force-marched there (by noon on the 20th); a sick or hurt man stays with the baggage
at Harrisburg (J1), `present`. A joiner keeps the camp he reached and follows at the forced march; one too late is told the
place he reached. `join-houston` may be started from the refuge or the family's road (J4) and says when he would be with the
army. A serving man is never counted with his refugee family (not taken by the column, not fed or sickened with it). A
serving man not in the line is said as what he was (`service.absent`: `baggage`, `camp`, `road`) and released at the word.

### 8.4a The alert and the account as story cards — owner 2026-09-29 (not released)

The owner, 2026-09-29: *"let's use that same style as the alert for when a family member is going through a major event like a
battle, etc. Use your best judgement."* The fight's alert (Watch, or Follow for a march or a muster) and the account after it are drawn
in the story cards' frame (docs/FAMILY_PANEL.md §20b): the alert in **steel blue**, breathing slowly (3.2 s), with the rifleman's
icon; the account - where a family member's wounding, death or capture is told - in **charcoal and still**, with the icon of coming
home; inside the Alamo in adobe; the call for couriers in dusk violet. **When the alert goes up, what outranks it, and what its button
does are unchanged**: never over a decision that is open, never over the family's own road (`roadAsking`), and Watch still only
frames the field when pressed. Proved by `npm run test:story-cards` (the alert and the account photographed:
`docs/evidence/story-card-battle.png`, `story-card-account.png`) and `tests/military-attention.test.mjs`.

### 8.5 Viewers, alerts, aftermath (FIC-GONZ-443, -444)

A family with a man in the camp is sent the battle from noon on the 20th; its man is alerted through twice (the armies meet;
the parade, "Parade under arms. We're going at them this afternoon."), each with Watch, before contact. From the parade he is
held (`heldByBattle`) and in the ranks; his fate is rolled at the volley and, if killed or hurt, staged at his own minute of the
charge, sent to his family and the Host only; the panel and journal wait for the word. Another family standing at Lynchburg
does not see the men on the field (`observedBy`) and hears the guns in words. The Host is sent it live, focus `battle` in
watched phases, spotlights on the field, the bridge and the capture. At the word each family with a man with the army gets
the plain-words account (through him, or if he fell through the family's next person), `tellSanJacinto` releases the men home,
`turnHome` sends the refugees back, and the class's last words (`scrape-end`) say how the war ended. The ending's rules are
unchanged.

### 8.6 Numbers

Noon April 20 to the word: 18–19 ticks before, 83 after (measured on `houston-class`, with and without a played family) -
**about +10 real minutes at Study**, +4:20 at Brisk, +1:05 at Quick. Of the 65 held ticks the fighting (guns → killing) is 26,
4:07 at Study.

### 8.7 Limits

- ceiling: the field's points are read from the record's words, not surveyed; figures stand on whatever the map has there.
- ceiling: the regiments walk as one block with Lamar's horse as a group; the Twin Sisters are drawn only once they take their
  station.
- ceiling: a man still on the road to the army when the word comes walks on to it and stands released there.
- ceiling: a man sick or hurt at an older camp when the army marches is left there, not carried to Harrisburg.
- Stand-ins: the Twin Sisters, the camp at rest, the breastwork, the Texian horsemen, the marsh (`docs/ART_REQUESTS.md`,
  request 2026-09-25 "San Jacinto").

## 9. The Alamo on the engine (2026-09-25, not released)

The siege and the assault, staged from `docs/battle-research/staging.md` §5 with the owner's §2b.1 and §2b.5 and the recommended
answers to A1 and A2. Claims `HIST-TEX-500`–`-506` and `FIC-GONZ-430`–`-434` (the siege's own stay in `-054`–`-058`, `-430`–`-439`,
`FIC-GONZ-380`–`-386`). Built on the engine as Béxar left it (§7): its groups, fixed guns, frames, background pace and **its one
path for a person's fate at its moment** (`stageFate`, `fatesDue`, `projectBattle`'s `fates` and `units`) - the Alamo keeps no
second one.

### 9.1 Where it is

| Piece | File | What it does |
| --- | --- | --- |
| The engagement | `sim/battles/alamo.mjs` | 40 phases (39 until the afternoon was split for the burial on 2026-09-26, §14.6) from the army's coming at 2:30 on February 23 to the evening of March 6: the arrival, the red flag and the 18-pounder's answer, a day and a night for each day of the guns, the huts on the 25th, the relief before dawn on March 1, Bonham and the north battery on the 3rd, the guns stopping at ten on the 5th, the columns forming in the dark, then `advance`, `alarm`, `repulse`, `north-wall`, `fallback`, `rooms`, `end`, `after`, `burial`. Written side by side and handed to the engine as groups (`toEngine`). Ground in the compound's plan feet (`ALAMO_FEET`). Imports nothing. |
| Posts and walking | `sim/alamo-posts.mjs` | Each fighter's post on a wall by a seeded share (`choosePost`, `POST_WEIGHTS`), a woman's or child's in the church; the routes from the south gate to every spot, found by the plan's own path-finder and held to it by a test; the walk (`advanceWalks`), one straight line a tick; `leaveBy` and `endShortOf` for the couriers' and the relief's roads. Replaced the hashed plaza spot (`postOf`, `takePost` in `sim/alamo-runner.mjs` use it). |
| The director's part | `sim/alamo-battle.mjs` | Every tick of the second period: arms the engagement and enlists the garrison and the relief as its `participants`, walks the garrison, rides the relief in with its company (`followTheRelief`, `leftBehind`), stages each fighter's fate through `stageFate` at the minute the storming reaches his post (`fallMinute`) and applies it through `fatesDue`, the cards (`sendCards`), the Host's spotlight (`lightTheHost`), and what each page is sent (`alamoProjection`, `watchersOf`). Three lines in `advanceAlamo` and `directorProjection`. |
| The rules it keeps | `sim/alamo.mjs` | Couriers ride out through the gate (`rideOut`); the relief rides to wait short of the lines and goes in with its company (`reliefRides`, `reliefEnters`); the honest estimate on the order (`reliefEstimate`); `stormAlamo` only the backstop; `tellFall` brings the account in plain words (`FALL_ACCOUNT`) and tells a courier's family too. |

### 9.2 What the engine gained (generic, additive, on §7's)

- On a group: `ladders`, `climbing` (drawn ladders carried, and set against a wall with a man going up), `figure: 'rider'`.
- On a gun: `canister` (a cone of smoke and dust thrown out in front), `name`.
- On a phase: `people` (a named person where the record puts them, with a claim, falling at a minute if they did; a named line
  is drawn over them), `light` (0 day to 1 night, or `[from, to]`), `plumes` (smoke going up far off).
- On an engagement: `smokeScale` (its smoke against its figures: a small place seen close), `frameTight` (its frames already
  hold the room round them), `holdsParticipants: false` (its force is held by its own rules, so the Alamo's garrison can still
  answer Travis's runner), `landOnEnd` (a tick lands on its last minute, so the class leaves on its calendar's grid), and
  `flag.at` with `kind: 'red'` (a flag on a fixed place, never drawn with the Come and Take It cloth).
- `battleStep` lands on an engagement's first minute when its first phase is held only at a background pace and a played family
  is already in the force. `layoutSide`: a wall of a given length (`spread.width`) is laid evenly along it, and a small party's gap
  shrinks with its ground. The page never draws a family's fallen man standing again, never keeps the camera on him
  (`isMember`, `seenFall`), and the storming's card goes up over the quiet "inside the Alamo" reminder (never over a question).

Gonzales and Béxar project and draw as before.

### 9.3 The living siege, and what it costs

A day of the siege (6:00–18:00) is held at four hours a tick and a night goes at the class's pace, the army's coming, the huts and
the relief closer - all as Béxar's `background` pace, so **only while a played, present family has somebody in the garrison,
inside, or riding with the relief** (`watchedByAFamily`, `FIC-GONZ-431`). The assault is held for everybody (`step`), the longest
held fight. Measured by `tests/battle-alamo.test.mjs` (a man on auto so the courier days' own pace is not counted): **145 ticks from February 23 to the assault with somebody inside against 110 with nobody (the south's two fights, held for everybody, fall inside the siege and are in both): 35 more, 5.5 real minutes at Study** (2.3 at Brisk, 0.6 at Quick); the assault **42 ticks, 6.6 real minutes at Study** for every class, against Gonzales's 36.

### 9.4 Arrival and participation (staging.md §5.6 (a)–(h))

(a) The relief is never set down: it rides at a horse's pace (a man with no horse is lent one, `ceiling:`) to a place on the
Gonzales road half a mile short of the lines, waits, rides with its company to the gate between three and four on March 1 and walks
to posts. (b) A man sent who is not in Gonzales at two is told the company rode without him; one still on the road at four is told
he was left behind and turns home. (c) The order says, before anybody goes, how long the road to Gonzales is on foot and on the
horse and whether that is in time. (d) Couriers ride out through the gate onto the Gonzales road, and one in Gonzales before the
relief rides may be sent back in with it from there (`alsoFrom`). (e) A relief man may still be chosen a courier on March 3 or 5
(Smith's precedent) - `docs/ALAMO_FATES.md` is amended. (f) Families nobody plays answer the runner at once, as before. (g) Posts on
the walls. (h) Nobody reaches Béxar after February 23 by any other road, as before.

### 9.5 What is shown and to whom

The Host always, live, its camera on the compound while a held phase runs, its spotlight at the army's coming, the huts, the relief
and the storming. A family while one of its own is inside or with the relief near the walls. Nobody else. Cards at the person's
side, with Watch, at the army's coming, the relief and the storming - none before the alarm. The student whose man is inside sees
him at his post, firing with his wall, and going down when the storming reaches it (§2b.1); the journal and the family's record
learn nothing until the word (March 11 rumour, 13th confirmed at Gonzales, that evening elsewhere); the student who watched is
given what they saw on the card; the word brings the account in plain words (what happened, where he was, why it ended so, the
doubted stories named as doubted). Talk: "¡Viva Santa Anna!" (documented grade, no name), Travis's words from Joe's account at the
north battery, Joe's own "Yes, here is one." - every other line reconstructed, no named person. The degüello is never staged;
since 2026-09-26 the line in the sand is spoken by Travis as tradition on the evening of March 3 (owner, §2c.4; §14).

### 9.6 Evidence

`tests/battle-alamo.test.mjs` (13), `tests/battle-alamo-view.test.mjs` (7), the Alamo tests updated where the rules moved
(`tests/alamo.test.mjs`, `tests/alamo-runner.test.mjs`: fates now fall by seven, and the man walks in before the runner walks to
him); `npm run test:battle-alamo` (`docs/evidence/battle-alamo-browser.json`); `npm run test:battle-alamo-injections`
(`docs/evidence/battle-alamo-injections.json`). Same computer only.

### 9.7 Limits

- ceiling: the garrison drawn about one to five, the columns one to thirty; the family's own are always drawn one to one.
- ceiling: routes found once from the plan and kept as numbers; the church and the palisade are reached round the palisade's end,
  where the plan leaves an opening.
- ceiling: a relief man without a horse keeps the company's pace on one it lends him, which is not an entity.
- The map's closest zoom holds the compound at about 120–160 pixels across; figures are symbols larger than life, so a wall of men is
  a crowded line. A closer camera for the compound is the way out.
- Night is a wash (stand-in); ladders are strokes (stand-in); the lancers carry no lances (stand-in). `docs/ART_REQUESTS.md`,
  request 2026-09-25 — the Alamo.
- Not built: the noncombatants killed in the storming (`HIST-TEX-433`, the existing `ceiling:`); the executions other than
  Crockett's handful shown (told only). Built 2026-09-26 (§14): Dickinson, Joe and Ben as travellers to Gonzales; Bowie drawn.

## 10. Concepción and the Grass Fight on the engine (2026-09-25, wave 2; not released)

Staged from `docs/battle-research/staging.md` §1 and §2, every question at its recommended answer (C1 (a), Grass G1 (a)).
Claims `HIST-TEX-480`–`-484`, `FIC-GONZ-420`–`-424`.

### 10.1 Where it is

| Piece | File | What it does |
| --- | --- | --- |
| Concepción | `sim/battles/concepcion.mjs` | Eleven phases from the division leaving Espada at 14:00 Oct 27 (the director's new `detachment-out`) to the burial at 14:00 Oct 28; the fog lifts at 8:00 (the director's `concepcion`). Fannin's company the main body under the bank; Bowie's companies, Coleman's men crossing the open, the cavalry and the main army as groups; the gun taken and turned. |
| The Grass Fight | `sim/battles/grass-fight.mjs` | Eight phases from Deaf Smith at 10:00 Nov 26 (`grass-alarm`) to the men back at the mill at 13:35; Bowie's charge at 11:00 (`grass-fight`). Bowie's horsemen the main body; Jack's infantry, the ditch, the sortie with its gun, Swisher's men and the pack train as groups. |
| The director's part | `sim/concepcion-grass.mjs` | The departures, the families' people stood in their part of the force, each fate at its moment, the alerts, the main army coming up, the rejoining, the accounts, and `campaignBattleProjection` (called from `directorProjection`). |
| The army | `sim/army.mjs` | `concepcionFate` / `grassFate` (the old rolls, per person), `resolveConcepcionFighter`, `resolveGrassFighter`, `rejoinRanks`, `followTheArmy`, `armyArrivalWords`; the ranks leave anybody `withAForce`. |

### 10.2 On the one engine (Béxar's pieces used; what these two add, additive)

Concepción and the Grass Fight use the pieces the storming of Béxar built (§7.2) and nothing parallel to them: `groups`
(Bowie's companies, Coleman's men, the cavalry and the main army; Jack's infantry, the ditch, the sortie, Swisher's men and
the pack train), falls and lines by `unit`, `guns` standing where the record puts them (Concepción's brass gun at eighty
yards, and the same gun turned by its takers; the sortie's gun), and **one per-person fate path**: the fate is decided from
the army's existing roll when the man joins the force and staged with `stageFate`, applied when `fatesDue` says its minute
has come, and sent to a page by `projectBattle`'s `fates` only from that minute; `units` names the body each man stands in.
What they add:

- **`fog: [from, to]`** in a phase. The south's `scenery(ground)` (§6.13) is used, and draws besides a ribbon of water, a clip and a
  sprite at its own size (the river and the creek, the pecans and mesquite, the cut bank and the mission the map lacks).
- A side may face a named point (`face: '<point>'`, as a group does).
- **`withAForce`**: anybody in any engagement's `participants` not yet released; the army's ranks leave them to the fight.
- The renderer: a `packhorse` figure; a `bank` figure loading drawn a third of a figure lower than one firing; the south's
  `fallenSpots` for every body, not only parts, and kept after a body has left the field; a man who runs drawn going the other
  way; the fog veil. `window.__battleView` adds `regularityBy`, `fog`, `scenery`.
- `public/app.js`: a side or group that has gone is not framed.

### 10.3 Arrival, participation, aftermath

- **Concepción**: the question stays open until the division leaves Espada; the division's people leave the ranks and walk
  with it; they are under the bank before the alarm and in the line while it fires; nobody in it can be ordered away until it
  rejoins the army at Concepción at 10:00 (the main army comes up from 8:00). Late volunteers follow the army from the
  rendezvous or Victoria; the turn-out card says when they would catch it, and whether too late. The account comes through the
  person when the division rejoins; the main army's families are told their man came up after it.
- **The Grass Fight**: a yes goes to Bowie (horse with him) or Jack (on foot) and out with them; the question shuts at the
  ride-out; the men come back to camp; one who runs is on the road home at once. The account comes when the fuller word
  rides home (December 3), as the owner's §7b rule has it.
- **Fates** (`FIC-GONZ-422`): at Concepción a hit falls at a gun discharge while crossing the open; at the Grass Fight at
  Bowie's first exchange (a rider) or the ditch's first volley (Jack's).
- **Viewers** (`FIC-GONZ-424`): the Host; a family in the force; a family in the army nearby from when the firing is heard.

### 10.4 Pace

Fighting (first contact to the last contact phase): Concepción 27 ticks, the Grass Fight 22 ticks - **4:16 and 3:29 at
Study**. Whole engagements: Concepción 48 ticks (was about 2), the Grass Fight 49 (was about 6 to 18): together about
**+12 to +14 real minutes** on a class at Study.

### 10.5 Limits of wave 2

- ceiling: the bend and the creek beds are placed by their distance from Béxar and the mission, not on the map's own water.
- ceiling: the second, heavier gun at Concepción and the padre's carts are told in the caption, not drawn.
- ceiling: a follower is aimed at where the army stands when he sets out.
- ceiling: a family's man killed at Concepción lies where he fell; he is not drawn carried under the bank as Andrews was (a
  carrying pose is the way out).
- Bowie's riders are drawn on foot riding out, their horses brought along behind (stand-ins listed in docs/ART_REQUESTS.md).
- A fate's health shows on the family's panel the moment it falls, before the Grass Fight's word rides home (the old roll
  did the same at the fight).

## 11. Coleto and Palm Sunday on the engine (2026-09-25, wave 3; not released)

Built from `docs/battle-research/staging.md` §6–§7 with the owner's answers K1 (nobody new joins Fannin), K2 (a man with his
horse may ride with Horton and get away), K3 (all three assaults, about ten real minutes), G2 (a man still wounded cannot
run) and §2b.2 (the massacre drawn as the battles are, no gore). Claims `HIST-TEX-515`–`-521`, `FIC-GONZ-437`–`-440`. Built on
§7's engine: its `groups`, `guns`, `flags` and staged fates, reconciled on merge rather than kept twice.

### 11.1 Where it is

| Piece | File | What it does |
| --- | --- | --- |
| Coleto | `sim/battles/coleto.mjs` | Sixteen phases, 09:00 March 19 to 14:00 March 20: the march out in fog, the halt, caught, the square, three assaults with the pauses between, dusk, the night (four hours a tick), the small hours, first light, the guns at 6:15, the surrender, the march back. The Texians in a `square`; the Jiménez battalion as the Mexican side's own body with the riflemen, grenadiers and cavalry as `groups` round it, loose in the grass at night; four corner guns and a two-gun battery (`guns`); the white flag (`flags`). `coletoSlot` places a family's man in the column, with Horton, or in a face of the square. |
| Palm Sunday | `sim/battles/goliad-massacre.mjs` | Nine phases, 18:00 March 26 to 10:00 March 27: the evening (the song; Francita Alavez bringing men out, a named townswoman with no words), the night, the muster, three columns on three roads (the Victoria road's the side's own body, the others `groups`), the volleys (nothing said, no volley words), the escapes to the river timber, the wounded killed inside, the burning told. `massacrePlace` places a man by his fate. |
| The director's part | `sim/fannin.mjs` | Every tick of the spring (`advanceColeto`, `advanceMassacre`, from `sim/directors.mjs` `advanceScrape`): the men with Fannin enlisted and walked with the column; Horton's scouts; each fate staged (`stageFate`) from the old rolls and applied when due (`fatesDue`); surrender, prisoners, the march back; the cards, what each page is sent and the accounts (`fanninProjection`, called beside `bexarProjection` in `directorProjection`; `tellFannin` at `massacre-word`). |
| Timeline | `sim/directors.mjs` | New `fannin-marches` (09:00 Mar 19) and `goliad-eve` (18:00 Mar 26); `coleto`, `goliad-surrender` and `goliad-massacre` dated from the phases. `fightColeto`/`goliadMassacre` (sim/houston.mjs) now take only anybody the engine did not. |
| Recall | `sim/winter.mjs` `FANNIN_MARCHES` | 09:00 on the director's clock (it was 06:00 read off the raw minute: shut at noon on the 18th). |
| The map | `scripts/build-colonies-map.mjs` | A `coleto` field at the marker; the Goliad–Victoria road laid in two legs through it (only that road changed; checked by decoding). A class saved before keeps its map and the ground falls back to the marker's offset from Goliad. |

### 11.2 What the engine gained (generic, additive), and what it took from §6.13 and §7

Coleto and Palm Sunday use §7's `groups`, `guns`, `flags` and staged fates (`stageFate`, `fatesDue`, `memberFates`) and
§6.13's `light` (the night wash) and side `pose: 'surrender'`; neither keeps a mechanism of its own for those. Added:

- **`square`** style: four faces of three ranks facing out, carts inside, fire by faces in turn and each face by its ranks; a
  member in it faces out of his own face; a hurt man is drawn brought in among the carts.
- **`dusk` and `fog`** as lights: a lighter wash than §6.13's night. `ceiling:` only while a fight is shown.
- **Per-phase `count`, `drawn`, `name`** on a side; `uncounted` sides (no number sent or labelled); `face` naming a ground point;
  `commands[side].volley` (a side's own volley words); `named` groups labelled.
- **Held steps of 60 and 240** as well as divisors of twenty: a march or a night held alike for every class (a `background`
  pace holds only while a played family is in the force, and the ticks after would fall on other minutes).
- **`lyingOnField`**: a staged fate with `lies: true` puts `fallen: true` on the man's own family's entity until the word, so
  he is drawn lying where he fell; `hollowness` in the page's evidence; §6.13's rule that a fallen man lies where he fell now holds
  for every body of men, not only parts; facing two places on one spot is east, not nowhere.

### 11.3 Pace (Study, 9.5 s a tick)

Coleto 85 ticks (about 13 real minutes; the fighting, caught to the third assault and the guns, 58 ticks, about 9); Palm
Sunday 44 ticks (about 7). Before, the spring spent about 12 ticks on those hours. Both end on the spring's four-hour clock so
the army's April marches land as they did (`tests/battle-coleto.test.mjs`).

### 11.4 Limits

- ceiling: four of Fannin's nine guns are drawn; Horton's riders are drawn on foot; the night is drawn only while a fight is.
- ceiling: the three roads leave Goliad in the direction of the places they go to; their first half-mile is not surveyed.
- ceiling: a man killed at Coleto lies (on his family's map only) where he fell until the word of April 1.
- ceiling: one fight projected at a time (Béxar's, then Fannin's; they never overlap).
- stand-ins: the marksmen prone, unarmed prisoners, Alavez's figure, the carts (`docs/ART_REQUESTS.md`, request 2026-09-25
  "Coleto and Goliad"); the white flag is §7's.

## 12. Every engagement on one engine (2026-09-26, the integration; not released)

The Alamo (§9), Concepción and the Grass Fight (§10) and Coleto and Palm Sunday (§11) were built on branches beside San Jacinto
(§8) and merged into one tree, in that order. Ten engagements, one engine, one renderer:

- **One staged-fate path.** Every director stages a person's fate with `stageFate` and applies it when `fatesDue` says so; the
  page is told it only from its minute (`projectBattle`'s `fates`). No engagement keeps a second mechanism.
- **One projection path, one fight at a time.** `directorProjection` asks, in order: Gonzales; Concepción and the Grass Fight
  (only when nothing else is sent); Béxar; the south (before the Alamo, so San Patricio and Agua Dulce are what is shown while
  they are fought inside the siege); Fannin's fights (Coleto, Palm Sunday); the Alamo (only when nothing else is sent); San
  Jacinto. Alerts and accounts are taken from whichever has one.
- **Light** is a word or a number. A named light (`'night'`, `'dawn'` - §6.13's dark with lit windows; `'dusk'`, `'fog'` - §11's
  lighter wash) is sent as the word; the Alamo's light (0 to 1, or eased `[from, to]` across a phase) is sent as a number, never
  an array. The page's evidence reports either.
- **The fallen.** One rule for every body: a fallen man's spot and side are kept where he went down (`fallenSpots`,
  `fallenSide`), so he lies there while his side runs on (§8) and after his body has left the field (§10); the pin (`pinnedAt`)
  keeps only men giving up where they gave up. (Merged, the two branches' rules both held the dead and each hid the other's
  regression from the harnesses.) Each fall takes men still up, chosen once and kept on the fall (`fallenBySide`), so many
  falls add up and a body gone from the field still has its dead. `tests/battle-view-groups.test.mjs` holds it.
- **Framing** (`battlePoints` in `public/app.js`): an engagement's own frame (tight where it says so, the Alamo); else its sides,
  its groups (not a body gone from the field, unless nothing else is left; not a party more than a mile off, San Jacinto's
  Deaf Smith riding for Vince's bridge) and its guns.
- **Layouts:** the Alamo's `wall` of a given length and Coleto's `square` both; a member stands in for the nearest sampled man
  (on a wall only the one he stands in); a square's man faces out of his own face. Volley words come from `commands.bySide`
  (San Jacinto) or `commands[side]` (Coleto) or `commands.volley`.
- **The clock** (`battleStep`): lands on the next held phase however many unheld ones lie between (§9), on an engagement's last
  minute where it says `landOnEnd`, on a first phase held only at a background pace while a played family is in the force, and
  holds a fight not yet recorded that its director says has started (`startsAt`, §8). Held steps of 60 and 240 (§11).

**What the battles cost a class** (`scripts/battle-class-time.mjs`, `docs/evidence/battle-class-time.json`): a whole class of 5 or of
15 families nobody plays runs from the arrival through all three periods to the ending in 1,370 ticks - about 3 hours 37
minutes at Study (9.5 s a tick). The ticks the fights hold add 532 of them, **about 84 real minutes at Study**: Gonzales 6.9,
Concepción 7.3, the Grass Fight 7.7, Béxar 14.3, the Alamo 7.9 (and the south's two fights inside its siege 5.2 and 6.0),
Coleto 12.3, Palm Sunday 6.3, San Jacinto 10.3. Main before this merge ran 1,117 ticks (2 h 57 min), so the three merged
branches add about 40 minutes. A played family's man in Béxar's town or the Alamo's garrison adds its `background` pace on top
(§7.3: about 7.4 minutes; §9.3: about 5.5). **Since §13 (2026-09-26) a class with nobody's family at the fights runs 1,250 ticks,
3 h 18 min.**

## 13. Keep fighting, speed lead-ups (owner, 2026-09-26; not released)

The owner's §2b.11. Measured before it: a whole class 3 h 37 min at Study, the fights 84 minutes of it, much of that the hours
around the fighting held at their steps for a class where nobody's family was there to watch them.

### 13.1 The mechanism (one flag, in the engine)

- **`quiet: true` on a phase** (`sim/battles/*.mjs`): a lead-up, an aftermath, a lull between a day's assaults, a night between two
  days' fighting. Only on a phase with a `step`, never on a `contact` phase (`checkEngagement`, `sim/battle-stage.mjs:92`).
- **`familyThere(world, state)`** (`sim/battle-stage.mjs:247`): a played, present family (`played`, not `absent`) has a living
  person in the force (`watchedByAFamily`, unchanged) **or standing within `THERE_MILES` (half a mile) of a side, part or group of
  the phase** - so the men at the mill who said yes to Milam, a camp being asked to ride out after the pack train, or a man come
  up to the rendezvous count on the tick before a director enrols them. Half a mile takes in the town a fight is fought in and not
  the town seven miles off, nor the refugees at Lynch's ferry (0.78 mile from San Jacinto's camps).
- **`battleStep`** (`sim/battle-stage.mjs:312`): a quiet phase with nobody there gives the largest tick the page already draws as
  an ordinary one that fits before the phase's end (`QUIET_STEPS`, line 181: every battle step and pace and the half day, which are
  public/motion.js `CALENDAR_STEPS` exactly), and `battleMinutes` takes the smaller of that and the class's own pace. So every
  phase still begins on a tick of its own (a director's moment dated at a phase is met on its minute, and the Host is shown every
  phase), the fighting after it is met on its first minute, and no tick is an odd size that would snap every traveller on the map.
  With somebody there, the phase is held at its step as before. Nothing is stored; no `saveVersion` moves.
- **Background paces are unchanged** (Béxar between its episodes, the Alamo's siege days): still `watchedByAFamily` alone, as §2b.9
  recorded. A Host's time jump still refuses over a quiet phase (`sim/time.mjs`), as over any stepped one.
- ceiling: the Host watching a class with nobody there sees a lead-up pass in a few ticks; its lines and captions are shown, but
  briefly. Holding the lead-ups whenever the Host's spotlight is on a fight would undo it.

### 13.2 Which phases are the fighting

The line drawn: the fighting runs from the forming-up to attack (San Jacinto's parade, as the owner's "the quiet afternoon before
the parade" puts it; the Alamo's columns moving up; the prisoners mustered and marched out at Goliad) through the last shot of that
day, and includes the killing after a rout. Quiet: everything before and after, the nights between two days' fighting (Coleto's),
and the lulls where nobody fires between a day's assaults (Gonzales's, Coleto's two). Two phases that could be either are kept
held: Gonzales's **parley** (the documented words of Castañeda and Moore) and San Patricio's **gathered** (without it San Patricio's
fight is under §2.2's three real minutes).

| Engagement | Fighting - held for every class | Quiet - held only with a played family there | Already so (unchanged) |
| --- | --- | --- | --- |
| Gonzales | contact (the outpost fires), dawn-skirmish, parley, fight | rendezvous, approach, wait, lull, withdrawal, field | home (not held) |
| Concepción | alarm, ringed, fog-lifts, charges, retreat | march, breakfast, aftermath, main-army | camp - the night at the bend - and burial (not held) |
| Grass Fight | bowie, ambush, sortie, follow | alarm, ride-out, grass, back | |
| Béxar | feint, entry, cannonade, karnes, yard, milam, priests-house, flag, truce | call, roll, out, marching-out | pinned-5/6/7, afternoon, night-7, row, night-8 (`background`, family-gated since §2b.3 - confirmed); night-4, parley, terms (not held) |
| San Patricio | surprise, houses, yield, gathered | night, after | |
| Agua Dulce | ambush | drive, herd, after | |
| The Alamo | advance, alarm, repulse, north-wall, fallback, rooms, end | | the siege's days, arrival, red flag, huts, relief (`background`, family-gated since §9.3); its nights, last evening, the quiet night and the day after (not held) |
| Coleto | caught, square, assault-1, assault-2, assault-3, guns | march-out, road, lull-1, lull-2, dusk, night, small-hours, before-dawn, surrender, march-back | |
| Palm Sunday | muster, marched, volleys, escapes, inside | eve, night, before-dawn, after | |
| San Jacinto | parade, advance, guns, volley, charge, rout, killing | arrive, skirmish, morning (the first day: the armies meet, the skirmish, Cos, Deaf Smith for the bridge), prisoners, taken | camped, night (the breastwork), waiting (the quiet afternoon), search, held (not held) |

### 13.3 What changed for families and tests

A played family with a man in the force, or on the fight's ground, sees exactly what it saw. Tests that followed a family's man
through a lead-up now mark his family played, as a joined family is (`tests/battle-coleto.test.mjs` `fanninClass({ played })`,
`tests/battle-san-jacinto.test.mjs` `withTheArmy(..., { played })`); the pacing checks of Béxar and Concepción assert a quiet phase is
held when a family is there and otherwise goes in ordinary ticks. `tests/battle-quiet.test.mjs` (5) holds the rule.

### 13.4 Numbers (`scripts/battle-class-time.mjs`, `docs/evidence/battle-class-time.json`; 5 and 15 families alike)

| Class | Before | After | Change |
| --- | --- | --- | --- |
| (a) nobody's family at any fight | 1,370 ticks, 3 h 37 min (fights 84.2 min) | 1,250 ticks, 3 h 18 min (fights 65.2 min) | **-120 ticks, -19.0 min** |
| (b) a played family's man in every fight | 1,440 ticks, 3 h 48 min (fights 95.3 min) | 1,445 ticks, 3 h 49 min (fights 96.1 min) | +5 ticks (Agua Dulce's longer drive, §2b.12) |

The target put with the decision was 25-35 minutes. Measured on the same class, no classification that keeps the fighting whole
reaches it: making the parley, San Patricio's gathered, San Jacinto's parade and Palm Sunday's muster quiet as well saves 22.6
minutes, and San Jacinto's advance and Palm Sunday's march out on top 24.7. What is left is the fighting itself (Béxar's four
episodes, the Alamo's assault, Coleto's three assaults and the guns) and the ticks that land a fight on its phases.

## 14. The famous people on the engine (2026-09-26; not released)

Built to §2c (the owner's six decisions and the owner's addition on Emily West's words) from the audit
`docs/battle-research/famous-people.md`, whose other recommendations are taken except the "who was" card (replaced by §2c.2).
Claims `HIST-TEX-540`–`-570` (`-560` is the picnic's, so the audit's Castrillón row is `-561`) and `FIC-GONZ-450`–`-459`.
The sources were re-read on 2026-09-26 for this build; where the Handbook's entries disagree the row says so.

### 14.1 Where it is

| Piece | File | What it does |
| --- | --- | --- |
| The roster | `sim/people.mjs` | About fifty people and one famous thing (the Twin Sisters): stable id, the name drawn under them, side, art, claim; a fate at an engagement's phase and minute (`killed`, `executed`, `wounded`, `captured`; `told` for a man killed after he was taken; `liesUntil`); a dated campaign-map itinerary (`map`: a site, a straight road between two sites, a point by longitude and latitude, with Houston's camp, with a Mexican column, or with the army of 1835). Data only; imports nothing. |
| Each engagement's people | `sim/battles/*.mjs` `phase.people` | Where each named person stands in that phase (a ground point, keyframes, or `with` a unit and an `offset`), their pose, the minutes they are seen (`during`) and a dashed `tag`. A named line names its speaker by roster id (`person`); parleys and the legend name theirs the same way; a gun may be a famous thing (`person`). |
| The engine | `sim/battle-stage.mjs` | `checkEngagement` refuses a person not on the roster, a named line from a speaker not drawn there, a reconstructed line in a named mouth, a fate at a minute its person is not drawn, a `told` man drawn at or after his killing. `peopleNow` projects each person with their fate only from its minute (`fell`, `hurt`) and the dead of earlier phases lying where they fell until `liesUntil`; `peopleOnFields` says who a live battle is drawing. |
| The map | `sim/famous.mjs` | `famousNow` reads the itineraries off the clock; `famousSeen` sends the Host all of them and a family only those within `FAMOUS_SIGHT_MILES` (3) of one of its own living people, and never one a live battle is drawing. `projectWorld` sends `famous`. |
| The page | `public/battle-view.js` (`PERSON_ART`, `drawPeople`, `drawPerson`), `public/famous-view.js`, `public/speech.js` | Each drawn from their own sheet where it exists and from the library's volunteer, regular or rider where not (stand-ins, `docs/ART_REQUESTS.md` request 2026-09-26); every name under its figure, stepped out of another's way; a dashed tag; the Twin Sisters' name under the gun; a named bubble headed with the speaker's name; a `manner` in italics ahead of the words. |

### 14.2 What is on each field

- **Gonzales**: Moore at the head of the Texians and Castañeda with his dragoons through the night and the fight; W. P. Smith's
  words from W. P. Smith; Smither riding in, his words from him (they came out of Moore's parley figure until now); Almeron
  Dickinson with the men.
- **Concepción and the Grass Fight**: Bowie and Fannin with their companies; Karnes the sentinel; Bowie at the head of the
  horsemen, Deaf Smith riding in, Burleson sending them.
- **Béxar**: Milam from his call (his words now from him) to the yard; Johnson, Burleson, Cos, Neill with his gun, Deaf Smith at
  the fence, Karnes at his door, Condelle with the Morelos battalion (his words from him), J. W. Smith and Sánchez Navarro at the
  talks, Burleson riding in to them, Cos at the head of his army marching out.
- **The south**: Johnson going out the back door; Urrea; Grant at the head of his drive and last seen riding away with the
  lancers after him - never drawn dying (`told`); the caption says he gave himself up and was killed then.
- **The Alamo**: Travis, Bowie and Crockett going in; Travis at the 18-pounder for its answer and writing in his quarters; Bowie
  on his cot in the low barrack's east room from February 24; Crockett at the palisade; Almeron Dickinson, Esparza and (from
  March 3) Bonham at the church guns; Mrs. Dickinson with Angelina in the sacristy, and the Esparza family beside her (§14.6); Martin riding out on the 24th, Seguín on the
  night of the 25th, Kimbell and Martin at the head of the relief, Bonham riding in with Williamson's letter, J. W. Smith riding
  out on March 3; **the line in the sand** on the evening of March 3 in a phase of its own (`the-line`, 60 minutes, background
  20: the story's own date); Santa Anna with the reserve, Cos at the head of his column, Castrillón at the head of Duque's. The
  assault: Travis and Joe from the quarters to the north battery, Travis speaking Joe's words and falling at the fourth minute of
  `repulse` and lying there until the pyres; Joe going to the house and firing from it; Crockett firing at the palisade and
  falling back to the church; soldiers reaching Bowie's door and Bowie lying still on his cot at the eighth minute of `fallback`;
  the church guns and their gunners falling at the twelfth of `rooms` (Bonham tagged "Place: a story told of him"). `end`: Joe
  coming out, hurt, Barragán saving him; Mrs. Dickinson brought out; **Crockett among the handful taken, tagged "One account (de
  la Peña) · disputed", brought before Santa Anna with Castrillón there, and killed with them at the twentieth minute**, the
  caption giving both accounts and the dispute. `after`: Santa Anna, Mrs. Dickinson and Joe into Béxar to Músquiz's.
- **Coleto and Goliad**: Fannin at the head of his column and in the square, wounded from the first assault, surrendering;
  Horton; Urrea; Fannin among the wounded at Goliad until the `inside` phase, never drawn at his death (`told`), the caption
  naming Spohn.
- **San Jacinto**: Houston in camp, his "stop that firing" as tradition; Santa Anna riding up, Emily West made to go with his
  army and working in its camp; **the Twin Sisters** named before the camp on April 20 under Neill, firing with the Mexican
  twelve-pounder, Neill hit at the thirteenth minute; Sherman, Lamar and Rusk with the horsemen (two of them hurt: Houston's "two
  men severely wounded"); Cos coming in, Deaf Smith riding out; the picnic with Emily West's words and their stage directions;
  Houston, Rusk, Burleson, Sherman, Seguín, Lamar, Hockley and McCulloch at the line; the Twin Sisters named at their station
  under Hockley and McCulloch; Castrillón on his crate, walking away and falling at the fifth minute of the charge; Houston hurt
  at the third; Almonte surrendering to Burleson at dusk; the Napoleon of the West and Houston's answer as tradition at the
  capture, Almonte interpreting; Houston wounded and Santa Anna a prisoner after.

### 14.3 On the map

Travis, Bowie and Crockett at Béxar from their arrivals to the siege; Austin with the army of 1835 until he leaves, then
Burleson (not while the Grass Fight or Béxar draws him); Mrs. Dickinson with Angelina, Ben and Joe from Béxar to Gonzales after
the fall (Joe eight hours behind: "on the way, the pair met Joe"); Santa Anna with his column; Houston with his army from March
11 and the Twin Sisters with it from April 11; Emily West at New Washington and then with Santa Anna's column.

### 14.4 Evidence

`tests/famous-people.test.mjs` (14); the battle tests updated where the rules moved (`battle-stage`, `battle-south`,
`battle-bexar`, `battle-alamo`, `battle-alamo-view`, `battle-coleto`, `battle-san-jacinto`, `asset-http`);
`npm run test:famous-people` (`docs/evidence/famous-people-browser.json`); `npm run test:famous-people-injections`
(`docs/evidence/famous-people-injections.json`). Same computer only.

### 14.5 Limits

- ceiling: a famous person between two towns walks the straight line, not the map's road; a leg laid along the map's path
  (`findPath`) is the way out if a class watches Mrs. Dickinson's walk closely (`sim/famous.mjs`).
- ceiling: the map shows a famous person only on the legs the roster dates; where the record is silent (Santa Anna in Béxar from
  March 6 until his column is in the country; Emily West after San Jacinto) they are not drawn.
- ceiling: a line in a phase not held at a step (the siege's nights, San Jacinto's quiet afternoon) is seen only for the tick it
  falls in; a class with a family inside is held at the siege's background pace, so the line in the sand is seen there.
- Kimbell's death is told, not drawn: the record does not say where in the fort he fell.
- Stand-ins: every famous person without a sheet, and the poses the sheets lack (`docs/ART_REQUESTS.md`, request 2026-09-26).
- Not built: Seguín's company at Béxar in December; Ugartechea; Ruiz and the bodies (`HIST-TEX-566` registered 2026-09-27 for the pyres Astra staged; Ruiz himself is not drawn); the noncombatants
  killed in the storming. (The Esparza family: built 2026-09-26, §14.6.)

### 14.6 The Esparza family (owner, 2026-09-26: "yes, add enrique and his family"; not released)

Asked whether Enrique Esparza was among the famous people (he was not: only his father Gregorio was drawn, at the church guns), the
owner answered "yes, add enrique and his family". Researched in `docs/battle-research/famous-people.md` (the Esparza family, sources
S15 and S44-S49, checked 2026-09-26); claims `HIST-TEX-605`-`-609` and `FIC-GONZ-470`-`-473`.

- **Who** (`sim/people.mjs`): Ana Esparza (`ana-esparza`), María de Jesús (`maria-de-jesus`, about ten, Ana's daughter by her first
  husband), Enrique (`enrique-esparza`, about eight), Manuel (`manuel-esparza`, five), Francisco (`francisco-child`, two or three),
  and Gregorio's brother Francisco Esparza (`francisco-esparza`). Side `civilian`; no fate for any of them - all lived
  (`HIST-TEX-432`). Their map leg: at Béxar from 18:00 on March 6 to May 17 (ceiling: the record says "several months" at a
  cousin's on North Flores Street, `FIC-GONZ-472`).
- **Going in** (`red-flag`, minutes 80-160 since the bell's longer arrival; 100-180 before it): Gregorio and the five walk from the town's edge round the south of the compound to a
  window in the church's south wall at six in the evening and into the sacristy (`GOING_IN`, `church-south`, `church-window`). The
  window is Enrique's 1907 memory (TRADITION); the caption says it was remembered many years later.
- **The siege and the assault**: in the sacristy beside Mrs. Dickinson, seated, each a step apart (`ESPARZAS`, `THE_SACRISTY`, the
  engine's new `aside` on a phase person), in every phase that draws her. Gregorio at the church guns by day as before, beside them on
  the night of March 5 (`quiet`, `advance`), and walking from them to his gun in the alarm's first two minutes. Ana says "Gregorio,
  the soldiers have jumped the wall. The fight's begun." at its first minute; Enrique, when the firing stops (`end`, minute 2), "It
  was a miracle, but none of us children were touched." Both are his printed words of November 22, 1902, `tradition`, glossed
  "told later" with the year; he put his mother's words at two in the morning, which no account of the assault supports
  (`FIC-GONZ-473`).
- **Spared**: brought out with Mrs. Dickinson in `end` (Gregorio lying at the church guns), to Músquiz's house in `after` by 09:10,
  there at two (in `burial`) when the women went before Santa Anna and each was given a blanket and two dollars (the caption).
- **The burial** (a phase of its own, `burial`, 12:00-18:00; `after` is now 07:00-12:00): at noon Francisco Esparza carries the body
  out of the church with one of his brothers, to the Campo Santo (`campo-santo`, west of the town) by half past two, and stands
  there until five. Its own phase because a tick of the Alamo lands on the end of the phase it is in (`landOnEnd`): as one phase the
  afternoon was seen only at seven in the morning, and nothing drawn after that minute was ever seen in a class. Now every class
  meets noon too - **one more tick for every class**, about 9.5 seconds at Study. The engine's new `bears` on a phase person names the
  body carried, and `checkEngagement` refuses a body that did not fall in that fight in an earlier phase. The page draws two bearers
  and a long pale bundle tied at three places (`drawBearers`) - no body, no face, no wound. The caption: leave from Cos (his
  deposition, 1859) or Santa Anna (Enrique, 1902), the two brothers, the only defender given a Christian burial. The day and hour are
  not in the record: the afternoon is the game's (`FIC-GONZ-471`). The afternoon's frame was widened west to hold the Campo Santo
  (`frame-after-a`). `sim/alamo-battle.mjs` treats `burial` as after the fighting, as it does `after`.
- **Stand-ins**: the library's `indigo` woman, `girl`, `boy` (fair-haired) and `smallchild`, and the settler `rust` for the bearers
  (`PERSON_ART` `woman`, `girl`, `boy`, `small-child`, `townsman`; `docs/ART_REQUESTS.md`, request 2026-09-26 "the Esparza family").
- **Evidence**: `tests/famous-people.test.mjs` (4 new: the itinerary against the Alamo's clock; all spared; the burial, the tick
  that lands on it and the engine's refusal; the words as tradition and no reconstructed line for them; and the sight test
  extended to them), `tests/famous-people-view.test.mjs` (1 new, and the naming test extended), `tests/battle-alamo.test.mjs` (the named lines); `npm run test:famous-people` (the family named in the church during the
  assault, spared, Ana's words, the burial's bundle; 1366x768 and 1024x768); `scripts/famous-people-injections.mjs` (seven unit
  injections and two browser, each caught by the check written for it alone). Same computer only.
- ceiling: the family is drawn in the sacristy with Mrs. Dickinson because the record says only "the room where we were" in the
  church; the boy killed beside Enrique (`HIST-TEX-433`) is still not drawn.

## 15. Watched, not hurried: the floor, the smoke and the film (owner-decided 2026-09-30; not released)

The owner, 2026-09-30, verbatim, after watching the Battle of Gonzales in a real class on the live build v2026.09.29.3:

> i was able to see the battle of Gonzales today. it happened too fast. i don't think there was enough smoke for black powder
> weapons. also, when battles happ3n, we should have the classview cinematically zoom in and watch the battle. players should
> see their family members fighting and wonder if they'll survive.

Three things, each built where the engine already had a place for it, and nothing in the history moved: no phase, no date, no
step, no outcome, no line and no fate is changed. Claims `FIC-GONZ-1050` (the floor), `-1051` (the smoke), `-1052` (the film).
Same computer only: no projector, Chromebook or classroom claim.

### 15.1 A real-time floor for the fighting (`FIC-GONZ-1050`)

**What was measured.** Every fight's fighting - the phases held at a `step` for every class and not `quiet`, §13.2's line - in
real seconds, at each pace (`scripts/battle-watch-time.mjs` → `docs/evidence/battle-watch-time.json`: arithmetic on each
engagement's own schedule, a tick each `step`). At Quick (a second a tick) Gonzales's 34 ticks were **34 seconds**: the parley's
documented words, the cannon and the advance were over before a class could read a bubble (public/speech.js holds one 3.8 s at
the least), and a musket's load cycle (2.5 s plus a 3.5-12.5 s wait) was longer than the tick it fired in. That is what the owner
saw: the class runs Quick to fit the game into one or two class days (docs/HOST_PAGE.md §2.7), and Quick also ran the fights.

**What was built.** Each fight has a floor in real seconds (`WATCH_SECONDS`, sim/battle-stage.mjs), spread evenly over its
fighting ticks (`tickFloorOf`): while a fighting phase runs, no tick is shown for less than `seconds / ticks` (about three and a
half seconds). The classroom server's timer waits it (`battleTickFloorMs`, `tickEvery` in server/app.mjs; on in server/main.mjs,
`BATTLE_FLOORS=0` for a developer, off for classes run in process by tests, `{ scale }` for a browser proof). The page is told the
tick's length (`tickMs`, which the figures, the bubbles and the shots are spread over) and the pace apart (`paceMs`, which lights
Study, Brisk or Quick and counts the class days), so a fight never puts the pace buttons out. Only ever slower: a pace already
slower than the floor - every fight at Study, all but the Alamo at Brisk - is not touched by a millisecond. The lead-ups and the
aftermaths (`quiet`), the Alamo's siege days and Béxar's hours between episodes (`background`) are not floored: they keep §13's
rule, so a class with nobody's family there still goes through them at its own pace. Students not in the fight are held exactly as
the shared clock already held them (§2.2: one clock for the class) for at most the floor; Study is unchanged.

| Fight | Fighting ticks | Floor | Why this long | Study (s) | Brisk (s) | Quick before → after (s) |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Gonzales | 34 | 120 | A short skirmish, but the class's first: the outpost, the dawn charge, a parley of documented words, the cannon and the advance. The owner's own range was 60-120 s; the parley's eight ticks alone want half a minute to be read. | 323 | 136 | 34 → 120 |
| Concepción | 27 | 105 | Half an hour of fighting: the fog lifting, three charges, the gun taken and turned. | 256.5 | 108 | 27 → 105 |
| The Grass Fight | 22 | 85 | Bowie's charge, the ditch, the sortie with its gun, the pursuit: four short pieces. | 209 | 88 | 22 → 85 |
| Béxar | 65 | 240 | Four held episodes (§2b.3), about a minute each. | 617.5 | 260 | 65 → 240 |
| San Patricio | 25 | 90 | The houses taken one by one in the dark, and the prisoners gathered. | 237.5 | 100 | 25 → 90 |
| Agua Dulce | 20 | 75 | One charge out of the trees; the shortest of the ten. | 190 | 80 | 20 → 75 |
| The Alamo | 42 | 180 | The assault, the longest held single fight (§2b.5): it stays the longest. | 399 | 168 → 180 | 42 → 180 |
| Coleto | 49 | 180 | Three assaults on the square and the morning's guns: three fights in one. | 465.5 | 196 | 49 → 180 |
| Palm Sunday | 30 | 90 | Drawn as the battles are (§2b.2), and no longer than a class needs to see what happened. | 285 | 120 | 30 → 90 |
| San Jacinto | 44 | 150 | Houston's eighteen minutes, from the parade to the killing in the marsh. | 418 | 176 | 44 → 150 |
| **All ten** | | | | 3,401 (unchanged) | 1,432 → 1,444 | 358 → 1,315 |

A class at Quick spends about **16 more real minutes** on the ten fights over the whole game (about 6 minutes to 22); at Brisk 12
seconds (the Alamo); at Study nothing. Proof: `tests/battle-floor.test.mjs` (every fight at every pace at least its floor and never
faster than before, Study untouched; the clock asks for the floor in exactly the fighting phases and Gonzales at Quick lasts its
two minutes; the server waits it and tells the page the tick and the pace apart, a class in process keeps its pace; the real server
is given it), and `npm run test:battle-cinema` (the page told 1,765 ms a tick through the fighting - the floor scaled by a half - at a
pace of 400).

### 15.2 Black-powder smoke (`FIC-GONZ-1051`)

Until now each shot was one puff that grew and faded in about half a minute, a few dozen at most on the field, and at Quick a
fight was over before any of it had built up. Now (`public/battle-view.js` `feedBank`, `settleBanks`, `drawSmoke`):

- **Every shot feeds a bank** lying where it was fired: the nearest bank within about fifty yards thickens, or a new one begins.
  A line that keeps firing stands in a cloud of its own making and is hidden in it - a bank at its thickest hides four fifths of
  what is behind it. The fresh billow out of the muzzle is still drawn over it, white, breaking up grey into the bank (the
  library's `smoke-growing` and `smoke-dispersing`; its dark-outlined `smoke-dense` read as a thundercloud and is no longer used).
- **A gun's shot is a whole bank at once**, nearly twice a musket line's reach, and thins more slowly: Gonzales's "Come and Take It"
  gun leaves a bank on the field for well over a minute.
- **On the wind.** Banks drift with the day's wind where the fight is (public/weather-art.js, as the puffs did), heavier than a
  puff and hugging the ground; they spread as they age.
- **Lingering.** A musket line's bank thins by about half every nine seconds once it is no longer fed, a gun's every fourteen:
  thick smoke is still there twenty seconds after the last shot and the field is clear within about two minutes.
- **Over the figures.** Drawn after every man, at a third of the screen's resolution into one layer laid over the map in one stroke,
  so the cost is the number of banks (at most 56, a shot past that thickens the nearest), never the number of shots. Measured on
  this computer in headless Chrome during Gonzales, across the proof's runs: the battle's drawing at most 3.9 ms at its 95th
  percentile at 1366x768 and at 1024x600. ceiling: a Chromebook's own frame is not measured here.
- **Less motion** (`prefers-reduced-motion`): nothing is fired, grows or drifts; a still haze stands over each body that is firing
  and before each gun that has fired.
- Procedural: no new art, so nothing for `docs/ART_REQUESTS.md`. The colour is the white-grey of powder smoke, darker in the night
  wash.

Proof: `tests/battle-smoke.test.mjs` (5: builds up until the line is hidden, drawn over the men; drifts on the wind, lingers twenty
seconds, thins, clears; a gun's bank outlasts a musket's; bounded however long the firing; the still haze), and the browser proof
(smoke on the screen at every look at the fighting, banked as thick as it goes, still on the field 48 s after the last shot).

### 15.3 The film: the class view watches the fight (`FIC-GONZ-1052`)

The Host's map is the class view on the projector. When the server says a fight is being fought (`host.focus === 'battle'`,
unchanged: §2.1), the Host's camera **films it by itself** (`public/battle-cinema.js`, driven from `public/app.js` `runCinema`,
`drawCinema`):

1. **A fade to black** from wherever the teacher was looking (the owner's fades), then **the establishing shot**: the field from
   nearly three times further out, **pushing in** over seven and a half seconds, under a title over black - the day and the phase
   (*OCTOBER 2, 1835 · FIRST LIGHT: THE SKIRMISH*), the fight's name, and *In the fight:* the class's own people in it, a dot of each
   family's colour under them. Letterbox bars while the film has the camera.
2. **Following**: the field (nine seconds), then one of the class's own men in the fight, close (eight seconds), then the field,
   then the next man - every family's in turn - gliding, never cutting. A man shown hit or taken is not followed and the camera
   leaves him at once, as §2b.1 already had it ("the camera stays on the wall, not on him").
3. **The class's own, named.** Every man of the class in the fight carries a tag over the smoke - his name, his family, and the
   family's colour down its edge - and at close range a ring of that colour at his feet, so a man lost in the smoke is still found.
   The one followed is marked *FOLLOWING*. A man shown hit has his tag dimmed and nothing more: no word of his fate. Each family's
   colour (`familyColour`, one of twelve by its number) is also the dot on its row of the class panel (docs/HOST_PAGE.md §2.15), so
   a student finds their family's colour before the fight. These are new marks: the game had no family colours before.
4. **When the fighting is over** (the server stops saying "battle"), the film holds on the field six seconds while the smoke clears,
   fades to black, and **puts the camera back where it was** before the fight, fading up. A lull while the fight is still going on
   (the hour before the parley, a night of the Alamo's siege, Béxar between its episodes) keeps the camera on the field for up to
   thirty seconds before it counts as over, so a class watching the siege watches it through.
5. **The teacher takes the camera back** at any moment: **Esc**, the map's new button **Take the camera (Esc)**, a drag, a zoom, or
   any of the map's buttons. It stays where the film had it and is the teacher's; the same button then reads **Watch the fight** and
   gives it back to the film. If the teacher still has it when the fight is over, nothing is put back; given back, the film puts back
   the view from before the fight as if it had never been taken.

**What the film may know.** Nothing new is sent. It names a man because the Host is already sent every family's people in the force
(`battle.members`) and every person (sim/overview.mjs); it dims a man's tag only from the moment the page draws the fate the server
sends at its minute (`memberDown`, public/battle-view.js), never from his health or a record. `tests/host-battle-knowledge.test.mjs`
walks Concepción tick by tick with a family's man staged to be killed crossing the open: on the Host's whole payload nothing says it
before his minute - not the battle, his health, his words on the class panel or any record - while he is named in the force from
the first.

**When two things compete.**
- *Two fights at once*: the server sends one (§12, `directorProjection`: the south's fights inside the Alamo's siege are what is
  shown). If the fight sent changes while the film runs, it cuts through black to the new one's establishing shot and still puts
  back the view from before the first.
- *The end of the game*: the film stops at once and puts nothing back; the end sequence has the screen (sim/end-sequence.mjs).
- *A spotlight lit during a fight* (a farm burned elsewhere): its banner shows; the camera stays on the fight. The spotlight of the
  fight itself no longer moves the camera - the film does - so the teacher's own view is kept to be put back.
- *Paused*: the shot holds where it is.

**Students' pages.** Nothing changes by itself: the Watch card is as it was (§8.4a), and Watch still frames the field. Since this
build, Watch also starts the same follow on the student's page - the field, then their own man in it, close, named - with no fade,
no title and no bars, and a pan, a zoom, Follow or Esc ends it as they always ended Watch. A student's page names only its own.

**Less motion**: no fade, no glide, no push-in: the camera cuts to the field and to each shot.

Proof: `tests/battle-cinema.test.mjs` (7), `tests/host-battle-knowledge.test.mjs` (1), and `npm run test:battle-cinema`
(`scripts/battle-cinema-browser-proof.mjs`, `docs/evidence/battle-cinema-browser.json`, screenshots in
`docs/evidence/battle-cinema/`): a class of five through the page into Gonzales, two families' men in it; the teacher looks at
Gonzales; the fade, the establishing shot pushing in under the title; both men named with family and colour; each followed close;
Esc, the button both ways; the student's Watch on their own man; the battle's frame at 1366x768 and 1024x600; a Host page asking for
less motion faded never and hazed; the field held, the fade, and the camera back at Gonzales. Every new check was seen failing
under the regression it guards: `node scripts/battle-cinema-injections.mjs` (`docs/evidence/battle-cinema-injections.json`, 25 of
25: 18 unit, 7 browser). On the Host the field and the close shots are framed a little above the middle (`liftPx`), clear of the
spotlight's banner at the foot of the map.

### 15.4 Limits

- ceiling: the floor is the same for every pace; a teacher who wants the fights quicker than the floor has no lever. A per-class
  "fight pace" is the way out if one asks.
- ceiling: the film follows the field and the class's own men in a fixed turn; it does not cut to a speaker, a volley or a fall as
  they happen (a fall it learns of only once drawn, and leaves). A shot list from the engagement's own data (`lines`, `guns`) is the
  way out.
- ceiling: a close shot is framed on where the page drew the man last frame, at the map's own closest zoom or 2.3 times the field,
  whichever is nearer; the Alamo's compound (§9.7) is still drawn at the map's closest.
- ceiling: the title's "In the fight" names at most six, then counts the rest.
- The film's look on a real projector and its frame rate on a Chromebook are not proved here (same computer only).

### 15.5 Put to the owner (multiple choice, the recommended answer first; built as the first until answered)

**Answered 2026-09-30: §16** (1: Study too fast - the speed inside the fight; 2: "major historical events, and events that would
matter to the players"; 3: "Hold a moment"; 4 and 5 as built).

1. **The floor at Brisk.** (a) *As built:* the floor lifts Quick; Brisk is already at or above it for every fight but the Alamo
   (168 → 180 s). (b) Raise every floor by half (Gonzales 180 s), so Brisk slows too. (c) A teacher's "fight pace" beside Study,
   Brisk and Quick.
2. **What the film films.** (a) *As built:* whenever the server calls the Host's camera to a field (`host.focus`): the fighting,
   and also the Alamo's siege days while a family is inside and San Jacinto's first day. (b) Only the fighting phases held for
   every class (§13.2).
3. **A man hit while the camera is on him.** (a) *As built:* the camera leaves him at once, as §2b.1 has it; his tag dims.
   (b) Hold on him a few seconds, without words, before moving on.
4. **The families' colours on the class panel.** (a) *As built:* always, so a student knows theirs before the fight. (b) Only
   while a fight is filmed.
5. **A student's own page.** (a) *As built:* filmed only when the student presses Watch. (b) Filmed by itself when the student's
   own man is in the fight (the Watch card offering "Stop watching").

## 16. The second round: the speed inside the fight, what is filmed, a man hit, and the smoke (owner-decided 2026-09-30; not released)

The owner's answers on 2026-09-30 to §15.5, verbatim where quoted:

1. **Fight pace.** *"i was playing on study earlier and it was too fast."* Told that Study already gave Gonzales's fighting about
   five and a half minutes, so "too fast" was likely the action inside the fight: *"i think you're correct about speed"*.
2. **What the class view films.** *"major historical events, and events that would matter to the players."*
3. **A man hit on camera.** *"Hold a moment"*.
4. **Students' pages**: only after pressing Watch, as built. (§15.5.5 (a).)
5. The families' colours on the class panel were not asked; they stay always shown (§15.5.4 (a)).
6. And: *"more and more dramatic smoke plumes for weapons fire."*

Claims `FIC-GONZ-1053` (the speed inside the fight), `-1054` (what is filmed, and the hold); `-1051` is amended for the smoke.
Nothing in the history moved: no phase, date, step, line, outcome or fate. Same computer only.

### 16.1 The speed inside the fight (`FIC-GONZ-1053`)

**What the owner saw, measured.** On the live tag v2026.09.29.3, exported and run with the same script (`scripts/battle-pace-audit.mjs`
→ `docs/evidence/battle-pace-audit.json`, "before"), Gonzales's fighting at Study is 34 ticks, **323 real seconds** - the same as
this build's: the fight was not short at Study. Run tick by tick through a class (`tests/support/battle.mjs`), the Host was framed
on it 342 s, and a played family's man there watched 770 s from the gathering to the march home. What was fast was **the action
inside the ticks**, the same at every pace because it runs in real time on the page:

| In the fight | v2026.09.29.3 (all paces) | Now (all paces) |
| --- | --- | --- |
| A man's musket: aim, fire, load, ramrod | the library clip as drawn, 2.47 s, then a 3.5-12.5 s wait: **4-10 shots a man a minute**, the load a blur of 1.65 s | aim held 1.5 s, the shot, the cartridge bitten and poured over 4.2 s, the ball rammed over 5.6 s (`MUSKET`, `musketClip`: the clip's frames held longer), then a 2-9 s wait: **3-4 a minute**, seen loading most of the time he is in his cycle |
| A rank's volley | every 11 s; "¡Preparen!" ... "¡Apunten!" ... "¡Fuego!" 1.5 s and 1.1 s apart, each word on the screen 1.3 s | every 20 s; the words 2.6 s and 2.2 s apart, each on the screen 2.2 s; the rank holds its aim from the second word to the third |
| A man hit | tips over in 0.6 s; a fall of five men drops as one | struck and staggering 0.9 s, going down over 1.3 s, then lying still; the men of one fall each a moment apart within 2.4 s (`FALL`) |
| A gun's shot | the recoil clip in 0.9 s, a flash of 0.13 s, the crew at their ramming | the crew stood ready, the gunner at the vent, for 1.8 s before a shot the page knows is coming; the recoil over 1.7 s; the flash 0.34 s; the class view's camera jolts (§16.3) (`GUN`) |
| Men moving | as fast as a tick carried them: at Quick up to 26 body lengths a second (Coleto's caught column), 10.7 at Gonzales; at Study up to 2.7 | never faster than **1.4 body lengths a second on foot** (a quick march; the page walks a traveller at 0.9) **or 3.2 on a horse** (a canter), at any pace (`MOTION_CAP`, `motionFloorMs`) |

The last is the one change to how long anything lasts: a tick of the fighting now also lasts long enough that nothing in it moves
faster than its cap (`battleTickFloorMs` takes the larger of §15.1's floor and the movement's). At Study it adds seconds where a
tick carried men far (Concepción's retreat, the Grass Fight's pursuit, San Patricio's houses); at Brisk and Quick it is the floor
that matters. Fighting seconds, measured on the colonies map (Study / Brisk / Quick):

| Fight | v2026.09.29.3 | §15 (battle-cinema) | Now |
| --- | --- | --- | --- |
| Gonzales | 323 / 136 / 34 | 323 / 136 / 120 | 323 / 138 / 123 |
| Concepción | 257 / 108 / 27 | 257 / 108 / 105 | 263 / 133 / 130 |
| The Grass Fight | 209 / 88 / 22 | 209 / 88 / 85 | 224 / 150 / 149 |
| Béxar | 618 / 260 / 65 | 618 / 260 / 240 | 618 / 260 / 240 |
| San Patricio | 238 / 100 / 25 | 238 / 100 / 90 | 257 / 156 / 150 |
| Agua Dulce | 190 / 80 / 20 | 190 / 80 / 75 | 190 / 83 / 78 |
| The Alamo | 399 / 168 / 42 | 399 / 180 / 180 | 399 / 180 / 180 |
| Coleto | 466 / 196 / 49 | 466 / 196 / 180 | 468 / 216 / 203 |
| Palm Sunday | 285 / 120 / 30 | 285 / 120 / 90 | 285 / 123 / 98 |
| San Jacinto | 418 / 176 / 44 | 418 / 176 / 150 | 418 / 176 / 150 |

The lead-ups and aftermaths (`quiet`) and the background paces are not touched: a long march up a river at a quick march would
take minutes, and they keep §13's rule. ceiling: a quiet phase held because a family is there may still be drawn at a run (the
march up the river at Gonzales, 8 body lengths a second at Study); the way out is the travel sight's fade for the middle of a long
march, if a class notices.

Proof: `tests/battle-choreography.test.mjs` (4: the musket, the volley and its words, falling, the gun), `tests/battle-motion.test.mjs`
(every tick of every fight at every pace under the caps), `tests/battle-floor.test.mjs` (as §15, the floor now at least), and the
browser proof (the Texian line firing under five shots a man a minute in the skirmish).

### 16.2 What the class view films (`FIC-GONZ-1054`)

The server now tells the Host what to film (`filmedAs`, sim/battle-stage.mjs; `host.film` in `directorProjection`, the Host's
alone), and the film (§15.3) starts and ends on it rather than on the old framing (`host.focus`):

- **Major events, whoever is in them** (`MAJOR_EVENTS`): the fight at Gonzales, Concepción, the Grass Fight, the storming of Béxar,
  Coleto, the Goliad massacre and San Jacinto, each **from the first shot of its fighting to the last** - the lulls, nights and
  quiet hours between inside that span are filmed with it (Gonzales from the outpost firing at three in the morning to the
  advance; Béxar's four episodes and the days between). **The Alamo from the army's coming on February 23 to the burial on March
  6**: "the Alamo's siege and fall".
- **What matters to the class**: any other fight (San Patricio, Agua Dulce) while a played family has somebody in it or at it, from
  its first held phase - and a major event's lead-up too (Gonzales's gathering over the river, when a family's man is there). Once
  a played family had a man in the fight it stays filmed after he falls, so the film never stops on the minute he does.
- **Not** a minor fight with nobody's family in it.
- When the fighting is over the film holds on the field where the men were last firing (not where the column marches off) while
  the smoke clears - the smoke of a fight gone from the map is still drawn, thinning, on the empty field - then fades back.
- ceiling: inside the Alamo's siege the server shows the south's two fights instead while they are fought (§12); with nobody's
  family in them the film waits half a minute on them and then ends, and begins again on the Alamo with a new title.

Proof: `tests/battle-film.test.mjs` (3: every major event at every phase with nobody there, the Alamo whole; a minor fight only
with a played family and still after he falls; the Host told through Gonzales and no student), and the browser proof (filmed as
`family` from the gathering where the class's men are, `major` from first light).

### 16.3 More and more dramatic smoke (`FIC-GONZ-1051`, amended)

> **How the smoke is laid over the men is replaced by §20** (2026-12-30): thick behind them, thin over them, no clearings.

- **Each shot throws a plume** out of the muzzle the way the piece points, a jet that slows as it billows and rises, bigger than
  the man who fired it (up to seven figure heights; a gun's eleven).
- **Each volley rolls out a wall** along the rank: its men's smoke feeds banks drawn as five lobes strung along the line.
- **A gun blasts a column** that climbs and spreads for its first half minute before it lies as a bank (`plume` shape), and jolts
  the class view's camera a few pixels (never for less motion, never when the teacher has the camera).
- **Banks keep building**: thicker shots (a musket feeds 0.85, a volley's man 1.0, a gun 1.3 for each of its four puffs), banks up to
  nine deep, hiding up to 88% of what is behind the thickest, and slower to thin (half in about ten seconds, a gun's sixteen): a
  long fight ends half-shrouded, and a fight gone from the map leaves its smoke lying there to clear.
- **Readable through it**: the class's own men are drawn with the smoke thinned round each of them (a clearing a figure and a
  half across in the smoke layer, and the plumes over them drawn at four tenths), their names and the ring of their family's colour
  at their feet drawn over all of it, anchored where the figure is drawn.
- **Within budget**: the caps raised to 96 banks and 160 plumes, measured on this computer in headless Chrome: the battle's drawing
  at most 1.7 ms at its 95th percentile at 1366x768 and at 1024x600, the whole map frame about 4 ms. ceiling: not a Chromebook.
- **Less motion**: the still haze stays, a wall of it over a line firing volleys and a still column before a gun that has fired.

Before and after: `docs/evidence/battle-cinema/before-after-field.png`, `before-after-close.png`, `before-after-clearing.png` (the
round before, `before/`, beside this one). Proof: `tests/battle-plumes.test.mjs` (4) and `tests/battle-smoke.test.mjs` (5, its build-up
and caps brought to the new numbers), and the browser proof (the gun's plume, the clearings round the class's men at every look at
the fighting, banked to 0.88, lying 52 s after the last shot).

### 16.4 A man hit on camera (`FIC-GONZ-1054`)

"Hold a moment": when one of the class's men the film is close on is shown hit - only from the moment the page draws the fate the
server sent at its minute - the camera holds still on him for 3.2 seconds, with no words (his tag dims; "FOLLOWING" goes), then
moves on and never comes back to him. This replaces §2b.1's "the camera stays on the wall, not on him" for the class view's film; a
student's own Watch is held the same way. A man hit while the film is on the whole field is not cut to. `tests/battle-cinema.test.mjs`
(the hold, still and wordless, then on and never back).

### 16.5 Evidence and injections

`npm test`; `npm run test:battle-cinema` (15 checks); `node scripts/battle-cinema-injections.mjs`: every check of §15 and §16 seen
failing under the regression it guards, unit and browser (`docs/evidence/battle-cinema-injections.json`). The battle proofs rerun:
see HANDOFF.

## 17. Smoke the way the shot goes, and the fight seen (2026-10-27; branch `battlesee-1027`, not released)

The owner, 2026-10-27: *"smoke plumes from gunfire: do they go in the right direction? always?"* and *"also, it was kind of hard to
see the battles."* Presentation only: nothing here changes what happens in a fight, who is hit or when (the server's
`projectBattle` is untouched). Same computer only: headless Chrome on this machine; no Chromebook, projector, LAN or classroom.

### 17.1 Which way the smoke goes (`FIC-GONZ-1051`, amended)

**Before: no, not always.** East and west shots - most of every fight, two lines facing each other across the page - were right. Every
shot was thrown by the sign of its facing's x alone (`puff`'s `dir` was +1 or -1, added to x only), so:

- **a man or a line firing north or south threw its smoke sideways**, east (a facing straight up or down has x = 0, which counted as
  east): Coleto's square's north and south faces, any line facing up or down the page, the men inside a house or at a loophole facing
  so, a family's own man in the square;
- **the Alamo's men over the north and south walls** threw theirs east (their figure is drawn facing north or south, Astra's
  `volunteer-parapet-n/s-*`); riders and dragoons headed north or south likewise;
- **a gun laid north or south** (Coleto's corner guns, the Alamo's battery guns) strung its four puffs the right way and threw each of
  them east or west; its canister puffs were not thrown at all;
- **a volley's wall** was always laid east to west - across a rank facing east or west instead of along it;
- **the smoke's rising was counted as ground travelled north**: on a light wind from the north (blowing south, under about a tenth of
  full strength for a plume and a thirtieth for a bank) the smoke crept north, against the wind;
- **Joe's shots from his door** were thrown nowhere and given no wind (and were fired on a page held still); **a named man drawn
  firing** - Travis at the north battery, Crockett at the palisade - made no smoke.

**After: the way the shot goes, always.** `aimOf` (public/battle-view.js) gives every shot its direction on the ground: out of a man's
own face of a square (`slot.out`; a family's man there by `squareAim`), else the way his body of men faces - north and south as well
as east and west. `puff` throws the plume along it (`jetX`, `jetY`), feeds the bank ahead of the muzzle along it, and lays a volley's
wall across it, along the rank (`across`, `drawBank`). The wind alone moves smoke over the ground; its rising is drawn as height up
the page (`rise`, a bank's `h`), never counted as ground. Every caller passes the aim: a man at will, a volley, the house and its
loopholes, the rider and the dragoon, the parapet, the cannon (`drawCannon`), the guns and their canister (`drawGun`), Joe's door
(now on the day's wind, and not on a still page), and the named men drawn firing (`drawPerson`'s `shoot`, at each painted shot:
Travis's and Milam's 1.5 s into their 3.6 s clip, a musket's at its aim). A billow thrown up or down the page is stood on its middle
and a little narrower (the library's billow trails one way), hung down the page for a shot south.

**The flash** follows the figure: the library's men are drawn side-on, so a man firing north keeps his flash at his musket as drawn.
A piece drawn pointing north or south - a man over the north or south wall, a rider or dragoon headed so, a gun laid so, Travis at
the north battery - has the library's eastward flash turned along the shot (`flash`'s `turn`). stand-in: docs/ART_REQUESTS.md,
request 2026-10-27 "infantry firing north and south": a man on foot firing up or down the page is still drawn side-on.

Proof: `tests/battle-smoke-direction.test.mjs` (5): a line firing north throws north and one firing south south, not sideways (east
still right); a gun laid north throws its puffs north, and a square's faces fire out of themselves; Travis firing north makes smoke and
it goes north; on a breath of wind from the north the banks go south; a volley's wall lies along the rank facing east and facing north.
Picture: `docs/evidence/battle-see/smoke-direction-before.png` and `-after.png` (`scripts/battle-smoke-direction-picture.mjs`, the
page's own renderer and sheets in a real browser).

### 17.2 The fight seen (`FIC-GONZ-1052`, amended)

> **How the smoke is laid over the men is replaced by §20** (2026-12-30): thick behind them, thin over them, no clearings.

**What made it hard to see** (screenshots of Gonzales, Coleto and the Alamo on the Host's page at 1366x768 and a student's at 1366x768
and 1024x600, `scripts/battle-see-shots.mjs`, before: `docs/evidence/battle-see/before/`):

1. **The page stood over the fight.** On the Host the class panel and the Rumor Mill covered the left 490 px (36%) of the projector,
   the teacher's column down the right (Recover, the join card, the class days, late students, Classes) another 220 px, and the day's
   banner the bottom middle; the film framed the fight in the middle of the whole screen, so the Alamo's north-wall assault went on
   under the class panel. On a student's page the card beside the man in the fight - with its bar (*House*) and his line ("Nathan is
   with the men facing the Mexican camp...") squeezed into a column down the middle - stood on the fight, with the family column, a
   tip, the land chooser and the wagon card.
2. **The Watch card was folded away.** A card that had folded the messages (`cardCrowding`) kept them folded when the fight's card came,
   and a Watch pressed at the gathering ("The fight is coming"), before the fight was drawn, framed bare ground: when the fighting came
   the student was on a still frame, the card folded under *Open messages*, a tip saying *Press "Watch"*.
3. **The smoke whited the fight out.** Banks up to 88% opaque and ten figures across laid a white sheet over the field; only the class's
   own men had the smoke thinned round them. Coleto's square, the dragoons at Gonzales and the columns at the Alamo's walls were gone.
4. **The camera framed bodies standing idle far off**: at Coleto's dawn the cavalry and two companies ringing the square a third of a
   mile out put every man at 10 px on the projector (17 px after).

**What changed:**

- **The page steps out of the way while the film has the camera** (public/app.js `screenForFilm`, public/style.css `body[data-film]`):
  on the Host *The class* and *The Rumor Mill* fold to their headings (the teacher can open either again), the teacher's column keeps
  its pause, bell and pace and puts away the rest, and the day's banner goes small into the bottom left above the map's buttons. On a
  student's page (Watch) the family column folds to its faces - the owner's own fold for choosing a place (docs/FAMILY_PANEL.md
  §12.13) - and the man's card, his bar, a tip and a land chooser are put away. All of it comes back the moment the film lets go: the
  fight over and faded back, Esc, *Take the camera*, a student's pan, zoom or Follow.
- **The Watch card is not folded away**: a fresh fight's card releases a fold another card made, and no card folds it. **Watch pressed
  before the fight is drawn** starts the follow when it is, if the student has left the camera where Watch put it (the follow Watch
  asks for; a student's page is still never filmed without the press).
- **The men read through their smoke** (`drawSmoke`'s `menAt`, `MEN_THIN`, `PLUME_OVER_MAN`): the bank layer is thinned round every man
  drawn - soldiers, named people, the class's own - by about 60% at his middle, a figure across; a fresh plume over a man is drawn at
  0.55 of its strength. The banks keep their size, build-up (to 0.88), drift and linger; where nobody stands they are as thick as before.
  Every soldier stands on a soft shadow, as everybody else on the map does. ceiling: the men are seen as if the smoke were thinner where
  they stand (a figure-sized parting shows close up); a silhouette pass in the smoke's own grey is the way out if the owner minds it.
- **The camera frames where the fighting is** (public/battle-frame.js `fightingPoints`, moved out of public/app.js): while some of it is
  firing or moving (a gun that fired in the last quarter hour), the frame is that; what each body fighting is fighting (the nearest of
  the other side's, however far: San Jacinto's camp at rest as the line walks on it); whatever stands within a third of a mile of the
  men fighting; the men standing at a firing gun; and always the body a family's own man stands in (the Grass Fight's Texian main body,
  holding well off from the fight over the pack train). A body standing silent further off is left out. In a lull, everybody; a frame
  the engagement names (the Alamo's, Béxar's) is taken as it is. The first cut of this rule, without the last two, left those two out
  and `test:battle-grass` and `test:battle-san-jacinto` refused it; both pass with it.

Proof: `tests/battle-see.test.mjs` (2: the frame at Coleto's dawn, Gonzales, San Jacinto's advance, a family's man in a quiet body, a
lull and a named frame; every man thinned and plumes thinner over men), `npm run test:battle-cinema` (its checks of the Host's page out
of the fight's way and back when the teacher takes the camera, the student's Watch card open, their page folded and given back by Esc,
and a Watch pressed at the gathering following the fight when it comes). Injections: `node scripts/battle-see-injections.mjs unit` and
`browser` (`docs/evidence/battle-see-injections.json`). Before and after: `docs/evidence/battle-see/before/` and `after/`
(`<fight>-<phase>-host.png`, `-student-1366.png`, `-student-1024.png`, and `<fight>.json` with the figure size, the smoke's cover and
the men thinned at each).

**Within budget**: the battle's drawing at most 2.5 ms at its 95th percentile at 1366x768 and 2.4 at 1024x600 (1.7 before the shadows and
the thinning), measured by `npm run test:battle-cinema` on this computer in headless Chrome. ceiling: not a Chromebook.

**Left for the owner** (not built):

1. **How big the men are at the film's field shot.** Unchanged except where the frame was wrong (Coleto at dawn, 10 px to 17): 17-22 px
   a man on the projector at the field shots of Gonzales and Coleto, 15-20 px on a 1024x600 Chromebook. The close shots of each
   family's man (31-75 px) are unchanged.
   A closer field (say a third closer) would cut off the ends of a long line; the owner's to choose.
2. **The class panel folding while the film runs.** Built because it covered a third of the projector; if the owner wants the families'
   words in view during a fight, the panel could instead narrow to names and colours.
3. **A man firing north drawn side-on** (the art request above) and **the parting in the smoke** (the ceiling above).
4. **The Alamo by night** is still dark under Astra's grade at the alarm; the figures read once the dawn comes up. Not changed.

## 18. The big moments on the projector (2026-12-28; branch `fix3-1228`)

The game review found the class view of a fight hard to read from a desk: forty-word captions over the fighting, seventeen names at the
Alamo running down into the town, a white cloud where the fort was. The owner: *"Do 1-6 in order."*

- **Short words along the bottom** (`sim/battle-brief.mjs`, `public/fight-words.js`): one or two sentences, twenty-one words at most, for
  each of the 145 phases. They say only what the phase's caption says, and a story told later is still called one.
- **"How do we know?"** opens the whole caption as it was, where the account comes from (`FIGHT_SOURCES`, out of HISTORY.md), and that the
  staging is worked out. It stays open while the fight goes on. Escape closes it. Amends §2: the caption is no longer drawn on the map.
  The strip finds its own room between the page's panels (`roomForWords`).
- **The picnic at San Jacinto** (`drawLegendScene`) is drawn at the soldiers' size. It stood three times as tall.
- **The Alamo opens on the fort** (public/battle-cinema.js `open`): the establishing shot ends twice as near, on the defenders, with a
  quarter of the smoke until its last third (`smoke`). The Alamo's smoke is drawn at three fifths after it (`SMOKE_SHARE`). Every other
  fight's smoke comes up the same way as its opening shot ends, and is as it was after it.
- **Names only where they fit** (`drawPeople`): from far off, a name that finds no room beside its own person is left out until the view
  comes closer, and those fighting are named before those sheltering. Close in, everybody is named as before (§2c.2). A disputed
  account's tag is always drawn. Nobody off the screen is named.

Proof: tests/battle-brief.test.mjs (4), each shown to fail with its rule taken out; tests/famous-people-view.test.mjs still holds every
name close in. Photographs on this computer only: no projector or classroom claim.

## 19. Wide, then in; and the guns and the Alamo's walls to the size of men (owner-decided 2026-12-30)

Asked by multiple choice, three of the things §17.2 and the scaling pass left for the owner (`FIC-GONZ-1052`, amended).

- **The class view's field shot: "Start wide, then move in."** The establishing shot ends on the whole line as before and stays three seconds
  (`CINEMA.wideHoldMs`); then the camera moves a third closer (`CINEMA.nearer`) and the field is that close between the class's people from then on. The
  frame of the whole line leaves 36% of room, so both sides' middles are always still in it; the ends of a long line are not. In a phase
  with nobody firing it is the whole field: a parley, or Santa Anna brought to Houston, whose words were off the screen in the closer shot (found by
  `test:famous-people` before release). A student's own Watch keeps the whole field.
- **The class list during the film: "Keep folding it."** Unchanged.
- **Cannons** (`GUN_TALL`, public/battle-view.js): a field gun 1.05 of a man for 1.4, the Mexican siege guns 1.3 for 1.9, the Alamo's eighteen-pounder
  1.55 for 2.2. Their crews no longer look like children beside them.
- **The Alamo's walls** (`ALAMO_DRAWN_HEIGHT`, public/alamo-layout.js): stone drawn eight times its true height for four, so a ten-foot wall stands
  about a man high at the camera Watch frames the fort with, where it came to a soldier's waist, and the doors fit people. The men over the parapets
  stand on the same number. ceiling: the real walls were near twice a man; drawn so, the south side would cover the plaza where the fighting is.

Proof: tests/battle-cinema, beast-scale and battle-alamo-view (each seen failing with its number put back); `npm run test:battle-cinema` photographs the nearer
field (docs/evidence/battle-cinema/2-field-nearer.png). Same computer only.

## 20. The men stand in their smoke (2026-12-30, group 2 of the owner's eight)

The study of 2026-12-30 found the fights hard to see: white discs of smoke set out on a grid, round holes cut in them at every man, and smoke
bright white on a dark field. The owner: *"I like all eight of your suggestions."*

- **Behind them thick, over them thin** (`smokeUnder`, `smokeOver`, `SMOKE_VEIL`). All of the smoke is drawn once a frame into one layer. It is laid on
  the ground before anybody in the fight is drawn (public/app.js, before its own people), and again over them at a third of its strength. A man
  is always seen, and always in the smoke. It takes the place of the clearings and the thinning of §16.3 and §17.2 (`MEN_THIN`,
  `PLUME_OVER_MAN`), and the silhouette pass §17.2 left as the way out is not needed.
- **Torn wisps, not discs** (public/smoke-wisps.js). Six pictures made once from noise, lit from above. Each bank is five to eight of them, dealt
  a little out of place and stirring slowly. Where they lie over one another the smoke is as thick as it was; where one lies alone the
  ground shows through.
- **As dark as the hour.** The smoke on the ground has the night laid over it with the field. The smoke over the men is darkened by the same hour.
- The build-up, the drift, the walls along a rank, the gun's column, the lingering and the still haze for less motion are unchanged
  (`FIC-GONZ-1051`).
- **The camera slides the ground** instead of drawing it again (docs/PERFORMANCE_RENDER.md, "Slid, not drawn again").

Proof: tests/battle-see.test.mjs and tests/battle-smoke.test.mjs, injections in scripts/battle-see-injections.mjs. Before and after:
`docs/evidence/battle-see/smoke-before/` and `smoke-after/`. Same computer, headless Chrome: never a Chromebook, a projector or a classroom.
