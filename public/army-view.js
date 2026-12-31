// The armies on the map (owner, 2026-09-17: "there was no army. they were just off in the middle of no where. no mexican
// army, no texas army. nothing." — and, by the owner's choice, the Mexican columns drawn marching in the spring too).
//
// What is drawn is what the server sends (`armies` in the projection, sim/armies.mjs): where each army stands, its name, how
// many men the simulation holds in it and how many are this family's. Close up it is a camp - tents, a fire and a body of men
// - and far off a marker with its name, so a family can see where the armies are without the map filling with figures.
//
// The camp is Astra's (2026-10-10, docs/ART_DELIVERY_2026-10-10-ARMY-CAMPS.md): wedge tents, the cook fire with its pot, the
// pennant and the stacked arms; canvas tents and fire remain only while her sheets load. The men are the militia and regular
// figures the battles already use, or `miniPerson`.

/** A camp is drawn from this many pixels a mile up; below it the army is a marker. */
export const CAMP_SCALE = 120;
/** At most this many men are drawn in a camp: a body of men, not a roll of them (the same rule the battles' formations keep). */
export const CAMP_MEN = 18;

const TEXIAN = { cloth: '#d8cdb4', pole: '#6b563a', flag: '#c9b47a', ink: '#3b3221' };
const MEXICAN = { cloth: '#cfc6b2', pole: '#5c4a33', flag: '#9d3f34', ink: '#3b3221' };

/** How many men are drawn for an army of this size: every one up to `CAMP_MEN`, and never more. */
export const menDrawn = strength => Math.max(1, Math.min(CAMP_MEN, Math.round(strength || 0) || 1));

/** One tent, its opening towards the fire. */
function tent(ctx, x, y, size, colours) {
  ctx.fillStyle = colours.cloth;
  ctx.strokeStyle = colours.ink;
  ctx.lineWidth = Math.max(1, size * 0.06);
  ctx.beginPath();
  ctx.moveTo(x - size * 0.55, y);
  ctx.lineTo(x, y - size * 0.8);
  ctx.lineTo(x + size * 0.55, y);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(58,44,28,0.75)';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.16, y);
  ctx.lineTo(x, y - size * 0.46);
  ctx.lineTo(x + size * 0.16, y);
  ctx.closePath();
  ctx.fill();
}

/**
 * A fire. `smoke` is the page's own painted streaming smoke, passed only when the wind over this camp is a hard norther
 * (public/weather-art.js `GALE_SMOKE`, delivered 2026-09-21): then the smoke does not rise off the fire at all, it lies
 * over and streams away south, which is what a norther does to a cook fire and what the rising puffs cannot show.
 * Everything else about the fire is the same on every day.
 */
function fire(ctx, x, y, size, time, smoke = null) {
  ctx.strokeStyle = '#6b563a';
  ctx.lineWidth = Math.max(1, size * 0.08);
  ctx.beginPath();
  ctx.moveTo(x - size * 0.35, y); ctx.lineTo(x + size * 0.35, y - size * 0.12);
  ctx.moveTo(x - size * 0.3, y - size * 0.12); ctx.lineTo(x + size * 0.32, y);
  ctx.stroke();
  const flicker = 0.8 + 0.2 * Math.sin(time / 180);
  ctx.fillStyle = '#e07b2c';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.2, y - size * 0.05);
  ctx.quadraticCurveTo(x, y - size * (0.75 * flicker), x + size * 0.2, y - size * 0.05);
  ctx.closePath();
  ctx.fill();
  campSmoke(ctx, x, y, size, time, smoke);
}

function campSmoke(ctx, x, y, size, time, smoke) {
  // The smoke of the day it is. In a norther it is laid over the fire and streams off it; otherwise it goes up in puffs.
  if (smoke && smoke(x + size * 0.45, y - size * 0.55, size * 1.1)) return;
  ctx.fillStyle = 'rgba(226,222,210,0.35)';
  for (let i = 0; i < 3; i++) {
    const t = ((time / 900) + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(x + t * size * 0.5, y - size * (0.8 + t * 1.6), size * (0.12 + t * 0.22), 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Draw one army. `at` is its place on the screen, `scale` the pixels a mile, `figure` how tall a person is drawn, and `draw`
 * the page's own person drawing: `draw(clip, x, y, size, key, options)` returns false when the art has not arrived, so the
 * camp falls back to the plain figures the map already uses for anybody.
 */
export function drawArmy(ctx, army, at, { scale, figure, time = 0, draw = null, sprite = null, mini = null, smoke = null, man = null, onMan = null, prop = null, names = null, paused = false, reducedMotion = false }) {
  const colours = army.side === 'mexican' ? MEXICAN : TEXIAN;
  if (scale < CAMP_SCALE) { drawArmyMark(ctx, army, at, colours, Math.max(11, Math.min(20, figure)), names); return 'mark'; }
  const size = Math.max(10, Math.min(46, figure * 1.1));
  // A column on the march (sim/advance.mjs): no tents and no fire, the men in files on the road, the horse at the head.
  // stand-in: docs/ART_REQUESTS.md, request 2026-09-26 "the Mexican advance", item 3 - Claude's `regular-march-column` (files of
  // three, the officer riding at the head, the cart behind); while it loads, the battles' marching regulars in files and one
  // dragoon. ceiling: asked for through `draw` (the page's `animated`), so a one-sprite piece is a clip.
  if (army.moving && army.side === 'mexican' && draw && draw('regular-march-column', at.x, at.y, size, `${army.id}:column`, { flip: army.right === false })) {
    drawArmyLabel(ctx, army, { x: at.x, y: at.y - size * 1.9 }, colours, names);
    return 'column';
  }
  if (army.moving) {
    const men = menDrawn(army.strength ?? CAMP_MEN), role = army.side === 'mexican' ? 'regular' : 'volunteer', dir = army.right === false ? 1 : -1;
    for (let index = 0; index < men; index++) {
      const file = index % 3, rank = Math.floor(index / 3);
      const x = at.x + dir * rank * size * 0.55, y = at.y + (file - 1) * size * 0.32;
      const drawn = draw && draw(`${role}-march`, x, y, size, `${army.id}:${index}`, { flip: army.right === false });
      if (!drawn && mini) mini(ctx, x, y, size, { side: army.side, flip: army.right === false });
    }
    if (army.side === 'mexican') {
      const x = at.x - dir * size * 0.9;
      if (!(draw && draw('dragoon-march', x, at.y, size, `${army.id}:head`, { flip: army.right === false })) && mini) mini(ctx, x, at.y, size, { side: army.side, flip: army.right === false });
    }
    drawArmyLabel(ctx, army, { x: at.x, y: at.y - size * 1.3 }, colours, names);
    return 'column';
  }
  const held = paused || reducedMotion;
  const propOptions = { timeMs: held ? 0 : time, paused: held };
  // The tents behind, the fire in the middle, the men in front of it: a camp read at a glance.
  const tents = army.side === 'mexican' ? 2 : 3;
  for (let i = 0; i < tents; i++) {
    const x = at.x + (i - (tents - 1) / 2) * size * 1.5, y = at.y - size * 0.55;
    if (!(draw && draw(`camp-wedge-${i % 2 ? 'gray' : 'cream'}`, x, y, size * 1.2, `${army.id}:tent:${i}`, propOptions))) tent(ctx, x, y, size, colours);
  }
  if (draw && draw('camp-cookfire', at.x, at.y, size * 0.95, `${army.id}:cookfire`, propOptions)) campSmoke(ctx, at.x, at.y, size * 0.7, held ? 0 : time, smoke);
  else fire(ctx, at.x, at.y, size * 0.7, held ? 0 : time, smoke);
  if (draw) {
    draw(`camp-pennant-${army.side === 'mexican' ? 'rust' : 'ochre'}`, at.x - size * 2.2, at.y - size * 0.35, size * 1.6, `${army.id}:pennant`, propOptions);
  }
  if (sprite) sprite('musket-stack-small', at.x + size * 2.15, at.y - size * 0.15, size * 0.85);
  const men = menDrawn(army.strength ?? CAMP_MEN);
  const role = army.side === 'mexican' ? 'regular' : 'volunteer';
  for (let index = 0; index < men; index++) {
    const column = index % 6, row = Math.floor(index / 6);
    // What the man is doing, where the server sent it (public/ambient.js `campMan`, sim/ambient.mjs `campAmbient`): at the fire,
    // the cards, a rifle, the wood or the drill, a step off his place while he carries or marches. Standing, as before, when
    // nothing was sent. Held still while the class is paused or motion is reduced (`propOptions`).
    const doing = man ? man(index) : null;
    const x = at.x + (column - 2.5) * size * 0.95 + (doing?.dx || 0) * size, y = at.y + size * (0.5 + row * 0.55);
    const flip = doing ? doing.flip : army.side === 'mexican';
    if (doing?.prop && prop) prop(index, doing, { x, y }, size);
    const drawn = draw && (draw(doing ? doing.id : `${role}-idle-${flip ? 'w' : 'e'}`, x, y, size, `${army.id}:${index}`, { flip, ...propOptions })
      || (doing?.base && draw(doing.base, x, y, size, `${army.id}:${index}`, { flip: doing.baseFlip, ...propOptions })));
    if (!drawn && mini) mini(ctx, x, y, size, { side: army.side, flip });
    onMan?.(index, x, y, size);
  }
  drawArmyLabel(ctx, army, { x: at.x, y: at.y - size * 1.5 }, colours, names);
  return 'camp';
}

/** A flag on a pole, for an army too far off to draw as a camp. */
export function drawArmyMark(ctx, army, at, colours, size, names = null) {
  ctx.strokeStyle = colours.pole;
  ctx.lineWidth = Math.max(1.5, size * 0.12);
  ctx.beginPath(); ctx.moveTo(at.x, at.y); ctx.lineTo(at.x, at.y - size * 1.6); ctx.stroke();
  ctx.fillStyle = colours.flag;
  ctx.beginPath();
  ctx.moveTo(at.x, at.y - size * 1.6);
  ctx.lineTo(at.x + size * 1.05, at.y - size * 1.3);
  ctx.lineTo(at.x, at.y - size);
  ctx.closePath();
  ctx.fill();
  drawArmyLabel(ctx, army, { x: at.x, y: at.y - size * 1.9 }, colours, names);
}

/**
 * The army's name, and what the family has in it, over the camp or the flag. `names` is this frame's list of names already up (the
 * caller's, empty each frame): one that would stand on another goes above it, so two armies at one place are two lines, not a blur.
 * `army.watched`: a page watching a neighbour, whose men they are.
 */
export function drawArmyLabel(ctx, army, at, colours, names = null) {
  // A Mexican column carries the record's strength for the stretch it is on (sim/advance.mjs), said as the record says it.
  const words = army.ours > 0 ? `${army.name} · ${army.ours} ${army.watched ? 'of this family' : 'of yours'}` : army.side === 'mexican' && army.strength ? `${army.name} · about ${army.strength.toLocaleString('en-US')}` : army.name;
  // Two bodies of men of one name at one place (the auxiliary volunteers for the war and for the year, at San Felipe) are said once.
  if (names?.some(one => one.words === words && Math.abs((one.left + one.right) / 2 - at.x) < 60 && Math.abs(one.y - at.y) < 60)) return;
  ctx.save();
  ctx.font = '12px Georgia';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f2e6c9';
  const half = names ? ctx.measureText(words).width / 2 + 4 : 0, y = names ? nameLine(names, at.x - half, at.x + half, at.y) : at.y;
  if (names) names.at(-1).words = words;
  ctx.strokeText(words, at.x, y);
  ctx.fillStyle = colours.ink;
  ctx.fillText(words, at.x, y);
  ctx.restore();
}

/** The map's names already written (public/app.js `layOutCaptions`), as an army's name keeps clear of them (`nameLine`). */
export const namesDown = drawn => (drawn || []).map(({ box, y }) => ({ left: box.x, right: box.x + box.w, y }));

/** The line a name from `left` to `right` stands on: the one asked for, or the first above it clear of the names up already. Adds it to the list. */
export function nameLine(names, left, right, y, high = 15) {
  for (let again = true; again;) {
    again = false;
    for (const one of names) if (left < one.right && right > one.left && Math.abs(one.y - y) < high) { y = one.y - high; again = true; }
  }
  names.push({ left, right, y });
  return y;
}
