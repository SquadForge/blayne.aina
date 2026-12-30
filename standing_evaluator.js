'use strict';

// Shared by the browser interaction and the publication truth-table gate.
function evaluateStanding(contract, choices) {
  const failures = contract.controls.map(control => {
    const selected = control.options.find(option => option.value === choices[control.id]);
    if (!selected) throw new Error(`Invalid standing choice for ${control.id}`);
    return { id: control.id, option: selected };
  }).filter(entry => !entry.option.matchesPredicate);
  const modified = choices.recordState === 'modified';
  const outcome = failures.length ? (modified ? contract.outcomes.refusedInterveningChange : contract.outcomes.refusedUnchanged) : contract.outcomes.admissible;
  return { outcome, failures };
}
if (typeof module !== 'undefined' && module.exports) module.exports = { evaluateStanding };
