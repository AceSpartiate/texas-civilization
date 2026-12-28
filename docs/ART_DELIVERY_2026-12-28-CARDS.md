# Delivery 2026-12-28: two paintings for the cards (FLUX.2 klein 4B)

**Status: wired, branch `fix4-1228`.** For "How we got here" ([TEACHING.md](TEACHING.md) §1, `public/teaching.js`), made with the owner's local
pipeline on FLUX.2 klein 4B fp8 (Apache-2.0, so the game may be sold). The other four cards use paintings the game already had.

| Sprite (sheet `scenes-local-cards`) | Card | Pick |
| --- | --- | --- |
| `scene-cotton-field` | slavery comes with cotton | s7 of 8, second round |
| `scene-fort-anahuac` | Anahuac, 1832 | s4 of 8, second round |

- **Nobody is painted in the cotton field.** The baskets and the sack were left by whoever was working; the card's words say who that was.
- **Made by** `scripts/local-art/batches_2026_12_28_cards.py`; prompts, seeds and picks in `scripts/local-art/records/cards-2026-12-28.json`;
  raw picks and the contact sheet in `docs/art-sources/scenes-cards-2026-12-28/`. All 16 of the round used are allowed by `licence_check.py`.
- **Known and accepted:** the fort's four towers with battlements are the model's. Fort Anahuac was brick, on a bluff over the bay, with
  bastions and barracks; no picture of it whole is known to this project. Classification: `FICTIONAL FOR GAMEPLAY`.
