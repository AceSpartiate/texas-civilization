"""One picture for the first "How we got here" card (docs/TEACHING.md section 1), painted with FLUX.2 klein 4B fp8 (Apache-2.0).

    python scripts/local-art/batches_2026_12_29_cards.py rows | sheet | finish     as batches_2026_12_28_cards.py, whose method this is
"""
import os
import sys

import batches_2026_12_28_cards as cards

base = cards.base
base.WORK = os.path.join(base.ROOT, 'output', 'local-2026-12-29')
base.DATE = cards.DATE = '2026-12-29'
cards.BATCH, cards.SHEET = 'cards2', 'scenes-local-country'
cards.D = os.path.join(base.WORK, cards.BATCH)
cards.TAIL = cards.TAIL.replace(' No people, no animals,', ' No people,')
cards.SCENES = [
    {'name': 'scene-open-country', 'board': [], 'subject':
     'Paint a new wide landscape picture: the open country of central Texas about the year 1800, before any road or farm. A broad clear '
     'river bends through tall golden and green prairie grass from the near foreground into the distance, with big pecan and cypress trees '
     'along its banks and scattered live oaks beyond. Very far off, small and dark on the plain, a herd of bison grazes. Low limestone hills on '
     'the horizon. Bright morning light, tall white clouds, their soft shadows lying on the grass. No road, no wheel tracks, no fence, no '
     'house, no smoke, no boats.'},
]
if __name__ == '__main__':
    {'rows': cards.rows, 'sheet': lambda: base.contact(cards.BATCH, [s['name'] for s in cards.SCENES], show=base.scene_cut), 'finish': cards.finish}[sys.argv[1]]()
