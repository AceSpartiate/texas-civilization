"""Listens to every read-aloud clip of the game and lists the ones that do not say their sentence.

Whisper writes down what it hears in each clip of public/voice, and the words are compared with the sentence the clip was made from
(docs/READ_ALOUD.md). It hears wrong words, missing words and cut-off ends; a name said oddly but still understood passes, so names
still need an ear. Nothing is played aloud.

Run it through the shared GPU queue with a Python that has faster-whisper:
  python E:/VN-Tools/asset-toolkit/gpu_job.py --name "Texas voice check" --prefer any --est-min 35 -- \
    C:/Users/zachw/whisper-asr/venv/Scripts/python.exe scripts/listen-voice.py <lines.json> <clips folder> <out.json>
lines.json is [{key, role, text}] (node scripts/listen-voice.mjs writes it).
"""
import difflib, glob, json, os, re, sys, unicodedata

lines, clips, out = json.load(open(sys.argv[1], encoding='utf8')), sys.argv[2], sys.argv[3]
done = {one['key']: one for one in json.load(open(out, encoding='utf8'))} if os.path.exists(out) else {}


def words(text):
    text = unicodedata.normalize('NFD', text.lower())
    text = ''.join(ch for ch in text if not unicodedata.combining(ch))
    return re.findall(r"[a-z0-9]+", text.replace("'", '').replace('’', ''))


# On Windows the GPU libraries that came with pip are found only when their folders are named first.
for folder in glob.glob(os.path.join(sys.prefix, 'Lib', 'site-packages', 'nvidia', '*', 'bin')):
    os.add_dll_directory(folder)
    os.environ['PATH'] = folder + os.pathsep + os.environ['PATH']
from faster_whisper import WhisperModel  # noqa: E402  after the arguments, so a wrong call fails at once
model = WhisperModel(os.environ.get('WHISPER_MODEL', 'large-v3'), device='cuda', compute_type='float16', download_root=os.environ.get('WHISPER_ROOT') or None, local_files_only=True)
for at, line in enumerate(lines, 1):
    if line['key'] not in done or done[line['key']]['text'] != line['text']:
        segments, _ = model.transcribe(os.path.join(clips, line['key'] + '.opus'), language='en', beam_size=5, condition_on_previous_text=False)
        heard = ' '.join(one.text.strip() for one in segments)
        want, got = words(line['text']), words(heard)
        same = difflib.SequenceMatcher(None, ''.join(want), ''.join(got)).ratio()
        done[line['key']] = {**line, 'heard': heard, 'score': round(same, 3)}
    if at % 100 == 0 or at == len(lines):
        print(f'{at} / {len(lines)}', flush=True)
        json.dump(list(done.values()), open(out, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
low = sorted((one for one in done.values() if one['score'] < 0.9), key=lambda one: one['score'])
print(f'{len(low)} of {len(done)} clips are heard differently')
