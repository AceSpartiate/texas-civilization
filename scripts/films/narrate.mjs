// The narrator's voice for a film, one recording for each shot, and how long each is (docs/FILMS.md).
//
//   node scripts/films/narrate.mjs <module with the shots> <export> <out folder>
//
// The game's own reading voice (docs/READ_ALOUD.md), kept as WAV: scripts/films/cut.py lays them under the pictures.
import { mkdirSync, copyFileSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RUNTIME_FILES } from '../../server/voice/service.mjs';
import { handed, voiceFor } from '../../server/voice/text.mjs';

const [module, name, out] = process.argv.slice(2);
const shots = (await import(pathToFileURL(resolve(module))))[name];
const runtime = process.env.VOICE_RUNTIME || join(fileURLToPath(new URL('../..', import.meta.url)), 'runtime', 'voice');
const file = key => join(runtime, RUNTIME_FILES[key]);
mkdirSync(out, { recursive: true });
const lengths = {};
for (const { id, say } of shots) {
  const wav = join(out, `${id}-${createHash('sha256').update(say).digest('hex').slice(0, 8)}.wav`);
  if (!existsSync(wav)) execFileSync(file('tts'), [`--kokoro-model=${file('model')}`, `--kokoro-voices=${file('voices')}`, `--kokoro-tokens=${file('tokens')}`, `--kokoro-data-dir=${file('data')}`,
    '--kokoro-lang=en-us', '--num-threads=6', `--sid=${voiceFor('narrator', say).sid}`, `--output-filename=${wav}`, handed(say)], { windowsHide: true, stdio: 'ignore' });
  const bytes = readFileSync(wav);
  lengths[id] = +((bytes.length - 44) / bytes.readUInt32LE(28)).toFixed(2);
  copyFileSync(wav, join(out, `${id}.wav`));
}
writeFileSync(join(out, 'lengths.json'), JSON.stringify(lengths, null, 1));
console.log(lengths, 'total', Object.values(lengths).reduce((a, b) => a + b, 0).toFixed(1));
