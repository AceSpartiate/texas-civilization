"""Cuts the rendered frame, boards and lip (frames.py) to the pictures the page uses: public/assets/ui/*.webp.
Run: python scripts/frame-art/finish.py <folder of .npy layers>. Prints each file's size, and the least contrast light letters have on the boards."""
import os, sys
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], 'public/assets/ui'; os.makedirs(OUT, exist_ok=True)
tone = lambda x: np.clip((1 - np.exp(-1.55 * np.clip(x, 0, None))) ** 1.22, 0, 1) ** (1 / 2.2)
def layer(n):
    a = np.load(f'{SRC}/{n}_room.npy').astype('f4'); al = np.clip(a[..., 3:4], 0, 1)
    return np.where(al > 0, a[..., :3] / np.maximum(al, 1e-3), 0), al
def save(im, name, q): im.save(f'{OUT}/{name}.webp', quality=q, method=6, alpha_quality=90); print(name, im.size, os.path.getsize(f'{OUT}/{name}.webp'))
def cut(n, box, size, k, q):
    rgb, al = layer(n); im = Image.fromarray((np.concatenate([tone(rgb * k), al], -1) * 255).astype('u1'), 'RGBA').crop(box); save(im.resize((size, size), Image.LANCZOS), n, q)
cut('frame', (6, 6, 714, 714), 354, 1.05, 82)
cut('lip', (2, 2, 478, 478), 238, 1.1, 82)
rgb, _ = layer('boards')
# The key light falls off across the plate, and a panel shows only its corner: most of the falloff is taken out, the grain and the seams are kept.
low = np.stack([np.asarray(Image.fromarray(rgb[..., i]).resize((4, 3), Image.BOX).resize((1200, 900), Image.BICUBIC)) for i in range(3)], -1)
flat = rgb / np.maximum(low, 1e-3) * low.mean((0, 1)) * (low / low.mean((0, 1))) ** .25
grey = flat.mean(-1, keepdims=True); flat = grey + (flat - grey) * .8
im = tone(flat * .42)
lin = np.where(im <= .04045, im / 12.92, ((im + .055) / 1.055) ** 2.4); lum = lin @ np.array([.2126, .7152, .0722]); text = .86
print('light letters on the boards: contrast at least', round((text + .05) / (np.percentile(lum, 99.9) + .05), 1), 'and usually', round((text + .05) / (np.median(lum) + .05), 1))
save(Image.fromarray((im * 255).astype('u1')), 'boards', 62)
