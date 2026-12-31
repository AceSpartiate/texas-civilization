# What the family is asked at home

The fifth group of the game review of 2026-12-28 (*"Do 1-6 in order."*): *give families more to decide*. Built in `sim/home-asks.mjs`.

## 1. Why

The review measured thirty-two classes with a student at every screen:

- The second class period, about fifty minutes, put **no question at all** to a family. Houston's offer of land, the election and
  Travis's letter rode past as news. The work they open was in the work list, and nothing said so.
- A family that sent nobody to the war had a stretch of 40 to 55 minutes in the first and third periods with nothing asked of it but by
  riders. A family at Liberty was asked the least of any.

## 2. The eleven questions

| When | Question | Answers |
| --- | --- | --- |
| October 8 * | A trader the fighting has shut off the Béxar road | buy powder (1 real, 3 powder) - sell him corn (4 food for 2 reales) - send him on |
| October 14 | Volunteers at the gate want supper | give it (3 food) - sell it (3 food for 2 reales) - send them on |
| November 12 | A neighbour's husband is with the army; her corn is nearly gone | corn (4 food) - powder (1) - say no |
| December 7 * | Coats for the men before Béxar | cloth (2 reales) - a hide (1) - send nothing |
| When Houston's call reaches the family | Land for soldiers | join the regular army - join as a volunteer - nobody goes |
| January 31 | The election | go into town and vote - stay at work |
| When Travis's letter reaches the family | Men and provisions | ride to Gonzales - send 6 food - send nothing |
| March 3 * | A neighbour leaving before the Alamo falls | buy her corn (2 reales, 6 food) - bread for the road (2 food) - wish her well |
| March 18 | A family on the run, one child with measles | take them in (3 food, and the measles may spread) - food for the road (3) - send them on |
| March 29 * | Two children lost on the road | keep them (4 food) - feed them and send them on (2 food) - leave them to others |
| April 9 | The camp at the flooded river | give corn (5 food) - sell it (4 food for 2 reales) - keep it |

\* Added 2026-12-30 (§7).

- **The winter's three are never ahead of the news.** Each opens when the family has heard the word it rests on. Its first answer begins
  the work the list already has (`enlist-regular`, `go-vote`, `join-relief`), by that work's own rules and refusals, by the quickest way.
- **They stand on whoever can do something about them.** Only a man of twenty-one is asked about the vote.
- **The election goes ahead of the land offer.** The polls stand one day, and the word of both comes within four days of it; the offer
  waits behind it with its minutes.
- **What is given in the autumn comes back in December**: beef from a volunteer, hogs or venison from the neighbour. What is sold does not.
- **Help to a family in the spring counts as help to any other family** (owner, 2026-09-28, "Any help"): food 1 glory, a roof 2. Food
  sent to Gonzales counts 1, as the army's request does (owner, 2026-09-30, "Flat"). None of it is multiplied by miles.
- **The measles** is said on the answer before it is chosen. About one time in three, one person at home who has never had it falls sick
  ten to twelve days later.

## 3. The rules they share with every request

One question at a time. A call to arms, the march, the muster, the army's request or a rumour comes first, whichever came first, and the
question at home waits behind it with its minutes. It waits behind a rider, and he rides on if its day is running out. Five real minutes once shown, not counted in a
pause, in the guided start or while the family's own fight is on its page. Then it lapses and nothing is done. It is the family's request:
the message, the "!" and the answers on the person's card.

## 4. Not asked

- **A family nobody plays, or whose student has gone.** The director still chooses the winter's work for them. `ceiling:` a share for the
  home front's four, as `sim/supplies.mjs` has, if a class wants to hear what the neighbours did.
- **A family told to leave, or travelling.** The road asks its own. In camp it is asked the two questions the road asks too (§7).

## 5. The same day

- **The wagon in the mud** asks twice on a stretch of road, and after that the family does as it did before (docs/ROAD_EAST.md §3c).
- **A burned farm** counts 2 glory, not 40, for a family that sent nobody to the war (docs/BALANCE.md §25).

## 6. Proof

`tests/home-asks.test.mjs` (14), one test each in `tests/road.test.mjs` and `tests/farm-sale.test.mjs`; `npm run test:home-asks-injections`
(35); `npm run test:home-asks` in a browser. Same computer only.

## 7. Four more, and the camp (2026-12-30)

The study of 2026-12-30, its sixth suggestion (*"I like all eight"*): *"Three quiet stretches of 23 to 42 minutes remain. Add one family
question to each."* `FIC-GONZ-1256`. The longest time with nothing asked of a family, the middle of 32 families in four classes at Study:

| Period | Before | After |
| --- | --- | --- |
| Autumn | 34 to 42 min | 29 to 32 min, and what is left is the first three days, when the family is settling in |
| Winter | 23 min | 15 to 19 min |
| Spring | 32 to 40 min | 27 to 30 min |

- **`road`.** The river camp had reached one family in eight, because it was put only to a family at home. It and the lost children are now
  put to a family **in camp** as well (`flight.status` *refuged*), to those who are there, in words of their own (`roadText`). Nobody is
  asked while travelling, and a question open at home closes when the family is told to leave, as before.
- **Coin and hides are spent like food**: the answer is greyed, with why, when the family has not got it. Coin spent is in the ledger.
- **What is given may come back in the spring too**: the lost children's mother comes for them on April 13, to the house or the camp.
