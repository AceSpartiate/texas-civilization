"""A family's own yard by day, open, in the timber and in winter, and an Irish colony's street: the last talk scenes with no painting of their own.
Painted with FLUX.2 klein 4B fp8 (Apache-2.0).

    python scripts/local-art/scenes_2026_12_31.py rows      CPU: the references and the rows for paint.py
    python scripts/local-art/paint.py output/local-2026-12-31/yard/rows-paint.json --out output/local-2026-12-31/yard/raw    GPU, through the lease
    python scripts/local-art/scenes_2026_12_31.py sheet     CPU: one contact sheet for the review
    python scripts/local-art/scenes_2026_12_31.py finish    CPU: the picks (picks.json) cut, matched and packed into one sheet, and the record

The method, reference and colour match of the other talk scenes (batches_2026_10_26.py, batch 1). The family's own house and field are set on
the yard by the game (public/rider-scene.js `piecesOf`), so no house is painted in it.
"""
import json
import os
import shutil
import sys

from PIL import Image

import batches_2026_10_26 as base

base.WORK = os.path.join(base.ROOT, 'output', 'local-2026-12-31')
base.DATE = '2026-12-31'
DATE, BATCH, SHEET = '2026-12-31', 'yard', 'scenes-local-yard'
D = os.path.join(base.WORK, BATCH)
STYLE = ('Image 1 is the style reference: match its detailed hand-painted brushwork and the look of its oaks and grass, but not its sunset. ')
TAIL = (' Seen from eye level with the camera slightly raised, the horizon two fifths of the way down the picture; the '
        'whole lower half of the picture is open level ground. ' + base.STYLE_NOTE + ' No people, no animals, no lettering, no text, no signature, no watermark.')
SCENES = [
    {'name': 'scene-yard-day', 'board': ['live-oak-large'], 'subject':
     'Image 2 shows a live oak. Paint a new wide landscape picture: the dooryard of a new homestead on the open Texas prairie in 1835. A broad '
     'level yard of trodden pale earth and short grass fills the lower half of the picture, with a worn footpath across it. Behind it lies open '
     'golden-green prairie, with a few live oaks far off and a low line of timber along a creek on the horizon. A chopping block with an axe and '
     'a small pile of split firewood stand at the far right edge. No house, no cabin, no buildings, no fence, no road, no wagon.'},
    {'name': 'scene-yard-woods', 'board': ['post-oak-large', 'pecan-large'], 'subject':
     'Image 2 shows a post oak and a pecan. Paint a new wide landscape picture: the dooryard of a new homestead in a clearing in the Texas woods '
     'in 1835. A broad level yard of trodden pale earth and short grass fills the lower half of the picture, with a few cut tree stumps at its '
     'edges and a worn footpath across it. Behind it stands a wall of tall post oaks and pecans with sun between the trunks. A small pile of '
     'split firewood stands at the far right edge. No house, no cabin, no buildings, no fence, no road, no wagon.'},
    {'name': 'scene-street-irish', 'board': ['jacal-upright-post', 'house-jacal'], 'subject':
     'Image 2 shows two small houses of upright posts and clay with thatched roofs. Paint a new wide landscape picture: the single wide grassy '
     'street of a small, poor new settlement on the flat Texas coastal prairie in 1835. Three or four small houses of upright posts and clay '
     'with thatched roofs, like those in image 2, stand well apart along the back of the street on both sides, with a few mesquite and huisache '
     'trees and the open prairie behind them. A trodden wagon track of pale earth runs up the middle. No church, no fence, no wagon.'},
    {'name': 'scene-yard-winter', 'board': [], 'light': ' Dull cold grey winter daylight.', 'subject':
     'Paint a new wide landscape picture: the dooryard of a new homestead on the open Texas prairie in January 1836. A broad level yard of cold damp '
     'trodden earth and short dead grass fills the lower half of the picture, with a worn footpath across it. Behind it lies open prairie of pale '
     'straw-brown winter grass, with a few leafless grey post oaks far off and a low line of bare timber along a creek on the horizon, under a low '
     'grey winter sky. The big tree at the edge of the picture is bare of leaves. No snow, no house, no cabin, no buildings, no fence, no road, no wagon.'},
]


def rows():
    refs = os.path.join(D, 'refs')
    os.makedirs(refs, exist_ok=True)
    land = os.path.join(refs, base.LANDSCAPE)
    im = Image.open(os.path.join(base.ROOT, 'public', 'assets', 'creation-title-landscape.png')).convert('RGB')
    im.thumbnail((1360, 768))
    im.save(land)
    out = [{'name': s['name'], 'model': 'klein4b', 'prompt': STYLE + s['subject'] + s.get('light', ' Bright clear midday light.') + TAIL,
            'refs': [land] + ([base.board(s['board'], os.path.join(refs, f"board-{s['name']}.png"))] if s['board'] else []), 'width': 1360, 'height': 768, 'seeds': list(range(1, 9))} for s in SCENES]
    json.dump(out, open(os.path.join(D, 'rows-paint.json'), 'w', encoding='utf8'), indent=1)


def finish():
    picks = json.load(open(os.path.join(D, 'picks.json'), encoding='utf8'))
    ref = Image.open(os.path.join(D, 'refs', base.LANDSCAPE)).convert('RGB')
    src = os.path.join(base.SOURCES, f'scenes-yard-{DATE}')
    os.makedirs(os.path.join(src, 'raw'), exist_ok=True)
    cells = []
    for s in SCENES:
        n = s['name']
        raw = os.path.join(D, 'raw', n, f'{n}-s{picks[n]}_00001_.png')
        shutil.copy(raw, os.path.join(src, 'raw'))
        cells.append(base.colour_toward(base.scene_cut(raw), ref, 0 if n == 'scene-yard-winter' else base.B1_MATCH).convert('RGBA'))
    base.pack(cells, os.path.join(base.ATL, f'{SHEET}.png'), (1120, 700), 2)
    shutil.copy(os.path.join(D, 'contact.jpg'), os.path.join(src, 'contact.jpg'))
    base.record(BATCH)


if __name__ == '__main__':
    {'rows': rows, 'sheet': lambda: base.contact(BATCH, [s['name'] for s in SCENES], show=base.scene_cut), 'finish': finish}[sys.argv[1]]()
