# Delivery 2026-12-28: the painted grass (FLUX.2 klein 4B)

**Status: wired, branch `fix6-1228`.** One tile, `ground-prairie` (its own sheet, 300 KB), laid over the map's ground close in by `layPrairie`
(`public/ground-texture.js`). Made with the owner's local pipeline on FLUX.2 klein 4B fp8 (Apache-2.0, so the game may be sold). Pipeline art
counts as finished art (owner, 2026-10-25). No stand-in is left.

- **What it is:** light and dark strokes with clear ground between them, over the map's own colours, so each country keeps its colour. It comes
  in as the view comes close (whole at the view a class opens on), is gone from far off, and lies still on the land as the map is dragged.
- **Made by** `scripts/road-art/prairie.py`; prompt, pick (8) and finishing in `scripts/road-art/prairie.json`; imported by
  `scripts/art-deliveries/local-ground-prairie-2026-12-28.mjs`; raw pick and contact sheet in `docs/art-sources/ground-prairie-2026-12-28/`.
- **Cost:** laid in squares cut to size, 7 ms a ground redraw on a processor slowed six-fold; as a scaled pattern it took 172
  (`node scripts/road-tiles-cost.mjs`). Same computer: no Chromebook has been timed.
- **Known and accepted:** one grass for every country (`ceiling:` in `layPrairie`).
- Drawn in the page: [with](evidence/prairie/opening-with.png) and [without](evidence/prairie/opening-without.png). Classification: decoration; no place is a real one.
