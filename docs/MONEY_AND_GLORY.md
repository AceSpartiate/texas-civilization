# Money, glory, and the end of the game

**Status: decided; money (steps 1–2) and hidden glory (step 3) built 2026-09-12** ([money](evidence/money.json),
[glory](evidence/glory-hidden.json)). The ending (steps 4–5) built 2026-09-16 ([tests and drills](evidence/ending.json), [browser](evidence/ending-browser.json)); see §7.1. **The balance gate in §8 was measured over 210 whole classes on 2026-09-27 — [BALANCE.md](BALANCE.md)** (§8.2); what §7.1 says about it predates the automatic families that earn coin and glory. The owner has made every design decision it needs (§6); read
it in full before starting any of the rest.

**Where it sits in the plan.** Steps 1–2 (§7) belong to Macro-Phase 1D, economy. Steps 3–5
belong to 3A, epilogue and revelation, but step 3 — glory, hidden — should land as soon as
the Gonzales slice can end, so that every event built after it writes glory as it is built
rather than being retrofitted. Balance is 3E.

---

## 1. What the owner asked for

> "i do want money. players should have to trade or spend money. winning the game at the
> end will be through a combination of who has the most money, multiplied by glory. glory
> will be attained by participating in major historical events. glory will be a hidden stat
> that players don't see. it's revealed at the end of the game."
>
> — 2026-09-12

Three things, and they are separable. **Money** is a resource and a medium of exchange.
**Glory** is a hidden measure of how far a household took part in what happened. **The
ending** multiplies them and names a winner.

---

## 2. This amends VISION.md, and the amendment is recorded there

`VISION.md` §20 said "No rankings. No 'best patriot.'", and §11 forbids "hidden rewards for
compliance". A hidden stat earned by taking part in historical events, multiplied into a
score that decides who wins, is both of those by the letter. **The owner changed the
constitution on 2026-09-12**, and the amendment is written into §20 and noted in §11 of
`VISION.md` itself, dated and attributed. `CLAUDE_DEVELOPMENT_ROADMAP.md` 1D, 3A and 3E, the
`HIST-GONZ-022` implication in `HISTORY.md`, `GAME.md`, `TECH.md` and `HANDOFF.md` were
updated the same day. If any of those still forbids this, the amendment was lost — stop and
ask.

### What the old rules were protecting, and how this design keeps it

The two rules existed to stop one specific failure: a class learning that *the right answer
was to join the fight*, and a child who kept their family home being shown, at the end, that
they lost. That is also bad history — most families did not fight, §8 says "a family that
sends nobody to battle should still be capable of a compelling story", and the Runaway Scrape
depends on it being true.

Three decisions below keep that failure out while delivering exactly what was asked:

1. **Glory comes from participation of every kind**, weighted so that fighting counts for
   more than supporting (§4). A family that never fired a shot still earns glory.
2. **Glory multiplies money and cannot erase it**: `max(money, 1) × (1 + glory)` (§5; the floor of one real is the owner's amendment of 2026-09-16). A family that
   stayed home and prospered finishes with a real number.
3. **Fighting costs money.** Every day somebody is at the camp or the battle is a day they are
   not working the farm, and powder spent on the fight is powder not sold or hunted with. The
   two halves of the formula pull against each other. **Owner decision, 2026-09-12: a family
   that never fights can win, but it should be difficult.** Fighting is meant to be the
   stronger road to first place; staying home is a harder one, and it must stay a road.

---

## 3. Money

### What it is

**Reales.** `HIST-GONZ-023`, DOCUMENTED from TSHA: coin was so scarce in Mexican Texas that Juan
Almonte reported in 1834 not ten transactions in a hundred used it, and the coin that circulated
included Spanish eight-real pieces, cut for change. A household deals in whole reales.

**As built (prices are `FIC-GONZ-022`, invented):** every family starts with none. At the store
counter a whole bale of cotton fetches 2 food or 1 real (2 reales since 2026-09-27, §8.3), and 5 food fetch 1 real (3 until 2026-09-16, §8.1); powder costs 2
food or 1 real and seed 3 food or 1 real; a new hoe is **coin only**, 2 reales. The counter asks
how to pay or be paid, in the same shape as every other decision; nobody answering pays the first
way the family can - and, since 2026-09-27, is paid in coin for a sale (owner: "Make coin the default", §8.3). The store would rather barter than pay out coin, which is the scarcity showing
in the prices. **The store's purse is limited** (owner's choice, 2026-09-12): Marta Ibarra holds 2 reales
a family, pays out no more than she holds — what she cannot pay for comes home again — and coin paid
to her goes back into the purse. A family finds out she is short at the counter, not before.

### Money is scarce, and players have to use it

`HIST-GONZ-022` records that hard coin was scarce enough on this frontier that **barter was the
ordinary way of doing business**, and that small denominations were the scarcest. The owner
also said players "should have to trade or spend money". Both hold at once:

- **Money is necessary for something real.** At least one purchase a family will want — a new
  hoe, or powder and shot beyond a small ration — is priced in coin at the store, so money is a
  medium a family must deal in, not decoration.
- **Barter does not disappear.** The store still takes cotton for food, and neighbours still
  trade seed for powder. The daily farm loop — plant, harvest, eat, trade with a neighbour,
  answer the call — never requires a coin.
- **Spending is a real cost, because money is half the ending.** A family choosing to buy
  powder is choosing against its final number. That tension is the mechanic.
- **Prices should feel dear.** Round to whole reales; a resource that needs decimals produces
  "you have 3.7 reales" in front of a twelve-year-old.

### Where it comes from, and what it is for

| Source | Note |
| --- | --- |
| Selling cotton at the store for coin instead of food | The main one. A choice at the counter: food now, or coin. |
| Selling surplus food | A family with more than it eats has something the town wants. |
| Trading with a neighbour | Coin is one of the `GOODS`, so it changes hands face to face like anything else. |
| Work for somebody else | Held until 2026-10-05. **Since then** (owner: *"they would find local work? Try to make some money? ... or if they find local work maybe they take reduced pay for food and shelter?"*): a volunteer away at the war in a town may *Work for hire* at half a real a day or *Work for board* at a quarter and his meals and bed, paid to the family's coin in whole reales (`sim/militia.mjs`, `FIC-GONZ-1182`; no volunteer is recorded doing either, `HIST-TEX-1187`). Nobody at home works for wages. |

| Sink | Note |
| --- | --- |
| Powder, seed, a new hoe | Some priced in coin only, some in coin *or* goods (see above). |
| Hiring a neighbour's wagon | Only once lending exists. |
| A new horse | Owner, 2026-09-12: a horse taken into a battle where people died can die, and the family goes without or buys another. Needs a horse for sale in town and a price (`FIC-GONZ-022`), and the battle itself; see `docs/FAMILY_CREATION.md` §5. |
| Later chapters | The Runaway Scrape is the obvious one: coin is what a fleeing family can carry. |

### What counts as "money" at the end

*(Since 2026-09-29 the farm that stands at the end is sold and its price counted as coin, and a burned farm counts glory: §5a.)*

**Default: coin on hand when the class ends.** Goods, crops, land and livestock do not count.
That is the owner's word — "who has the most money" — and it gives the ending a decision of its
own: a family can sell its stores for coin before the end, and in the later chapters a family
fleeing with coin is better placed than one fleeing with a barn full of corn, which is true.
The alternative, net worth at the store's prices, is gentler on a family that bartered
everything; **change this only on the owner's say-so.**

### Implementation notes

- `household.resources.money` — absent reads as none, which is correct for every class saved
  before this. **No save version moves**; `sim/trade.mjs` and the powder work are the worked
  examples.
- Add it to `GOODS` in `sim/trade.mjs` so neighbours can trade in it.
- It is **not** hidden. It shows in the supplies line beside food, seed, powder and cotton.
- **Retire the tripwire deliberately.** `tests/store.test.mjs` asserts *"there is no money in
  it"* — no household resource and no tradeable good named for a currency — precisely so this
  change could not happen by accident. Step 1 replaces that test with one asserting money is
  whole reales and barter still works. The comments that say money was declined, in
  `sim/chores.mjs` (the store rate) and at the top of `tests/store.test.mjs`, change with it.

---

## 4. Glory

### What it is

A whole number per household counting how far that family took part in major historical
events. It is **not** a score for virtue, patriotism or obedience, and nothing in the interface
may call it any of those.

### It must be genuinely hidden until the end

This is the part most likely to be got wrong, and it is testable.

- **It never appears in `projectWorld` for a student before the ending** — not as a number, a
  label, a rank, a "your family is doing well" hint, or by inference from an event's wording.
- **The Host does not show it before the ending either.** The Host is projected in front of the
  class and reflects public knowledge (`VISION.md` §18).
- **Events that cause glory are visible; the counting is not.** A family knows it carried food
  to Gonzales. No event, choice label or cost line may say that something "was worth
  something", and no answer may be labelled by the glory it would earn.
- **Nothing reads glory to decide what to offer.** The directors write it and never consult it.
  §11's question stays "What pressures exist in this place right now?", never "Has this student
  participated enough?" — a director that offered more to a family with less glory would be
  exactly that question.
- Copy the existing wire-isolation tests: `tests/trade.test.mjs` and
  `scripts/relay-browser-proof.mjs` assert a thing the server knows never reaches a client by
  searching the serialised payload. Plant a distinctive glory value and assert it appears in
  **no** student or Host payload at any tick across a whole played slice, then assert it does
  appear once the ending is reached.

### How it is earned — every kind of participation, fighting weighted highest

**Owner decision, 2026-09-12: both, weighted.** Every kind of taking part counts, and taking part
in the fighting counts for more than supporting it. Every number below is invented and becomes a
`FIC-GONZ-*` claim when built; the tiers are the decision, the values are a starting point for 3E.

| Tier | Earned by | Suggested weight | Already modelled? |
| --- | --- | --- | --- |
| Support | Answering the call and carrying food or powder to Gonzales | 1 | Yes — `handleChoice` in `sim/directors.mjs` |
| Support | Carrying word onward that reached another family | 1 | Yes — the relay chain in `sim/world.mjs` |
| Support | Sending the army before Béxar food, powder or a horse when it asks (October 26, November 26) | 1 (`supplied`), **flat**: counted once, not times the miles (owner, 2026-09-30, *"Flat"*: nobody of the family went with it) | **Yes, owner-decided 2026-09-29** (triage D5, *"Supply request"*; `sim/supplies.mjs`, `FIC-GONZ-962`, `HIST-TEX-960`): once for each ask; keeping everything earns nothing. No other weight moved (the owner's own plan for how a family that sends nobody wins, D4, comes later) |
| Support | Helping a neighbour who asked; sheltering or feeding another household | 1 (children taken in: 2) | **Yes, since 2026-09-28** (owner, by multiple choice: *"Any help"*, `FIC-GONZ-761`): the ledger's deeds (`sim/neighbourly.mjs`, `sim/deeds.mjs` `HELP_ROLE`) - a raising, food carried, room kept in a wagon at 1 (`helped`), children taken in at 2 (`sheltered`), times the distance multiplier from the family helped. Once per family helped and kind of help; a trade earns nothing (it was even), nor the neighbours' call (it earned its own part at Gonzales). Said in *What earned glory* at the ending, never in who went to the war. `ceiling:` the two weights are a first guess, to be moved by a balance measure |
| Present | Being where a documented event happened when it happened | 2 | Yes — `witnessing()` in `sim/directors.mjs` |
| Present | Going upriver to the camp | 2 | Yes — `handleMarch` |
| Fighting | A family member taking part in a battle | 3 | Partly — `world.participation.gonzales` records `supplied` and `present` per person (2026-09-12); nobody fights at Gonzales, so `fought` waits for a later battle |

Rules that apply to every row:

- **Only major historical events earn glory**, meaning events registered as `HIST-GONZ-*` (and
  later arcs' equivalents). Farm work, hunting and ordinary trade never do. *Amended by the owner 2026-09-28:* help to another
  family earns the support tier too (the row above), once per family helped and kind of help.
- **Weight by what it cost the family, as well as by tier.** A household nineteen miles out that
  walked its food in did more than one two miles out, and the code already knows both distances.
- **A casualty never adds glory.** A family member hurt, captured or lost earns the household
  exactly what their participation earned and nothing more. The ending presents that with
  dignity and never as a reward for a death.
- **Once per person per event.** Sending the same person back and forth does not farm glory.
- **Fighting should be the stronger strategy, never the only one.** A family that never fights
  winning should be difficult, not impossible. The balance gate in §8 is the check.

### Caught on the road east — owner decision, 2026-09-17

A family the Mexican army overtakes in the Runaway Scrape loses glory as a desertion does: twice what enlisting is worth,
by the miles from home, once for each column (`overtake` in `sim/road.mjs`, `docs/ROAD_EAST.md` §2). The owner, by
multiple choice: "Keep as it is, but with a minus glory consequence"; "Like a desertion."

### A woman sent to fight — owner decision, 2026-09-14, built at Concepción 2026-09-16 — **superseded 2026-09-16**

**Owner, 2026-09-16: "I've also changed my mind. Women did not participate in battle. Actual combat shouldn't be a presented
option for them."** Built the same day as `canFight` in `sim/family.mjs`: turning out for a force, riding upriver to
Gonzales, the winter's enlistments, the garrison, the expedition, the relief and Houston's army are refused a woman in words
on the control (*"… does not go to the fighting; in 1835 that was the men's."*), and never offered by the neighbours'
director. Going to see, helping at a gathering, the vote's own rule, the road east and every chore are unchanged. The rule
below - a woman's award taken away twice over if she does not come through - is kept in the code only for a class saved
with a woman already in the ranks; no new class can reach it (`tests/women.test.mjs`).

**As built** (`fightConcepcion` in `sim/army.mjs`, `docs/COLONIES.md` §6i): the owner chose on 2026-09-16 to keep the penalty
and label it as the game's own reading, since no source read documents it (`HIST-TEX-023`). A woman killed in the fight has
her award taken away twice over, with the note shown in the ending; one who comes through keeps her ordinary award. At
Concepción every fate resolves in the fight, so the unresolved case does not yet arise. A family's glory of nothing or
below counts as nothing in the final number (owner, 2026-09-16): it never takes away coin, so such a family's final
number is simply its coin, never zero.

> "if a family sends a woman to battle, they should receive - glory. it wouldn't have been socially or culturally
> acceptable. if the woman dies, they should receive 2x - glory. if the woman survives battle however, they should
> receive full normal glory without any - points. glory is a hidden stat until the end of the game anyways."
>
> — 2026-09-14

| Question | Owner's answer, 2026-09-14 |
| --- | --- |
| How big is the penalty? | **What her part would have earned**: her part's weight times the distance multiplier, negative. |
| If she dies | **Twice that, negative.** |
| If she comes through a battle alive | **Her normal award, and no penalty.** |
| Which parts count | **Only fighting** (`fought`). Carrying supplies, being present and going to the camp earn ordinary glory for anybody. Nobody fights at Gonzales, so this first applies in the battles after October 2 (`docs/COLONIES.md`). |
| Her fate unresolved when the class ends | **The penalty stands.** Only coming through a battle alive clears it. |
| History | **Researched and registered as a claim**, and the reveal words it as the period's judgement of the family, never as the woman having done wrong: *"In 1835, sending a woman to fight was held against a family."* |

This amends one rule above: **a casualty never adds glory** still holds — a death here only ever takes more away.
The balance gate (§8) must be re-run once `fought` exists, because this makes sending a mother to fight both very
likely fatal (`docs/FAMILY_CREATION.md` §5) and costly. It is hidden like every other award, and a woman's
survival is decided by her hidden stats exactly as a man's is; the penalty never changes the odds.

**No limit on deaths (owner's correction, 2026-09-16, `docs/COLONIES.md` §7d).** A battle's deaths are rolled for each fighter
on their own at the battle's recorded rate, with no cap of one a class, so several families in one class can have a woman's
award taken away twice over from the same battle, and a family that sent two women can have it happen to both. Nothing about glory depends on
how many others died: each award is the family's own.

**Two more parts, from the siege (owner, 2026-09-16, `docs/COLONIES.md` §7b).** A volunteer who says they would go in when
Austin orders Béxar stormed on November 21 earns their family a `willing` award, weighted like being present (2), though the
storm never came. A volunteer who runs home from the Grass Fight has the fight's award taken away (the ordinary award, turned
negative), with the note shown in the ending labelled as the game's own reading: no man in the record was punished for going
home (`HIST-TEX-027`, `FIC-GONZ-040`).

**No glory for the "right" answer at the fork — owner-decided 2026-09-29** (triage D6, by multiple choice: *"Drop 'forward'"*;
`FIC-GONZ-961`). A man with Houston who called for the right-hand road at the fork on April 16 earned `forward` (2); the award
and its weight are gone, because the ending's worth lines taught anybody who played again which answer pays. His answer is still
his part in the record. `willing` above is kept: it is the owner's rule. A class saved with a `forward` award keeps it
("Counted as N glory").

**Automatic neighbours are never ranked** (owner, 2026-09-14, `docs/COLONIES.md` §5.9): when the ending is built it ranks only families with `household.played`; an automatic family's money and glory are counted but it is never named winner or placed in a ranking. A played family the director finishes because its student is away at the end is ranked (owner, 2026-09-29, §5 *Who can finish first*).

### Where it lives

**As built: `world.glory[householdId]`, not `household.glory`** — a household is projected to its own
student whole, so a field on it would have been on the wire. A whole number, absent reads as zero,
written only by `sim/glory.mjs` from `world.participation`, never by anything a student triggers
directly. Weights as built: supplied 1, present 2, fought 3, times one more for every 15 road miles
from where it happened (`FIC-GONZ-023`). Record each award in the household's own event log with
its cause, flagged so the projection strips it until the ending — that record is what the reveal
explains.

---

## 5. The ending

### The formula

**Owner decision, 2026-09-12:**

```
final = max(money, 1) × (1 + glory)
```

A household with no glory keeps its money.

**Amended by the owner, 2026-09-16:**

> "families with zero coin should be treated as if they have one coin so glory has something to multiply."

The formula as first written finished a household with no money at zero whatever its glory. Built, that was the common case: a family that sent its man to the army and sold nothing finished at 0, and a class where nobody sold for coin tied every family at 0 (§7.1). Now a household with no coin is counted as holding one real, so its glory multiplies something. The floor lifts nobody who holds a real or more, and the ending says the real was counted rather than implying the family had it.

**Amended by the owner, 2026-09-16 (`docs/COLONIES.md` §7e, the winter of 1836):**

```
final = max(money, 1) × (1 + glory) + land
```

Land promised for enlisting in the winter - a real for every twenty acres, if the person is alive and still serving or was released with the promise kept, as the victory releases them (being sent for forfeits it; found by the whole-game run, 2026-09-16) - is added
after glory multiplies the coin, never multiplied by it. With it, the store buys a family's whole cotton crop for coin at a real a
bale, so that a family that never fights can, rarely, finish first by what it grew and sold. The owner asked for exactly that:
*"it should be balanced so that's a possible, but unlikely way to win."* Measured before deciding: families that sent somebody to
the army finished the first period at 15-173 with no coin; families that stayed home, at 1, with their cotton unsold.

**Amended by the owner, 2026-09-27 (by multiple choice over [BALANCE.md](BALANCE.md) §6: *"Weigh the prisoners"*):**

```
final = max(money, 1) × (1 − prisoners ÷ living people) × (1 + glory) + land
```

**The formula as the ending counts it today** - the one line `VISION.md` §20, §7.1 below, the Host's footer and
`sim/ending.mjs` (`FORMULA`, `finalNumber`) all carry, held together by `tests/ending-debrief.test.mjs` (triage 2026-09-29 3.7):

```
final = round(max(coin + farm sold, 1) × max(0, 1 − 1.5 × prisoners ÷ living people)) × (1 + max(glory, 0)) + land
```

The weight of one and a half is the owner's of 2026-09-28 (below); glory below nothing counts as nothing (§2); and the coin
counted is rounded to a whole real **before** glory multiplies it (2026-09-29, triage 2.10), so the sum each family is shown in
whole reales is the sum that makes its number. Until then the product was rounded, and a family was shown "counted as 8.33
reales"; the change moves only a family with somebody taken prisoner, and by less than half of one plus its glory.

Everybody of the family taken prisoner in the Runaway Scrape - at home when the Mexican army came, or on the road east when a
column overtook the family - is named in its reckoning and takes their part of the coin out of the count, a part being one share
among the family's living people (`PRISONER_WEIGHT`, `sim/ending.mjs`, `FIC-GONZ-710`). The weight was chosen by measurement:
the smallest that leaves a family that stayed in the burn zone below one that went, on average, in both how often it finishes
first and where it finishes ([BALANCE.md](BALANCE.md) §9.4). **One and a half parts each since 2026-09-28** (owner, by multiple choice:
*"Weigh prisoners more"*), one until then: with coin scarce once the store fills, staying had crept back above going at one
([BALANCE.md](BALANCE.md) §10.6 and §11). A family whose prisoners weigh more than its living people counts no coin at all. The war's prisoners are not weighed: glory neither rewards nor punishes
a casualty. The number is rounded to a whole one; nothing changes for a family nobody took.

### What each family sees

At the end the fog lifts (`VISION.md` §20) and each family sees, for the first time:

1. **Its own money and its own glory, with what earned each** — drawn from that household's own
   event log, the same log the epilogue is built from.
2. **Its final number**, with the multiplication shown, never a bare total.

### What the Host shows — a named winner

**Owner decision, 2026-09-12: the Host names a winner.**

- Every family's money, glory and final number, **listed in household order** — the three
  numbers are visible for everyone, but the screen is not a sorted leaderboard.
- **The family with the highest final number is named as the winner.** A tie names every family
  that shares it.
- Beside it, §20's discussion hooks: *why* these families ended up so differently — who heard
  news first, who lived far out, who stayed to farm and who went. The numbers are the way into
  that conversation, not the end of it.
- **Name the winner, never a virtue.** "Family 7 finished first" is a fact. "Most patriotic",
  "bravest" or "best patriot" is a judgement, and the last is the phrase the constitution still
  forbids by name.

### Who can finish first — owner decision, 2026-09-29

The owner, by multiple choice over the triage of 2026-09-29 (C3; [audits/2026-09-29-triage.md](audits/2026-09-29-triage.md)
1.4, playthrough audit #6, design audit S23): **"Any played family"** — *every family a student played that has somebody
living can win, marked if the computer finished it.*

- **Ranked on played and not wiped** (`hostEnding`, `sim/ending.mjs`). A family whose student is away at the end — a
  Chromebook asleep in the last minutes, a student off sick on the last day — is run by the director from then on
  ([HOST_PAGE.md](HOST_PAGE.md) §2.4), and until this it could not finish first and the projector said nobody had played it.
  It is still the student's family: it is ranked, and if it finishes first it is named.
- **Marked.** The Host's table (the ending and the standings between periods) labels such a family *(finished by the
  computer)* (`finishedByDirector`; `familyLabel` in `public/ending.js`). *(nobody played them)* is only for a family no
  student ever played, which is still never ranked or named (2026-09-14, above).
- **In the class's own debrief.** The hooks drawn from the class's story (`classHooks`, `sim/ending-story.mjs`) name every
  played family, away at the end or not, and never a family nobody played.
- **"Somebody living" means somebody left free.** Found while checking the triage: "nobody left" meant dead *or captured* for
  the order to leave (`sim/scrape.mjs`) and for which family a late student is given (`livingIn`, `server/app.mjs`), but dead
  only at the ending, so a family whose people were all prisoners — a father spared at Goliad, the rest dead — could be named
  the winner on his coin (the army's prisoners are not weighed). Prisoners are never set free in this game. Now the ending uses
  the same words (`nobodyLeft`): **a family every one of whose people is dead or a prisoner is counted and shown, and never
  named first.** Nothing else about prisoners changed: a prisoner is still one of the family's living people for the share a
  prisoner's part is of (`livingOf`, `keptShare`), and the Scrape's weight is the same.
- Proof: `tests/ending.test.mjs` (*a family a student played can finish first with its student away at the end …*, *a family
  with nobody left free …*), `tests/ending-story.test.mjs` (*… still named in the class's own debrief …*); each regression
  injected in `scripts/owner-pause-win-lobby-injections.mjs` ([evidence](evidence/owner-pause-win-lobby-injections.json)).

---

### 5a. The farm at the end — owner decision, 2026-09-29 (built on branch `end-sequence`, not released)

**The owner, 2026-09-29, answering the triage's D8** (*"Coin has no required use; crops and goods held at the end count nothing"*,
docs/audits/2026-09-29-triage.md): *"if their house and farm wasn't burned and is intact then make selling it part of the end of the
game cutscene. if there farm was burned then there's nothing to sell, but they get glory to compensate."*

- **An intact farm is sold** (`sim/farm-sale.mjs`, `FIC-GONZ-970`). In the family's own video the head of household sits down to count
  what is left and a land agent buys the farm (docs/FLASHBACK.md §12); at the ending the price is **coin in the house with the rest**,
  so glory multiplies it like any real and the prisoners' share takes its part of it. The formula, written one way (`FORMULA`):
  `final = round(max(coin + farm sold, 1) × max(0, 1 − 1.5 × prisoners ÷ living people)) × (1 + max(glory, 0)) + land`.
  The family's breakdown says it: *"The family had 24 reales, and sold the farm for 55 reales: 24 + 55 = 79 reales."*
- **A burned farm has nothing to sell** and counts **40 glory** (`BURNED_FARM_GLORY`, `FIC-GONZ-971`), by whichever army burned it, as
  its own line of what earned glory: *"The farm was burned in the spring, so at the end there was nothing left to sell. A burned farm
  counts 40 glory."*
- **Nothing else is priced.** The owner asked for the farm to be sold, so the goods and crops still in the house (food, cotton, powder,
  seed) are **not** counted at the store's price - the triage's recommended option A was not the owner's answer. A family nobody is left
  of sells nothing. Between periods, and on the invented Gonzales country (which ends at the fight), nothing changes (`farmAtEnd`).

**The prices** (MODELLED on `HIST-TEX-750`, at a real to the dollar as the stock pens, the wagon and the rifle are):

| What | Price | Why |
| --- | --- | --- |
| The farm's labor (177 acres) | a real for every 20 acres: **9 reales** | five cents an acre - the ending's own rate for land promised for enlisting (owner, 2026-09-16); above the colonist's cost of "about four cents an acre" (1831) and below the Republic's land scrip "at not less than fifty cents an acre" (December 1836); the family has no title and sells into a country just emptied by the war, not at the boom prices of 1834-35 ($1 an acre wild, $5-15 the best, $5.50-6.50 prairie on the Brazos) |
| The league of grazing land (a family with stock, 4,428 acres more) | a real for every 40 acres: **111 reales** | the 1825 law asked half as much an acre for pasture as for farm land (30 dollars a sitio against 2½ a labor, Art. 22) |
| The house | a real for every 2½ spells of its work: jacal **10**, round-log **16**, hewn-log **26**, dog-run **48**; part raised, the part | its labour, as the house chooser counts it (sim/houses.mjs); **not found**: an 1836 price for a log cabin |
| Ten acres cleared | **10 reales** (a real an acre) | the wild land's price of 1834 for ground the family broke itself |
| Ten acres fenced | **5 more** | the rails |
| A well | **5** | |

**Measured** (docs/BALANCE.md §16; 28 classes of 5, 15 and 30 families, 320 families, the automatic families' strategies):
a labor farm sold for 39 to 90 reales (median 70), a league and labor for 146 to 231 (median 226); the median intact family's final
number rose by 3,164 (×1.70), and **40 glory** moves the median burned family's by 3,160 - the amount chosen for that match (matching
the median *relative* gain instead would give 48). Families: 53% burned, 47% intact. Wins before: 14 burned, 14 intact; after: 13
burned, 15 intact, the same for any compensation from 0 to 80 glory - the winners' glory is in the hundreds, so neither the sale nor the
compensation decides who finishes first; it moves the middle of the table.

**Amended 2026-12-28**: a family that sent nobody to the war counts **2** glory for a burned farm, not 40, which had made the fire worth ten times
the farm to it (docs/BALANCE.md §25, `FIC-GONZ-1245`). The review put this to the owner as its suggestion, and *"Do 1-6 in order"* took it.

### 5b. Household goods brought home through the Scrape — owner decision, 2026-09-30 (not released)

**The owner, 2026-09-30, by multiple choice: "A little glory"** (the fourth question left by docs/SCRAPE.md §18, which put the tools,
the chest and the spinning wheel in the flight's load and told, but did not score, what was saved). `FIC-GONZ-993`; docs/SCRAPE.md §21.

- A family that went east in the spring and still has with it at the end something **kept for the house** that it loaded as it left -
  the chest, the spinning wheel, the bedding, the iron pot, the books, the mosquito bars, the tinware or the chairs - counts
  **1 glory** (`KEPT_GLORY`, sim/flight-goods.mjs `keptThrough`, read only by sim/ending.mjs).
- **Flat and capped**: once, however many it carried, and no miles. It is the smallest award the ending has - the weight of one gift of
  supplies (`supplied`, 1 a gift) and far under any fight - and it is added to glory beside the burned farm's, not written into the
  glory ledger (nothing reads glory before the end; VISION §11).
- **Not** tools or stores, not goods lost on the road or taken by a column (the family must still have them), and nothing for a family
  that stayed. Only at the ending proper, for a family somebody of is left (the farm's own guard, `farmAtEnd`).
- **Said in plain words**: its own line under what earned glory (*"The family loaded the chest, the spinning wheel and the bedding as it
  left in the spring, and carried them all the way home."* - *"Household goods brought home through the Scrape count 1 glory, once,
  however many."*), and a step of the sum (*"Bringing the chest, the spinning wheel and the bedding home through the Scrape counts 1
  glory, which is in the glory below."*).
- This is the owner's direct choice and nothing more: it widens no other glory, and the owner's own plan for how a family that does not
  fight can win is separate (not built).

### 5c. The herd sold with the farm — built as recommended 2026-10-03 (an owner question; not released)

**The owner, 2026-10-03** ([STOCK.md](STOCK.md) §10): *"it should be a path to making food and wealth too."* §5a sells an intact farm
and prices nothing else; a family's herd counted nothing at the end. Built as the recommended answer and put to the owner
([STOCK.md](STOCK.md) §10.7, question 1): **the stock on the range is sold with an intact farm**, each head at what the stock pens pay
for it in the flesh it is in at the end (sim/stock.mjs `SALE_COIN`: a steer 3, 4 or 6 reales, a hog 1, 2 or 3), as one more line of the
farm's sale (`HERD_WITH_FARM`, sim/farm-sale.mjs; `FIC-GONZ-1135`): *"The farm was sold for 112 reales: ..., the stock on the range (6
cattle and 14 hogs) 52 reales."* It is coin with the farm's price, so glory multiplies it and the prisoners' share takes its part, as
every real. **Not counted**: a herd left on the range in the Scrape and not found again (it is not the family's at the end), and a
burned farm's (it has nothing to sell, and its 40 glory stands). During the class a family may sell its stock at the pens for coin
(STOCK.md §10.5), which the ending counts as any coin. `HERD_WITH_FARM = false` counts the herd at nothing, as before.

Measured: docs/BALANCE.md §21.

## 6. Decisions, all made

| Question | Owner's answer, 2026-09-12 |
| --- | --- |
| Is there money? | Yes. Players have to trade or spend it. |
| How is the winner decided? | Most money, multiplied by glory. |
| Is glory visible? | No. Hidden from players until the end, then revealed. |
| What earns glory? | Participating in major historical events — **every kind, with fighting weighted above supporting**. |
| A family with no glory? | **`money × (1 + glory)`** — glory multiplies money and cannot erase it. |
| A family with no coin? | **Counted as holding one real** (owner, 2026-09-16), so glory has something to multiply. |
| How is the result shown? | **The Host names a winner**, showing every family's money, glory and final number. |
| Can a family that never fights win? | **Yes, but it should be difficult.** |
| What counts as money at the end? | Not asked. Default is coin on hand (§3); change only on the owner's say-so. |
| Does the coin a family came with count at the end? | **Yes: coin held, not coin gained** (owner, 2026-09-25). Starting rich is an advantage, as it was historically; the account says what the family came with. |

---

## 7. Build order

Bounded steps, each shippable and provable alone, in order. This mirrors
`docs/LIVING_INFORMATION.md`: each step is worth having even if the next never happens.

1. ~~**Money as a resource.**~~ **Done 2026-09-12.** `household.resources.money`, in `GOODS`, in the supplies line,
   tradeable between neighbours. Nothing earns or spends it yet. Replace the no-money tripwire
   in `tests/store.test.mjs`. Prove: save compatibility, no version bump, and a class that never
   sees a coin plays exactly as before.
2. ~~**The store deals in coin.**~~ **Done 2026-09-12**, with the prices above. Selling cotton or surplus offers food *or* reales; some purchases
   take coin only, others coin or goods. Register the currency `HIST-GONZ-*` claim and the prices
   as a `FIC-GONZ-*` claim. Prove: a family can farm, eat, trade and answer the call without coin,
   and a family with coin has something only coin buys.
3. ~~**Glory, hidden.**~~ **Done 2026-09-12.** The awards, the directors that write them, the causes in the event log, and
   the isolation test — **before anything reveals it**. Prove: a planted glory value appears in no
   student or Host payload across a played slice, and no director reads it.
4. ~~**The ending, per family.**~~ **Done 2026-09-16** (§7.1). The reveal, both numbers, the multiplication, the per-household
   causes. Prove: a household that stayed home and sold its cotton finishes with a non-zero number
   and an epilogue that reads as a story.
5. ~~**The Host's closing view.**~~ **Done 2026-09-16** (§7.1). Every family's three numbers, the named winner, ties, and the
   discussion hooks. Prove: no virtue word appears anywhere on it.

---

### 7.1 As built: the ending (2026-09-16)

`sim/ending.mjs` and `public/ending.js`; claim `FIC-GONZ-035`. Tests `tests/ending.test.mjs` (six, fourteen injected regressions each caught), browser proof `npm run test:ending`.

**When.** The ending exists when `world.status` is `'ended'` — the slice preserving itself, or the teacher ending the session — and not a moment before. `endingProjection` is the one gate: before it `projectWorld` carries no `ending` key at all, and a paused class has not ended. Glory stays sealed everywhere else: the sealed award events are still dropped from the log, and the ending carries the awards in words instead.

**A family sees** its coin, its glory and its final number; the multiplication written out (`5 reales × (1 + 16 glory) = 85`, or with no coin `0 reales, counted as 1 real × (1 + 16 glory) = 17`); a short story — how many road miles it lived from Gonzales, the day word of the cannon reached it, and, if nobody went, that they stayed with the land; every sale, payment and trade that moved coin, dated, with the amount; and every award, dated, as a sentence (*Cipriano was there for the army made at Gonzales, 115 road miles from home.*). It sees nobody else's numbers. It can close the ending to look at the map and open it again.

**The Host sees** every family in household order — never sorted — with road miles from Gonzales, the day it heard, who went, coin, glory and final number; the family that finished first named in a sentence, and highlighted; *Final number = coin × (1 + glory). A family with no coin is counted as having 1 real.*; and four questions for the class. *(As first built. Since 2026-09-29 the columns are the whole war's and the footer is the whole formula, `final = round(max(coin + farm sold, 1) × max(0, 1 − 1.5 × prisoners ÷ living people)) × (1 + max(glory, 0)) + land`, in words: see "The ending as the whole war, in sums a student can follow" below.)* A tie names every family level on the highest number. A family nobody played is shown with its numbers and marked, and is never named first (owner, 2026-09-14). *(2026-12-31: on the Host's page this panel is as wide as the screen up to 1,240 px, in larger type, with thousands marked - 45,582 - because eleven columns in 760 px could not be read across a room.)*

**Where coin went.** Every event that moves coin now carries `coin` (a signed whole number): a sale at the store, a payment in town (a new event, *X paid 2 reales in town.*, since paying had no line of its own), and each side of a trade. Nothing projected changes shape; the field is read only by the ending. A class saved before this has untagged events and shows fewer lines, never a wrong number: the number is the coin in the house.

**No virtue words.** The test and the browser proof search every string on both screens for good, better, best, brave, loyal, patriot, hero, virtue, honour, worthy, courage, coward, deserve, right and wrong.

**What it found, and what changed.** As first built, the browser proof's one family holding coin finished first at 5 and every family that sent somebody to the army finished at **0**, whatever its glory. Reported to the owner, who amended the formula the same day: no coin counts as one real (§5). The same class now finishes the volunteer's family first, `0 reales, counted as 1 real × (1 + 16 glory) = 17`, above the family holding 5 reales. Measured on three thirty-family classes with nobody playing: **no family ends with any coin or any glory at all**, because automatic neighbours neither sell for coin nor answer the call, so every family now finishes at 1. **The balance gate (§8, *winning without fighting is hard, not impossible*) still cannot be run until automatic families can earn both.** With the floor, it is now the other half of that gate that wants watching: a family that never fights needs more than a few reales to overtake one that did.

`ceiling:` the discussion questions are fixed text, not drawn from what this class did. `ceiling:` the tutorial card and the person's controls can still show behind the ending on a student's screen; they do nothing once the class has ended.

**The interim standings carry no glory (2026-09-28).** The first and second class periods end with interim standings
(docs/COLONIES.md §6m). Until the design audit of 2026-09-28 (B4) they were this whole reckoning - glory, the final number,
the sum, *What earned glory*, and the Host naming the family that **leads** - twice before the ending, against §4 above and
VISION §20: after day 1 every student knew glory existed, what earned it and who led, and could play days 2 and 3 for it.
Now, by the owner's choice of the same day (multiple choice: **"Coin and land only"**), `endingProjection` sends an interim
family `interimFamily` - the coin it holds and the land it has been promised, nothing else - and the Host `interimHost` -
every family's coin and land in household order, a family nobody played marked, nobody named or marked first. No `glory`,
`final`, `sum`, `awards`, `winners` or `best` is on the wire, nor the ending's story, and the word itself is on neither page (`tests/periods.test.mjs` for both interims, `npm run test:ending` on both
pages; injections in `scripts/design-blockers-injections.mjs`). Only the end of the last period reveals glory. One amendment,
owner 2026-09-30 (*"Reveal at winter's end"*): the winter's interim also carries `reveal`, the snow march (sim/surprise.mjs),
which names no glory.

**The ending as the whole war, in sums a student can follow (2026-09-29, not released; triage of 2026-09-29 2.8-2.11, 3.6,
3.7).** No owner decision was needed; nothing about who wins changed except the rounding below.

- **The Host's table is the whole war's** (2.8): *Family, Who went, Heard of the cannon, Heard the Alamo fell, In the spring,
  Farm, Taken prisoner, Coin, Glory, Land, Final*. "Road miles from Gonzales" is gone from it (it is still the first line of
  each family's own story). *In the spring* is fled or stayed and where the family was at the end - *Stayed*, *Fled; still on
  the road east*, *Fled; camped at Harrisburg*, *Fled; on the road home*, *Fled; home again*, *Not told to leave* - and *Farm*
  is *Burned April 7* or *Standing* (`springWords`, sim/ending-story.mjs); a class that never reached the spring shows dashes.
  The standing questions are three: who heard first, **why some families fled and others stayed and what each choice cost**
  (in place of living far from Gonzales), and what going cost at home. The fourth, why the most coin and the most glory do not
  match, was about the scoring and is gone. The class's own named hooks still come first, and now begin with a capital.
- **A family's own spring is said as it was at the end** (2.9): still on the road east (*making for* its refuge), camped at its
  refuge, on the road home, or home.
- **Each award is its own sum** (2.10): *Fighting counts 3 × 2 (23 road miles from home) = 6 glory.* (an award taken away says
  *taken away twice over: -6 glory*), under one sentence built from `GLORY_WEIGHT` saying what each part counts and that every
  15 road miles counts it once more. The award keeps the multiplier it was given with (`times`, sim/glory.mjs); one saved before
  is read from its miles. Under the sum, the same sum in sentences (`sumSaid`): *The family had 21 reales. The one person taken
  prisoner takes 1.5 of the family's 5 parts, so 15 reales are counted. 5 glory multiplies it by 6 (1 + 5): 15 × 6 = 90.* **The
  coin counted is a whole real, rounded before glory multiplies it** (§5), so the sum shown is the sum that makes the number.
- **"Who went" names nobody under 18 who died of a sickness** (2.11, docs/DISEASE.md §4): counted instead, *a child of the
  family*. A death of wounds is named, as every other death is.
- **A family with no award reads "No award was earned."** (3.6), not "the events of that October".
- **The formula is written one way** (3.7): `sim/ending.mjs` `FORMULA`, VISION.md §20, §5 above and the Host's footer
  (`FORMULA_WORDS`, sent by the server, prisoners' share and all), held together by `tests/ending-debrief.test.mjs`, which also
  reads the written formula as arithmetic and checks it against `finalNumber`.

Evidence: `tests/ending-debrief.test.mjs` (5 tests; `npm run test:ending-debrief-injections`, 22 of 22 regressions caught) and
`npm run test:ending-spring` (a class played to April in headless Chrome: the Host's columns and footer, the family's award
lines and sentences, "No award was earned."; the page's own regressions injected by hand, recorded in
`docs/evidence/ending-spring-page-injections.json`). Pictures: `docs/evidence/ending-spring-host.png`,
`ending-spring-host-questions.png`, `ending-spring-family.png`, `ending-spring-family-awards.png`, `ending-spring-no-awards.png`.
Same computer only.

---

## 8. Gates

Nothing here is finished until all of these hold.

| Gate | What it means |
| --- | --- |
| Hidden means hidden | A planted glory value appears in no student and no Host payload at any tick before the ending, asserted by searching the serialised wire the way trade and relay isolation already are, and does appear once the ending is reached. **Nor the word** (2026-09-28, after notes on sending a regular home said the family "loses glory"): no string a page draws or the server writes names glory outside the ending's screen and module, and no student, family-book or Host payload of a whole class carries it before the end (`tests/glory-words.test.mjs`). |
| Nothing reads glory | No director or opportunity rule consults `household.glory`. |
| Money is used | At least one thing a family will want is bought only with coin. |
| Barter survives | A family that never touches coin can still plant, harvest, hunt, trade, answer the call and reach the end. |
| No annihilation | A household with zero glory finishes with its money intact (`money × 1`). |
| Winning without fighting is hard, not impossible | **Amended by the owner, 2026-09-27 ("Leave it", §8.3; `VISION.md` §20): a family that sends nobody does not win a class of ordinary size (fifteen or more); in the smallest classes it can, rarely. Re-measured after the owner's other answers: 1 class of 100 at five, none of 110 at fifteen and thirty.** Measured again 2026-09-27 over 210 classes ([BALANCE.md](BALANCE.md)): holds only at five families (2 wins in 126); fails at fifteen and thirty (0 wins, 0 in the top three, of 567). Put to the owner; nothing changed.** Measured 2026-09-16, §8.1: held for a cotton family, failed for a corn family. In 3E's headless runs at 5–30 players, households that send nobody to fight win **some** runs, and **well below their share of the class**; households that fight win more often than their share. If non-fighting households never win, or win as often as fighting ones, the weights are wrong. |
| Casualties earn nothing extra | A family member hurt, captured or lost adds no glory beyond their participation. (A person taken prisoner in the Scrape takes their part of the *coin* out of the count since 2026-09-27, §5: that is the family's loss, not a judgement, and the war's prisoners are not weighed.) |
| No virtue labels | Nothing in the interface, the epilogue or the Host view names a family good, loyal, brave or patriotic. |
| Save compatibility | A class saved before any of this opens, and no save version moves. Absent money reads as none; absent glory reads as zero. |
| Claims registered | Every weight, price and earning rule carries a `FIC-GONZ-*` id, and the currency a `HIST-GONZ-*` id with honest sourcing. |

---

### 8.1 The balance study, measured (2026-09-16)

`scripts/balance-study.mjs` (`npm run balance`), once the whole war was built: six classes of fifteen families on the real land,
every family run by the neighbours' director through all three periods, arrival to April 25, 1836, and one family in each class
played to stay home - the same director, but nobody ever sent to a call, the army, the garrison, the expedition or Houston, and
every bale of cotton at the counter sold for coin. Recorded in [evidence/balance-study.json](evidence/balance-study.json).

| What | Found |
| --- | --- |
| Who finished first | In every class a family that fought (finals 129, 156, 149, 163, 193, 220). |
| Families that fought | 53 of 90; median final 72. |
| Families that sent nobody | 38 of 90; finals 1–2 for most, up to 79 for those that voted, enlisted late, or held coin. |
| The stay-home family, cotton | 180 (90 coin), 130 (65 coin), 101 (101 coin): ranks 2, 3 and 5 of 15. **Possible but unlikely**, as the owner asked. |
| The stay-home family, corn | 1 or 2, last or near it, having sold nothing: corn is sold only as food, at three food a real, and only from the store's purse of two reales a family. |
| Deaths over three periods | 12 of about 360 people, in battle and on the road. |

**The gate *Winning without fighting is hard, not impossible* holds for a cotton family and fails for a corn family.** Put to the
owner by multiple choice the same day - the store buys food for coin too; families choose their crop at planting; both; leave
it - the owner answered: **"both, but cotton is more expensive, so more profitable for players."**

**As built** (`FIC-GONZ-047`): planting now stops at the field to ask **corn or cotton** (`crop-choice` in `sim/chores.mjs`);
cotton takes **half again the seed a plot** (`COTTON_SEED_PER_PLOT`, 3 against 2; a cotton family's default load brings three
sacks and a barrel fewer) and sells at a real a bale; corn is food, and the store now **buys a family's food for coin outside
its purse**, as it buys cotton, at **five food a real**. The family's own crop is offered first and is what silence plants, so
a family nobody plays grows what it grew; the neighbours' director gathers the seed its own crop wants.

**Tuned by measurement, the same day**, each step re-run over the same six classes:

| Step | The stay-home family reached | Why it changed |
| --- | --- | --- |
| Cotton at twice the seed (4 a plot) | 1–2 everywhere, nothing sold | the neighbours' director gathered seed to corn's count and never planted cotton; at the field silence fell to corn |
| Cotton at 3, the director gathering its own crop's seed, food at 3 a real | corn 128 (3rd), 150 (2nd), 19; cotton **364 (1st)**, 144 (2nd), 164 (2nd) | staying home was no longer unlikely: put to the owner |
| **Food at 5 a real** (owner: "food dearer to sell") | corn 86 (6th), 94 (4th), 11 (11th); cotton **292 (1st)**, 84 (4th), 140 (2nd) | **as shipped**: a cotton family that sells everything wins about one class in six; a corn family places mid-field and does not win |

The gate holds as the owner asked: a possible way to win, and an unlikely one. Recorded in
[evidence/balance-study.json](evidence/balance-study.json) (the last run).

**Re-measured 2026-09-19** (docs/BIOME_GAMEPLAY.md §5.3). From 2026-09-17 the stay-home family had sold nothing: the town
errands were hidden from the director's list along with a student's, and the study runs that family through the director.
With that mended, over the same six classes: finals **25, 56, 26, 74, 67 and 1**, ranks 12, 11, 12, 6, 9 and 11 of 15, **no
class won**; the first family fought in every class (finals 154 to 226). Staying home is now possible but no longer shown
winning. Much else moved between the two runs (the winter, the Alamo, Houston's march, the neighbours hunting and buying
seed), so this is recorded, not tuned. Put to the owner the same day by multiple choice - measure more, tune it up, or leave it - the owner answered: **leave it**. Staying home and selling stays possible and hard.

**Re-run 2026-09-27** after the neighbours' director was mended to take a family east when its main person is serving
(`sim/neighbours.mjs`): the stay-home family's finals are unchanged (88, 66, 216, 118, 136, 125) and it still finishes first in no
class; its place rose by one in three classes as neighbours that had stayed to be burned now fled; deaths unchanged at 10
([evidence/balance-study.json](evidence/balance-study.json); [BALANCE.md](BALANCE.md) §7).

### 8.2 The balance measure (2026-09-27)

At the owner's word ("Yes, measure it now"), `scripts/balance-measure.mjs` ran **210 whole classes** (100 of five families, 70 of
fifteen, 40 of thirty; 2,750 families), every family played by a strategy crossed over the war (none, the neighbours' way, one man,
every man), selling for coin, farming harder, cotton and the Scrape (flee, stay, stay then flee). **A family that sends nobody won 2
classes of 210, both of five families, and never reached the top three at fifteen or thirty; fighting and selling for coin together
win three to four times their share; selling for coin decides more than fighting; the means die explains about 2 in 100 of where a
family finishes; glory never rewards a death.** Four questions are put to the owner there; **no rule has changed.** Full report:
[BALANCE.md](BALANCE.md).

### 8.3 The owner's four answers, and the re-measure (2026-09-27/28)

By multiple choice over [BALANCE.md](BALANCE.md) §6, on 2026-09-27:

1. **Staying home: "Leave it."** No rule changed. A family that sends nobody does not win a class of ordinary size; `VISION.md`
   §20 is amended to say so, and the gate above with it.
2. **The counter: "Make coin the default."** A sale at the store is paid in coin unless the student chooses food: the cotton
   counter's own answer is coin (silence, auto, an absent family, a lapsed question and the neighbours' director all take it), and an
   errand list that does not say how a sale is paid is paid in coin. The errand's popup already pressed Coin first.
3. **The Scrape: "Weigh the prisoners."** §5 above: each person taken prisoner at home or on the road east is named and takes their
   part of the coin out of the count.
4. **Cotton: "Raise the cotton price."** Two reales a whole bale at the store and the weaver, a real until then (`FIC-GONZ-047`).

**Re-measured** over the same 210 classes ([BALANCE.md](BALANCE.md) §9), after mending two faults in the measure itself that had kept
any bale from being sold for coin and any corn family from planting cotton (§9.1). After the four answers: a family that sends nobody
wins 1 class of 100 at five families and none at fifteen or thirty; inside the burn zone a family that stays wins at index 0.70 and
finishes at 0.519 on average against 0.78 and 0.481 for one that goes at once (1.06 / 0.464 against 0.83 / 0.518 in the first
measure); a family that never chooses at the counter holds 284 reales and wins at index 0.62 (4 reales and 0.10 before the coin
default); a family that means to grow cotton holds 636 reales against 324 at a real a bale, and wins as often as it did (index 1.33
against 1.32) - cotton's difference to winning was already there once the measure really sold it. Deaths 274 against 268.

### 8.4 Seasons and a limited market (2026-09-28, not released) — the seasons superseded the same day, §8.5

The owner's answer to the design audit's B9, by multiple choice: **"Seasons and a limited market"**. On the real land a crop goes in
only in its season and ripens in its real calendar days (`sim/seasons.mjs`: a garden in the autumn, winter and spring; corn from the
middle of February, cotton from the twentieth of March, neither in before the war ends), and each town's store and weaver buy only
what they can use, at a price that halves when half full and stops when full (`sim/market.mjs`). Coin earned in a class fell from 495
reales a family to 8; class winners from 122,138 / 231,219 / 347,413 to about 2,044 / 4,800 / 8,212 (five / fifteen / thirty
families). The means die now matters (index 0.53 for three reales, 1.46 for ten); farming harder matters; the crop chosen does not;
a family that sends nobody still wins no class of ordinary size. Measured and questioned in [BALANCE.md](BALANCE.md) §10.

### 8.5 Crops in real minutes, prices re-tuned, prisoners weighed more (2026-09-28, not released)

Two more answers of the owner the same day, by multiple choice. **"Have crops be independent of the seasons. say, 5 minutes for
cotton and 3 for corn? adjust prices to compensate"**: either crop goes in in any month, corn ripens after three real minutes of the
running class and cotton after five (`sim/crops.mjs`, `FIC-GONZ-721`); the limited market stays, re-tuned (food a real for four, the
store's cotton three bales a family; `FIC-GONZ-722`). **"Weigh prisoners more"**: `PRISONER_WEIGHT` 1.5 (§5 above). Measured in
[BALANCE.md](BALANCE.md) §11.

### 8.6 No limit until the Scrape, spare corn sold, corn four minutes and cotton six (2026-09-28, not released)

The owner's answers to BALANCE.md §11.6, the same day: **"no limit on selling until the runaway scrape. after that, limit it to 4 per
family"** - every store and weaver buys all it is brought at full price until the third class period, and from then on four bales of
cotton a family (24 food since 2026-09-29, the same eight reales at three food a real - "Lower to 24 food"; 32 until then); **"Sell spare corn too"** - the neighbours' director, and so a family
whose student has gone, sells food beyond three weeks of its eating; **"i want 4 minutes for corn and 6 minutes for cotton in real
life"** - measured from the real time each tick of the class took (`sim/crops.mjs`). Measured in [BALANCE.md](BALANCE.md) §12.


- **A patriotism meter.** `VISION.md` §11 still forbids it, and this is the mechanic most likely to
  turn into one by accident.
- **A reason to repeat a request a family already refused.** §11: "a refusal should normally reduce
  repeated identical requests."
- **A number that leaks mid-class.** The value of hiding it is the reveal; a leak turns the afternoon
  into a scoreboard chase and changes every decision a student makes.
- **A replacement for the epilogue.** §20's epilogue is a story selected from causal threads. The
  numbers sit beside it.

## Amendment, 2026-09-25 — rolled means, and the ending counts coin held (owner-decided)

### Decision, 2026-09-25 (owner): the ending counts the coin a family holds, starting coin and all

**Owner, 2026-09-25:** the ending counts **coin held** - `final = max(money, 1) × (1 + glory) + land`, the coin in the house at the
end, whatever part of it the family came with - **not coin gained**. **Starting rich is an advantage, as it was historically.** A
well-to-do family that came with ten reales and a family that came hard up with three, finishing with the same glory and having
spent and earned alike, finish up to 3.3 times apart on the die's account, and that is meant: the means die is the family's
fortune as it arrived, and fortune in 1835 was not equal.

- **What this settles.** The question this amendment and its evening note left open. The recommendations below - score coin gained
  over `household.means.coin`, or measure each family against its band - were **weighed and not taken**; they stay below only as the
  history of what was considered, and nothing in them is to be built.
- **What it leaves as it was.** `sim/ending.mjs` already scores coin held (`countedCoin(money) = max(COIN_FLOOR, money)`, the money in
  the house at the end; `finalNumber` multiplies it), so **no code changed**. The ending's account still opens with *"The family came
  with N reales."* (`familyEnding`), so a class can see at the reveal how much of a family's coin it brought and how much it made -
  the difference is told, not subtracted. The ending's sentence stays *"12 reales × (1 + 4 glory)"*, not "12 reales earned".
- **Still true:** coin is small (3-10 at the start, the record's scarcity, `HIST-TEX-442`, `HIST-GONZ-023`), and glory multiplies it;
  a family that fights well from a poor start can still finish first.

*What follows is the record of the question as it was put, kept as history of what the owner weighed.*

**Not a decision (at the time); a question the owner had to answer before starting wealth could include coin.** The owner asked the same day for a
roll of starting wealth tied to the wagons (docs/FAMILY_CREATION.md and docs/SETTLING_IN.md §4b, amendments of 2026-09-25). It is
built: a second die gives a family a cart, one wagon, two or three, an ox to each. **It gives no coin**, and this is why.

- **The ending is built and counts coin.** `final = max(money, 1) × (1 + glory) + land` (§5, sim/ending.mjs `finalNumber`). A band
  that started with coin would carry it straight into the score: a well-to-do family given the drafted fifteen reales and spending
  none would finish **fifteen times** a poor family of the same glory, for having rolled well. The winner would be the die's.
- **Wagons are not counted**, so they can differ between families now without touching the ending. A family with more wagons hauls
  more to town and loads more in the flight east - it can earn more - and what it earns is its own play. (It is still an advantage
  the roll gave; see the second recommendation.)
- **The record agrees coin should be small**: "Money is scarce, in Texas", "none who have much money" (Holley, 1833); "Specie is the
  only current money of the country" (Woodman, 1835) - `HIST-TEX-442`, `HIST-GONZ-023`.

**Recommended then, for the owner to choose (not taken - the owner chose coin held):**

1. **Score the coin a family gained, not the coin it holds**: `money counted = max(money − starting coin, 0)`, with the floor of one
   real kept (§5). Starting coin is then a head start in what a family can *buy* - a horse sooner, a rifle - and nothing in the
   final number. Every family has started with none since money came in (§3), so no class played so far would score differently.
   `household.means` already records the roll; a band's starting coin would be read from it, so the fix is one line in
   `countedCoin` and a field on each band.
2. **Or, measure against the family's band**: divide what was gained by what the band started with, or compare each family only
   with families of its own means. Fairer to a poor family's harder start, but the Host's one named winner (§5) would then need
   explaining to a class, which (1) does not.
3. **Either way, say it**: the ending's own sentence ("12 reales × (1 + 4 glory)") would say "12 reales earned" once coin at the start
   exists.

Until the owner answers, **no band brings coin** (`MEANS_BANDS` in sim/means.mjs has no coin field; the drafted 0, 2, 6 and 15
reales are recorded there as the draft). Nothing about the ending changed.

### Dated note, 2026-09-25 (evening): the owner has chosen unequal starting coin (how the ending counts it: decided since, coin held - above)

**Owner:** *"families should get some starting coin, starting with a minimum of 3 coin, and a maximum of 10 coin. this should be a
structured part of the wealth d20 roll."* So **the half of the question above about coin at the start is answered**: every family of
a class made since starts with **3 to 10 reales**, a fixed number for each face of the means die, rising with the band (hard up 3;
poor 3-4; modest 5-6; comfortable 7-8; well-to-do 9-10; the whole table in docs/FAMILY_CREATION.md, the second amendment of
2026-09-25; `FIC-GONZ-397`). The paragraph just above ("no band brings coin") is **superseded** for those classes; a class that
rolled on the first table that afternoon keeps none.

**The other half was not answered that evening** (it is now: coin held, the decision at the head of this amendment)**, and nothing about the ending changed.** `finalNumber` still multiplies the coin in the house, so
today a well-to-do family that spends nothing finishes with up to ten reales where a family that is hard up has three: a head start of
at most **3.3 times** in the final number for the same glory, from the die alone (smaller than the fifteen times of the old draft, and
real). **Recommended then, and not taken:** score the coin **gained over the coin the family started with** -
`money counted = max(money - household.means.coin, 0)`, with the floor of one real kept (§5) - so the starting coin buys things
sooner (a horse, a rifle, seed) and counts for nothing at the end; every class played before started with none, so none would score
differently. The number it needs is already stored on every family (`household.means.coin`), so the change is one line in
`countedCoin` (sim/ending.mjs) and its sentence ("12 reales earned"). The second recommendation above (measure against the band) and
the third (say it) stand as written.

**What did change, and only in the account:** the ending's coin story now begins with the coin a family came with - *"The family came
with 4 reales."* - so every real that came into the house is in it (sim/ending.mjs `familyEnding`). How it is counted is untouched.
The guided start (docs/LESSON.md) no longer takes the starting coin for a crop sold.
