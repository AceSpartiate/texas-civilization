// The little ones amuse themselves, for a proof that is about something else.
//
// A child of two to nine with nothing to do stops the nearest parent (docs/CHILDREN.md §3, owner 2026-09-26), and that parent's bar is then the
// buttons that set them going again (2026-12-31), not the journeys and works. Their Auto runs out by itself, so a proof with a quarter-second
// tick cannot keep them busy as a student does. A talk already begun is ended and the clock of their boredom is wound back instead; nothing else of the class is touched.
// The talk itself is proved in tests/childhood.test.mjs and scripts/children-browser-proof.mjs.
import { endTalk } from '../../sim/childhood.mjs';

// It is given the app, for its `liveWorld`: `app.state` hands out a copy, and until 2026-12-31 this was given that, changed a copy twenty-five
// times a second, and did nothing at all. Asked for afresh each time, because an order refused puts the class back as another object.
export function amuseTheLittleOnes(app) {
  const timer = setInterval(() => {
    const world = app.liveWorld;
    for (const entity of Object.values(world.entities)) {
      if (entity.talk) endTalk(world, entity);
      if (Number.isInteger(entity.idleSince)) entity.idleSince = world.tick;
    }
  }, 40);
  timer.unref();
  return () => clearInterval(timer);
}
