// Rename or remove a student, on the Host's page (2026-12-28, the game review): a name typed at the join goes straight onto the
// projector, and until now the only cure was a new class. Draws what the server sends (`presence.students`, a family's id to its
// student's name) and sends two Host commands, `rename-student` and `remove-student`; it decides nothing.

/** What Remove does, said before it is done: in the lobby the seat is dealt again, after Start the computer carries on. */
export const removeWords = (name, status) => status === 'lobby'
  ? `Press again to remove ${name}. The family they made goes too, and the seat is free.`
  : `Press again to remove ${name}. The computer plays the family until another student joins it.`;

export function mountStudentPanel({ $, command, element }) {
  let key = '', status = 'lobby';
  const say = words => { $('#student-note').textContent = words; };
  const chosen = () => $('#student-pick').selectedOptions[0];
  const calm = () => { const button = $('#student-remove'); clearTimeout(Number(button.dataset.timer)); button.dataset.confirming = 'false'; button.textContent = 'Remove'; };
  $('#student-pick').addEventListener('change', () => { $('#student-name').value = chosen()?.dataset.name || ''; calm(); say(''); });
  const send = async (action, extra, done) => {
    try { await command(action, extra); say(done); } catch (error) { say(error.message); }
  };
  $('#student-rename').addEventListener('click', () => {
    const name = $('#student-name').value.trim(), was = chosen()?.dataset.name;
    if (!was) return;
    calm();
    send('rename-student', { householdId: chosen().value, name }, `${was} is ${name} now.`);
  });
  $('#student-remove').addEventListener('click', event => {
    const button = event.currentTarget, was = chosen()?.dataset.name;
    if (!was) return;
    // A second press within six seconds, as every other thing on this page that cannot be undone (public/class-panel.js).
    if (button.dataset.confirming !== 'true') {
      button.dataset.confirming = 'true'; button.textContent = 'Press again'; say(removeWords(was, status));
      button.dataset.timer = String(setTimeout(() => { calm(); say(''); }, 6000));
      return;
    }
    calm();
    send('remove-student', { householdId: chosen().value }, `${was} was removed. They can join again with the class code.`);
  });
  return function render(snapshot) {
    const students = Object.entries(snapshot.presence?.students || {}).filter(([, name]) => name).sort((a, b) => a[1].localeCompare(b[1]));
    status = snapshot.world?.status;
    $('#student-row').hidden = !students.length;
    const next = JSON.stringify(students);
    if (next === key) return;
    key = next;
    const pick = $('#student-pick'), was = pick.value;
    pick.replaceChildren(...students.map(([id, name]) => { const option = element('option', name); option.value = id; option.dataset.name = name; return option; }));
    if (students.some(([id]) => id === was)) pick.value = was;
    // Never under the teacher's typing: only when the box is not in use.
    if (document.activeElement !== $('#student-name')) $('#student-name').value = chosen()?.dataset.name || '';
  };
}
