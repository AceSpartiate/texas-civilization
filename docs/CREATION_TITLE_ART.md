# Opening title art and interface

Delivered 2026-09-27. Before the family roll, `#creation` now uses `public/assets/creation-title-landscape.png`, a full-bleed painted scene matching the existing roll landscape. It replaces the flat canvas sketch that was formerly loaded from `public/intro-art.js`. The title artwork remains behind surname, names and looks; the roll itself continues to use `creation-roll-landscape.png`. Neither image is a surveyed or dated depiction of a particular settlement.

The opening is composed as a game title at the left and one entry card at the right. In a classroom, that card accepts a name and code; for a joined or solo player, it introduces the four creation steps and one **Make my family** action. The card keeps the guide's dismissibility explicit. The server's dice, outcomes and wizard order are unchanged.

Source: built-in `image_gen.imagegen`, generated unchanged at `C:/Users/zachw/.codex/generated_images/01a082eb-77f7-7f73-8400-ebcc7426ac7b/exec-61e23cb0-dd55-4892-bf30-a0aa53a458ed.png`. Style reference: `public/assets/creation-roll-landscape.png`. Runtime file: `public/assets/creation-title-landscape.png`.

Final prompt: “Use case: historical-scene. Asset type: wide 16:9 title-screen background for the existing Texas Revolution family game. Use the provided existing roll-screen landscape as a strict STYLE reference: hand-painted 2D storybook game illustration, crisp dark ink outlines, layered foliage, warm sunlit ochre, sage and deep green, period detail. Create a DIFFERENT cinematic opening view: autumn 1835 Texas frontier at dawn, a small covered ox wagon stopped beside a rutted track at the LEFT foreground, a settler family of varied ages standing beside it looking toward a distant river crossing and a modest town far across the valley. Live oak canopy frames the top and left, long grass, weathered rail fence and limestone outcrops; river glints at mid-distance and wooded ridges beyond. Give the family recognizable but modest historically plausible clothing, no modern details. Composition is for UI: keep the upper-left quadrant relatively dark and low-detail for a large cream title; keep the RIGHT THIRD relatively calm and dark enough behind a parchment entry card; the wagon and people remain visible in the left lower half. Premium game-key-art finish, sense of anticipation and a shared living world, atmospheric depth, no dramatic battle or famous monument. Absolutely no text, logos, lettering, flags, Alamo facade, interface panel, dice, frame or watermark. Full-bleed opaque artwork.”

## The painting, moving (2026-12-28)

`public/assets/ui/title-scene.webm`, shown behind the panels of the Host's page until Start (`public/host-title.js`): smoke, grass, leaves, clouds and
the light on the river, with the camera still. Made from this painting's own pixels by
`scripts/title-art/move.py`: every motion repeats exactly in the clip's eight seconds, so it loops without a seam, and the family, the wagon, the oxen,
the road and the houses are held still. An image-to-video model (Wan 2.2) was tried first and not used: with the painting as both its first and last
picture it only shimmered all over, rocks and all, and swayed nothing.
It has no sound and is never sent to a student.
Proof: `npm run test:host-title`.
