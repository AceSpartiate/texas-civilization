// "How we got here": six short cards on Texas before October 1835, read before Start (2026-12-28, the game review, "Do 1-6 in order";
// docs/TEACHING.md §1). A class met the war at the cannon with no idea why anybody was angry. The cards say who lived here, why
// settlers came, that slavery was part of it, what Mexico feared, and how the quarrel grew - Mexico's reasons as fairly as the settlers'.
//
// Only words: nothing here is world state, and no family is told any of it as news. Every card names its claims (HISTORY.md).

export const HOW_WE_GOT_HERE = Object.freeze([
  {
    id: 'peoples', years: 'Before 1821', title: 'Many peoples already live here',
    lines: [
      'Texas is home to many Native nations. Comanche riders hold the plains. The Karankawa live along the coast. Cherokee families farm in the east, pushed there from the United States.',
      'Mexican Texans, called Tejanos, have lived in San Antonio de Béxar and Goliad for about a hundred years.',
      'In 1821 Mexico wins its independence from Spain. Texas is now part of Mexico.',
    ],
    ask: 'Whose land was it?', claims: ['HIST-TEX-1188'],
  },
  {
    id: 'settlers', years: '1821 to 1830', title: 'Mexico invites settlers',
    lines: [
      'Mexico wants more people in Texas. It lets Stephen F. Austin and others bring families from the United States.',
      'The land costs far less than land in the United States. In return, settlers agree to become Mexican citizens, obey Mexican law and be Catholic.',
      'Some of that land was already a home. Austin sends armed men to drive the Karankawa away.',
    ],
    ask: 'Why would a family move to another country?', claims: ['HIST-TEX-1189'],
  },
  {
    id: 'slavery', years: '1821 to 1836', title: 'Slavery comes with the cotton',
    lines: [
      'Many settlers want to grow cotton, and some bring enslaved people to do the work. In 1825 about one in four people in Austin’s colony is enslaved.',
      'Mexico moves to end slavery. Some settlers get around the law by making people sign work contracts that last for life.',
      'So when settlers speak of their rights, some of them also mean keeping people enslaved.',
    ],
    ask: 'Who was not free when people talked about freedom?', claims: ['HIST-TEX-1190'],
  },
  {
    id: 'worry', years: '1826 to 1830', title: 'Mexico grows worried',
    lines: [
      'In 1826 settlers near Nacogdoches rebel and call their land Fredonia. Austin and his men side with Mexico, and it ends in weeks.',
      'General Mier y Terán comes to look. He warns that people from the United States now outnumber Mexicans in Texas and pay little attention to its laws.',
      'The Law of April 6, 1830 stops most new settlers from the United States. It sends soldiers and starts a tax on goods.',
    ],
    ask: 'If you led Mexico, what would you do?', claims: ['HIST-TEX-1191', 'HIST-GONZ-024'],
  },
  {
    id: 'anahuac', years: '1832 to 1835', title: 'Settlers ask for change',
    lines: [
      'In 1832 settlers at Anahuac fight over men the army has jailed, William B. Travis among them. At Turtle Bayou they write that they are still loyal to Mexico’s constitution.',
      'Settlers hold meetings and ask for their own state inside Mexico. Austin carries the request to Mexico City.',
      'He is arrested on the way home and held for most of 1834. He comes back in 1835 much angrier.',
    ],
    ask: 'What can people do when a government says no?', claims: ['HIST-TEX-1192'],
  },
  {
    id: 'split', years: '1835', title: 'Mexico splits apart',
    lines: [
      'President Santa Anna and his allies take power away from Mexico’s states. Some states resist. In May his army crushes Zacatecas.',
      'Soldiers under General Cos land in Texas in September. Texans do not agree about what to do. Some want war, some want peace, and many only want to be left alone to farm.',
      'Gonzales has a small cannon, lent by Mexico. Now the army wants it back. Your family’s story begins here.',
    ],
    ask: 'What would your family want?', claims: ['HIST-TEX-1193', 'HIST-GONZ-001'],
  },
].map(card => Object.freeze({ ...card, lines: Object.freeze(card.lines), claims: Object.freeze(card.claims) })));
