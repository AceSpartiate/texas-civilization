"""The hunted deer, repainted (2026-12-31): the sheet's own sixteen poses with a white-tailed buck's body, FLUX.2 klein 4B fp8 (Apache-2.0).

    python scripts/local-art/paint.py output/local-2026-12-31/deer/rows.json --out output/local-2026-12-31/deer/raw       GPU, through the lease
    python scripts/local-art/deer_2026_12_31.py                                                                         CPU: key the pick, write the sheet and the record

The first deer had an ox's long tail, plain curved horns and a heavy body, and read as a cow. The whole sheet is edited as one picture, so all
sixteen are one animal; the rows' prompts and seeds are in records/deer-2026-12-31.json.
"""
import json
import os

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

import batches_2026_10_26 as base

WORK = os.path.join(base.ROOT, 'output', 'local-2026-12-31', 'deer')
PICK = ('deer-brown', 23)
SHEET = os.path.join(base.ROOT, 'public', 'assets', 'frontier-v1', 'atlases', 'wildlife-deer.png')

if __name__ == '__main__':
    raw = Image.open(os.path.join(WORK, 'raw', PICK[0], f'{PICK[0]}-s{PICK[1]}_00001_.png'))
    keyed = base.key_out(raw, thresh=22, feather=.7)   # no holes keyed: the white belly is shaded in the ground's own grey
    # Nothing but the sixteen: each is what is joined to the middle of its body, and any speck of the ground's own mottling is left out.
    alpha = keyed.getchannel('A')
    solid = alpha.point(lambda v: 255 if v > 40 else 0).copy()
    body, cell = solid.filter(ImageFilter.BoxBlur(18)), raw.width // 4
    for row in range(4):
        for col in range(4):
            spot = np.asarray(body.crop((col * cell, row * cell, (col + 1) * cell, (row + 1) * cell)))
            y, x = np.unravel_index(int(spot.argmax()), spot.shape)
            ImageDraw.floodfill(solid, (int(col * cell + x), int(row * cell + y)), 128)
    keep = solid.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(5))
    keyed.putalpha(ImageChops.multiply(alpha, keep))
    keyed.resize((1254, 1254), Image.LANCZOS).save(SHEET, optimize=True)
    rows = [r for f in ('rows.json', 'rows-2.json') for r in json.load(open(os.path.join(WORK, f), encoding='utf8'))]
    out = {'batch': 'deer', 'date': '2026-12-31', 'model': 'FLUX.2 klein 4B fp8 (Apache-2.0)', 'reference': 'the sheet it replaces, public/assets/frontier-v1/atlases/wildlife-deer.png as of 2026-12-30',
           'rows': [{'name': r['name'], 'prompt': r['prompt'], 'seeds': r['seeds'], 'chosen': PICK[1] if r['name'] == PICK[0] else None} for r in rows]}
    json.dump(out, open(os.path.join(base.HERE, 'records', 'deer-2026-12-31.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False)
