// The ending's films (owner, 2026-12-30: "We should make curated cutscenes for the various endings too. Could help with your #7 too?";
// docs/FILMS.md): what became of this family, in a few painted shots for its own kind of ending, and then what came next in Texas, the
// same for everybody. It stands between the end of the class and the score, so that the last thing told is the history and not the sum.
//
// The server picks the parts (`endingFilm`), from what is already in the family's own breakdown; the page only plays them. Nothing here is
// world state. A part never says more than is true of every family it is put to: who died, who farmed and where are the breakdown's to say.
// "What came next" says who gained and who lost, and that the family is made up. Every shot of it names its claims (HISTORY.md).

const shot = (id, years, say, shows, claims = []) => Object.freeze({ id, years, say, shows, claims: Object.freeze(claims) });

export const ENDING_PARTS = Object.freeze({
  home: Object.freeze([
    shot('home-house', 'Spring 1836', 'The war is over, and no army burned your farm.', 'A log cabin stands in a green clearing at sunrise.'),
    shot('home-field', 'Spring 1836', 'It is late to plant. You plant anyway, because corn will not wait.', 'Far off, two people plow a field behind an ox.'),
  ]),
  burned: Object.freeze([
    shot('burned-ashes', 'Spring 1836', 'The war is over. Where your farm stood, there are ashes and a chimney.', 'A stone chimney stands alone among burned logs.', ['HIST-TEX-074']),
    shot('burned-raise', 'Spring 1836', 'You sleep in a tent and start again, one log at a time.', 'New log walls go up beside a tent.'),
  ]),
  lost: Object.freeze([
    shot('lost-table', 'Spring 1836', 'Not everyone in your family lived to see this day.', 'An empty chair stands at a table by candlelight.'),
    shot('lost-grave', 'Spring 1836', 'The rest of you carry on the work, and you say their names.', 'A plain wooden marker stands under a live oak at evening.'),
  ]),
  land: Object.freeze([
    shot('land-survey', '1836', 'The new government has promised land to those who served. Some of it is owed to your family.', 'Two surveyors measure a wide prairie with a chain.', ['HIST-TEX-048']),
    shot('land-camp', '1836', 'But much of Texas is not empty land. Native families already live there.', 'Smoke rises from a village by a river at dusk.', ['HIST-TEX-1188']),
  ]),
  nobody: Object.freeze([
    shot('nobody-road', 'Spring 1836', 'The war, the sickness and the road took whole families. Yours was one of them.', 'A wagon stands alone beside a muddy road in the rain.', ['HIST-TEX-071']),
    shot('nobody-path', 'Spring 1836', 'Nobody is left to come home. Grass grows over the path to your land.', 'An overgrown path leads through a broken gate into empty fields.'),
  ]),
  next: Object.freeze([
    shot('next-san-jacinto', 'April 1836', 'Sam Houston’s army wins the war at San Jacinto. Santa Anna is captured the next day.', 'A captured general is brought to Houston, who lies wounded under an oak.', ['HIST-TEX-067']),
    shot('next-republic', '1836', 'Texas becomes its own country, the Republic of Texas. Mexico does not agree that it is gone.', 'A crowd gathers at a plain wooden capitol.', ['HIST-TEX-1199']),
    shot('next-slavery', '1836', 'Not everyone wins freedom. The new laws protect slavery, and free Black people may stay only if Congress says so.', 'An enslaved family looks out from a cabin door toward the cotton field.', ['HIST-TEX-1196']),
    shot('next-tejanos', '1836 to 1842', 'Many Tejanos fought for Texas. Soon newcomers push some of them off their land, and even out of the country.', 'A Tejano family loads an ox cart outside its stone house.', ['HIST-TEX-1198']),
    shot('next-cherokee', '1839', 'In 1839 the army of Texas attacks the Cherokee and drives them from their farms.', 'Cherokee families walk away from their farms with what they can carry.', ['HIST-TEX-1197']),
    shot('next-state', '1845', 'In 1845 Texas joins the United States. The next year, the United States and Mexico are at war.', 'New settlers’ wagons roll past a growing town.', ['HIST-TEX-1199']),
    shot('next-real', '', 'Your family was made up. The war was real, and so were the people who won and lost by it.', 'The sun comes up over a quiet Texas river.'),
  ]),
});
/** Every shot in one list, for the narrator and the cutting room. */
export const ENDING_SHOTS = Object.freeze(Object.values(ENDING_PARTS).flat());
/** Asked of everybody under the film's words, on the student's page and the Host's. */
export const WHO_GAINED = Object.freeze(['Who gained from this war? Who lost by it?', 'Did anybody gain and lose at the same time?']);

/**
 * The parts of this family's film, in order. A class ended before the spring was over (End Game) has no homecoming to tell and is told what
 * came next. `family` is the family's breakdown (sim/ending.mjs `familyEnding`); `dead` how many of it died; `left` whether anybody is.
 */
export function endingFilm({ over, left, dead, burned, land }) {
  if (!over) return ['next'];
  if (!left) return ['nobody', 'next'];
  return [burned ? 'burned' : 'home', ...(dead ? ['lost'] : []), ...(land ? ['land'] : []), 'next'];
}

/** What is made up and what is real, said plainly beside the family's own story. */
export const madeUp = burned => Object.freeze([
  'Your family and what happened to it are made up. The places, the battles, the dates and the famous people are real.',
  ...(burned ? ['Who burned your farm, and on which day, is made up. Both armies really did burn towns and farms that spring.'] : []),
]);
