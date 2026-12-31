// The film before the last screen (docs/FILMS.md): the proofs that come to read the numbers put it away as a student would, with Skip.
export async function skipEndingFilm(page, { timeout = 8000 } = {}) {
  const film = page.locator('#film');
  if (!await film.waitFor({ state: 'visible', timeout }).then(() => true, () => false)) return false;
  await film.getByRole('button', { name: 'Skip', exact: true }).click();
  await film.waitFor({ state: 'hidden', timeout: 10000 });
  return true;
}
