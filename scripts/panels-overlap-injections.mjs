// The regressions the checks in scripts/panels-browser-proof.mjs guard, injected one at a time (CLAUDE.md: "A new test
// is not evidence until it has failed"). Five: the three faults a real screen was measured to have on 2026-09-21 put
// back one by one, and two that make a panel *vacuous* rather than wrong - because the reason those four panels were
// left out of the overlap study in the first place is that an empty panel covers nothing and reads as clean.
//
// This one runs a browser rather than the unit suite, so it is slow - about five minutes an injection, three screen
// sizes and two classes each - and it records the sentence the proof failed with rather than a list of test names: a
// browser proof stops at the first assertion that does not hold, which is exactly what is wanted here.
//
// Run: node scripts/panels-overlap-injections.mjs  → writes docs/evidence/panels-overlap-injections.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const PROOF = 'scripts/panels-browser-proof.mjs';
const INJECTIONS = [
  // "First days" (2026-12-30) in place of the guided start's strip: it folds away while a panel that dims the map is open.
  {
    name: '"First days" stays up while a panel is open, and the two are drawn over each other',
    file: 'public/style.css',
    from: 'body:has(:is(#house-plan,#house-plot,#house-placement,#auto-ask,#going,#errand,#wagon-load,#call-menu,#encounter,#interior,#town-scene,#hunt-aim,#ending,#finale,#family-roll):not([hidden])) #first-days,',
    to: 'body:has(:is(#house-plan,#house-plot,#house-placement,#auto-ask,#going,#errand,#wagon-load,#interior,#town-scene,#hunt-aim,#ending,#finale,#family-roll):not([hidden])) #first-days,',
    expect: 'are drawn over each other',
  },
  // Retired 2026-09-27: "the two placement panels go back to a fixed top on a phone, where the strip covered 'Not now'
  // outright". It is a phone-only rule (`@media (max-width:760px)`), and scripts/panels-browser-proof.mjs has measured only
  // 1366x768 and 1024x768 since phones stopped being a supported size (HANDOFF.md, the siege proof's phone check), so no run
  // of it can see this rule at all: it was missed on every run, which is a harness counting a check that no longer exists.
  // The desktop half of the same fault is the injection above. Bring it back with a phone size in the proof.
  {
    name: 'the panel that asks where the house stands is never unhidden - the empty panel this whole file exists to stop reading as clean',
    file: 'public/app.js',
    from: '  panel.hidden = !choosing || Boolean(choosing.away) || world.role === \'host\';',
    to: '  panel.hidden = true;',
    expect: '#site-choose was never drawn',
  },
  {
    name: 'the panel is drawn but its one button never is, so it is a panel a student cannot use and a measurement of nothing',
    file: 'public/app.js',
    from: "  $('#site-build').hidden = !facts?.can || (picking && !siteHouse);",
    to: "  $('#site-build').hidden = true;",
    expect: 'carries no control a student could press',
  },
];

const run = () => {
  const result = spawnSync(process.execPath, [PROOF], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: process.env });
  const output = `${result.stdout}${result.stderr}`;
  if (!result.status) return { failed: false, passes: [...output.matchAll(/^PASS (.+)$/gm)].length };
  // Not greedy: an assertion whose own sentence contains a colon was otherwise recorded by whatever followed its *last*
  // colon, and so read as caught by another check. Every sentence in this proof begins "1366x768: ...", so the lazy
  // form is not an optimisation here - it is the difference between recording the check and recording the screen size.
  const said = /AssertionError[^\n]*?: ([^\n]+)/.exec(output) || /Error: ([^\n]+)/.exec(output);
  // A proof that fell over without saying why is not a caught injection, and hiding that behind a tidy sentence is how
  // a harness comes to prove nothing: the last of what it printed is kept instead.
  return { failed: true, why: said ? said[1].trim() : `the proof failed without a sentence: ${output.trim().split('\n').slice(-6).join(' / ')}`, passes: [...output.matchAll(/^PASS (.+)$/gm)].length };
};

const clean = run();
if (clean.failed) throw new Error(`The proof fails before any injection: ${clean.why}`);
console.log(`clean: ${clean.passes} checks pass\n`);
const record = [];
for (const injection of INJECTIONS) {
  const original = readFileSync(injection.file, 'utf8');
  // **CRLF.** This repository is checked out with Windows line endings, and a `from` written with newlines matches
  // nothing in it: three harnesses here have been found silently replacing nothing for exactly this reason, and a
  // harness that replaces nothing reports every injection as MISSED while proving the file was never touched.
  const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
  const ends = text => (original.includes(CR + LF) ? text.split(LF).join(CR + LF) : text);
  const from = ends(injection.from), to = ends(injection.to);
  const count = original.split(from).length - 1;
  if (count !== 1) throw new Error(`${injection.name}: the text to replace is in ${injection.file} ${count} times`);
  writeFileSync(injection.file, original.replace(from, to));
  let result;
  try { result = run(); } finally { writeFileSync(injection.file, original); }
  // Caught is not enough: an injection that trips some *other* check has not proved the check it was written for.
  const forItsOwnReason = result.failed && (result.why || '').toLowerCase().includes(injection.expect.toLowerCase());
  record.push({ name: injection.name, file: injection.file, expect: injection.expect, caught: result.failed, forItsOwnReason, why: result.why || null, checksPassedFirst: result.passes });
  console.log(`${!result.failed ? 'MISSED' : forItsOwnReason ? 'caught' : 'caught, but by another check'}: ${injection.name}\n   -> ${result.why || 'the proof passed anyway'}\n`);
}
if (run().failed) throw new Error('The proof fails after every file was put back');
mkdirSync('docs/evidence', { recursive: true });
writeFileSync('docs/evidence/panels-overlap-injections.json', `${JSON.stringify({ record: 'panels-overlap-injections', date: new Date().toISOString().slice(0, 10), proof: PROOF, cleanChecks: clean.passes, injections: record }, null, 2)}\n`);
console.log(`${record.filter(one => one.forItsOwnReason).length} of ${record.length} caught by the check written for them; wrote docs/evidence/panels-overlap-injections.json`);
