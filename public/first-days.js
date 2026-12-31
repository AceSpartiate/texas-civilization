// "First days" on the screen: the new student's checklist (owner, 2026-12-30: "Yes, as the new tutorial"; docs/FIRST_DAYS.md).
//
// The server says which items the family has, which are done and which to point at (`world.firstDays`, sim/first-days.mjs). This module
// holds the words and which jobs each item is done by. **It locks nothing and finishes nothing**: every button works whatever the list
// says, and only the world ticks an item. "Show me" brings the student to a control that is there anyway.
//
// It imports nothing, so it is tested headlessly (tests/first-days.test.mjs). Every button it names in “ ” is named exactly as the
// screen shows it, which the same test holds it to.

/** The ways to food, surest first. The page points at the first one somebody can be given now. */
const FOOD = ['hunt-land', 'hunt-timber', 'fish-the-water', 'take-small-game', 'butcher-hog', 'gather-oysters', 'visit-shop'];

/**
 * Each item: its name in the list, `how` to do it in one or two short sentences for a twelve-year-old, and the jobs (`keys`) "Show me"
 * looks for on the family's bars, in order. `open` is a control to press instead, when there is one to press first.
 */
export const ITEMS = Object.freeze({
  site: {
    name: 'Choose where your house stands',
    how: world => (world.land?.arriving ? 'Your family is on the road in. When they stop, you pick the spot.' : 'Pick a house from the list. Then click a spot on your land and press “Set the house here”.'),
  },
  job: { name: 'Give someone a job', how: () => 'Tap a face on the left, then tap a job along the bottom.', keys: ['build-house', 'plant-field', 'hunt-land', 'hunt-timber', 'fish-the-water'] },
  house: {
    name: 'Get a house up',
    how: world => (world.land?.house ? 'Set people to “Work on the house”. More hands make it go faster.' : 'Press “Choose a house”. Then set people to “Work on the house”.'),
    open: world => (world.land?.house ? null : '#house-open'),
    keys: ['build-house', 'haul-logs', 'fell-trees', 'fetch-logs'],
  },
  food: { name: 'Bring home some food', how: () => 'Send someone to hunt or fish, or to town to buy food. Your family eats every day.', keys: FOOD },
  plant: { name: 'Plant a crop', how: () => 'Press “Plant the field”. Corn feeds the family. Cotton sells for coin.', keys: ['plant-field'] },
  trade: { name: 'Trade in town', how: () => 'Press “Go to town to trade”, choose what to buy or sell, and send someone.', keys: ['visit-shop'] },
  harvest: {
    name: 'Bring in the crop',
    how: world => (ripe(world) ? 'The crop is ripe. Press “Bring in the crop”.' : 'It takes time to ripen. When it is ready, press “Bring in the crop”.'),
    keys: ['harvest-field'],
  },
  clear: {
    name: 'Clear a second field',
    how: world => (staked(world) ? 'Set people to “Clear a staked plot”. Prairie is quick; timber is slow.' : 'Press “Survey ten acres” and pick the ground. Then “Clear a staked plot”.'),
    keys: ['clear-plot', 'survey-plot'],
  },
  well: { name: 'Dig a well', how: () => 'Water is far from your house, and carrying it slows heavy work. Press “Dig a well”.', keys: ['dig-well'] },
});
const offered = (world, id) => Object.values(world.work || {}).some(list => (list || []).some(entry => entry.id === id && entry.can));
const ripe = world => offered(world, 'harvest-field');
const staked = world => offered(world, 'clear-plot');

/** What the card says now, or null when there is no list: the count, every item with its tick, and the one to do next. */
export function firstDaysCard(world) {
  const list = world?.firstDays;
  if (!list || world.role === 'host' || world.watching || !Array.isArray(list.items)) return null;
  const items = list.items.filter(id => ITEMS[id]).map(id => ({ id, name: ITEMS[id].name, done: list.done.includes(id) }));
  const next = ITEMS[list.next] ? { id: list.next, name: ITEMS[list.next].name, how: ITEMS[list.next].how(world) } : null;
  const done = items.filter(item => item.done).length;
  return { items, next, done, of: items.length, finished: !next };
}

/**
 * What "Show me" brings the student to for one item, from the bars the page has drawn: `{ open }` a control to press, `{ person, key }` a
 * job on somebody's bar, or null when nobody can be given it now. `rows` is `[{ id, icons: [{ key, can, active }] }]`, the person whose
 * bar is showing first, so the camera stays where the student is looking when it can.
 */
export function showMe(world, id, rows = []) {
  const item = ITEMS[id];
  if (!item) return null;
  const open = item.open?.(world);
  if (open) return { open };
  for (const key of item.keys || []) for (const row of rows) if (row.icons.some(icon => icon.key === key && icon.can && !icon.active)) return { person: row.id, key };
  return null;
}
