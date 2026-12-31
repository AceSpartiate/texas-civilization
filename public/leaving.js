// "Going east": the wide panel a family makes ready to leave in (docs/SCRAPE.md §22; the study of 2026-12-30, owner: "I like all eight of
// your suggestions"). Three steps side by side: pack, choose a place, check and go. The load was a narrow card of number boxes with the
// place in a drop-down that opened on San Felipe, the nearest town and one the war burns; now no place is chosen until the student chooses
// one, and the panel says how many days the food lasts beside how many days the road may take.
//
// Every number and every fact is the server's (sim/leaving.mjs, sim/scrape.mjs `loadCard`). The page only counts the load as it is changed.
import { lightLoad, loadSpace } from './family-panel.js';

const dayWords = days => (days < 1 ? 'less than a day' : `${Math.floor(days)} ${Math.floor(days) === 1 ? 'day' : 'days'}`);
/** The days a road may take: "7 to 16 days", "1 day". */
export const tripWords = ([least, most]) => (least === most ? `${most} ${most === 1 ? 'day' : 'days'}` : `${least} to ${most} days`);
/** The reckoning for a place the server has not worked out (the long list): the straight line, a third longer by road, at the wagon's or a walker's pace. */
export function roughTrip(from, to, mode) {
  const miles = Math.round(Math.hypot(to.x - from.x, to.y - from.y) * 1.3), [slow, fast] = mode === 'wagon' ? [6.5, 14] : [14, 21];
  return { road: miles, days: [Math.max(1, Math.round(miles / fast)), Math.max(1, Math.ceil(miles / slow))] };
}
/**
 * Whether the food lasts the road, as `{ level, days, text }`: 'good' when it lasts the longest the road may take, 'close' when it may not,
 * 'bad' when it does not last the shortest. With no place chosen, only how long it lasts.
 */
export function foodCheck({ food, eats, trip = null, money = 0, foodPerReal = 2 }) {
  const days = eats > 0 ? food / eats : Infinity;
  const lasts = food <= 0 ? 'There is no food packed.' : Number.isFinite(days) ? `This food lasts about ${dayWords(days)}.` : 'Nobody going needs food.';
  if (!trip) return { level: food <= 0 ? 'bad' : 'none', days, text: lasts };
  const [least, most] = trip, road = `The trip may take ${tripWords(trip)}.`;
  const coin = money > 0 ? ` The family’s ${money === 1 ? '1 real' : `${money} reales`} can buy about ${money * foodPerReal} more food on the way.` : ' There is no money to buy more on the way.';
  if (days >= most) return { level: 'good', days, text: `${lasts} ${road} That is enough.` };
  if (days >= least) return { level: 'close', days, text: `${lasts} ${road} It may run out before you get there.${coin}` };
  return { level: 'bad', days, text: `${lasts} ${road} It will run out on the road.${coin}` };
}
const names = list => (list.length < 3 ? list.join(' and ') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);
/** Who and what is away and would be left, in plain sentences; empty when everybody and the wagon are home. */
export function awayLines(flight) {
  const lines = [], wagon = flight.wagonAway;
  if (wagon) lines.push(`The ${wagon.name} is not at home${wagon.place ? `: it is ${wagon.by ? `with ${wagon.by} ` : ''}at ${wagon.place}` : ''}. ${flight.mode === 'wagon' ? 'The family would go without it.' : 'Leave now and the family goes on foot, with only what it can carry.'}`);
  const gone = (flight.away || []).filter(one => !one.army), army = (flight.away || []).filter(one => one.army);
  if (gone.length) lines.push(`${names(gone.map(one => (one.place ? `${one.name} (at ${one.place})` : one.name)))} ${gone.length === 1 ? 'is' : 'are'} away. The family would leave first, and they would have to follow.`);
  if (army.length) lines.push(`${names(army.map(one => one.name))} ${army.length === 1 ? 'is' : 'are'} with the army and cannot come.`);
  return lines;
}
/** The time left to answer the order, as "2:41". */
export const clockWords = ms => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

export function createLeaving({ $, element, setText, resetConfirm }) {
  const root = $('#leaving');
  let key = '', leftAt = 0, ticking = 0, flight = null, world = null, place = '', way = 'road', touched = false, open = false, opener = null;
  const amounts = () => Object.fromEntries([...root.querySelectorAll('.flight-amount')].map(one => [one.dataset.take, Number(one.value) || 0]));
  const sites = () => world?.map?.sites || {};
  const homeSite = () => sites()[world?.household?.homeSiteId] || null;
  const tripOf = id => {
    const known = flight.refuges.find(one => one.id === id);
    if (known?.days) return known;
    const from = homeSite(), to = sites()[id];
    return from && to ? roughTrip(from, to, flight.mode) : null;
  };
  const haveWords = good => (flight.names?.[good] ? `${flight.names[good][0].toUpperCase()}${flight.names[good].slice(1)} (${flight.have[good]} in the house, ${flight.space[good]} each)` : `${good[0].toUpperCase()}${good.slice(1)} (${flight.have[good]} in the house)`);

  function tally() {
    const take = amounts(), used = loadSpace(flight.space, take), light = lightLoad(flight, take), room = root.querySelector('#flight-room');
    const over = used > flight.room + 1e-9, full = !over && flight.room - used < Math.min(...Object.values(flight.space)) - 1e-9;
    const whole = flight.mode === 'wagon' ? `The ${flight.vehicle || (flight.wagons ? 'wagons' : 'wagon')} ${flight.wagons ? 'are' : 'is'} full` : 'Everybody is carrying all they can';
    setText(room, `Loaded ${Math.round(used * 100) / 100} of ${flight.room}.${over ? ' That is more than there is room for: take something out.' : full ? ` ${whole}: there is no room left for anything more.` : ''}${light === 'empty' ? ' Nothing is loaded: everything would be left behind.' : light === 'light' ? ' Most of what the family could carry would be left behind.' : ''}`);
    room.dataset.over = String(over); room.dataset.light = light || '';
    const bar = root.querySelector('#leaving-bar'); bar.max = flight.room || 1; bar.value = Math.min(used, flight.room); bar.dataset.over = String(over);
    const trip = place ? tripOf(place) : null;
    const check = foodCheck({ food: take.food || 0, eats: flight.eats, trip: trip?.days || null, money: flight.money, foodPerReal: flight.foodPerReal });
    const food = root.querySelector('#leaving-food');
    setText(food, check.text); food.dataset.level = check.level;
    // Powder takes next to no room, and without it nobody can hunt on the road (sim/road.mjs `hunt-road`).
    const powder = root.querySelector('#leaving-powder'), dry = (flight.have.powder || 0) > 0 && !take.powder;
    powder.hidden = !dry;
    const go = root.querySelector('[data-action="flee"]'), hint = root.querySelector('#leaving-hint');
    const why = !place ? 'Choose a place in step 2 first.' : over ? 'Take something out of the load first.' : '';
    go.disabled = root.dataset.running !== 'true' || Boolean(why);
    setText(hint, why); hint.hidden = !why;
  }
  function choose(id) {
    place = id;
    for (const card of root.querySelectorAll('.leaving-place')) card.setAttribute('aria-pressed', String(card.dataset.place === id));
    const other = root.querySelector('#flight-refuge');
    if (other && other.value !== id) other.value = [...other.options].some(one => one.value === id) ? id : '';
    const named = root.querySelector('#leaving-other-trip'), trip = place && !root.querySelector(`.leaving-place[data-place="${CSS.escape(place)}"]`) ? tripOf(place) : null;
    if (named) { setText(named, trip ? `About ${trip.road} miles. The trip may take ${tripWords(trip.days)}.` : ''); named.hidden = !trip; }
    resetConfirm(root.querySelector('[data-action="flee"]')); tally();
  }
  function step(number, title) { const box = element('section', '', 'leaving-step'); box.append(element('h3', `${number}. ${title}`)); return box; }

  function build(chosen) {
    const early = flight.status === 'early';
    const body = $('#leaving-body'); body.replaceChildren();
    // 1. Pack.
    const pack = step(1, 'Pack'), form = element('div', '', 'flight-form');
    pack.append(element('p', flight.mode === 'wagon' ? `Room for ${flight.room} in the ${flight.wagons ? `${flight.wagons} wagons` : flight.vehicle || 'wagon'}. Food comes first: it keeps the family alive. What is not loaded is left in the house.` : `On foot, the family can carry ${flight.room}. Food comes first: it keeps the family alive. What is not taken is left in the house.`, 'work-note'));
    const bar = document.createElement('progress'); bar.id = 'leaving-bar'; bar.setAttribute('aria-label', 'How full the load is');
    const room = element('p', '', 'work-note'); room.id = 'flight-room'; room.setAttribute('role', 'status');
    for (const good of Object.keys(flight.space)) {
      // The bedding, the pot, the books and the rest, offered only with a wagon (sim/scrape.mjs `loadCard`), under their own line.
      if (good === flight.extras?.[0]) form.append(element('p', 'For the house, if there is room:', 'work-note flight-extras'));
      const label = element('label', '', 'flight-take'), input = document.createElement('input');
      label.append(element('span', haveWords(good)));
      // Opened on the server's own packing (sim/scrape.mjs `packFlight`, design audit 2026-09-28 B7): food first, as much as fits.
      Object.assign(input, { type: 'number', min: '0', max: String(flight.have[good]), step: '1', value: String(flight.packed?.take?.[good] ?? 0), className: 'flight-amount' });
      input.dataset.take = good; label.append(input); form.append(label);
    }
    pack.append(bar, room, form);
    // 2. Choose a place.
    const where = step(2, 'Choose a place'), first = flight.refuges.filter(one => one.first), rest = flight.refuges.filter(one => !one.first);
    for (const one of first) {
      const card = element('button', '', 'leaving-place'); card.type = 'button'; card.dataset.place = one.id;
      card.append(element('span', one.name, 'work-name'), element('span', one.days ? `${one.road} miles · ${tripWords(one.days)}${one.rivers ? ` · ${one.rivers} ${one.rivers === 1 ? 'river' : 'rivers'} to cross` : ''}` : `About ${one.miles} miles`, 'leaving-trip'), element('span', one.note || '', 'work-note'));
      where.append(card);
    }
    const others = (flight.places || []).filter(id => !flight.refuges.some(one => one.id === id) && sites()[id]).sort((a, b) => sites()[a].name.localeCompare(sites()[b].name));
    if (rest.length || others.length) {
      const select = document.createElement('select'); select.id = 'flight-refuge'; select.setAttribute('aria-label', 'Another place');
      const none = element('option', first.length ? 'Or another place…' : 'Choose a place…'); none.value = ''; select.append(none);
      for (const one of rest) { const option = element('option', one.name); option.value = one.id; select.append(option); }
      for (const id of others) { const option = element('option', sites()[id].name); option.value = id; select.append(option); }
      const trip = element('p', '', 'work-note'); trip.id = 'leaving-other-trip'; trip.hidden = true;
      where.append(select, trip);
    }
    const how = document.createElement('select'); how.id = 'flight-way'; how.setAttribute('aria-label', 'By the road or across country');
    for (const [value, label] of [['road', 'By the road (quicker, seen from further off)'], ['country', 'Across country (slower, seen from half as far)']]) { const option = element('option', label); option.value = value; how.append(option); }
    how.value = way; where.append(how);
    // 3. Check, and go.
    const check = step(3, 'Check, then go'), food = element('p', '', 'leaving-food'); food.id = 'leaving-food'; food.setAttribute('role', 'status');
    const notes = element('div', '', 'leaving-notes'); notes.id = 'leaving-notes';
    const go = element('button', early ? 'Leave now, before the order' : 'Leave for the east', 'work-stop'); go.dataset.action = 'flee'; go.dataset.entityId = chosen.id;
    const hint = element('p', '', 'work-note'); hint.id = 'leaving-hint';
    const powder = element('p', 'No powder is packed. Nobody will be able to hunt for food on the road.', 'work-note leaving-warn'); powder.id = 'leaving-powder';
    check.append(food, powder, notes, go, hint);
    // Refusing to go is an answer of its own (sim/scrape.mjs `stayHome`), offered only while the order stands unanswered; what the family
    // has heard of the army's way stands beside it (owner, 2026-12-30: "Safe, with a clue").
    const stayBox = element('div', '', 'leaving-stay'), clue = element('p', '', 'work-note'); clue.id = 'leaving-clue'; stayBox.append(clue);
    if (flight.status === 'ordered') { const stay = element('button', 'Stay, and take the risk', 'work-stop leaving-stay-button'); stay.dataset.action = 'flight-stay'; stay.dataset.entityId = chosen.id; stayBox.append(stay); }
    check.append(stayBox);
    body.append(pack, where, check);
    if (!first.some(one => one.id === place) && !rest.some(one => one.id === place) && !others.includes(place)) place = '';
    choose(place);
  }
  /** What stands on the panel that can change while it is open, kept in place so the student's load and choice are never thrown away. */
  function freshen(running) {
    root.dataset.running = String(running);
    for (const input of root.querySelectorAll('.flight-amount')) {
      const good = input.dataset.take;
      if (flight.have?.[good] === undefined) continue;
      if (input.max !== String(flight.have[good])) input.max = String(flight.have[good]);
      // Until the student changes the load it is the server's packing, which follows what is in the house.
      if (!touched) input.value = String(flight.packed?.take?.[good] ?? 0);
      // The family eats while the student reads: a load of more than is left comes down to what is left (the study, 2026-12-30).
      if (Number(input.value) > flight.have[good]) input.value = String(flight.have[good]);
      setText(input.previousElementSibling, haveWords(good));
    }
    const onAuto = (world.entities || []).filter(one => one.householdId === world.household?.id && one.auto).map(one => one.given || one.name);
    const lines = [...awayLines(flight), ...(onAuto.length ? [`Auto turns off on the road. You will choose every job for ${names(onAuto)}.`] : []), ...(flight.status === 'early' ? [`Going now: ${flight.cost} ${flight.crop ? `There is ${flight.crop} in the field now.` : 'Nothing is growing in the field now.'}${flight.gain ? ` ${flight.gain}` : ''}`] : [])];
    const notes = root.querySelector('#leaving-notes'), said = JSON.stringify(lines);
    if (notes.dataset.said !== said) { notes.dataset.said = said; notes.replaceChildren(...lines.map((line, index) => element('p', line, `work-note${flight.status === 'early' && index === lines.length - 1 ? ' flight-early-cost' : ' leaving-warn'}`))); }
    setText(root.querySelector('#leaving-clue'), flight.clue?.text || '');
    root.querySelector('#leaving-clue').dataset.way = flight.clue?.way || '';
    const stay = root.querySelector('[data-action="flight-stay"]'); if (stay) stay.disabled = !running;
    const time = $('#leaving-time'), left = Number.isFinite(flight.leftMs) ? flight.leftMs : null;
    time.hidden = left === null; leftAt = performance.now(); clock();
    tally();
  }
  /** The time left, counted down between the server's words of it: a snapshot comes only every few seconds. The server's clock is what ends it. */
  function clock() {
    if (!open || !Number.isFinite(flight?.leftMs)) return;
    const gone = root.dataset.running === 'true' ? performance.now() - leftAt : 0;
    setText($('#leaving-time'), `Time to answer: ${clockWords(Math.max(0, flight.leftMs - gone))}`);
  }
  function close({ focus = true } = {}) { if (!open) return; open = false; clearInterval(ticking); root.hidden = true; document.body.dataset.leaving = 'false'; if (focus) (opener?.isConnected ? opener : $('#flight-open'))?.focus?.({ preventScroll: true }); opener = null; }

  root.addEventListener('input', event => { if (event.target.closest('.flight-amount')) { touched = true; tally(); resetConfirm(root.querySelector('[data-action="flee"]')); } });
  root.addEventListener('change', event => {
    if (event.target.id === 'flight-refuge') choose(event.target.value);
    if (event.target.id === 'flight-way') { way = event.target.value; resetConfirm(root.querySelector('[data-action="flee"]')); }
  });
  root.addEventListener('click', event => {
    if (event.target.closest('#leaving-close')) { close(); return; }
    const card = event.target.closest('.leaving-place'); if (card) choose(card.dataset.place);
  });
  root.addEventListener('keydown', event => { if (event.key === 'Escape') { event.stopPropagation(); close(); } });
  return {
    get open() { return open; },
    close,
    /** What is sent with *Leave*: the load, the place and the way, as the route the server plans (sim/flight-route.mjs). */
    order() { return { refuge: place, take: amounts(), route: { stops: [place], ways: [way] } }; },
    light() { return flight ? lightLoad(flight, amounts()) : null; },
    show() { if (!flight || open) return; open = true; opener = document.activeElement; root.hidden = false; ticking = setInterval(clock, 1000); clock(); document.body.dataset.leaving = 'true'; $('#leaving-close').focus({ preventScroll: true }); },
    /** Every snapshot: the family's card while it has yet to go, or null, which puts the panel away. */
    sync(nextWorld, nextFlight, chosen, running) {
      if (!nextFlight || !chosen) { flight = null; key = ''; touched = false; place = ''; close({ focus: false }); return; }
      // *Stay* pressed: answered, and the panel is put away. The card's button opens it again.
      if (flight?.status === 'ordered' && nextFlight.status === 'stayed') close();
      world = nextWorld; flight = nextFlight;
      const next = JSON.stringify([flight.status, flight.room, flight.mode, Object.keys(flight.have || {}), flight.refuges, chosen.id]);
      if (next !== key) { const kept = key && JSON.parse(key)[1] === flight.room ? amounts() : null; key = next; build(chosen); if (kept && touched) for (const input of root.querySelectorAll('.flight-amount')) if (kept[input.dataset.take] !== undefined) input.value = String(kept[input.dataset.take]); }
      freshen(running);
    },
  };
}
