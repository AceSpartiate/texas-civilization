"""The title painting, gently moving (docs/CREATION_TITLE_ART.md, 2026-12-28), made from the painting's own pixels: leaves and grass sway under a
passing breeze, the clouds and the valley mist drift, light runs on the river, smoke goes up from three cabins. Every motion repeats exactly in
the clip's length, so it loops with no seam; the family, the wagon, the road, the rocks and the houses are held still.
Run: python scripts/title-art/move.py [--look]   -> public/assets/ui/title-scene.webm   (CPU, about a minute; ffmpeg)"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
W, H, FPS, SECS = 1600, 900, 15, 8
N, TAU, OUT = FPS * SECS, 2 * np.pi, 'public/assets/ui/title-scene.webm'
P = np.asarray(Image.open('public/assets/creation-title-landscape.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype('f4')
K = W / 1200                                              # the outlines below are in the painting's 1200x675 view
def area(points, blur):
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in points], fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(blur))).astype('f4') / 255
rng = np.random.default_rng(1835)
def noise(cell): z = rng.random((H // cell + 3, W // cell + 3)).astype('f4'); return gaussian_filter(zoom(z, cell, order=1)[:H, :W], cell / 2)
yy, xx = np.mgrid[0:H, 0:W].astype('f4')
# What holds still: people and beasts, wagon, road, fence, houses and the near bank's rocks.
still = np.clip(sum(area(p, b) for p, b in (
    ([(12, 296), (215, 296), (300, 345), (380, 345), (440, 415), (484, 440), (484, 498), (10, 498)], 5),
    ([(185, 484), (470, 490), (560, 520), (900, 675), (430, 675), (330, 560)], 9), ([(0, 490), (365, 540), (365, 620), (0, 560)], 7),
    ([(630, 258), (1140, 225), (1140, 310), (630, 296)], 6), ([(0, 60), (100, 60), (150, 120), (60, 250), (0, 310)], 14),
    ([(800, 375), (1002, 390), (1002, 420), (800, 412)], 5))), 0, 1)
sky = area([(160, 0), (1200, 0), (1200, 135), (925, 160), (800, 186), (640, 180), (520, 190), (385, 188), (300, 150), (160, 130)], 10)
water = area([(662, 345), (780, 352), (905, 362), (1062, 385), (1200, 392), (1200, 412), (1080, 410), (1000, 432), (940, 436), (930, 402), (770, 388), (735, 366)], 3) * (1 - still)
oak = area([(0, 0), (690, 0), (680, 110), (560, 175), (420, 205), (200, 150), (0, 160)], 18)
hi, lo = P.max(-1), P.min(-1)
leafy = gaussian_filter(((hi - lo) / np.maximum(hi, 1) > .42).astype('f4'), 5)          # leaves, grass and flowers; rock and bark are greyer
near = np.clip((yy / K - 250) / 330, 0, 1)
sway = leafy * (1 - still) * (1 - water) * np.clip((yy / K - 185 - 75 * np.clip((xx / K - 300) / 90, 0, 1)) / 45, 0, 1) * (.7 + 1.9 * near) + oak * (1 - still) * 2.4
sway = gaussian_filter(sway, 3)
turn, fine = noise(90) * TAU * 1.4, noise(26) * TAU * 2
# The sky by itself, filled in behind the oak and the hills, so that clouds pass behind the leaves and never pull them along.
dark = np.clip((118 - P.mean(-1)) / 26, 0, 1); dark = np.maximum(dark, gaussian_filter(dark, 1.2) * .9); open_sky = (sky > .5) * (gaussian_filter(dark, 3) < .04)
fill = np.stack([gaussian_filter(P[..., i] * open_sky, 9) / np.maximum(gaussian_filter(open_sky.astype('f4'), 9), 1e-3) for i in range(3)], -1)
wide = np.stack([gaussian_filter(P[..., i] * open_sky, 40) / np.maximum(gaussian_filter(open_sky.astype('f4'), 40), 1e-3) for i in range(3)], -1)
known = np.clip(gaussian_filter(open_sky.astype('f4'), 9) * 6, 0, 1)[..., None]
heaven = np.where(open_sky[..., None], P, fill * known + wide * (1 - known))
mist = area([(410, 215), (930, 205), (930, 250), (640, 262), (410, 250)], 14) * (1 - still)
glint = np.clip((P.mean(-1) - 120) / 90, 0, 1) * water
spark, ripple = noise(5), noise(9)
spark = (spark - spark.min()) / np.ptp(spark)
def sample(dx, dy, of=P): return np.stack([map_coordinates(of[..., i], (yy - dy, xx - dx), order=1, mode='nearest') for i in range(3)], -1)
def smoke(im, t):
    a = np.zeros((H, W), 'f4')
    for x, y, big, off in ((736, 273, 1., 0), (985, 266, 1.15, .37), (868, 275, .9, .71)):
        for i in range(16):
            age = (t + off + i / 16) % 1; r = (2.2 + 11 * age) * big; up = 62 * age ** .85
            cx, cy = (x + 17 * age ** 1.4 + 2.2 * np.sin(TAU * (age * 1.5 + i * .13)) * age) * K, (y - up) * K; r *= K
            x0, x1, y0, y1 = int(cx - 3 * r), int(cx + 3 * r), int(max(0, cy - 3 * r)), int(cy + 3 * r)
            a[y0:y1, x0:x1] += .34 * min(1, age * 9) * (1 - age) ** 1.3 * np.exp(-((xx[y0:y1, x0:x1] - cx) ** 2 + (yy[y0:y1, x0:x1] - cy) ** 2) / (r * r))
    a = np.clip(a, 0, .62)[..., None]; return im * (1 - a) + np.array([222, 206, 192], 'f4') * a
def frame(i):
    t = i / N; w = TAU * t
    gust = .55 + .45 * np.sin(w - xx / W * TAU * .8 + turn * .3)                           # the breeze crosses from the left, once a loop
    dx = sway * gust * (np.sin(3 * w + turn) + .45 * np.sin(7 * w + fine)); dy = sway * .28 * gust * np.sin(5 * w + fine)
    dx += water * 1.7 * np.sin(4 * w + yy * .55 + ripple * 9)
    im = sample(dx, dy)
    behind = 1 - map_coordinates(dark, (yy - dy, xx - dx), order=1, mode='nearest')
    for mask, reach, of in ((sky * behind, 22, heaven), (mist, 16, P)):                                          # two copies half a loop apart, each unseen as it jumps back
        both = 0
        for off in (0, .5):
            p = (t + off) % 1; both = both + sample(np.full_like(xx, (p - .5) * reach), 0, of) * (1 - abs(2 * p - 1))
        im = im * (1 - mask[..., None]) + both * mask[..., None]
    twinkle = np.sin(TAU * (spark * 5) + 6 * w) * .5 + .5
    im = im + (glint * (twinkle ** 3) * 62)[..., None] * np.array([1, .86, .6], 'f4')
    im = smoke(im, t)
    return np.clip(im + .5, 0, 255).astype('u1')
if '--look' in sys.argv:
    os.makedirs('output/title', exist_ok=True); a = [frame(i).astype('f4') for i in (0, 20, 40, 60, 119)]
    Image.fromarray(a[2].astype('u1')).save('output/title/f40.png'); v = np.std(np.stack(a), 0).mean(-1); Image.fromarray(np.clip(v * 8, 0, 255).astype('u1')).save('output/title/motion.png')
    print('a step', abs(frame(1).astype('f4') - a[0]).mean().round(2), 'over the seam', abs(a[4] - a[0]).mean().round(2)); sys.exit()
ff = subprocess.Popen([r'D:\Ollama\ffmpeg\ffmpeg.exe', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libvpx-vp9',
                       '-b:v', '0', '-crf', '36', '-row-mt', '1', '-cpu-used', '2', '-pix_fmt', 'yuv420p', OUT], stdin=subprocess.PIPE)
for i in range(N): ff.stdin.write(frame(i).tobytes())
ff.stdin.close(); ff.wait(); print(OUT, os.path.getsize(OUT), 'bytes')
