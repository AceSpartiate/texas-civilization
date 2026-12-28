"""The wood and brass round the game's panels (docs/PANEL_FRAMES.md, 2026-12-28): real geometry, lit once, rendered once.
Run through the GPU queue: blender -b --factory-startup -P scripts/frame-art/frames.py -- <out folder> <samples> <scale> [plate...]
then scripts/frame-art/finish.py, which cuts them to what the page uses. The thing it is: the lid of a walnut travelling desk of the
1830s, a moulded frame with brass at the corners, and the boards of its case for what is written in light letters."""
import sys
A = sys.argv[sys.argv.index('--') + 1:]
OUT, SPP, SC = A[0], int(A[1]), float(A[2]); WANT = A[3:] or ['frame', 'boards', 'lip']
exec(open(r'E:/VN-Tools/asset-toolkit/realplate/realplate.py', encoding='utf8').read())

def corner_brass(x, y, sx, sy, L, W):
    # A brass angle let into the corner, held with three pins; a hair above the wood, its end cut to a point as they were.
    m = brass(c=(.92, .56, .20), dirt=.8)
    pts = [(0, 0), (L, 0), (L + W * .45, W * .5), (L, W), (W, W), (W, L), (W * .5, L + W * .45), (0, L)]
    v = [(X(x + sx * a), Y(y + sy * b), z) for z in (.10, .235) for a, b in pts]; n = len(pts)
    f = [tuple(range(n, 2 * n)), tuple(reversed(range(n)))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    o = mob('angle', v, f, m); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); bev(o, .018)
    for a, b in ((W * .5, W * .5), (L - 6, W * .5), (W * .5, L - 6)): scr(x + sx * a, y + sy * b, .235, 7)

if 'frame' in WANT:
    reset(720, 720, True); room(7.2, 7.2, 1., .10)
    w = wood('walnut', 'black_walnut_veneer_01', .16, (.95, .58, .38), .9)
    # The moulding, from the inside edge out: a thin inner bead, a hollow, the round, and a step down to the outside.
    mold((64, 64, 656, 656), [(0, 0), (0, .10), (3, .13), (7, .13), (9, .08), (13, .08)] + arc(14, 44, .10, .22, 10) + [(47, .10), (54, .09), (58, .05), (58, 0)], w)
    for x, y, sx, sy in ((6, 6, 1, 1), (714, 6, -1, 1), (6, 714, 1, -1), (714, 714, -1, -1)): corner_brass(x, y, sx, sy, 104, 50)
    layers(OUT + '/frame')
if 'boards' in WANT:
    reset(1200, 900, False); room(12., 9., 1., .10)
    y, i = -12, 0
    while y < 912:
        h = random.uniform(118, 168); x = -random.uniform(40, 500)
        while x < 1212:
            L = random.uniform(620, 1100)
            t = random.uniform(.82, 1.0)
            box(x + 1.2, y + 1.2, x + L - 1.2, y + h - 1.2, -.3, random.uniform(-.012, .012), wood(f'plank{i}', 'dark_wood', .09 + .02 * (i % 4), (.80 * t, .92 * t, .74 * t), .92, math.pi / 2, .15), .02)
            if L > 300:
                for px in (x + 16, x + L - 16):
                    for py in (y + 24, y + h - 24): inst('pin', lambda m: flat(bmk(rev([(1, 0), (.9, .3), (.4, .45), (.02, .5)], 20), m)), px, py, 0, pl('iron', (.05, .045, .04), 1, .5), .045)
            x += L; i += 1
        y += h
    layers(OUT + '/boards')
if 'lip' in WANT:
    reset(480, 480, True); room(4.8, 4.8, 1., .10)
    mold((22, 22, 458, 458), [(0, 0), (0, .05), (3, .09)] + arc(4, 16, .09, .16, 8) + [(18, .06), (20, 0)], wood('lipwood', 'black_walnut_veneer_01', .2, (.80, .48, .30), .9))
    layers(OUT + '/lip')
print('RENDERED')
