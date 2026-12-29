const standingForm = document.getElementById('standing-form');
if (standingForm) {
  const contract = JSON.parse(document.getElementById('standing-contract').textContent);
  standingForm.addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(standingForm);
    const failures = contract.controls.map(control => control.options.find(option => option.value === form.get(control.id))).filter(option => option && !option.matchesPredicate);
    const modified = form.get('recordState') === 'modified';
    const outcome = failures.length ? (modified ? contract.outcomes.refusedInterveningChange : contract.outcomes.refusedUnchanged) : contract.outcomes.admissible;
    const panel = document.getElementById('standing-result');
    panel.replaceChildren();
    const heading = document.createElement('strong'); heading.textContent = outcome.badge; panel.append(heading);
    const text = document.createElement('p'); text.textContent = outcome.headline + ' ' + outcome.summary; panel.append(text);
    if (failures.length) { const list = document.createElement('ul'); failures.forEach(f => { const li=document.createElement('li'); li.textContent=f.failureTitle + ': ' + f.failureDetail; list.append(li); }); panel.append(list); }
    const note = document.createElement('p'); note.textContent = outcome.destinationNote + ' ' + outcome.contrastLine; panel.append(note);
  });
}
