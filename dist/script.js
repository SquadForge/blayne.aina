
// Theme toggler with localStorage persistence
const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

const isHomeRoot = htmlEl.classList.contains('home-root');
const savedTheme = localStorage.getItem('theme') || (isHomeRoot ? 'dark' : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
htmlEl.setAttribute('data-theme', savedTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const currentTheme = htmlEl.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
}

// Mobile sidebar drawer
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const sidebar = document.getElementById('sidebar');

if (mobileMenuBtn && sidebar) {
  const setMenuOpen = (open) => {
    sidebar.classList.toggle('open', open);
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  };

  mobileMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    setMenuOpen(!sidebar.classList.contains('open'));
  });

  document.addEventListener('click', (e) => {
    if (!sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMenuOpen(false);
    }
  });
}

// Reading progress bar
const progressBar = document.getElementById('progressBar');
if (progressBar) {
  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (docHeight > 0) {
      const scrolled = (window.scrollY / docHeight) * 100;
      progressBar.style.width = Math.min(100, Math.max(0, scrolled)) + '%';
    }
  });
}

const caseExplorer = document.querySelector('[data-case-explorer]');
if (caseExplorer) {
  const tabs = Array.from(document.querySelectorAll('.case-tab[data-case]'));
  const panels = Array.from(caseExplorer.querySelectorAll('[data-case-panel]'));
  const activateCase = (key, moveFocus = false) => {
    tabs.forEach(tab => {
      const active = tab.dataset.case === key;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && moveFocus) tab.focus();
    });
    panels.forEach(panel => { panel.hidden = panel.dataset.casePanel !== key; });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateCase(tab.dataset.case));
    tab.addEventListener('keydown', event => {
      let next = null;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        activateCase(tabs[next].dataset.case, true);
      }
    });
  });
  activateCase('c');
}

const copyText = async text => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  area.remove();
};

document.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const original = button.textContent;
  try {
    await copyText(button.dataset.copy);
    button.textContent = 'COPIED';
    button.classList.add('copied');
  } catch {
    button.textContent = 'COPY FAILED';
  }
  window.setTimeout(() => {
    button.textContent = original;
    button.classList.remove('copied');
  }, 1600);
});

const searchDialog = document.getElementById('quickSearchDialog');
const searchButton = document.getElementById('quickSearchBtn');
const searchInput = document.getElementById('quickSearchInput');
const searchClose = document.getElementById('quickSearchClose');
const searchResults = document.getElementById('quickSearchResults');
const searchDataEl = document.getElementById('quickSearchData');
if (searchDialog && searchInput) {
  const ensureSearchHydrated = () => {
    if (!searchResults || searchResults.children.length > 0 || !searchDataEl) return;
    try {
      const items = JSON.parse(searchDataEl.textContent || '[]');
      for (const it of items) {
        const a = document.createElement('a');
        a.href = it.href;
        a.setAttribute('data-search-item', '');
        const strong = document.createElement('strong');
        strong.textContent = it.title;
        const span = document.createElement('span');
        span.textContent = it.sub;
        a.append(strong, span);
        searchResults.appendChild(a);
      }
    } catch {}
  };
  const openSearch = () => {
    ensureSearchHydrated();
    if (typeof searchDialog.showModal === 'function') searchDialog.showModal();
    else searchDialog.setAttribute('open', '');
    searchInput.value = '';
    searchDialog.querySelectorAll('[data-search-item]').forEach(item => { item.hidden = false; });
    searchInput.focus();
  };
  const closeSearch = () => {
    if (typeof searchDialog.close === 'function') searchDialog.close();
    else searchDialog.removeAttribute('open');
  };
  if (searchButton) searchButton.addEventListener('click', openSearch);
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  searchDialog.addEventListener('click', event => {
    if (event.target === searchDialog) closeSearch();
  });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      searchDialog.open ? closeSearch() : openSearch();
    }
  });
  searchInput.addEventListener('input', () => {
    const query = searchInput.value.trim().toLowerCase();
    searchDialog.querySelectorAll('[data-search-item]').forEach(item => {
      item.hidden = query.length > 0 && !item.textContent.toLowerCase().includes(query);
    });
  });
}

document.querySelectorAll('[data-domain]').forEach(button => {
  button.addEventListener('click', () => {
    const domain = button.dataset.domain;
    document.querySelectorAll('[data-domain]').forEach(control => {
      control.classList.toggle('active', control === button);
    });
    document.querySelectorAll('[data-domain-card]').forEach(card => {
      card.classList.toggle('highlight', card.dataset.domainCard === domain);
    });
  });
});

const reviewBlocks = document.querySelectorAll('details.review-subsection');
if (reviewBlocks.length) {
  const openReviewTarget = () => {
    if (!window.location.hash) return;
    reviewBlocks.forEach(block => {
      if (window.location.hash === '#' + block.id) block.open = true;
    });
  };
  openReviewTarget();
  window.addEventListener('hashchange', openReviewTarget);
}

const quickDock = document.querySelector('.quick-dock');
if (quickDock) {
  const updateDock = () => quickDock.classList.toggle('visible', window.scrollY > 320);
  updateDock();
  window.addEventListener('scroll', updateDock, { passive: true });
}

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
