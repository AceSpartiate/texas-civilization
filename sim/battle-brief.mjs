/**
 * What stands on the screen while a fight goes on: one short sentence or two (2026-12-28, the game review, "Do 1-6 in order"). The
 * whole caption - forty words on average, a hundred and seventy-seven at the end of the Alamo - was drawn over the fight and changed
 * before a class could read it. It is now the card behind "How do we know?", with where the account comes from (docs/BATTLES.md §18).
 *
 * A phase's own words here, or the opening of its caption when that is short enough to stand alone (`briefOf`). Every one says only
 * what its caption says, and a story told later is still called one. tests/battle-brief.test.mjs holds the length and the hedges.
 */
export const BRIEF_WORDS = 21;

const BRIEFS = Object.freeze({
  'agua-dulce/drive': 'Dr. James Grant’s men drive a herd of horses north. They do not know Urrea is ahead of them.',
  'agua-dulce/herd': 'The men come up the road behind the herd. Urrea’s horsemen are hidden in the trees ahead.',
  'agua-dulce/after': 'It is over. Grant is dead. Six men are prisoners, and six got away.',
  'alamo/arrival': 'The bell of San Fernando rings. The Mexican army is in sight. The garrison hurries into the Alamo.',
  'alamo/red-flag': 'A red flag goes up: no mercy. Travis answers it with a cannon shot.',
  'alamo/day-24': 'The Mexican guns fire on the Alamo all day. Travis writes to the people of Texas for help.',
  'alamo/huts': 'Mexican soldiers get into the huts near the walls. The defenders fire on them and set the huts alight.',
  'alamo/day-26': 'A bitter cold wind blows in. The Mexican guns are on three sides now.',
  'alamo/relief': 'Thirty-two men from Gonzales slip through the Mexican lines. They are the only help that ever comes.',
  'alamo/day-3': 'James Bonham rides in with a letter: help is on its way, hold out.',
  'alamo/the-line': 'A story told many years later says Travis drew a line with his sword. Historians doubt it.',
  'alamo/quiet': 'The night is quiet. Outside, the Mexican columns move into place in the dark and wait.',
  'alamo/advance': 'About five o’clock the columns get up and move toward the walls. Nobody speaks.',
  'alamo/alarm': 'Shouts of “¡Viva Santa Anna!” and bugles. The defenders wake and run to the walls.',
  'alamo/repulse': 'The defenders fire from the walls, and the columns halt and come on again. Travis is killed.',
  'alamo/north-wall': 'The Mexican soldiers climb the north wall and come over it. The defenders leave the walls.',
  'alamo/rooms': 'The buildings are fought for room by room. The church is taken last.',
  'alamo/end': 'About sunrise the firing stops. Nearly every defender is dead. Women, children and Joe come out alive.',
  'alamo/burial': 'One defender is buried and not burned: Gregorio Esparza. His brother asked for his body.',
  'bexar-storming/call': 'Half the army is going home. Ben Milam calls for men to go into Béxar with him.',
  'bexar-storming/night-4': 'Night at the mill. The volunteers choose Milam to lead them.',
  'bexar-storming/roll': 'Two in the morning. The roll is called, and about two hundred and ten men answer.',
  'bexar-storming/out': 'Three in the morning, and cold. The men cross the cornfield toward the town in silence.',
  'bexar-storming/feint': 'Five o’clock. A cannon fires on the Alamo to draw the Mexican army’s eyes away from the town.',
  'bexar-storming/entry': 'The men break into two stone houses. Cannon and musket fire sweep the street.',
  'bexar-storming/cannonade': 'Seven o’clock. The Mexican guns open on the two houses. The riflemen fire back through holes in the walls.',
  'bexar-storming/pinned-5': 'The first day in the houses. The people of Béxar lie shut in their homes all around.',
  'bexar-storming/pinned-6': 'December 6. The men take another house. The family inside comes out unhurt.',
  'bexar-storming/pinned-7': 'December 7. The Mexican soldiers have dug a trench toward the Alamo in the night.',
  'bexar-storming/karnes': 'Henry Karnes breaks open the door of the next house with a crowbar.',
  'bexar-storming/milam': 'Half past three. Ben Milam is shot in the yard of the Veramendi house and dies at once.',
  'bexar-storming/night-7': 'Milam is buried quietly in the dark. F. W. Johnson takes command.',
  'bexar-storming/row': 'December 8. The Texians take a row of houses room by room, breaking through the walls between.',
  'bexar-storming/priests-house': 'By moonlight about fifty men climb into the priest’s house on the plaza. Every Mexican gun opens on them.',
  'bexar-storming/night-8': 'The last night. In the dark General Cos draws his men back into the Alamo.',
  'bexar-storming/flag': 'December 9. The guns stop, and a white flag comes out to the plaza.',
  'bexar-storming/truce': 'Seven o’clock. John W. Smith and the parish priest meet the officer with the flag.',
  'bexar-storming/terms': 'Terms are agreed. Cos’s men will leave for the interior of Mexico and keep their muskets.',
  'bexar-storming/marching-out': 'December 14. General Cos’s army marches out of Béxar for the Rio Grande.',
  'coleto/march-out': 'March 19. Colonel Fannin at last marches his men out of Goliad, in a heavy fog.',
  'coleto/caught': 'Mexican cavalry come up fast and cut the column off on the open prairie.',
  'coleto/square': 'The Texians form a hollow square, with cannon at the corners and the carts inside.',
  'coleto/assault-1': 'Urrea attacks from every side at once. The square fires by ranks and beats the attack back.',
  'coleto/small-hours': 'In the dark the Texians dig trenches and pile up carts and dead oxen for a wall.',
  'coleto/before-dawn': 'At first light more than a thousand Mexican soldiers are all around them, with cannon.',
  'coleto/guns': 'The Mexican cannon open fire. With little water and many wounded, Fannin decides they cannot fight on.',
  'coleto/surrender': 'A white flag goes up. Urrea cannot promise how Santa Anna will treat the prisoners.',
  'concepcion/march': 'Bowie and Fannin take about ninety men up the river to find a camp nearer Béxar.',
  'concepcion/fog-lifts': 'About eight o’clock the fog lifts. The Mexican infantry come on with a cannon.',
  'concepcion/burial': 'The army camps at Concepción. Richard Andrews is buried.',
  'goliad-massacre/eve': 'March 26, Goliad. Colonel Portilla has Santa Anna’s order about the prisoners.',
  'goliad-massacre/marched': 'The prisoners are marched out in three groups, each on a different road.',
  'goliad-massacre/volleys': 'Each group is halted, and the guards open fire on the prisoners.',
  'goliad-massacre/inside': 'Inside the presidio, the wounded who could not march are killed.',
  'grass-fight/follow': 'The Texians follow the soldiers toward the town, until the big guns in Béxar fire and they are ordered back.',
  'gonzales/parley': 'The fog lifts. Lieutenant Castañeda and Colonel Moore meet between the lines to talk.',
  'gonzales/contact': 'About three in the morning a dog barks. The Mexican guards fire into the fog.',
  'gonzales/fight': 'The talk is over. The Texians fire the cannon and advance, and the dragoons ride away.',
  'san-jacinto/arrive': 'April 20. Both armies come to the San Jacinto.',
  'san-jacinto/night': 'Night. The Mexican soldiers pile up packs and saddles for a wall across the front of their camp.',
  'san-jacinto/morning': 'April 21. General Cos comes in with about 540 more men, worn out from marching all night.',
  'san-jacinto/waiting': 'The afternoon is quiet in the Mexican camp. A later, disputed story puts Emily West at a picnic with Santa Anna.',
  'san-jacinto/advance': 'The Texian line walks out across the open prairie, with Houston riding in front.',
  'san-jacinto/guns': 'The two cannon called the Twin Sisters open fire on the Mexican camp.',
  'san-jacinto/charge': 'The line runs at the camp, shouting “Remember the Alamo!”',
  'san-jacinto/killing': 'The killing goes on after the fighting is over. Texian officers cannot stop it.',
  'san-jacinto/taken': 'April 22. Searchers bring in a man in common clothes. He is Santa Anna.',
});

/** Where each fight's account comes from, in a student's words, out of its rows in HISTORY.md. Shown under the whole caption. */
export const FIGHT_SOURCES = Object.freeze({
  gonzales: 'the Handbook of Texas and the Texas State Library.',
  concepcion: 'letters written that week by Stephen F. Austin, James Bowie and James Fannin. They do not agree on how many Mexican soldiers were killed.',
  'grass-fight': 'Edward Burleson’s and James Bowie’s reports, and historians since. They do not agree on how many Mexican soldiers were killed.',
  'bexar-storming': 'F. W. Johnson’s report of December 11, 1835, and Samuel Maverick, who was there. Some details come from soldiers’ books written years later.',
  'san-patricio': 'the Handbook of Texas. The accounts do not agree on the date, the numbers, or what became of the prisoners.',
  'agua-dulce': 'the Handbook of Texas and later histories. They do not agree on where along the road it was.',
  alamo: 'Travis’s letters, and what Joe, Susanna Dickinson, Enrique Esparza and Mexican officers told afterwards. They do not agree on everything.',
  coleto: 'the Handbook of Texas, from men on both sides. They do not agree on the terms of the surrender.',
  'goliad-massacre': 'the Handbook of Texas, from men who got away and from Mexican officers.',
  'san-jacinto': 'the Handbook of Texas, from the reports and memories of men who were there.',
});
/** Said under every one: the staging is worked out, not recorded. */
export const STAGING_NOTE = 'Just where each person stood is worked out from these accounts. Nobody wrote it all down.';

const count = text => text.split(/\s+/).length;
/** A caption's sentences, not cut at "Dr." or an initial. */
function sentencesOf(text) {
  const out = [];
  let from = 0;
  for (const match of text.matchAll(/[.?!][”’)]*(?=\s|$)/g)) {
    const end = match.index + match[0].length, last = text.slice(from, end).trim().split(/\s+/).at(-1);
    if (/^(?:Dr|Mr|Mrs|St|Gen|Col|Capt|[A-Z])\.$/.test(last) && end < text.length) continue;
    out.push(text.slice(from, end).trim()); from = end;
  }
  if (text.slice(from).trim()) out.push(text.slice(from).trim());
  return out;
}

/** The short words for a phase of a fight: its own, or the opening of its caption as far as it stays short. */
export function briefOf(fightId, phase) {
  const own = BRIEFS[`${fightId}/${phase.id}`];
  if (own || !phase.caption) return own || '';
  let brief = '';
  for (const sentence of sentencesOf(phase.caption)) {
    const next = brief ? `${brief} ${sentence}` : sentence;
    if (brief && (count(brief) >= 9 || count(next) > BRIEF_WORDS)) break;
    brief = next;
  }
  return brief;
}
export const BRIEF_KEYS = Object.freeze(Object.keys(BRIEFS));
