// One family dealt again in the lobby (2026-12-28). The teacher takes a student out of the class before Start (server/app.mjs
// `remove-student`): the family that student rolled, named and dressed goes with them, and the next to join finds the seat as
// the class first dealt it - the die still to throw - rather than somebody else's family under somebody else's name.
//
// `fresh` is the same class made again from its own seed and size, which deals every family exactly as it was, so what is copied
// from it is what this family was before anybody touched it. Lobby only: nothing has happened yet that another family saw.

const keyed = value => value && typeof value === 'object' && !Array.isArray(value);

export function redealHousehold(world, fresh, householdId) {
  if (world.status !== 'lobby') throw new Error('A family is dealt again only before Start.');
  const dealt = fresh.households[householdId];
  if (!world.households[householdId] || !dealt) throw new Error('That family is not in this class.');
  for (const [id, entity] of Object.entries(world.entities)) if (entity.householdId === householdId) delete world.entities[id];
  for (const [id, entity] of Object.entries(fresh.entities)) if (entity.householdId === householdId) world.entities[id] = entity;
  // Everything kept by family - the household itself, and whatever else the world keys by its id - as it was dealt.
  const put = (into, from) => {
    if (!keyed(into) || !(householdId in into || (keyed(from) && householdId in from))) return;
    if (keyed(from) && householdId in from) into[householdId] = from[householdId]; else delete into[householdId];
  };
  for (const key of Object.keys(world)) put(world[key], fresh[key]);
  if (keyed(world.knowledge)) for (const key of Object.keys(world.knowledge)) put(world.knowledge[key], fresh.knowledge?.[key]);
  // Its record keeps only its founding, which is what lets it roll (sim/family.mjs `rollRefusal`). An event is never taken out of a
  // class's record, which is numbered (sim/world.mjs `validateWorld`): what the last student did there is blanked and is nobody's.
  world.events = world.events.map(event => event.householdId !== householdId || event.type === 'household-founded' ? event
    : { id: event.id, tick: event.tick, minute: event.minute, type: 'withdrawn', importance: 1, causes: [], visibility: 'private', classification: event.classification, text: 'A family was dealt again in the lobby.' });
}
