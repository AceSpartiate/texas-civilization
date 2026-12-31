// The women who carry word are drawn as themselves (public/riders.js), and the people of a scene in what they were dressed in (public/cutscene.js `clipFor`).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { riderName } from '../sim/encounters.mjs';
import { CLOTH, CLOTHING, HAIR, HEAD, OUTFIT, SKIN } from '../sim/look-vocabulary.mjs';
import { gettingDown, RIDER_LOOKS, riderLook, riderParts, STANDS_AT } from '../public/riders.js';
import { clipFor } from '../public/cutscene.js';
import { avatarVariant } from '../public/avatar-identity.js';

const { clips } = JSON.parse(readFileSync(new URL('../public/assets/frontier-v1/animation.json', import.meta.url), 'utf8'));
const names = [...new Set(Array.from({ length: 24 }, (_, i) => riderName(i + 1)))];

test('every woman among the riders has her own look, every look is a rider\'s, and no two are alike', () => {
  const women = names.filter(name => /^(Concepción|Perla|Willa|Ada) /.test(name));
  assert.deepEqual(women.filter(name => !riderLook(name)), []);
  assert.deepEqual(Object.keys(RIDER_LOOKS).filter(name => !names.includes(name)), [], 'a look for nobody who rides');
  assert.equal(riderLook('Silas Roe'), null, 'the men are the painted courier');
  const looks = Object.values(RIDER_LOOKS).map(one => one.appearance);
  assert.equal(new Set(looks.map(one => JSON.stringify(one))).size, looks.length);
  for (const look of looks) for (const [part, choices] of Object.entries({ skin: SKIN, hair: HAIR, clothing: CLOTHING, head: HEAD.female, outfit: OUTFIT.female, cloth: CLOTH })) assert.ok(choices.includes(look[part]), `${part}: ${look[part]}`);
});

test('every way she rides, stands and talks is a clip the library has, and her hip is on the saddle', () => {
  for (const look of Object.values(RIDER_LOOKS)) {
    for (const dir of ['e', 'w', 'n', 's']) for (const moving of [true, false]) {
      const [horse, rider] = riderParts(look, { dir, moving });
      assert.ok(clips[horse.clip] && clips[rider.clip], `${horse.clip}, ${rider.clip}`);
      assert.equal(rider.flip, dir === 'w');
      assert.ok(Math.abs(-rider.dy + 0.3 - horse.height * (dir === 'n' || dir === 's' ? 0.6 : 0.57)) < 1e-9);
    }
    const person = { band: 'adult', ...look };
    for (const pose of ['idle', 'speak']) assert.equal(clipFor(person, pose, 'w', () => true).id, `${avatarVariant(look.appearance, look.sex)}-rig-idle-w`, 'in her own clothes on the ground too');
    assert.ok(clips[clipFor(person, 'speak', 'w', () => true).id]);
  }
  assert.ok(clipFor({ band: 'adult', sex: 'male', appearance: { skin: 'fair', hair: 'black', clothing: 'rust', head: 'hat' } }, 'speak', 'e', () => true).id.endsWith('-speak'), 'a class saved before there were clothes to choose is as it was');
});

test('she gets down without a jump: from the saddle to the ground, then to where she stands to talk', () => {
  let last = null, off = 0;
  for (let i = 0; i <= 60; i++) {
    const at = gettingDown(i / 60);
    if (!at.seated && last?.seated) off += 1;
    if (last && !at.seated && !last.seated) assert.ok(Math.abs(at.dx - last.dx) < 0.06 && at.dy - last.dy < 0.06 && at.dy >= last.dy - 1e-9, `jumped at ${i}`);
    last = at;
  }
  assert.equal(off, 1);
  assert.ok(Math.abs(last.dx - STANDS_AT) < 1e-9 && Math.abs(last.dy) < 1e-9, 'she stands where the talk has her');
});
