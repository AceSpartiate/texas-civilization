# Delivery 2026-12-31: a family's yard by day and an Irish colony's street (FLUX.2 klein 4B)

**Status: wired.** Four painted talk scenes (`public/rider-scene.js` `backdropOf`), made with the owner's local pipeline on FLUX.2 klein 4B fp8
(Apache-2.0, so the game may be sold). Until now these were put together from the map's ground stretched under a plain sky with cut-out bushes
along it, and the family's yard is the talk scene a class sees most.

| Sprite (sheet `scenes-local-yard`) | Shown when a rider calls | Pick |
| --- | --- | --- |
| `scene-yard-day` | at home, on open ground, by day | s2 of 8 |
| `scene-yard-woods` | at home, in timber, by day | s8 |
| `scene-yard-winter` | at home by day, December to February | s2 |
| `scene-street-irish` | in San Patricio or Refugio | s8 |

- The family's own house (or tent and fire, or ruin) and its field are still set on the yard, as they stand in the game.
- **Where people stand** (`STAND`, `layDown`): every talk painting is now laid so that its own open ground comes at the people's feet. Laid only to fill
  the screen, the men in the Alamo's plaza hung in front of the church wall, and a rider at the ford stood on the water. The ground below them is
  drawn out a little toward the foot of the screen, where the words cover most of it. Guarded for five screen sizes in `tests/rider-scenes.test.mjs`.
- **Made by** `scripts/local-art/scenes_2026_12_31.py`; prompts, seeds and picks in `scripts/local-art/records/yard-2026-12-31.json`; raw picks and the
  contact sheet in `docs/art-sources/scenes-yard-2026-12-31/`. 32 of 32 candidates allowed by `licence_check.py`.
- The same day the hunted deer's sheet was repainted (`scripts/local-art/deer_2026_12_31.py`): the old one had a long tail and plain horns, and read as a cow.
- Classification: `FICTIONAL FOR GAMEPLAY`; no place is a real one.
