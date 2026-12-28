"""The prairie's painted ground: one seamless tile laid under the whole map, close in (2026-12-28, the game review, group 6).

    python scripts/road-art/prairie.py paint <work_dir>    GPU, through the shared lease: eight candidates, FLUX.2 klein 4B fp8 (Apache-2.0)
    python scripts/road-art/prairie.py sheet <work_dir>    CPU: every candidate made seamless and repeated, for the review
    python scripts/road-art/prairie.py finish <work_dir>   CPU: the pick (prairie.json) as the game's sheet, `ground-prairie`

Painted and made seamless as the road tiles are (generate.py, finish.py). The finished tile is a veil of light and dark strokes, clear
between them, laid over the map's own colours (public/ground-texture.js): every country keeps its colour and gains the brushwork.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import finish  # noqa: E402

RECORD = json.load(open(os.path.join(HERE, 'prairie.json'), encoding='utf8'))
SEEDS = {'edit': [1, 2, 3], 'text': [4, 5, 6, 7, 8]}


def paint(work):
    import generate
    from comfy import Comfy
    raw = os.path.join(work, 'raw')
    os.makedirs(raw, exist_ok=True)
    refs = [os.path.join(generate.bakeoff.REFS, r) for r in generate.bakeoff.ROAD_REFS['road-verge'][-1:]]
    if not all(os.path.exists(p) for p in refs):
        generate.bakeoff.make_refs()
    body = RECORD['subject'] + ' ' + generate.STYLE
    todo = [(mode, seed) for mode, seeds in SEEDS.items() for seed in seeds]
    with Comfy() as c:
        up = [c.upload(p) for p in refs]
        for at, (mode, seed) in enumerate(todo, 1):
            wf = generate.tx_workflows.build('klein4b', (generate.bakeoff.REF_NOTE + body) if mode == 'edit' else body, refs=up if mode == 'edit' else [],
                                             width=1024, height=1024, seed=seed, prefix=f'prairie-s{seed}')  # ComfyUI numbers a repeated prefix on: rename a repaint to _00001_
            print(c.run(wf, raw)[0], f'picture {at} of {len(todo)}', flush=True)


def tile(raw, seed):
    """The candidate made seamless, and only its light and dark kept."""
    a = finish.flatten(finish.seamless({'name': 'prairie', 'candidate': seed, 'crop': None, 'laid': 'flat'}, raw), sigma=40, amount=0.9)
    light = a @ np.array([0.299, 0.587, 0.114], np.float32)
    return Image.fromarray(np.clip((light - light.mean()) * (RECORD['spread'] / light.std()) + 128, 0, 255).astype(np.uint8))


def veil(grey):
    """The tile as the game lays it: clear where it is middling, a pale stroke where it is lighter, a dark one where it is darker."""
    off = (np.asarray(grey).astype(np.float32) - 128) / 128 * RECORD['strength']
    out = np.zeros((*off.shape, 4), np.float32)
    out[off >= 0, :3], out[off < 0, :3] = RECORD['light'], RECORD['dark']
    out[..., 3] = np.clip(np.abs(off), 0, 0.8) * 255
    return Image.fromarray(out.astype(np.uint8), 'RGBA')


def sheet(work):
    raw, c = os.path.join(work, 'raw'), 360
    out = Image.new('RGB', (4 * (2 * c + 8), 2 * (c + 24)), 'white')
    for i, seed in enumerate(s for seeds in SEEDS.values() for s in seeds):
        x, y = (i % 4) * (2 * c + 8), (i // 4) * (c + 24)
        out.paste(Image.open(os.path.join(raw, f'prairie-s{seed}_00001_.png')).convert('RGB').resize((c, c)), (x, y + 20))
        small = tile(raw, seed).resize((c // 3, c // 3), Image.LANCZOS)
        for gx in range(3):
            for gy in range(3):
                out.paste(small, (x + c + gx * (c // 3), y + 20 + gy * (c // 3)))
        ImageDraw.Draw(out).text((x + 4, y + 4), f's{seed}', fill='black')
    out.save(os.path.join(work, 'candidates.jpg'), quality=88)


def final(work):
    small = tile(os.path.join(work, 'raw'), RECORD['candidate']).resize((512, 512), Image.LANCZOS)
    page = Image.new('RGBA', (768, 768), (0, 0, 0, 0))
    page.paste(veil(small), (128, 128))
    page.save(os.path.join(work, 'ground-prairie.png'), optimize=True)


if __name__ == '__main__':
    {'paint': paint, 'sheet': sheet, 'finish': final}[sys.argv[1]](sys.argv[2])
