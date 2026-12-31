# Delivery 2026-12-31: the burned towns (FLUX.2 klein 4B)

**Status: wired.** Six burned houses for the towns the Runaway Scrape burned ([SCRAPE.md](SCRAPE.md) §4a, `public/burned-town.js`), made with the
owner's local pipeline on FLUX.2 klein 4B fp8 (Apache-2.0, so the game may be sold). Pipeline art counts as finished art (owner, 2026-10-25).

| Sprite (sheet `burned-town`) | Stands for | Pick |
| --- | --- | --- |
| `burned-dog-run` | the dog-run houses | s2 of 6 |
| `burned-log-house` | hewn and round log houses, stores, the hotel | s6 of 6 |
| `burned-cabin` | small cabins, storehouses, shops | s6 of 6 |
| `burned-frame` | frame houses and halls, Harrisburg's mill | s1 of 8 |
| `burned-jacal` | every jacal | s4 of 6 |
| `burned-stone-house` | stone and adobe houses | s6 of 6 |

- **Made by** `scripts/local-art/batches_2026_12_31.py`: five are edits of the library's own houses, so they stand on the same foot at the same
  angle; the frame house kept its white boards however it was asked and was painted new from the burned log house. Prompts, seeds and picks in
  `scripts/local-art/records/burned-edit-2026-12-31.json`; raw picks and the contact sheet in `docs/art-sources/burned-town-2026-12-31/`.
- **Licence:** allowed by `licence_check.py`, each from its own file.
- **Refused:** a first round painted new, corner-on against the game's front view; roofs left on; any glow of fire.
- **Reused:** Astra's `cabin-ruin` for Bastrop, which was wrecked rather than fired, and `clearing-ash` for an open shed.
- Classification: `FICTIONAL FOR GAMEPLAY`; no picture is of a real house.
