// A student's display name as typed at a door: spaces run together, forty characters, and nothing that cannot be seen. A name of
// zero-width letters joined and stood blank on the Host's page, and one with a right-to-left mark turned the line round (the study,
// 2026-12-30). Every kind of invisible character goes (\p{C}); accents, apostrophes and every alphabet stay.
export const visibleName = input => (typeof input === 'string' ? input.normalize('NFC').replace(/\s+/g, ' ').replace(/[\p{C}\u115F\u1160\u3164\uFFA0]/gu, '').trim().slice(0, 40).trim() : '');
