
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
  let selectedSearchIdx = -1;
  const visibleSearchItems = () => Array.from(searchDialog.querySelectorAll('[data-search-item]:not([hidden])'));
  const setSearchSelection = idx => {
    const items = visibleSearchItems();
    items.forEach(el => el.classList.remove('is-selected'));
    if (!items.length) { selectedSearchIdx = -1; return; }
    selectedSearchIdx = (idx + items.length) % items.length;
    const active = items[selectedSearchIdx];
    active.classList.add('is-selected');
    active.scrollIntoView({ block: 'nearest' });
  };
  let ignoreSlashOnce = false;
  const openSearch = (fromSlash = false) => {
    ensureSearchHydrated();
    if (typeof searchDialog.showModal === 'function') searchDialog.showModal();
    else searchDialog.setAttribute('open', '');
    searchInput.value = '';
    searchDialog.querySelectorAll('[data-search-item]').forEach(item => {
      item.hidden = false;
      item.classList.remove('is-selected');
    });
    selectedSearchIdx = -1;
    if (fromSlash) {
      ignoreSlashOnce = true;
      setTimeout(() => { ignoreSlashOnce = false; }, 120);
      setTimeout(() => {
        if (searchInput.value === '/') {
          searchInput.value = '';
          searchDialog.querySelectorAll('[data-search-item]').forEach(item => { item.hidden = false; });
        }
      }, 0);
    }
    searchInput.focus();
  };
  const closeSearch = () => {
    if (typeof searchDialog.close === 'function') searchDialog.close();
    else searchDialog.removeAttribute('open');
  };
  if (searchButton) searchButton.addEventListener('click', () => openSearch(false));
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  searchDialog.addEventListener('click', event => {
    if (event.target === searchDialog) closeSearch();
    else if (event.target.closest('[data-search-item]')) closeSearch();
  });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      searchDialog.open ? closeSearch() : openSearch(false);
      return;
    }
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !searchDialog.open) {
      const ae = document.activeElement;
      const tag = ae && ae.tagName ? ae.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ae && ae.isContentEditable)) return;
      event.preventDefault();
      openSearch(true);
    }
  });
  searchInput.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeSearch();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSearchSelection(selectedSearchIdx + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSearchSelection(selectedSearchIdx <= 0 ? visibleSearchItems().length - 1 : selectedSearchIdx - 1);
    } else if (event.key === 'Enter' && selectedSearchIdx >= 0) {
      const items = visibleSearchItems();
      if (items[selectedSearchIdx]) {
        event.preventDefault();
        const href = items[selectedSearchIdx].getAttribute('href');
        closeSearch();
        if (href) window.location.href = href;
      }
    }
  });
  searchInput.addEventListener('input', () => {
    if (ignoreSlashOnce && searchInput.value === '/') {
      ignoreSlashOnce = false;
      searchInput.value = '';
    }
    const query = searchInput.value.trim().toLowerCase();
    searchDialog.querySelectorAll('[data-search-item]').forEach(item => {
      item.hidden = query.length > 0 && !item.textContent.toLowerCase().includes(query);
      item.classList.remove('is-selected');
    });
    selectedSearchIdx = -1;
  });
}

// Keep table-row deep links (e.g. /01-.../#record-p04) cleanly framed below wrapped subpage sticky headers
const frameTargetedTableRow = () => {
  if (!window.location.hash) return;
  const target = document.getElementById(window.location.hash.slice(1));
  const row = target && target.closest ? target.closest('.article-body tr') : null;
  if (row) {
    window.requestAnimationFrame(() => row.scrollIntoView({ block: 'center', behavior: 'auto' }));
  }
};
window.addEventListener('hashchange', frameTargetedTableRow);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', frameTargetedTableRow);
else frameTargetedTableRow();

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

// Persistent Homepage Navigation: reading progress bar, scrollspy, zone jump spy, mobile label, wide-screen TOC rail
(() => {
  const header = document.getElementById('oxSiteHeader');
  if (!header) return;

  const progressFill = document.getElementById('oxProgressFill');
  const mobileSectionLabel = document.getElementById('oxMobileSection');
  const tocRail = document.getElementById('oxTocRail');
  const heroEl = document.getElementById('home-hero');

  const sectionDefs = [
    { id: 'home-hero', label: 'Overview', navHref: '' },
    { id: 'account-484-history', label: 'Experiment', navHref: '#account-484-history' },
    { id: 'why-i-built-this', label: 'Why I Built This', navHref: '' },
    { id: 'series-index', label: 'Architecture', navHref: '#series-index' },
    { id: 'refusal-cases', label: 'Evidence', navHref: '#refusal-cases' },
    { id: 'research-judgment', label: 'Judgment', navHref: '' },
    { id: 'about-blayne', label: 'About Blayne', navHref: '#about-blayne' },
    { id: 'bring-one-boundary', label: 'Engagement', navHref: '#bring-one-boundary' }
  ];

  const desktopLinks = Array.from(document.querySelectorAll('.lab-desktop-nav .ox-nav-link'));
  const tocLinks = Array.from(document.querySelectorAll('#oxTocRail [data-toc-target]'));
  const zoneLinks = Array.from(document.querySelectorAll('.ox-zone-nav [data-zone-target]'));
  const mobileDrawer = document.querySelector('.mobile-nav-drawer');

  // Close mobile drawer automatically after selecting a link
  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', event => {
      if (event.target.closest('a')) mobileDrawer.open = false;
    });
  }

  let activeSectionId = 'home-hero';
  let activeZoneId = '';

  const applyActiveSection = id => {
    if (id === activeSectionId) return;
    activeSectionId = id;
    const def = sectionDefs.find(s => s.id === id);
    if (mobileSectionLabel && def) mobileSectionLabel.textContent = def.label;
    desktopLinks.forEach(link => {
      const match = def && def.navHref && link.getAttribute('href') === def.navHref;
      link.classList.toggle('is-active', Boolean(match));
      if (match) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    tocLinks.forEach(link => {
      const match = link.dataset.tocTarget === id;
      link.classList.toggle('is-active', match);
      if (match) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  const applyActiveZone = zoneId => {
    if (zoneId === activeZoneId) return;
    activeZoneId = zoneId;
    zoneLinks.forEach(link => {
      const match = link.dataset.zoneTarget === zoneId;
      link.classList.toggle('is-active', match);
      if (match) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  // Thin 2px emerald reading-progress bar + subtle header elevation + wide-screen TOC reveal
  const sectionEls = sectionDefs.map(s => ({ id: s.id, el: document.getElementById(s.id) })).filter(x => x.el);
  const zoneEls = zoneLinks.map(l => ({ id: l.dataset.zoneTarget, el: document.getElementById('zone-sec-' + l.dataset.zoneTarget) })).filter(x => x.el);

  let ticking = false;
  const updateScrollUI = () => {
    ticking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
    if (progressFill) progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    header.classList.toggle('is-scrolled', scrollTop > 24);

    if (tocRail && heroEl) {
      const pastHero = scrollTop > Math.max(360, heroEl.offsetHeight - 80);
      tocRail.hidden = !pastHero;
      tocRail.classList.toggle('is-visible', pastHero);
    }

    // Fallback scrollspy check for exact scroll position (zero history entries)
    const probeY = scrollTop + Math.min(260, window.innerHeight * 0.3);
    let current = sectionDefs[0].id;
    for (const s of sectionEls) {
      if (s.el.getBoundingClientRect().top + scrollTop <= probeY) current = s.id;
    }
    applyActiveSection(current);

    let currentZone = '';
    for (const z of zoneEls) {
      if (z.el.getBoundingClientRect().top + scrollTop <= probeY + 40) currentZone = z.id;
    }
    applyActiveZone(currentZone);
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('hashchange', () => {
    const hashId = window.location.hash.replace(/^#/, '');
    if (hashId && sectionDefs.some(s => s.id === hashId)) applyActiveSection(hashId);
    window.requestAnimationFrame(updateScrollUI);
  });

  // IntersectionObserver complements scroll checks on smooth anchor jumps
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) applyActiveSection(visible[0].target.id);
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
    sectionEls.forEach(s => observer.observe(s.el));
  }

  updateScrollUI();
})();
