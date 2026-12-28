# Wood and brass on the panels

The game review of 2026-12-28 found the panels flat colour, against the owner's standing look (skill `real-textures`: real worn materials,
rendered once and reused). Since then the map is drawn on as before and the panels are a **walnut travelling desk of the 1830s**:

| Picture | What it is | Where |
|---|---|---|
| `public/assets/ui/boards.webp` (1200x900, 11 KB) | the boards of the case: planks, seams, pins | behind everything written in light letters: the class code or family name, date, food, supplies, the family's rows, the Host's panels |
| `public/assets/ui/lip.webp` (238x238, 2 KB) | the thin moulding round a board | the edges of those panels |
| `public/assets/ui/frame.webp` (354x354, 6 KB) | the lid's moulded frame, brass let into the corners with three screws each | what opens over the map: a person's card, a question, the errand, the going, Auto, the sheets, the family roll, joining, the journal, the neighbours |

Rules:

- **Reading stays on plain paper.** Nothing is drawn behind dark text.
- **Nothing moves.** Both edges are `border-image` with `border-image-outset`: drawn outside the panel, which keeps its size and place.
- **Light letters keep a contrast of at least 11 to 1** on the boards at their lightest (`finish.py` measures it on every render).
- 19 KB together, asked for once. Worksheets, reports and anything printed stay clean.

Made by `scripts/frame-art/frames.py` (Blender, geometry and light) and `finish.py` (cut to size, the light's falloff evened, contrast
measured), through the GPU queue. The wood and brass are photographed surfaces from Poly Haven (CC0): `dark_wood`,
`black_walnut_veneer_01`, `rusty_metal_02`. No image model was used, so the pictures may be sold with the game.
Proof: `tests/panel-frames.test.mjs`, `npm run test:frames`.
