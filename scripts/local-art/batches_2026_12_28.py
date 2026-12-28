"""The road east's four painted scenes (the Runaway Scrape, spring 1836), painted with FLUX.2 klein 4B fp8 (Apache-2.0).

    python scripts/local-art/batches_2026_12_28.py rows      CPU: the reference picture and the rows for paint.py
    python scripts/local-art/paint.py output/local-2026-12-28/road/rows-paint.json --out output/local-2026-12-28/road/raw    GPU, through the lease
    python scripts/local-art/batches_2026_12_28.py sheet     CPU: one contact sheet for the review
    python scripts/local-art/batches_2026_12_28.py finish    CPU: the picks (picks.json) cut, matched and packed into one sheet,
                                                             and the record of what was painted (records/road-2026-12-28.json)

The same method, reference and colour match as the rider scenes' backdrops (batches_2026_10_26.py, batch 1).
"""
import json
import os
import shutil
import sys

from PIL import Image

import batches_2026_10_26 as base

base.WORK = os.path.join(base.ROOT, 'output', 'local-2026-12-28')
base.DATE = '2026-12-28'
DATE, BATCH, SHEET = '2026-12-28', 'road', 'scenes-local-road-east'
D = os.path.join(base.WORK, BATCH)
STYLE = ('Image 1 is the style reference: match its detailed hand-painted brushwork and the look of its oaks, grass and rutted road, '
         'but not its sunset. ')
TAIL = (' Seen from eye level with the camera slightly raised, the horizon one third of the way down the picture. ' + base.STYLE_NOTE +
        ' No people, no animals, no lettering, no text, no signature, no watermark.')
SCENES = [
    {'name': 'scene-road-mud', 'board': [], 'subject':
     'Paint a new wide landscape picture: a wagon road across a flat Texas coastal prairie in the wet spring of 1836, churned to deep '
     'brown mud. Two deep wheel ruts full of rainwater run from the near foreground straight to the horizon, with puddles across the '
     'whole road and flattened wet grass on both sides. Low heavy grey rain clouds, slanting rain in the distance, dull grey daylight. '
     'No wagons.'},
    {'name': 'scene-ferry-wait', 'board': ['tent', 'cottonwood'], 'subject':
     'Image 2 shows a wagon-sheet tent and a cottonwood. Paint a new wide landscape picture: the muddy landing of a river ferry in the '
     'wet spring of 1836. A wide brown swollen river runs across the middle of the picture, over its banks and up among the tree '
     'trunks. A flat wooden ferry raft lies at the near bank. On the near bank at the left and the right stand a few white-covered ox '
     'wagons without their oxen, wooden carts and wagon-sheet tents, waiting, with trunks and barrels set down in the mud beside them. '
     'Dark flooded timber on the far bank. Low grey clouds, dull daylight.'},
    {'name': 'scene-camp-rain', 'board': ['tent', 'campfire', 'post-oak-large'], 'subject':
     'Image 2 shows a wagon-sheet tent, a camp fire and a post oak. Paint a new wide landscape picture at dusk: a poor roadside camp '
     'under dripping oaks after a day of rain in the spring of 1836. A quilt and a wagon sheet are stretched over ropes between two '
     'trees for shelter, a small smoky fire burns low on wet ground in the middle distance, a wooden bucket and a bundle lie beside it, '
     'and puddles shine on the trodden mud. Blue-grey evening light with the warm glow of the fire. No wagons.'},
    {'name': 'scene-road-smoke', 'board': ['live-oak-large'], 'subject':
     'Image 2 shows a live oak. Paint a new wide landscape picture: an empty rutted wagon road across rolling Texas prairie in the spring '
     'of 1836, running from the near foreground to the horizon. Far away on the horizon, small, a settlement is burning: two tall dark '
     'columns of smoke rise and lean with the wind under a pale hazy sky, with a faint orange glow at their foot. A few live oaks far '
     'off. No wagons, no buildings close by.'},
]


def rows():
    refs = os.path.join(D, 'refs')
    os.makedirs(refs, exist_ok=True)
    land = os.path.join(refs, base.LANDSCAPE)
    im = Image.open(os.path.join(base.ROOT, 'public', 'assets', 'creation-title-landscape.png')).convert('RGB')
    im.thumbnail((1360, 768))
    im.save(land)
    out = []
    for s in SCENES:
        r = [land]
        if s['board']:
            r.append(base.board(s['board'], os.path.join(refs, f"board-{s['name']}.png")))
        out.append({'name': s['name'], 'model': 'klein4b', 'prompt': STYLE + s['subject'] + TAIL, 'refs': r, 'width': 1360, 'height': 768, 'seeds': list(range(1, 9))})
    path = os.path.join(D, 'rows-paint.json')
    json.dump(out, open(path, 'w', encoding='utf8'), indent=1)
    print(path)


def finish():
    picks = json.load(open(os.path.join(D, 'picks.json'), encoding='utf8'))
    ref = Image.open(os.path.join(D, 'refs', base.LANDSCAPE)).convert('RGB')
    src = os.path.join(base.SOURCES, f'scenes-road-east-{DATE}')
    os.makedirs(os.path.join(src, 'raw'), exist_ok=True)
    cells = []
    for s in SCENES:
        n = s['name']
        raw = os.path.join(D, 'raw', n, f'{n}-s{picks[n]}_00001_.png')
        shutil.copy(raw, os.path.join(src, 'raw'))
        im = base.scene_cut(raw)
        # Half as far toward her sunset landscape as the summer scenes: these are grey, wet days.
        cells.append(base.colour_toward(im, ref, base.B1_MATCH / 2).convert('RGBA'))
    base.pack(cells, os.path.join(base.ATL, f'{SHEET}.png'), (1120, 700), 2)
    shutil.copy(os.path.join(D, 'contact.jpg'), os.path.join(src, 'contact.jpg'))
    base.record(BATCH)
    print(src)


if __name__ == '__main__':
    {'rows': rows, 'sheet': lambda: base.contact(BATCH, [s['name'] for s in SCENES], show=base.scene_cut), 'finish': finish}[sys.argv[1]]()
