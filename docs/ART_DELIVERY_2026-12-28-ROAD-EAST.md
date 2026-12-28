# Delivery 2026-12-28: the road east's four paintings (FLUX.2 klein 4B)

**Status: wired, branch `fix3-1228`.** Four painted scenes for the strip across the top of a fleeing family's road card
([ROAD_EAST.md](ROAD_EAST.md) §3b, `public/road-scene.js`), made with the owner's local pipeline on FLUX.2 klein 4B fp8 (Apache-2.0,
so the game may be sold). Pipeline art counts as finished art (owner, 2026-10-25). No stand-in is left.

| Sprite (sheet `scenes-local-road-east`) | Shown when the family is | Pick |
| --- | --- | --- |
| `scene-road-mud` | bogged, or on the road in rain | s8 of 8 |
| `scene-ferry-wait` | waiting in line at a river | s2 |
| `scene-camp-rain` | camped, or stopped at its refuge | s8 |
| `scene-road-smoke` | chased, or with a column near | s8 |

- **Made by** `scripts/local-art/batches_2026_12_28.py`; prompts, seeds and picks in `scripts/local-art/records/road-2026-12-28.json`;
  raw picks and the contact sheet in `docs/art-sources/scenes-road-east-2026-12-28/`.
- **Licence:** 32 of 32 candidates allowed by `licence_check.py`, each from its own file. 32 jobs, 246 s on the RTX 4080, through the shared queue.
- **Review:** the picks looked at full size for people, lettering and anachronism. Refused: roads with a far building or a rail fence, landings
  under bluffs (there are none on the lower Colorado, Brazos or San Jacinto), a tent standing in the water.
- **Known and accepted:** the smoke scene has a short rail fence at its corner. The landing's oxen are half hidden behind the wagons.
- Drawn in the page: [evidence/road-scenes/strips.png](evidence/road-scenes/strips.png). Classification: `FICTIONAL FOR GAMEPLAY`; no place is a real one.
