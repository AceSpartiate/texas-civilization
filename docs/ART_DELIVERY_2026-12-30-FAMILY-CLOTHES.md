# Delivery 2026-12-30: what a father and a mother wear (FLUX.2 klein 4B)

**Status: wired.** Owner, 2026-12-30: *"The character creation screen, The heads don't all fit the bodies. There's no real clothes options."* Nine outfits for the
family rig's grown bodies, in every one of its 78 poses: 702 bodies on 54 sheets, `rig-dress-<outfit>-<group>`. Made with the owner's local pipeline on FLUX.2 klein
4B fp8 (Apache-2.0, so the game may be sold).

| Father | Mother |
| --- | --- |
| work shirt, waistcoat, frock coat, buckskins, short jacket | apron, plain dress, blouse and skirt, shawl |

- **Each also comes in four cloths** - plain, stripes, checks, calico - drawn by the page over the chosen colour (`public/semantic-rig.js` `clothAt`), not painted.
- **How:** each pose of the plain body cut out alone, repainted in the outfit, its colours returned to pure codes (skin, cloth, trousers, boots, buckskin, sash or
  shawl), and packed at the plain body's own scale. The neck is read from the painting itself and marked, so a head sits on the neck that is drawn
  (`sock.py`); before this the heads would have sat up to 19 px low in the bent poses.
- **Heads:** the head sheets' neck marks were corrected on the way (`scripts/art-deliveries/family-rig-complete-2026-10-13.mjs`), so all of them fit every body.
- **Made by** `scripts/local-art/family_clothes_2026_12_30/` (rows `t2.py`, `t3.py`, `again.py`; codes and scores `fin.py`; packing `pack.py`); seeds and prompts in
  `scripts/local-art/records/family-clothes-2026-12-30.json`; worn, in place: `docs/art-sources/family-clothes-2026-12-30/worn.jpg`. The raw paintings (1,700 tries) stay on
  the owner's PC, `C:\Users\zachw\TexasData\art-raw\family-clothes-2026-12-30`.
- **Licence:** every painting out of ComfyUI passes `licence_check.py`. The lying poses were painted upright and turned back by `turn.py`, and five poses were joined by
  hand from good parts of others (`mend.py`); those copies carry no workflow of their own, and are made only from pictures that passed.
- **Known and accepted:** a child has no choice of outfit; the shirt's colour is the chosen one and the trousers plain homespun.
- **History:** `FIC-GONZ-1251` (HISTORY.md).
