// The road east as a picture, over the words of the family's road card (2026-12-28, the game review, "Do 1-6 in order"; docs/
// ROAD_EAST.md). The map shows where the family is; this shows what it is in: mud to the axles, a crowded landing, a wet camp, the open
// road. Painted scenes (docs/ART_DELIVERY_2026-12-28-ROAD-EAST.md) with the family's own wagon set on them. Pure drawing: what is
// shown is read off the flight the server already sends (sim/scrape.mjs `flightProjection`), and nothing here is a new fact.
import { drawClip, spriteFrame } from './art.js';
import { createStage } from './cutscene.js';

/** The picture a family on the road is in, what it says to somebody who cannot see it, and whether the family's wagon is in it; or null. */
export function roadSceneOf(flight) {
  if (!flight || !['fled', 'refuged'].includes(flight.status)) return null;
  const wagon = flight.mode === 'wagon';
  if (flight.bogged) return { name: 'scene-road-mud', spare: 'scene-road-prairie', words: 'The road is deep mud.', wagon, stuck: true };
  if (flight.waitingAt) return { name: 'scene-ferry-wait', spare: 'scene-ford', words: 'Families wait with their wagons at the river.', wagon: false };
  if (flight.status === 'refuged' || flight.camp) return { name: 'scene-camp-rain', spare: 'scene-road-woods', words: 'A camp beside the road.', wagon: false };
  if (flight.danger || flight.chase) return { name: 'scene-road-smoke', spare: 'scene-road-prairie', words: 'Smoke stands on the horizon.', wagon };
  if (flight.weather === 'rain') return { name: 'scene-road-mud', spare: 'scene-road-prairie', words: 'Rain, and the road turning to mud.', wagon };
  const woods = flight.seen?.cover === 'timber';
  return { name: woods ? 'scene-road-woods' : 'scene-road-prairie', words: woods ? 'The road east through the timber.' : 'The road east over open prairie.', wagon };
}

/** The strip itself: one canvas, kept while the card's words are made again, drawn again only when its picture changes or arrives. */
export function createRoadScene() {
  const canvas = document.createElement('canvas');
  canvas.id = 'flight-scene'; canvas.setAttribute('role', 'img');
  let stage = null, drawn = '';
  return {
    canvas,
    show(flight) {
      const scene = roadSceneOf(flight);
      canvas.hidden = !scene;
      if (!scene) { drawn = ''; return; }
      if (canvas.getAttribute('aria-label') !== scene.words) canvas.setAttribute('aria-label', scene.words);
      stage ??= createStage(canvas);
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      const key = JSON.stringify([scene.name, scene.wagon, scene.stuck, width, height]);
      if (key === drawn) return;
      stage.fit();
      // The nearest painting there is, until its own has arrived.
      const picture = [scene.name, scene.spare].find(name => name && spriteFrame(name) && stage.drawCover(name, spriteFrame(name), width, height));
      if (!picture) { stage.paintYard(width, height, 'day', { worn: false }); return; }
      let whole = true;
      if (scene.wagon) {
        // Stuck, it stands lower, down in the ruts, and still. ceiling: a covered ox wagon for a cart or a carreta too; their own clips are in the library.
        const size = height * .5, x = width * .5, y = height * (scene.stuck ? .93 : .88);
        stage.shadow(x, y, size, .55);
        whole = drawClip(stage.ctx, 'ox-wagon-loaded-e', x, y, size, { timeMs: 0, seed: 'road', paused: true }) > 0;
      }
      // A picture still coming is tried again at the next word from the server; a finished one is left alone.
      if (whole && picture === scene.name) drawn = key;
    },
  };
}
