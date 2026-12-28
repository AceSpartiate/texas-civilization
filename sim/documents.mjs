// Papers of the time a student can open and hear (2026-12-28, the game review; docs/TEACHING.md §4). One so far: Travis's letter.
//
// `lines` are the paper's own words as the Texas State Library transcribes them, its spelling kept; `said` is the same letter for the
// voice, with the short forms written out. Nothing is cut and nothing is added. The letter is of 1836 and in the public domain.
//
// A family can open it only once word of it has reached them (`topic`, sim/directors.mjs `alamo-siege`): it is read off what the
// family has heard, so no student reads it before the rider comes.

export const DOCUMENTS = Object.freeze({
  'travis-letter': Object.freeze({
    id: 'travis-letter', topic: 'alamo-siege', claims: Object.freeze(['HIST-TEX-1194']),
    button: 'Read Travis’s own letter',
    title: 'Travis’s letter from the Alamo',
    head: Object.freeze(['Commandancy of the Alamo', 'Bejar, Fby. 24th 1836', 'To the People of Texas & all Americans in the world']),
    lines: Object.freeze([
      'Fellow citizens & compatriots',
      'I am besieged, by a thousand or more of the Mexicans under Santa Anna. I have sustained a continual Bombardment & cannonade for 24 hours & have not lost a man.',
      'The enemy has demanded a surrender at discretion, otherwise, the garrison are to be put to the sword, if the fort is taken. I have answered the demand with a cannon shot, & our flag still waves proudly from the walls.',
      'I shall never surrender or retreat',
      'Then, I call on you in the name of Liberty, of patriotism & every thing dear to the American character, to come to our aid, with all dispatch.',
      'The enemy is receiving reinforcements daily & will no doubt increase to three or four thousand in four or five days. If this call is neglected, I am determined to sustain myself as long as possible & die like a soldier who never forgets what is due to his own honor & that of his country.',
      'Victory or Death',
    ]),
    signed: 'William Barret Travis, Lt. Col. comdt',
    postscript: 'P.S. The Lord is on our side. When the enemy appeared in sight we had not three bushels of corn. We have since found in deserted houses 80 or 90 bushels & got into the walls 20 or 30 head of Beeves. Travis',
    said: Object.freeze([
      'Commandancy of the Alamo, Béxar, February 24, 1836.',
      'To the People of Texas and all Americans in the world.',
      'Fellow citizens and compatriots.',
      'I am besieged by a thousand or more of the Mexicans under Santa Anna.',
      'I have sustained a continual bombardment and cannonade for twenty-four hours and have not lost a man.',
      'The enemy has demanded a surrender at discretion, otherwise the garrison are to be put to the sword if the fort is taken.',
      'I have answered the demand with a cannon shot, and our flag still waves proudly from the walls.',
      'I shall never surrender or retreat.',
      'Then, I call on you in the name of liberty, of patriotism and every thing dear to the American character, to come to our aid with all dispatch.',
      'The enemy is receiving reinforcements daily and will no doubt increase to three or four thousand in four or five days.',
      'If this call is neglected, I am determined to sustain myself as long as possible and die like a soldier who never forgets what is due to his own honor and that of his country.',
      'Victory or death.',
      'William Barret Travis, Lieutenant Colonel, commanding.',
    ]),
    plain: Object.freeze([
      ['besieged', 'surrounded by an army'],
      ['surrender at discretion', 'give up and take whatever the winner decides'],
      ['put to the sword', 'killed'],
      ['with all dispatch', 'as fast as you can'],
      ['Beeves', 'cattle'],
    ]),
    about: 'Travis wrote this on the second day of the siege. Albert Martin carried it to Gonzales, and riders and printers spread it across Texas and the United States.',
    source: 'The words are from the letter itself, kept at the Texas State Library and Archives.',
  }),
});

/** The papers this family may open: those whose word has reached it. */
export const documentsFor = topics => Object.values(DOCUMENTS).filter(one => topics.includes(one.topic)).map(one => one.id);
