// The Host's page while students join (2026-12-28): the title painting, gently moving, where there was only the plain map.
// It goes when the class starts, or as soon as the Host turns to the map (a view button, a drag, the wheel), and does not come back.
// Only the Host's page asks for the film; a screen set to reduce motion is shown the painting, still.
const FILM = '/assets/ui/title-scene.webm';
let turned = false;
/** The Host turned to the map. */
export function turnToMap() { turned = true; document.querySelector('#host-title')?.hidden === false && show(false); }
/** Draw or put away the painting for this state of the class. */
export function hostTitle(host, status) { show(Boolean(host) && status === 'lobby' && !turned); }
function show(on) {
  const film = document.querySelector('#host-title');
  if (!film || film.hidden === !on) return;
  film.hidden = !on;
  if (!on) { film.pause(); film.removeAttribute('src'); film.load(); return; }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  film.muted = true; film.src = FILM;
  film.play().catch(() => {}); // refused or missing: the poster stands, which is the same painting
}
