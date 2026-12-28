// The sentences of the read-aloud clips as a list for scripts/listen-voice.py, which hears each clip and says which do not say theirs.
// Run: node scripts/listen-voice.mjs <lines.json>
import { writeFileSync } from 'node:fs';
import { inventory } from './build-voice.mjs';
const lines = [...inventory()].map(([key, line]) => ({ key, ...line }));
writeFileSync(process.argv[2] || 'output/voice-lines.json', JSON.stringify(lines));
console.log(`${lines.length} sentences`);
