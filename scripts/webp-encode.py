# Encode PNG pictures as WebP, for scripts/build-webp.mjs (which decides what and how; this only encodes).
#
# Reads a JSON list of jobs on stdin: [{"src": "<png>", "dst": "<webp>", "lossless": true|false, "quality": 90}], writes
# each WebP, and prints one JSON line per job: {"dst", "bytes", "ms", "exact"}. A lossless job is decoded again and
# compared with its PNG pixel for pixel, every channel, every pixel (transparent ones too): "exact" is false if a single
# value differs, and scripts/build-webp.mjs then refuses the result. Pillow with WebP support is the only dependency
# (docs/PERFORMANCE_LOAD.md measured the q90 and lossless sizes with it).
#
# A job with "half" is the same picture at half the size (docs/PERFORMANCE_LOAD.md, 2026-12-31): "mean" averages each two by two
# pixels, weighed by how solid they are; "keyed" does it for a figure painted in the flat colours public/semantic-rig.js reads, where
# an average across an edge would be a colour that means something else. There each block takes the colour of the pixel most like its
# neighbours, averaged only with those of the same colour. The sheet is made even first, so a frame at x stands at exactly x / 2.
import json
import os
import sys
import time
from concurrent.futures import ProcessPoolExecutor

from PIL import Image, features


def halved(picture, how):
    wide, high = (picture.width + 1) // 2, (picture.height + 1) // 2
    even = Image.new(picture.mode, (wide * 2, high * 2))
    even.paste(picture, (0, 0))
    if how == "mean":
        return even.resize((wide, high), Image.BOX)  # Pillow weighs RGBA by its alpha here
    import numpy as np
    full = np.asarray(even.convert("RGBA"), dtype=np.float32)
    block = np.stack([full[0::2, 0::2], full[0::2, 1::2], full[1::2, 0::2], full[1::2, 1::2]])  # 4, high, wide, rgba
    colour, solid = block[..., :3], block[..., 3]
    apart = np.abs(colour[:, None] - colour[None, :]).sum(-1)  # how unlike each pair of the four are
    unlike = (apart * solid[None, :]).sum(1) + np.where(solid > 0, 0, 1e9)
    chosen = unlike.argmin(0)[None]
    near = np.take_along_axis(apart, np.broadcast_to(chosen[:, None], (1,) + apart.shape[1:]), 0)[0]
    weight = np.where(near < 48, solid, 0)
    total = weight.sum(0)
    mixed = (colour * weight[..., None]).sum(0) / np.maximum(total, 1)[..., None]
    out = np.concatenate([np.where(total[..., None] > 0, mixed, 0), solid.mean(0)[..., None]], -1)
    return Image.fromarray(np.rint(out).clip(0, 255).astype(np.uint8), "RGBA")


def encode(job):
    started = time.perf_counter()
    source = Image.open(job["src"])
    source.load()
    # Sheets are RGBA; anything else (a palette PNG, a landscape without alpha) is widened to the mode WebP keeps.
    mode = "RGBA" if source.mode in ("RGBA", "LA", "P", "PA") or "transparency" in source.info else "RGB"
    picture = source.convert(mode) if source.mode != mode else source
    if job.get("half"):
        picture = halved(picture, job["half"])
        mode = picture.mode
    temporary = job["dst"] + ".part"
    if job["lossless"]:
        # exact: keep the colour under fully transparent pixels too, so the decoded sheet is the PNG, byte for byte.
        picture.save(temporary, "WEBP", lossless=True, quality=100, method=5, exact=True)
    else:
        picture.save(temporary, "WEBP", quality=job.get("quality", 90), method=5, alpha_quality=100)
    exact = None
    if job["lossless"]:
        with Image.open(temporary) as back:
            back.load()
            exact = back.convert(mode).tobytes() == picture.tobytes()
    os.replace(temporary, job["dst"])
    return {"dst": job["dst"], "bytes": os.path.getsize(job["dst"]), "ms": round((time.perf_counter() - started) * 1000), "exact": exact}


def main():
    if not features.check("webp"):
        print(json.dumps({"error": "this Pillow was built without WebP"}), flush=True)
        sys.exit(2)
    jobs = json.load(sys.stdin)
    workers = int(os.environ.get("WEBP_JOBS") or max(1, (os.cpu_count() or 2) - 1))
    with ProcessPoolExecutor(max_workers=workers) as pool:
        for result in pool.map(encode, jobs):
            print(json.dumps(result), flush=True)


if __name__ == "__main__":
    main()
