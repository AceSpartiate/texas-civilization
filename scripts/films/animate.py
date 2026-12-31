"""Move a film's picked stills with Wan 2.2 I2V A14B (Apache-2.0) through the shared GPU lease.

    python scripts/films/animate.py <film module> tries  [--only shot,shot] [--seeds 1,2,3]    a small clip of each try, to choose from
    python scripts/films/animate.py <film module> finish [--only ...]                          the chosen tries again, smoothed and enlarged

<film dir>/picks.json says which still (`still`) and, once chosen, which try (`move`) each shot uses. `finish` makes the same clip
from the same seed, then makes four frames of each one (RIFE, MIT), so that a five-second clip may be let run for nine, enlarges it with a
line-art upscaler (realesr-animevideov3, BSD-3-Clause) and saves every frame. Only the files in ALLOWED may be loaded: docs/ART_TOOLS.md has their licences.
"""
import argparse
import glob
import importlib
import json
import os
import sys
import time

sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), r'E:\VN-Tools\asset-toolkit', r'E:\Ollama\comfyui\workflows']
from comfy import Comfy  # noqa: E402
from make_workflows import wan  # noqa: E402

ALLOWED = {'Wan2.2-I2V-A14B-HighNoise-Q8_0.gguf', 'Wan2.2-I2V-A14B-LowNoise-Q8_0.gguf', 'wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors',
           'wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors', 'umt5_xxl_fp8_e4m3fn_scaled.safetensors', 'wan_2.1_vae.safetensors',
           'rife49.pth', 'realesr-animevideov3.pth'}
LOOK = ' Hand-painted storybook illustration in motion, crisp ink outlines held steady, smooth natural movement.'
NEVER = 'static, still image, flicker, morphing, warping, extra limbs, extra people appearing, distorted face, text, watermark, low quality, blurry'


# A picture of things that must not move (its words say the camera is fixed): "still image" is left out of what is never wanted, or a pot flies and a grave opens.
NEVER_QUIET = 'people, person, hands, objects moving, floating objects, opening, breaking, morphing, warping, flicker, text, watermark, low quality, blurry'


def build(prompt, seed, image, finish, prefix):
    wf = wan('I2V', prompt + LOOK, negative=NEVER_QUIET if 'The camera is fixed' in prompt else NEVER, seed=seed, w=832, h=480, frames=81, start_image=image)
    if finish:
        del wf['16']
        wf['20'] = {'class_type': 'RIFE VFI', 'inputs': {'ckpt_name': 'rife49.pth', 'frames': ['15', 0], 'clear_cache_after_n_frames': 10, 'multiplier': 4, 'fast_mode': True,
                    'ensemble': True, 'scale_factor': 1.0, 'dtype': 'float16', 'torch_compile': False, 'batch_size': 1}}
        wf['21'] = {'class_type': 'UpscaleModelLoader', 'inputs': {'model_name': 'realesr-animevideov3.pth'}}
        wf['22'] = {'class_type': 'ImageUpscaleWithModel', 'inputs': {'upscale_model': ['21', 0], 'image': ['20', 0]}}
        wf['23'] = {'class_type': 'ImageScale', 'inputs': {'image': ['22', 0], 'upscale_method': 'area', 'width': 1280, 'height': 738, 'crop': 'disabled'}}
        wf['24'] = {'class_type': 'SaveImage', 'inputs': {'images': ['23', 0], 'filename_prefix': prefix}}
    else:
        wf['16']['inputs'].update(filename_prefix=prefix, quality=88)
    for node in wf.values():
        for value in node['inputs'].values():
            if isinstance(value, str) and value.endswith(('.gguf', '.safetensors', '.pth')) and value not in ALLOWED:
                raise SystemExit(f'{value} is not allowed in a Texas film')
    return wf


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('film')
    ap.add_argument('what', choices=['tries', 'finish'])
    ap.add_argument('--only', default='')
    ap.add_argument('--seeds', default='1,2,3')
    a = ap.parse_args()
    film = importlib.import_module(a.film)
    picks = json.load(open(os.path.join(film.D, 'picks.json'), encoding='utf8'))
    jobs = []
    for shot, (_, move) in film.SHOTS.items():
        if (a.only and shot not in a.only.split(',')) or shot not in picks:
            continue
        still = glob.glob(os.path.join(film.D, 'raw', shot, f"{shot}-s{picks[shot]['still']}_*.png"))[0]
        for seed in ([picks[shot]['move']] if a.what == 'finish' else map(int, a.seeds.split(','))):
            out = os.path.join(film.D, a.what, shot, f'm{seed}')
            if not glob.glob(os.path.join(out, '*')):
                jobs.append((shot, seed, still, move, out))
    with Comfy() as c:
        for n, (shot, seed, still, move, out) in enumerate(jobs, 1):
            t = time.time()
            os.makedirs(out, exist_ok=True)
            c.run(build(move, seed, c.upload(still), a.what == 'finish', f'{shot}-m{seed}'), out)
            print(f'clip {n} of {len(jobs)}: {shot} m{seed} {time.time() - t:.0f} s', flush=True)


if __name__ == '__main__':
    main()
