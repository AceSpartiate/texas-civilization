"""The burned towns of the Runaway Scrape (spring 1836): five burned houses, painted with FLUX.2 klein 4B fp8 (Apache-2.0).

    python scripts/local-art/batches_2026_12_31.py rows      CPU: the houses to edit and the rows for paint.py
    python scripts/local-art/paint.py output/local-2026-12-31/burned-edit/rows-main.json --out output/local-2026-12-31/burned-edit/raw    GPU, through the lease
    python scripts/local-art/batches_2026_12_31.py frame     CPU: the frame house's row (rows-frame.json), once the log house is picked; painted the same way
    python scripts/local-art/licence_check.py output/local-2026-12-31/burned-edit/raw/<item>
    python scripts/local-art/batches_2026_12_31.py sheet     CPU: the candidates keyed, one contact sheet
    python scripts/local-art/batches_2026_12_31.py finish    CPU: the picks (picks.json) packed into one sheet, and the record

Ruins after the fire is out: no flames, nobody, nothing of anybody's lying about (VISION.md section 16).
"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageFilter

import batches_2026_10_26 as base

base.WORK = os.path.join(base.ROOT, 'output', 'local-2026-12-31')
base.DATE = '2026-12-31'
BATCH, SHEET = 'burned-edit', 'burned-town'
KEEP = ('Edit image 1. Keep the same building in the same place at the same size, seen from exactly the same angle, front-on as it is, with '
        'the same thin dark ink outline and soft painted shading. Change only this: it has burned down and the fire is out and cold. ')
TAIL = (' No flames, no glow, no smoke, no people, no belongings. The background stays the same plain flat pale grey, with no ground and no '
        'cast shadow. No text.')
LOGS = ('The roof is completely gone. The log walls are burned down to low, broken, uneven courses of charred black and dark brown logs, open '
        'to the sky, with fallen charred black beams and pale grey ash where the rooms were. ')
ITEMS = [
    {'name': 'burned-dog-run', 'from': 'house-dog-run', 'seeds': 6, 'change': LOGS + 'The stone chimneys still stand at full height, stained with soot.'},
    {'name': 'burned-cabin', 'from': 'cabin-small', 'seeds': 6, 'change': LOGS + 'The stone chimney still stands at full height, stained with soot.'},
    {'name': 'burned-log-house', 'from': 'house-hewn-log', 'seeds': 6, 'change': LOGS + 'The stone chimney still stands at full height, stained with soot.'},
    {'name': 'burned-jacal', 'from': 'jacal-upright-post', 'seeds': 6, 'change':
     'The thatched roof is completely gone. The walls are burned down to a low broken row of short charred black upright posts with cracked '
     'blackened clay between them, round a floor of pale grey ash and black burned thatch.'},
    {'name': 'burned-stone-house', 'from': 'stone-tile-house', 'seeds': 6, 'change':
     'The tiled roof is completely gone, open to the sky. The pale stone walls still stand, stained black with soot above the empty doorway '
     'and the empty window holes, with a few charred black roof beams fallen inside.'},
]
# The frame house kept its white boards however it was asked, so it is painted new, square on, from the burned log house picked above.
FRAME = {'name': 'burned-frame', 'seeds': 8, 'prompt':
         'Image 1 shows the art style and the viewing angle to match exactly: a burned house seen square from the front, with thin dark ink '
         'outlines and soft painted shading. Paint a different burned house in the same style, from the same front view: a wooden frame house '
         'that has burned almost to the ground. No walls, no logs, no door and no roof are left: only four charred black square corner posts of '
         'different broken heights, one black beam leaning between them, a low heap of charred planks and pale grey ash along the ground, and '
         'one tall red brick chimney with a black open fireplace at its foot, standing at the right end. The background is a plain flat pale '
         'grey, with no ground and no cast shadow.' + ' No flames, no glow, no smoke, no people. No text.'}
NAMES = [i['name'] for i in ITEMS] + [FRAME['name']]
# A first round, painted new from boards of two of the library's houses, came out corner-on and was not used (2026-12-31).


def rows():
    refs = os.path.join(base.WORK, BATCH, 'refs')
    os.makedirs(refs, exist_ok=True)
    out = []
    for i in ITEMS:
        im = base.frame(i['from'])
        k = 760 / max(im.size)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        ref = Image.new('RGB', (1024, 1024), (200, 200, 200))
        ref.paste(im, ((1024 - im.width) // 2, (1024 - im.height) // 2), im)
        path = os.path.join(refs, f"from-{i['name']}.png")
        ref.save(path)
        out.append({'name': i['name'], 'model': 'klein4b', 'prompt': KEEP + i['change'] + TAIL, 'refs': [path], 'width': 1024, 'height': 1024, 'seeds': list(range(1, i['seeds'] + 1))})
    base.write_rows(BATCH, 'main', out)


def frame_row():
    ref = os.path.join(base.WORK, BATCH, 'raw', 'burned-log-house', f"burned-log-house-s{base.picks_of(BATCH)['burned-log-house']}_00001_.png")
    base.write_rows(BATCH, 'frame', [{'name': FRAME['name'], 'model': 'klein4b', 'prompt': FRAME['prompt'], 'refs': [ref], 'width': 1024, 'height': 1024, 'seeds': list(range(1, FRAME['seeds'] + 1))}])


def finish():
    plain = base.key_out

    def key_sky(im, hole=0):
        """The ground outside, and the sky seen between the fallen beams: only where it is a patch, so pale ash keeps no pinholes."""
        out = plain(im)
        a = base.np.asarray(im.convert('RGB')).astype(int)
        ground = base.np.median(base.np.concatenate([a[0], a[-1]]), 0)
        sky = Image.fromarray(base.np.where(base.np.abs(a - ground).max(2) < 14, 255, 0).astype('uint8'))
        sky = sky.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1))
        out.putalpha(ImageChops.darker(out.getchannel('A'), ImageChops.invert(sky)))
        return out
    base.key_out = key_sky
    base.finish_sprites(BATCH, {SHEET: NAMES}, base.picks_of(BATCH), 'burned-town')
    base.record(BATCH)


if __name__ == '__main__':
    {'rows': rows, 'frame': frame_row, 'sheet': lambda: base.keyed_contact(BATCH, NAMES), 'finish': finish}[sys.argv[1]]()
