// The teacher's sheet (the study of 2026-12-30, its seventh; docs/TEACHING.md): two printed pages with the plan of the days, what to ask and
// what to listen for, what the films leave out, what is invented, and the state's standards. A page of its own, asked for with the
// Host's key, because it carries answers. It is the same for every class: nothing of a class or a student is on it.
//
// The days are TEACHER.md's own table, the claims HISTORY.md's (named in each row's `claims`), and the standards 19 TAC 113.19(c), adopted 2022,
// read 2026-12-30 (https://law.cornell.edu/regulations/texas/19-Tex-Admin-Code-SS-113-19).

export const PLAN = Object.freeze([
  ['Autumn 1835', '4', '2½', '1½', 'Families arrive, build and plant. The cannon at Gonzales, the taking of Goliad, the siege of Béxar.'],
  ['Winter 1836', '1½', '1', '½', 'A quiet season, then Santa Anna’s army. The Alamo, the Declaration, the burning of Gonzales.'],
  ['Spring 1836', '2½', '1½', '1', 'The Runaway Scrape: flee or stay. Goliad, San Jacinto, the way home, and what came next.'],
]);
export const ASK = Object.freeze([
  { ask: 'Why did many people from the United States move to Mexican Texas?', listen: 'Cheap land in large pieces. In return they were to become Mexican citizens and keep its laws.', claims: ['HIST-TEX-1189'] },
  { ask: 'Why was slavery part of the quarrel?', listen: 'Mexico moved to limit it and ended it in 1829, with an exception for Texas. Many settlers had brought enslaved people and meant to keep them.', claims: ['HIST-TEX-1190'] },
  { ask: 'Why would Gonzales not give back the cannon?', listen: 'By October 1835 the settlers no longer trusted the government: Austin had been jailed, states had lost their powers and soldiers were landing.', claims: ['HIST-TEX-1192', 'HIST-TEX-1193'] },
  { ask: 'Was this a war of Texans against Mexicans?', listen: 'Not simply. Tejanos such as Juan Seguín fought for Texas, other Mexican states also rose against Santa Anna, and two Tejanos signed the Declaration.', claims: ['HIST-TEX-1193', 'HIST-TEX-1195'] },
  { ask: 'Why did the fall of the Alamo empty the towns?', listen: 'No army stood between the families and Santa Anna. Both armies burned towns and farms.', claims: ['HIST-TEX-074'] },
  { ask: 'Who gained from this war, and who lost by it?', listen: 'Settlers gained land and a country. Slavery was made safe by law; free Black Texans, many Tejanos and the Cherokee lost rights, land or homes.', claims: ['HIST-TEX-1196', 'HIST-TEX-1197', 'HIST-TEX-1198'] },
]);
export const LEFT_OUT = Object.freeze([
  { name: 'The Fredonian Rebellion, 1826–27', text: 'Haden and Benjamin Edwards rose at Nacogdoches. Austin’s own militia marched with the Mexican army against them.', claims: ['HIST-TEX-1191'] },
  { name: 'The Mier y Terán Report, 1828', text: 'A Mexican general warned that Texas was becoming American and advised more troops, forts and Mexican settlers. The Law of April 6, 1830 followed.', claims: ['HIST-TEX-1191'] },
  { name: 'The Turtle Bayou Resolutions, 1832', text: 'After an officer jailed William Travis at Anahuac, settlers declared for Mexico’s constitution of 1824, and not for independence.', claims: ['HIST-TEX-1192'] },
  { name: 'Work contracts', text: 'When Mexico limited slavery, some colonists made enslaved people sign contracts as “servants”, some for ninety-nine years.', claims: ['HIST-TEX-1190'] },
]);
/** 19 TAC 113.19(c), Grade 7, by the rule's own letters; in our own short words. */
export const STANDARDS = Object.freeze([
  ['1A, 1B', 'The Revolution and Republic as an era; the meaning of 1836 and 1845.'],
  ['2E, 2F', 'Why and how Texas was settled under Mexico.'],
  ['3A', 'The chain of events that led to the Revolution. The game leaves out three of them: see above.'],
  ['3B', 'Childress, Zavala, Fannin, Houston, Santa Anna, Seguín and Travis.'],
  ['3C', 'Gonzales, the Alamo and Travis’s letter, the Convention of 1836, Goliad and San Jacinto.'],
  ['4A–4C', 'An opening only: slavery and Chief Bowles in the Republic, annexation, the U.S.–Mexican War.'],
  ['9A', 'How families changed the land, and how rivers, mud and distance shaped their choices.'],
  ['20A, 20D', 'Travis’s letter as a primary source; points of view.'],
]);

const escape = text => String(text).replace(/[&<>"']/g, one => `&#${one.charCodeAt(0)};`);
const list = rows => `<ul>${rows.map(row => `<li>${row}</li>`).join('')}</ul>`;

export function teacherSheet() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Texas Revolution: the teacher’s sheet</title><link rel="stylesheet" href="/class-report.css"></head><body class="teacher-sheet">
<nav><span>Two pages, with answers. Keep it off the projector.</span><button type="button" id="print">Print</button></nav>
<header><h1>Texas Revolution: the teacher’s sheet</h1><p>Each student runs one invented family through the real war, from September 1835 to April 1836.</p></header>
<h2>The days</h2>
<table><thead><tr><th>Season</th><th>8 days</th><th>5 days</th><th>3 days</th><th>What happens</th></tr></thead><tbody>${PLAN.map(([season, ...rest]) => `<tr><th>${season}</th>${rest.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>
<p>Count about 40 minutes of play a day. The first day also needs about 15 minutes for joining and making a family.</p>
<h2>A class day</h2>
<ol><li><b>Open the class.</b> “Previously” tells everybody where they stopped. Press <b>Resume</b>.</li><li><b>Play.</b> The game runs itself. Walk the room and ask “What is your family deciding?”</li><li><b>With five minutes left,</b> press <b>Question and report</b> and choose one question. Every student writes an answer. Then press <b>Stop for today</b>.</li><li><b>Afterwards,</b> with the projector off, open the <b>Class report</b> to read and print what they wrote.</li></ol>
<h2>What to know before you begin</h2>
${list(['The first two seasons end with coin and land. The winner is named only at the end of the spring.', 'People can die, and families can starve or be taken prisoner. Tell the class so before Day 1.', 'Every tip and message has a <b>Read aloud</b> button. Bring headphones if you can.', '<b>Auto</b> does everyday jobs but never saves a family, and it turns itself off on the road east.', 'A student who is away is played for until they come back.', 'Play “How we got here” from your page before Start. It takes under two minutes.'])}
<h2>What is made up, and what is real</h2>
${list(['<b>Made up:</b> the families, their neighbors, their riders, and who burned which farm.', '<b>Real:</b> the places, the battles and their dates, the famous people, the order to flee, the weather’s mud and flooded rivers, and Travis’s letter word for word.', 'The final number is only a game score. It does not say which choice was right.'])}
<section class="page"><h2>What to ask, and what to listen for</h2>
<dl>${ASK.map(one => `<dt>${escape(one.ask)}</dt><dd>${escape(one.listen)}</dd>`).join('')}</dl>
<h2>What the films leave out</h2>
${list(LEFT_OUT.map(one => `<b>${escape(one.name)}.</b> ${escape(one.text)}`))}
<h2>State standards, Grade 7 (19 TAC §113.19(c))</h2>
<table class="standards"><tbody>${STANDARDS.map(([code, text]) => `<tr><th>${code}</th><td>${escape(text)}</td></tr>`).join('')}</tbody></table></section>
<footer>Every date and event is sourced in HISTORY.md, in the game’s folder.</footer><script src="/class-report.js"></script></body></html>`;
}
