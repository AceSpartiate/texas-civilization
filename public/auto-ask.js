// "What should Hiram keep doing?" (2026-12-28, the game review): Auto pressed for somebody with no work to repeat asks which work
// first, and the switch stays off until one is chosen. Before, it went green with nothing to do, and a student read it as broken.
// The jobs, their names and why one must wait are the server's (sim/auto.mjs `autoJobs`); this only draws them and sends the choice.

/** Whether pressing Auto must ask first: somebody grown, at home, with no job remembered. In the army or on the road east it answers questions instead, and needs none. */
export function asksForAJob(entity, world) {
  if (!entity || entity.auto || entity.keeps || entity.age < 10) return false;
  if (entity.service) return false;
  return !(world?.flight && world.flight.status !== 'home');
}

/** `deps`: `$`, `element`, `api` (GET), `say`, `send(input)`, `paint(canvas, choreId)`. Returns `{ open(id), close(), render(world) }`. */
export function mountAutoAsk({ $, element, api, say, send, paint }) {
  const root = $('#auto-ask');
  if (!root) return { open: async () => {}, close() {}, render() {} };
  let asked = null, from = null;
  function close() {
    if (root.hidden) { asked = null; return; }
    root.hidden = true; asked = null;
    if (from?.isConnected) from.focus({ preventScroll: true });
  }
  async function open(id, button = null) {
    from = button; asked = id;
    let answer;
    try { answer = await api(`/api/auto-jobs?entityId=${encodeURIComponent(id)}`); } catch (error) { if (asked === id) { asked = null; say(error.message); } return; }
    if (asked !== id) return;
    const { person, jobs } = answer;
    if (!jobs.length) { asked = null; say(`There is no work ${person.name} can be kept at just now.`); return; }
    $('#auto-ask-title').textContent = `What should ${person.name} keep doing?`;
    $('#auto-ask-why').textContent = '';
    $('#auto-ask-jobs').replaceChildren(...jobs.map(job => {
      const tile = element('button', '', 'auto-job');
      tile.type = 'button'; tile.dataset.job = job.id;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 72; canvas.setAttribute('aria-hidden', 'true');
      paint(canvas, job.id);
      const words = element('span', '', 'auto-job-words');
      words.append(element('strong', job.name));
      if (job.why) words.append(element('small', `Must wait: ${job.why}`));
      tile.append(canvas, words);
      return tile;
    }));
    root.hidden = false;
    root.querySelector('.auto-job')?.focus({ preventScroll: true });
  }
  root.addEventListener('click', async event => {
    if (event.target.closest('#auto-ask-close')) { close(); return; }
    const tile = event.target.closest('[data-job]');
    if (!tile || !asked || root.dataset.busy === 'true') return;
    root.dataset.busy = 'true';
    try { await send({ action: 'set-auto', entityId: asked, auto: true, chore: tile.dataset.job }); close(); }
    catch (error) { $('#auto-ask-why').textContent = error.message; }
    finally { delete root.dataset.busy; }
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !root.hidden) { event.stopPropagation(); close(); } }, true);
  return {
    open, close,
    /** Gone the moment it no longer applies: the class ended, or the person was put on auto, sent to the army or lost. */
    render(world) {
      if (root.hidden) return;
      const entity = world?.entities?.find(one => one.id === asked);
      if (!entity || !asksForAJob(entity, world) || entity.health?.condition === 'dead') close();
    },
  };
}
