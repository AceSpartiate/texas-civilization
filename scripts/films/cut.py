"""Cut a film: the moved pictures timed to the narrator, joined, and written as the two copies the game ships (docs/FILMS.md). CPU only.

    python scripts/films/cut.py <film module> [--rough]      --rough uses the small tries, to judge the timing before `finish`

Reads <film dir>/picks.json, finish/<shot>/m<n>/*.png (or tries/), voice/lengths.json and, for the Host's copy, music.wav if there is one.
Writes public/assets/films/<id>-student.webm (960x540, the narrator alone), -host.webm (1280x720, with the music under the narrator, since only the
Host's page plays recorded music), <id>.webp (the poster) and <id>.json (when each shot begins and what is said over it).

A film in parts (the endings) has `PARTS`, {id: [shots]}, instead of `ID`, each cut as a film of its own; `HOST` says which of them the Host's page is sent.
"""
import argparse
import glob
import importlib
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
FF = r'D:\Ollama\ffmpeg\ffmpeg.exe'
FPS, LEAD, TAIL, JOIN, LEAST = 24, .45, .75, .5, 4.0
BED, CLEAR = -22, 12   # the music's level (LUFS) where nobody speaks, and how far (dB) every word stands over it


def run(*args):
    done = subprocess.run([FF, '-hide_banner', '-loglevel', 'error', '-y', *map(str, args)], capture_output=True, text=True)
    if done.returncode:
        raise SystemExit(done.stderr[-2000:])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('film')
    ap.add_argument('--rough', action='store_true')
    ap.add_argument('--part', default='')
    a = ap.parse_args()
    film = importlib.import_module(a.film)
    for part, shots in getattr(film, 'PARTS', {getattr(film, 'ID', ''): list(film.SHOTS)}).items():
        if not a.part or part in a.part.split(','):
            cut(film, part, shots, a.rough, part in getattr(film, 'HOST', {part}))


def cut(film, part, shots, rough, for_host):
    out = os.path.join(film.ROOT, 'public', 'assets', 'films')
    work = os.path.join(film.D, 'cut', part)
    os.makedirs(out, exist_ok=True)
    os.makedirs(work, exist_ok=True)
    picks = json.load(open(os.path.join(film.D, 'picks.json'), encoding='utf8'))
    voice = json.load(open(os.path.join(film.D, 'voice', 'lengths.json'), encoding='utf8'))
    said = json.loads(subprocess.run(['node', '-e', f"import('./{film.SCRIPT[0]}').then(m=>console.log(JSON.stringify(Object.fromEntries(m.{film.SCRIPT[1]}.map(s=>[s.id,s.say])))))"],
                                     cwd=film.ROOT, capture_output=True, text=True, encoding='utf8').stdout)
    long = {s: max(LEAST, LEAD + voice[s] + TAIL) for s in shots}
    starts, t = {}, 0
    for s in shots:
        starts[s] = round(t, 2)
        t += long[s]
    length = round(t, 2)

    def clip(s):
        """One shot at its own length (with what the join eats), a slow move of the frame over it, graded."""
        need, move = long[s] + JOIN, picks[s]['move']
        path = os.path.join(work, f'{s}.mkv')
        src = sorted(glob.glob(os.path.join(film.D, 'finish', s, f'm{move}', '*.png')))
        if rough or not src:
            webp = glob.glob(os.path.join(film.D, 'tries', s, f'm{move}', '*.webp'))[0]
            folder = os.path.join(work, f'{s}-rough')
            os.makedirs(folder, exist_ok=True)
            from PIL import Image, ImageSequence
            for n, f in enumerate(ImageSequence.Iterator(Image.open(webp))):
                f.convert('RGB').save(os.path.join(folder, f'{n:04d}.png'))
            src = sorted(glob.glob(os.path.join(folder, '*.png')))
        # A part of the clip (`from`, `to`, of 1), and `back` where the model did the thing the wrong way round (a log taken down for one put up).
        src = src[int(picks[s].get('from', 0) * len(src)):int(picks[s].get('to', 1) * len(src))]
        if picks[s].get('back'):
            src = src[::-1]
        # `sway`: the part goes to and fro this many times, for a candle or smoke in a place where nobody may come in.
        src = sum(([src, src[::-1]][n % 2] for n in range(picks[s].get('sway', 1))), [])
        listing = os.path.join(work, f'{s}.txt')
        with open(listing, 'w', encoding='utf8') as f:
            for p in src:
                f.write(f"file '{p}'\nduration {need / len(src):.6f}\n".replace('\\', '/'))
            f.write(f"file '{src[-1]}'\n".replace('\\', '/'))
        run('-f', 'concat', '-safe', 0, '-i', listing, '-vf',
            f"fps={FPS},scale=1280:738:flags=lanczos,crop=1280:720,eq=contrast=1.04:saturation=1.05,vignette=PI/6,setsar=1,format=yuv420p", '-t', f'{need:.3f}', '-c:v', 'ffv1', path)
        return path

    with ThreadPoolExecutor(5) as pool:
        clips = list(pool.map(clip, shots))
    # Pictures: each fades into the next; the first comes up from black and the last goes down to it.
    inputs, graph, last, at = [], [], '[0:v]', 0
    for c in clips:
        inputs += ['-i', c]
    for n in range(1, len(clips)):
        at += long[shots[n - 1]]
        graph.append(f'{last}[{n}:v]xfade=transition=fade:duration={JOIN}:offset={at:.3f}[v{n}]')
        last = f'[v{n}]'
    graph.append(f'{last}fade=t=in:d=0.6,fade=t=out:st={length - .7:.2f}:d=0.7[v]')
    whole = os.path.join(work, 'whole.mkv')
    run(*inputs, '-filter_complex', ';'.join(graph), '-map', '[v]', '-t', length, '-c:v', 'ffv1', whole)
    # The narrator, each line a breath after its picture.
    inputs, graph = [], []
    for n, s in enumerate(shots):
        inputs += ['-i', os.path.join(film.D, 'voice', f'{s}.wav')]
        graph.append(f'[{n}:a]aresample=48000,adelay={int((starts[s] + LEAD) * 1000)}[a{n}]')
    graph.append(''.join(f'[a{n}]' for n in range(len(shots))) + f'amix=inputs={len(shots)}:normalize=0,apad,atrim=0:{length},loudnorm=I=-17:TP=-2:LRA=9[a]')
    speech = os.path.join(work, 'speech.wav')
    run(*inputs, '-filter_complex', ';'.join(graph), '-map', '[a]', '-ar', 48000, '-ac', 1, speech)
    music, mixed = os.path.join(film.D, 'music.wav'), os.path.join(work, 'mixed.wav')
    if for_host and os.path.exists(music):
        # The bed at one level wherever it came from, then ridden so every word stands 12 dB clear of it (the toolkit's voicemix), and checked.
        sys.path.insert(0, r'E:\VN-Tools\asset-toolkit')
        import voicemix
        heard = subprocess.run([FF, '-hide_banner', '-i', music, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8', errors='replace').stderr
        level = float(heard.rsplit('I:', 1)[1].split('LUFS')[0])
        bed, ridden, voice48 = (os.path.join(work, f'{n}.wav') for n in ('bed', 'ridden', 'voice48'))
        run('-i', music, '-af', f'volume={BED - level:.2f}dB,aresample=48000,atrim=0:{length},apad=whole_dur={length},afade=t=out:st={length - 1.6:.2f}:d=1.6', '-ac', 2, bed)
        run('-i', speech, '-ac', 2, '-ar', 48000, voice48)
        print('music', f'{level:.1f} LUFS ->', BED, voicemix.ride(voice48, bed, ridden, min_db=CLEAR))
        print('voice over music', voicemix.check(voice48, ridden, min_db=CLEAR))
        run('-i', voice48, '-i', ridden, '-filter_complex', 'amix=inputs=2:normalize=0,alimiter=limit=0.8:level=0', '-ar', 48000, mixed)
    else:
        mixed = speech

    # The students' copy is held near 600 kbit/s: thirty Chromebooks ask for it in the same minute (about 8 MB each).
    def write(copy, size, crf, sound, rate):
        target = os.path.join(out, f'{part}-{copy}.webm')
        common = ['-i', whole, '-i', sound, '-map', '0:v', '-map', '1:a', '-vf', f'{"hqdn3d=2:1.5:4:4," if copy == "student" else ""}scale={size}:flags=lanczos', '-c:v', 'libvpx-vp9', '-crf', crf, '-b:v', '620k' if copy == 'student' else 0, '-row-mt', 1, '-tile-columns', 2, '-threads', 6, '-g', 96]
        log = os.path.join(work, f'pass-{copy}')
        if not rough:
            run(*common, '-an', '-pass', 1, '-passlogfile', log, '-deadline', 'good', '-cpu-used', 4, '-f', 'null', 'NUL')
            common += ['-pass', 2, '-passlogfile', log]
        run(*common, '-deadline', 'good', '-cpu-used', 5 if rough else 2, '-c:a', 'libopus', '-b:a', rate, target)
        return f'{copy} {os.path.getsize(target) / 1e6:.1f} MB'

    with ThreadPoolExecutor(2) as pool:
        print(*pool.map(lambda c: write(*c), [('student', '960:540', 38, speech, '40k')] + [('host', '1280:720', 36, mixed, '96k')] * for_host))
    run('-ss', '1.2', '-i', whole, '-frames:v', 1, '-vf', 'scale=960:540', '-quality', 80, os.path.join(out, f'{part}.webp'))
    json.dump({'length': length, 'shots': starts, 'said': {s: said[s] for s in shots}}, open(os.path.join(out, f'{part}.json'), 'w', encoding='utf8', newline='\n'), indent=1, ensure_ascii=False)
    print(part, length, 'seconds')


if __name__ == '__main__':
    main()
