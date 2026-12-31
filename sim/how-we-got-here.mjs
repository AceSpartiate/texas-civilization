// "How we got here": Texas before October 1835, told as a film of a minute and a half before Start (docs/TEACHING.md §1, docs/FILMS.md).
// Until 2026-12-30 it was six cards to read. The owner: "My wife read through it and said that after the excitement of making her family
// she was bored after reading all of that. We should ditch the readings and build a high quality cutscene."
//
// These are the film's shots in order: what the narrator says over each, and what a picture of it shows for somebody who cannot see it.
// The film says who lived here, why settlers came, that slavery was part of it, what Mexico feared, and how the quarrel grew - Mexico's
// reasons as fairly as the settlers'. It is not world state, and no family is told any of it as news. Every shot names its claims (HISTORY.md).

export const HOW_WE_GOT_HERE = Object.freeze([
  { id: 'comanche', years: 'Before 1821', say: 'Long before the war, Texas is home to many peoples. Comanche riders hold the plains.', shows: 'Comanche riders cross the prairie at sunrise.', claims: ['HIST-TEX-1188'] },
  { id: 'karankawa', years: 'Before 1821', say: 'The Karankawa fish along the coast.', shows: 'A Karankawa man fishes with a bow from a canoe.', claims: ['HIST-TEX-1188'] },
  { id: 'cherokee', years: 'Before 1821', say: 'Cherokee families farm in the east, pushed there from the United States.', shows: 'A Cherokee family gathers corn by a log cabin.', claims: ['HIST-TEX-1188'] },
  { id: 'tejanos', years: 'Before 1821', say: 'Mexican Texans, called Tejanos, have lived around San Antonio for about a hundred years.', shows: 'Tejano riders drive cattle on the road from San Antonio.', claims: ['HIST-TEX-1188'] },
  { id: 'independence', years: '1821', say: 'In 1821 Mexico wins its independence from Spain. Texas is part of Mexico.', shows: 'A town plaza celebrates while the church bells ring.', claims: ['HIST-TEX-1188'] },
  { id: 'settlers', years: '1821 to 1830', say: 'Mexico wants more people here, and its land is cheap. Stephen F. Austin brings families from the United States.', shows: 'Settlers’ ox wagons cross a river.', claims: ['HIST-TEX-1189'] },
  { id: 'promise', years: '1821 to 1830', say: 'They promise to become Mexican citizens and to obey Mexican law.', shows: 'A settler signs a paper in front of a Mexican official.', claims: ['HIST-TEX-1189'] },
  { id: 'driven', years: '1821 to 1830', say: 'But some of that land is already a home. Austin sends armed men to drive the Karankawa away.', shows: 'A Karankawa family walks away along the beach while armed men watch.', claims: ['HIST-TEX-1189'] },
  { id: 'cotton', years: '1821 to 1836', say: 'Many settlers grow cotton, and some bring enslaved people to do the work. In 1825 about one in four people in Austin’s colony is enslaved.', shows: 'Enslaved people pick cotton under a gray sky.', claims: ['HIST-TEX-1190'] },
  { id: 'quarters', years: '1821 to 1836', say: 'Mexico moves to end slavery. Some settlers find a way around the law.', shows: 'An enslaved family sits together by a small fire at dusk.', claims: ['HIST-TEX-1190'] },
  { id: 'soldiers', years: '1830', say: 'By 1830, people from the United States outnumber Mexicans in Texas. Mexico stops most new settlers, sends soldiers and starts a tax on goods.', shows: 'Mexican soldiers march up from the bay.', claims: ['HIST-TEX-1191', 'HIST-GONZ-024'] },
  { id: 'austin', years: '1833 to 1835', say: 'Settlers ask for their own state inside Mexico. Austin carries the request to Mexico City, and he is locked up for most of 1834.', shows: 'Stephen F. Austin sits alone in a prison cell.', claims: ['HIST-TEX-1192'] },
  { id: 'santa-anna', years: '1835', say: 'In 1835 President Santa Anna takes power away from Mexico’s states. One of them, Zacatecas, resists. His army crushes it.', shows: 'Santa Anna on a white horse watches his army march on a town.', claims: ['HIST-TEX-1193'] },
  { id: 'debate', years: '1835', say: 'Texans do not agree about what to do. Some want war. Some want peace. Many only want to be left alone to farm.', shows: 'Neighbors argue round a table by lantern light.', claims: ['HIST-TEX-1193'] },
  { id: 'cannon', years: '1835', say: 'Gonzales has a small cannon, lent by Mexico. Now the army wants it back.', shows: 'Settlers stand round a small cannon and look across the river.', claims: ['HIST-GONZ-001'] },
  { id: 'family', years: 'September 1835', say: 'Your family’s story begins here.', shows: 'Your own family, on the road to their land.', claims: [] },
].map(shot => Object.freeze({ ...shot, claims: Object.freeze(shot.claims) })));

/** What the Host's page puts up when the film has ended there, to talk about before Start. */
export const HOW_WE_GOT_HERE_ASK = Object.freeze(['Whose land was it?', 'Who was not free when people talked about freedom?', 'If you led Mexico in 1830, what would you have done?', 'What would your family want?']);
