// The wide leaving panel in a browser (public/leaving.js, docs/SCRAPE.md §22), for every proof that sends a family east through the page.

/** Open it from the family's card, if it is not open already (the "!" of the order opens it by itself). */
export async function openLeaving(page, timeout = 15000) {
  await page.waitForFunction(() => { const panel = document.querySelector('#leaving'), button = document.querySelector('#flight-open'); return (panel && !panel.hidden) || (button && button.offsetParent !== null); }, null, { timeout });
  if (!await page.locator('#leaving').isVisible()) await page.locator('#flight-open').click();
  await page.locator('#leaving [data-action="flee"]').waitFor({ state: 'visible', timeout });
}
/** Choose where to make for: one of the cards, or the list under them. */
export async function choosePlace(page, id) {
  const card = page.locator(`#leaving .leaving-place[data-place="${id}"]`);
  if (await card.count()) await card.click(); else await page.locator('#flight-refuge').selectOption(id);
}
/** The first place shown: the nearest by road. */
export async function chooseNearest(page) {
  const id = await page.locator('#leaving .leaving-place').first().getAttribute('data-place');
  await choosePlace(page, id);
  return id;
}
/** Everything the family is told as it decides: its card, and the panel with it. */
export const leavingWords = async page => (await page.locator('#selection-flight, #leaving').evaluateAll(parts => parts.map(part => part.innerText).join(' '))).replace(/\s+/g, ' ').trim();
