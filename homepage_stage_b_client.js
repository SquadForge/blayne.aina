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
