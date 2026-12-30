const standingForm = document.getElementById('standing-form');
if (standingForm) {
  const contract = JSON.parse(document.getElementById('standing-contract').textContent);
  const renderVerdict = () => {
    const form = new FormData(standingForm);
    const choices = Object.fromEntries(contract.controls.map(control => [control.id, form.get(control.id)]));
    const { outcome, failures } = evaluateStanding(contract, choices);
    const panel = document.getElementById('standing-result');
    panel.replaceChildren();
    panel.dataset.disposition = outcome.badge.toLowerCase();

    const topRow = document.createElement('div');
    topRow.className = 'ox-verdict-top';

    const badge = document.createElement('strong');
    badge.className = 'ox-verdict-badge ' + (outcome.badge === 'ADMISSIBLE' ? 'is-admissible' : 'is-refused');
    badge.textContent = outcome.badge;
    topRow.append(badge);

    const headline = document.createElement('span');
    headline.className = 'ox-verdict-headline';
    headline.textContent = outcome.headline;
    topRow.append(headline);
    panel.append(topRow);

    const summary = document.createElement('p');
    summary.className = 'ox-verdict-summary';
    summary.textContent = outcome.summary;
    panel.append(summary);

    if (failures.length) {
      const list = document.createElement('ul');
      list.className = 'ox-failure-list';
      failures.forEach(f => {
        const li = document.createElement('li');
        const ft = document.createElement('strong');
        ft.textContent = f.option.failureTitle + ': ';
        li.append(ft, document.createTextNode(f.option.failureDetail));
        list.append(li);
      });
      panel.append(list);
    }

    const metaBar = document.createElement('p');
    metaBar.className = 'ox-verdict-meta';
    metaBar.textContent = outcome.destinationNote + ' · ' + outcome.contrastLine;
    panel.append(metaBar);
  };

  standingForm.addEventListener('submit', event => {
    event.preventDefault();
    renderVerdict();
  });

  standingForm.addEventListener('change', () => {
    const panel = document.getElementById('standing-result');
    if (panel && panel.dataset.disposition) {
      renderVerdict();
    }
  });
}
