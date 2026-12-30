
// Theme toggler with localStorage persistence
const themeToggle = document.getElementById('themeToggle');
const htmlEl = document.documentElement;

const isHomeRoot = htmlEl.classList.contains('home-root');
const isPubRoot = htmlEl.classList.contains('pub-root');
const savedTheme = localStorage.getItem('theme') || ((isHomeRoot || isPubRoot) ? 'dark' : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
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

// =========================================================================
// Shared Interior Publication JS (Phase One — §10 Reference Implementation)
// =========================================================================
if (document.body.classList.contains('pub-article')) {
  // Backdrop & close button for responsive series rail drawer
  const pubBackdrop = document.querySelector('[data-pub-backdrop]');
  const pubRailClose = document.querySelector('[data-pub-rail-close]');
  const syncDrawerBackdrop = () => {
    if (pubBackdrop && sidebar) pubBackdrop.classList.toggle('open', sidebar.classList.contains('open'));
  };
  if (mobileMenuBtn && sidebar) {
    mobileMenuBtn.addEventListener('click', () => window.requestAnimationFrame(syncDrawerBackdrop));
  }
  if (pubBackdrop && sidebar) {
    pubBackdrop.addEventListener('click', () => {
      sidebar.classList.remove('open');
      if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
      syncDrawerBackdrop();
    });
  }
  if (pubRailClose && sidebar) {
    pubRailClose.addEventListener('click', () => {
      sidebar.classList.remove('open');
      if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
      syncDrawerBackdrop();
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('[data-pub-menu][open]').forEach(d => { d.open = false; });
      syncDrawerBackdrop();
    }
  });

  // Exclusive header dropdown menus + aria-expanded sync + click-outside dismissal
  const pubMenus = Array.from(document.querySelectorAll('[data-pub-menu]'));
  const syncMenuAria = menu => {
    const sum = menu.querySelector('summary');
    if (sum) sum.setAttribute('aria-expanded', String(menu.open));
  };
  pubMenus.forEach(menu => {
    syncMenuAria(menu);
    menu.addEventListener('toggle', () => {
      syncMenuAria(menu);
      if (menu.open) {
        pubMenus.forEach(other => {
          if (other !== menu) { other.open = false; syncMenuAria(other); }
        });
      }
    });
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-pub-menu]')) {
      pubMenus.forEach(m => { m.open = false; syncMenuAria(m); });
    }
  });

  // Copy permanent anchor link handler
  document.addEventListener('click', async e => {
    const link = e.target.closest('[data-copy-anchor]');
    if (!link) return;
    e.preventDefault();
    const url = link.getAttribute('data-copy-anchor');
    const href = link.getAttribute('href');
    if (href && history.replaceState) history.replaceState(null, '', href);
    try {
      await copyText(url);
      const prev = link.textContent;
      link.textContent = '✓';
      window.setTimeout(() => { link.textContent = prev; }, 1200);
    } catch {}
  });

  // Right-rail ScrollSpy (deterministic position-based, zero layout shift)
  const tocLinks = Array.from(document.querySelectorAll('[data-pub-toc-target]'));
  if (tocLinks.length) {
    const items = tocLinks
      .map(link => ({ link, id: link.getAttribute('data-pub-toc-target'), el: document.getElementById(link.getAttribute('data-pub-toc-target')) }))
      .filter(it => it.el);
    const updateTocSpy = () => {
      const marker = 150;
      let activeId = items[0].id;
      for (const it of items) {
        if (it.el.getBoundingClientRect().top <= marker) activeId = it.id;
      }
      if ((window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 24)) {
        activeId = items[items.length - 1].id;
      }
      tocLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('data-pub-toc-target') === activeId));
    };
    window.addEventListener('scroll', updateTocSpy, { passive: true });
    window.addEventListener('resize', updateTocSpy, { passive: true });
    updateTocSpy();
  }

  // Interactive Execution Timeline (§10)
  const tlRoot = document.querySelector('[data-pub-timeline]');
  if (tlRoot) {
    const dataEl = tlRoot.querySelector('[data-pub-timeline-data]');
    const steps = dataEl ? JSON.parse(dataEl.textContent || '[]') : [];
    const buttons = Array.from(tlRoot.querySelectorAll('[data-tl-step]'));
    const prevBtn = tlRoot.querySelector('[data-tl-prev]');
    const nextBtn = tlRoot.querySelector('[data-tl-next]');
    const panel = tlRoot.querySelector('#tl-panel');
    const exactEl = tlRoot.querySelector('[data-tl-exact-time]');
    const badgeEl = tlRoot.querySelector('[data-tl-ts-badge]');
    const headEl = tlRoot.querySelector('[data-tl-heading]');
    const sumEl = tlRoot.querySelector('[data-tl-summary]');
    const errBox = tlRoot.querySelector('[data-tl-error]');
    const errTxt = tlRoot.querySelector('[data-tl-error-text]');
    const copyLinkBtn = tlRoot.querySelector('[data-tl-copy-link]');
    const recordsEl = tlRoot.querySelector('[data-tl-records]');
    const toneClass = t => ({ green: 'is-green', amber: 'is-amber', red: 'is-red', blue: 'is-blue', neutral: 'is-neutral' }[t] || 'is-neutral');

    let currentNum = Number(tlRoot.getAttribute('data-initial-step') || 7);

    const renderStep = (num, { moveFocus = false, updateHash = false } = {}) => {
      const idx = steps.findIndex(s => s.num === num);
      if (idx < 0) return;
      const step = steps[idx];
      currentNum = step.num;

      buttons.forEach(btn => {
        const active = Number(btn.getAttribute('data-tl-step')) === step.num;
        btn.classList.toggle('is-selected', active);
        btn.setAttribute('aria-selected', String(active));
        btn.tabIndex = active ? 0 : -1;
        if (active && moveFocus) btn.focus();
      });

      if (panel) panel.setAttribute('aria-labelledby', 'tl-step-' + step.num);
      if (exactEl) exactEl.textContent = step.exactTime;
      if (badgeEl) {
        const unrec = step.timestampKind === 'unrecorded';
        badgeEl.textContent = unrec ? 'NO INDEPENDENT TIMESTAMP' : 'RECORDED TIMESTAMP';
        badgeEl.classList.toggle('is-unrecorded', unrec);
      }
      if (headEl) headEl.textContent = 'Step ' + String(step.num).padStart(2, '0') + ' · ' + step.label;
      if (sumEl) sumEl.textContent = step.summary;
      if (errBox && errTxt) {
        if (step.errorBanner) {
          errBox.hidden = false;
          errTxt.textContent = step.errorBanner;
        } else {
          errBox.hidden = true;
          errTxt.textContent = '';
        }
      }
      if (copyLinkBtn) {
        copyLinkBtn.setAttribute('data-copy', window.location.origin + window.location.pathname + '#tl-step-' + step.num);
      }

      ['destination', 'worker', 'operation', 'responsibility', 'recovery'].forEach(k => {
        const box = tlRoot.querySelector('[data-tl-dim="' + k + '"]');
        const d = step.dims && step.dims[k];
        if (!box || !d) return;
        box.classList.remove('is-green', 'is-amber', 'is-red', 'is-blue', 'is-neutral');
        box.classList.add(toneClass(d.tone));
        const st = box.querySelector('[data-tl-dim-status]');
        const dt = box.querySelector('[data-tl-dim-detail]');
        const bs = box.querySelector('[data-tl-dim-basis]');
        if (st) st.textContent = d.status;
        if (dt) dt.textContent = d.detail;
        if (bs) bs.textContent = d.basis;
      });

      if (recordsEl) {
        recordsEl.innerHTML = '';
        (step.records || []).forEach(r => {
          const row = document.createElement('div');
          row.className = 'pub-tl-record-item';
          const key = document.createElement('span');
          key.className = 'pub-tl-record-key';
          key.textContent = r.label;
          const val = document.createElement('code');
          val.className = 'pub-tl-record-val';
          val.textContent = r.value;
          row.append(key, val);
          if (r.time) {
            const tm = document.createElement('span');
            tm.className = 'pub-tl-record-time';
            tm.textContent = r.time;
            row.append(tm);
          }
          recordsEl.appendChild(row);
        });
      }

      if (prevBtn) prevBtn.disabled = idx === 0;
      if (nextBtn) nextBtn.disabled = idx === steps.length - 1;
      if (updateHash && history.replaceState) history.replaceState(null, '', '#tl-step-' + step.num);
    };

    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => renderStep(Number(btn.getAttribute('data-tl-step')), { updateHash: true }));
      btn.addEventListener('keydown', e => {
        let targetIdx = null;
        if (e.key === 'ArrowRight') targetIdx = (idx + 1) % buttons.length;
        else if (e.key === 'ArrowLeft') targetIdx = (idx - 1 + buttons.length) % buttons.length;
        else if (e.key === 'Home') targetIdx = 0;
        else if (e.key === 'End') targetIdx = buttons.length - 1;
        if (targetIdx !== null) {
          e.preventDefault();
          renderStep(Number(buttons[targetIdx].getAttribute('data-tl-step')), { moveFocus: true, updateHash: true });
        }
      });
    });
    if (prevBtn) prevBtn.addEventListener('click', () => renderStep(Math.max(1, currentNum - 1), { updateHash: true }));
    if (nextBtn) nextBtn.addEventListener('click', () => renderStep(Math.min(steps.length, currentNum + 1), { updateHash: true }));

    const jump558 = tlRoot.querySelector('[data-tl-jump-558]');
    if (jump558) {
      jump558.addEventListener('click', () => {
        const det = document.getElementById('tl-558pm');
        if (det) det.open = true;
      });
    }

    const syncTimelineFromHash = () => {
      const m = (window.location.hash || '').match(/^#tl-step-(d+)$/);
      if (m) renderStep(Number(m[1]));
      if (window.location.hash === '#tl-558pm') {
        const det = document.getElementById('tl-558pm');
        if (det) det.open = true;
      }
    };
    window.addEventListener('hashchange', syncTimelineFromHash);
    renderStep(currentNum);
    syncTimelineFromHash();
  }

  // Interactive Operation Identity Graph Inspector (§10)
  const idRoot = document.querySelector('[data-pub-identity]');
  if (idRoot) {
    const idDataEl = idRoot.querySelector('[data-pub-identity-data]');
    const nodes = idDataEl ? JSON.parse(idDataEl.textContent || '[]') : [];
    const nodeEls = Array.from(idRoot.querySelectorAll('[data-id-node]'));
    const grpEl = idRoot.querySelector('[data-id-group]');
    const ttlEl = idRoot.querySelector('[data-id-title]');
    const crpEl = idRoot.querySelector('[data-id-corpus]');
    const dscEl = idRoot.querySelector('[data-id-desc]');
    const keyEl = idRoot.querySelector('[data-id-key]');
    const valEl = idRoot.querySelector('[data-id-val]');
    const cpyEl = idRoot.querySelector('[data-id-copy]');

    const selectNode = id => {
      const n = nodes.find(x => x.id === id);
      if (!n) return;
      nodeEls.forEach(el => el.classList.toggle('is-selected', el.getAttribute('data-id-node') === id));
      if (grpEl) grpEl.textContent = n.group;
      if (ttlEl) ttlEl.textContent = n.title;
      if (crpEl) crpEl.textContent = n.corpus;
      if (dscEl) dscEl.textContent = n.desc;
      if (keyEl) keyEl.textContent = n.field;
      if (valEl) valEl.textContent = n.value;
      if (cpyEl) cpyEl.setAttribute('data-copy', n.value);
    };
    nodeEls.forEach(el => {
      const id = el.getAttribute('data-id-node');
      el.addEventListener('click', () => selectNode(id));
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectNode(id); }
      });
    });
  }

  // Interactive JSON Evidence Inspector (§10)
  const jsonRoot = document.querySelector('[data-pub-json-inspector]');
  if (jsonRoot) {
    const tabs = Array.from(jsonRoot.querySelectorAll('[data-json-mode]'));
    const panels = Array.from(jsonRoot.querySelectorAll('[data-json-panel]'));
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const mode = tab.getAttribute('data-json-mode');
        tabs.forEach(t => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', String(on));
        });
        panels.forEach(p => { p.hidden = p.getAttribute('data-json-panel') !== mode; });
      });
    });
  }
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
