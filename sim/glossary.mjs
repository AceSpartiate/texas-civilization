// Words a sixth or seventh grader may not know, said in one plain line each, with the Spanish (2026-12-28, the game review;
// docs/TEACHING.md §5). The page underlines them where they stand and opens the line on a tap (public/glossary.js); the journal
// lists them all. The meaning is the one the game uses the word in. `also` are the other forms looked for.

const word = (id, name, spanish, means, also = []) => Object.freeze({ id, name, spanish, means, also: Object.freeze(also) });
export const GLOSSARY = Object.freeze([
  word('alcalde', 'alcalde', 'alcalde', 'The mayor and judge of a Mexican town.', ['alcaldes']),
  word('artillery', 'artillery', 'artillería', 'Cannons, and the soldiers who fire them.'),
  word('ayuntamiento', 'ayuntamiento', 'ayuntamiento', 'The town council in Mexican Texas.'),
  word('besieged', 'siege', 'sitio', 'When an army surrounds a place so nobody can get in or out.', ['besieged', 'siege of', 'sieges']),
  word('bluff', 'bluff', 'risco', 'A high, steep bank beside a river.', ['bluffs']),
  word('carreta', 'carreta', 'carreta', 'A Mexican cart with two big wooden wheels.', ['carretas']),
  word('cavalry', 'cavalry', 'caballería', 'Soldiers who fight on horseback.'),
  word('colony', 'colony', 'colonia', 'Land where settlers were given permission to live.', ['colonies']),
  word('constitution', 'constitution', 'constitución', 'The written rules for how a country is governed.'),
  word('convention', 'convention', 'convención', 'A big meeting where people chosen by their towns decide something together.'),
  word('courier', 'courier', 'mensajero', 'A rider who carries messages.', ['couriers']),
  word('dragoon', 'dragoons', 'dragones', 'Soldiers who ride horses and can also fight on foot.', ['dragoon']),
  word('empresario', 'empresario', 'empresario', 'A person Mexico allowed to bring settlers and give out land.', ['empresarios']),
  word('enlist', 'enlist', 'alistarse', 'To sign up as a soldier.', ['enlists', 'enlisted', 'enlisting']),
  word('garrison', 'garrison', 'guarnición', 'The soldiers who live in a fort and guard it.'),
  word('independence', 'independence', 'independencia', 'Freedom to be your own country.'),
  word('infantry', 'infantry', 'infantería', 'Soldiers who fight on foot.'),
  word('jacal', 'jacal', 'jacal', 'A small house of upright poles and mud, with a grass roof.', ['jacales']),
  word('labor', 'labor of land', 'labor', 'A measure of farm land: about 177 acres.', ['labors of land']),
  word('lancer', 'lancers', 'lanceros', 'Horse soldiers who carry long spears called lances.', ['lancer']),
  word('league', 'league', 'legua', 'A measure of land: about 4,428 acres.', ['leagues']),
  word('massacre', 'massacre', 'masacre', 'The killing of many people who cannot fight back.'),
  word('militia', 'militia', 'milicia', 'Ordinary people who take up arms to defend their town.'),
  word('mission', 'mission', 'misión', 'A church settlement built by Spanish priests.', ['missions']),
  word('norther', 'norther', 'norte', 'A cold, hard wind that blows in from the north very fast.', ['northers']),
  word('presidio', 'presidio', 'presidio', 'A Spanish or Mexican fort.'),
  word('real', 'reales', 'reales', 'Mexican silver coins. Eight reales made one peso, worth about a dollar.', ['real']),
  word('refuge', 'refuge', 'refugio', 'A safe place to run to.'),
  word('retreat', 'retreat', 'retirada', 'To move back, away from the enemy.', ['retreats', 'retreating', 'retreated']),
  word('scrape', 'Runaway Scrape', 'la gran huida', 'When Texas families fled east from the Mexican army in the spring of 1836.', ['the Scrape']),
  word('surrender', 'surrender', 'rendirse', 'To stop fighting and give yourself up.', ['surrenders', 'surrendered']),
  word('tejano', 'Tejano', 'tejano', 'A Mexican Texan: somebody of Mexican family whose home is Texas.', ['Tejanos', 'Tejana', 'Tejanas']),
  word('volunteer', 'volunteers', 'voluntarios', 'People who offer to fight without being made to.', ['volunteer']),
].sort((a, b) => a.name.localeCompare(b.name, 'en')));

/** Every form looked for, longest first, so "Runaway Scrape" is found before a shorter word inside it. */
const FORMS = GLOSSARY.flatMap(one => [one.name, ...one.also].map(form => ({ form: form.toLowerCase(), id: one.id }))).sort((a, b) => b.form.length - a.form.length);
const letters = '\\p{L}\\p{M}\\p{N}';
// "real" is only ever the coin after a number: "a real fight" is not money.
const pattern = FORMS.map(one => (one.form === 'real' ? `(?<=\\b\\d+ )real` : one.form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('|');
const FINDER = new RegExp(`(?<![${letters}])(?:${pattern})(?![${letters}])`, 'giu');
const BY_FORM = new Map(FORMS.map(one => [one.form, one.id]));

/** Where the glossary's words stand in a text: `[{ id, start, end }]`, each word once, at its first place. */
export function wordsIn(text) {
  const out = [], seen = new Set();
  for (const match of String(text ?? '').matchAll(FINDER)) {
    const id = BY_FORM.get(match[0].toLowerCase());
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, start: match.index, end: match.index + match[0].length });
  }
  return out;
}
export const glossaryWord = id => GLOSSARY.find(one => one.id === id) || null;
