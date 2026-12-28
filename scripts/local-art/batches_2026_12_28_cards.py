"""Two pictures for the "How we got here" cards (docs/TEACHING.md section 1), painted with FLUX.2 klein 4B fp8 (Apache-2.0).

    python scripts/local-art/batches_2026_12_28_cards.py rows      CPU: the reference picture and the rows for paint.py
    python scripts/local-art/paint.py output/local-2026-12-28/cards/rows-paint.json --out output/local-2026-12-28/cards/raw    GPU, through the lease
    python scripts/local-art/batches_2026_12_28_cards.py sheet     CPU: one contact sheet for the review
    python scripts/local-art/batches_2026_12_28_cards.py finish    CPU: the picks (picks.json) cut, matched and packed into one sheet,
                                                             and the record of what was painted (records/cards-2026-12-28.json)

The same method, reference and colour match as the rider scenes' backdrops (batches_2026_10_26.py, batch 1).
"""
import glob
import json
import os
import shutil
import sys

from PIL import Image

import batches_2026_10_26 as base

base.WORK = os.path.join(base.ROOT, 'output', 'local-2026-12-28')
base.DATE = '2026-12-28'
DATE, BATCH, SHEET = '2026-12-28', 'cards', 'scenes-local-cards'
D = os.path.join(base.WORK, BATCH)
STYLE = ('Image 1 is the style reference: match its detailed hand-painted brushwork and the look of its oaks, grass and rutted road, '
         'but not its sunset. ')
TAIL = (' Seen from eye level with the camera slightly raised, the horizon one third of the way down the picture. ' + base.STYLE_NOTE +
        ' No people, no animals, no lettering, no text, no signature, no watermark.')
SCENES = [
    {'name': 'scene-cotton-field', 'board': ['cotton-mature', 'cabin-small'], 'subject':
     'Image 2 shows ripe cotton plants and a small log cabin: copy those cotton plants. Paint a new wide landscape picture: a cotton field on '
     'perfectly flat Texas river bottom land in the autumn of the 1820s. The plants are waist-high woody bushes with many thin branches, '
     'small lobed brown-green leaves, and many small round fluffy white tufts like cotton balls. Straight rows with bare earth between '
     'them run from the near foreground to a low dark line of trees on a flat horizon. In the near foreground two empty split-oak '
     'baskets and one long empty cloth sack lie on the bare earth, left by whoever was working. Far off, two small rough log cabins. '
     'Heavy overcast light. No hills, no cliffs, no flowers, no lilies, no rocks, no fences, no overhanging branch.'},
    {'name': 'scene-fort-anahuac', 'board': ['brick-fort-ruin', 'brick-barracks-ruin'], 'subject':
     'Image 2 shows old brick walls of the fort. Paint a new wide landscape picture: a Mexican army fort of red brick, about 1832, new and '
     'whole, on a low grassy bluff above a wide shallow bay on the flat Texas Gulf coast. The fort is large and low: brick walls longer '
     'than a hundred feet and taller than a man, a wide gateway in the middle, a square bastion at each of two corners, and the roof of '
     'a long brick barracks showing over the wall. It fills the middle third of the picture. A sandy wagon track leads to the gate from '
     'the near foreground, marsh grass and calm water at the right. Hazy summer light, tall white clouds. No flag, no flagpole, no '
     'towers, no battlements, no hills, no rocks, no fence.'},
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
    src = os.path.join(base.SOURCES, f'scenes-cards-{DATE}')
    os.makedirs(os.path.join(src, 'raw'), exist_ok=True)
    cells = []
    for s in SCENES:
        n = s['name']
        raw = glob.glob(os.path.join(D, 'raw', n, f'{n}-s{picks[n]}_*.png'))[0]
        shutil.copy(raw, os.path.join(src, 'raw'))
        im = base.scene_cut(raw)
        # As the road east's scenes: half as far toward her sunset landscape as the summer ones.
        cells.append(base.colour_toward(im, ref, base.B1_MATCH / 2).convert('RGBA'))
    base.pack(cells, os.path.join(base.ATL, f'{SHEET}.png'), (1120, 700), 2)
    shutil.copy(os.path.join(D, 'contact.jpg'), os.path.join(src, 'contact.jpg'))
    base.record(BATCH)
    print(src)


if __name__ == '__main__':
    {'rows': rows, 'sheet': lambda: base.contact(BATCH, [s['name'] for s in SCENES], show=base.scene_cut), 'finish': finish}[sys.argv[1]]()
