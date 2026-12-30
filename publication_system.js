'use strict';

/**
 * Shared S-Tier Interior Publication Design System (Phase One)
 * Reusable layout chrome, navigation rails, author card, and machine-readable
 * resource disclosure shared by §10 and ready for §01–§09 and interior pages.
 */

const esc = value => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

// Short human-facing navigation titles alongside canonical slugs and full titles.
const SERIES_NAV_ITEMS = [
  { num: '01', slug: '01-an-ai-output-is-not-an-act', label: 'An AI Output Is Not an Act', canonical: 'An AI Output Is Not an Act' },
  { num: '02', slug: '02-zero-trust-document-ingestion-and-server-cut-evidence', label: 'What the Machine Read', canonical: 'Zero-Trust Document Ingestion and Server-Cut Evidence' },
  { num: '03', slug: '03-eisa-four-gate-verdict-machine-and-entity-resolution', label: 'Evaluating the Proposal', canonical: 'EISA Four-Gate Verdict Machine and Entity Resolution' },
  { num: '04', slug: '04-the-room-why-git-and-chat-are-not-coordination-planes', label: 'The Room', canonical: 'The Room: Why Git and Chat Are Not Coordination Planes' },
  { num: '05', slug: '05-expiry-is-not-fencing-typed-leases-and-kernel-write-exclusion', label: 'Expiry Is Not Fencing', canonical: 'Expiry Is Not Fencing: Typed Leases and Kernel Write Exclusion' },
  { num: '06', slug: '06-rollback-is-not-erasure-dual-tier-vaults-and-ungated-quarantine', label: 'Rollback Is Not Erasure', canonical: 'Rollback Is Not Erasure: Dual-Tier Vaults and Ungated Quarantine' },
  { num: '07', slug: '07-defeating-approval-laundering-act-pinning-and-successor-grants', label: 'Defeating Approval Laundering', canonical: 'Defeating Approval Laundering: Act Pinning and Successor Grants' },
  { num: '08', slug: '08-sovereign-kill-switch-break-glass-epochs-and-conformance-gate', label: 'Stopping the System', canonical: 'The Sovereign Kill Switch: Break-Glass Epochs and Conformance Gate' },
  { num: '09', slug: '09-bring-one-real-boundary-work-with-blayne', label: 'Independent Challenge', canonical: 'Bring One Real Boundary: Peer Review & R&D Evaluation' },
  { num: '10', slug: '10-the-write-landed-the-call-failed', label: 'The Write Landed', canonical: 'The Write Landed. The Call Failed.' }
];

function renderInteriorHeader({ currentSlug = '', sectionLabel = '' } = {}) {
  const activeItem = SERIES_NAV_ITEMS.find(item => item.slug === currentSlug);
  const currentBadge = sectionLabel || (activeItem ? `§${activeItem.num} · ${activeItem.label}` : 'Publication');
  const isArchActive = Boolean(activeItem && activeItem.num !== '10' && activeItem.num !== '09');
  const isEvidenceActive = activeItem?.num === '10' || ['claims', 'refusal-proof'].includes(currentSlug);
  const isResearchActive = activeItem?.num === '09' || ['research-assurance', 'semantic-switch-proof', 'sitemap'].includes(currentSlug);

  return `<header class="pub-header" id="pubSiteHeader">
  <div class="pub-header-inner">
    <a class="pub-brand" href="/">
      <span class="pub-brand-row"><span class="pub-led" aria-hidden="true"></span><strong>BLAYNE AINA</strong></span>
      <span class="pub-brand-sub">Independent Systems Architecture</span>
    </a>
    <span class="pub-mobile-crumb" aria-hidden="true">${esc(currentBadge)}</span>
    <nav class="pub-desktop-nav" aria-label="Primary site navigation">
      <details class="pub-nav-menu" data-pub-menu>
        <summary class="pub-nav-trigger${isArchActive ? ' is-current' : ''}" aria-expanded="false">Architecture <span class="pub-caret" aria-hidden="true">▾</span></summary>
        <div class="pub-menu-panel pub-menu-panel-wide" role="menu">
          <div class="pub-menu-group">
            <span class="pub-menu-heading">Overview &amp; Directories</span>
            <a role="menuitem" href="/"><strong>Homepage Overview</strong><span>The thesis, Standing Gate &amp; Account 484</span></a>
            <a role="menuitem" href="/articles/"><strong>All 10 Articles</strong><span>Browse the complete series directory</span></a>
            <a role="menuitem" href="/ai-brief/"><strong>Master Technical Brief</strong><span>Single-page synthesis across §01–§10</span></a>
          </div>
          <div class="pub-menu-group pub-menu-series">
            <span class="pub-menu-heading">Ten-Part Series</span>
            <div class="pub-menu-series-grid">
              ${SERIES_NAV_ITEMS.map(it => `<a role="menuitem" href="/${it.slug}/" class="${it.slug === currentSlug ? 'is-active' : ''}" title="${esc(it.canonical)}"><span class="pub-menu-num">${it.num}</span><span>${esc(it.label)}</span></a>`).join('')}
            </div>
          </div>
        </div>
      </details>
      <details class="pub-nav-menu" data-pub-menu>
        <summary class="pub-nav-trigger${isEvidenceActive ? ' is-current' : ''}" aria-expanded="false">Evidence <span class="pub-caret" aria-hidden="true">▾</span></summary>
        <div class="pub-menu-panel" role="menu">
          <a role="menuitem" href="/#account-484-history"><strong>Account 484 Experiment</strong><span>Oct 6 vs. Oct 13 state &amp; history comparison</span></a>
          <a role="menuitem" href="/10-the-write-landed-the-call-failed/" class="${currentSlug === '10-the-write-landed-the-call-failed' ? 'is-active' : ''}"><strong>§10 Recorded Case</strong><span>Post-commit error &amp; original-session recovery</span></a>
          <a role="menuitem" href="/claims/"><strong>Claim Registry</strong><span>Registered propositions &amp; limits</span></a>
          <a role="menuitem" href="/refusal-proof/"><strong>Refusal Proof Pack</strong><span>Offline verifier &amp; preserved fixtures</span></a>
          <a role="menuitem" href="/#research-judgment"><strong>What the Experiments Taught Me</strong><span>Three uncomfortable evidence decisions</span></a>
        </div>
      </details>
      <a href="/act-lab/" class="pub-nav-link${currentSlug === 'act-lab' ? ' is-current' : ''}">Act Lab</a>
      <details class="pub-nav-menu" data-pub-menu>
        <summary class="pub-nav-trigger${isResearchActive ? ' is-current' : ''}" aria-expanded="false">Research <span class="pub-caret" aria-hidden="true">▾</span></summary>
        <div class="pub-menu-panel" role="menu">
          <a role="menuitem" href="/research-assurance/"><strong>Research &amp; Assurance</strong><span>Scope, maturity &amp; evaluation binder</span></a>
          <a role="menuitem" href="/09-bring-one-real-boundary-work-with-blayne/"><strong>Independent Challenge (§09)</strong><span>Peer review &amp; bounded boundary evaluation</span></a>
          <a role="menuitem" href="/semantic-switch-proof/"><strong>Semantic Switch (Parked Alpha)</strong><span>Experimental transport findings &amp; linkage limits</span></a>
          <a role="menuitem" href="/sitemap/"><strong>Complete Sitemap</strong><span>All publication &amp; verification routes</span></a>
        </div>
      </details>
      <a href="/#about-blayne" class="pub-nav-link">About Blayne</a>
    </nav>
    <div class="pub-header-actions">
      <button type="button" id="quickSearchBtn" class="pub-search-btn" aria-label="Search architecture and evidence">
        <span>Search</span><kbd aria-hidden="true">/</kbd>
      </button>
      <a href="/09-bring-one-real-boundary-work-with-blayne/" class="pub-header-cta">Bring One Boundary</a>
      <button id="themeToggle" class="pub-theme-btn" type="button" aria-label="Toggle color theme" title="Toggle dark / light theme">
        <span class="pub-theme-sun" aria-hidden="true">☀</span>
        <span class="pub-theme-moon" aria-hidden="true">☾</span>
      </button>
      <button id="mobileMenuBtn" class="pub-mobile-menu-btn" type="button" aria-label="Open series navigation" aria-controls="sidebar" aria-expanded="false">
        <span aria-hidden="true">☰</span>
      </button>
    </div>
  </div>
  <div class="pub-progress-track" aria-hidden="true"><div class="pub-progress-fill" id="progressBar"></div></div>
</header>`;
}

function renderLeftSeriesRail({ currentSlug = '' } = {}) {
  return `<aside class="pub-left-rail" id="sidebar" aria-label="Architecture series navigation">
  <div class="pub-rail-inner">
    <div class="pub-rail-head">
      <span class="pub-rail-eyebrow">THE ARCHITECTURE</span>
      <button type="button" class="pub-rail-close" data-pub-rail-close aria-label="Close navigation drawer">×</button>
    </div>
    <nav class="pub-series-nav" aria-label="Ten-part architecture series">
      <a href="/" class="pub-series-link pub-series-overview">
        <span class="pub-series-num">—</span>
        <span class="pub-series-label">Overview</span>
      </a>
      <ol class="pub-series-list">
        ${SERIES_NAV_ITEMS.map(item => {
          const isActive = item.slug === currentSlug;
          return `<li class="${isActive ? 'is-active' : ''}">
          <a href="/${item.slug}/" class="pub-series-link${isActive ? ' is-active' : ''}" title="${esc(item.canonical)}"${isActive ? ' aria-current="page"' : ''}>
            <span class="pub-series-num">${item.num}</span>
            <span class="pub-series-label">${esc(item.label)}</span>
          </a>
        </li>`;
        }).join('\n        ')}
      </ol>
      <div class="pub-rail-divider" role="presentation"></div>
      <div class="pub-rail-secondary">
        <a href="/ai-brief/" class="pub-secondary-link">Master Brief</a>
        <a href="/articles/" class="pub-secondary-link">All Articles</a>
        <a href="/claims/" class="pub-secondary-link">Claim Registry</a>
        <a href="/research-assurance/" class="pub-secondary-link">Research &amp; Assurance</a>
      </div>
    </nav>
    <div class="pub-rail-mobile-extra">
      <div class="pub-rail-divider" role="presentation"></div>
      <a href="/act-lab/" class="pub-secondary-link">Act Lab</a>
      <a href="/refusal-proof/" class="pub-secondary-link">Refusal Proof Pack</a>
      <a href="/#about-blayne" class="pub-secondary-link">About Blayne</a>
      <a href="/briefs/Blayne_Aina_CV_2026.pdf" class="pub-secondary-link">Professional CV (PDF)</a>
    </div>
  </div>
</aside>`;
}

function renderRightContextRail({ tocItems = [], evidenceLinks = [], backToTopHref = '#article-top' } = {}) {
  return `<aside class="pub-right-rail" id="pubOnThisPage" aria-label="On this page">
  <div class="pub-rail-inner">
    <span class="pub-rail-eyebrow">ON THIS PAGE</span>
    <nav class="pub-toc-nav" aria-label="Article sections">
      <ul>
        ${tocItems.map((item, idx) => `<li>
          <a href="#${esc(item.id)}" class="pub-toc-link${idx === 0 ? ' is-active' : ''}" data-pub-toc-target="${esc(item.id)}">
            ${item.num ? `<span class="pub-toc-num">${esc(item.num)}</span>` : ''}<span class="pub-toc-label">${esc(item.label)}</span>
          </a>
        </li>`).join('\n        ')}
      </ul>
    </nav>
    ${evidenceLinks.length ? `<div class="pub-rail-divider" role="presentation"></div>
    <span class="pub-rail-eyebrow">EVIDENCE &amp; LINKS</span>
    <ul class="pub-context-links">
      ${evidenceLinks.map(link => `<li><a href="${esc(link.href)}"${link.download ? ' download' : ''}${link.external ? ' rel="noopener noreferrer"' : ''}>${esc(link.label)}</a></li>`).join('\n      ')}
    </ul>` : ''}
    <div class="pub-rail-divider" role="presentation"></div>
    <a href="${esc(backToTopHref)}" class="pub-back-top">↑ Back to top</a>
  </div>
</aside>`;
}

function renderCompactOnThisPage({ tocItems = [] } = {}) {
  return `<details class="pub-compact-toc">
  <summary>On this page <span class="pub-compact-toc-meta">Jump to section</span></summary>
  <nav aria-label="Article sections (compact)">
    <ol>
      ${tocItems.map(item => `<li><a href="#${esc(item.id)}">${item.num ? `<span class="pub-toc-num">${esc(item.num)}</span> ` : ''}${esc(item.label)}</a></li>`).join('')}
    </ol>
  </nav>
</details>`;
}

function renderAuthorFooterCard({ currentSlug = '', canonicalUrl = '' } = {}) {
  const feedbackSubject = encodeURIComponent(`[NOTE] Peer Feedback on ${currentSlug || 'AINA'}`);
  const feedbackBody = encodeURIComponent(`Page: ${canonicalUrl}\n\nObservation / missing reference / assumption question:\n`);
  return `<section class="pub-author-card" id="article-author" aria-label="About the author">
  <div class="pub-author-rule" aria-hidden="true"></div>
  <div class="pub-author-layout">
    <div class="pub-author-monogram" aria-hidden="true">BA</div>
    <div class="pub-author-copy">
      <p class="pub-author-eyebrow">THE ARCHITECT</p>
      <h2 class="pub-author-name">Blayne Aina</h2>
      <p class="pub-author-role">Principal Systems Architect<br><span>Enterprise Systems Integration · AI Governance · Autonomous Systems</span></p>
      <nav class="pub-author-links" aria-label="Author profile and contact">
        <a href="/#why-i-built-this">Why I built this</a>
        <a href="/#about-blayne">About Blayne</a>
        <a href="/briefs/Blayne_Aina_CV_2026.pdf">Professional CV (PDF) ↓</a>
        <a href="/#employment-invitation">Discuss a professional opportunity →</a>
        <a href="mailto:me@blayneaina.com">me@blayneaina.com</a>
      </nav>
      <p class="pub-feedback-line">Noticed a missing reference, edge case, or questionable assumption in this article? <a href="mailto:me@blayneaina.com?subject=${feedbackSubject}&amp;body=${feedbackBody}">Send a one-sentence critique</a> — no formal intake required.</p>
    </div>
  </div>
</section>`;
}

function renderPublicationResources({ art, prevArticle = null, nextArticle = null, extraEvidence = [] } = {}) {
  if (!art) return '';
  const num = art.num;
  const parts = art.parts || [];
  return `<section class="pub-resources" id="article-resources" aria-label="Article resources and machine-readable formats">
  <div class="pub-resources-head">
    <span class="pub-exhibit-tag pub-tag-artifact">04 · PUBLICATION RESOURCES</span>
    <h2>Article resources &amp; machine-readable formats</h2>
    <p>Canonical reading routes, SHA-256-attested lossless chunks, and verification assets are preserved here for researchers, archivists, and automated evaluation pipelines—kept outside the primary narrative path.</p>
  </div>
  <div class="pub-resources-grid">
    <a class="pub-resource-row" href="/${num}.md">
      <strong>Unabridged Markdown</strong>
      <span>${art.sourceBytes.toLocaleString()} UTF-8 bytes · ${art.sourceChars.toLocaleString()} chars · SHA-256 <code class="pub-id-short">${art.sourceSha256.slice(0, 16)}…</code></span>
    </a>
    <a class="pub-resource-row" href="/${num}/brief.txt">
      <strong>Single-call technical brief</strong>
      <span>Plain-text synthesis for bounded reading windows (10k–15k chars)</span>
    </a>
    <a class="pub-resource-row" href="/llms-orientation.txt">
      <strong>2 KB orientation sheet</strong>
      <span>Site-wide architecture map and reading-tier index</span>
    </a>
    <a class="pub-resource-row" href="/corpus-manifest.json">
      <strong>Corpus manifest (JSON)</strong>
      <span>Hashes, byte counts, and chunk ordering across the full series</span>
    </a>
    ${extraEvidence.map(ev => `<a class="pub-resource-row" href="${esc(ev.href)}"${ev.download ? ' download' : ''}>
      <strong>${esc(ev.title)}</strong>
      <span>${esc(ev.description)}</span>
    </a>`).join('\n    ')}
  </div>
  <details class="pub-resources-details">
    <summary>Lossless verifiable chunks (${parts.length} parts · every payload &le;12 KiB / file &le;13.5 KB UTF-8)</summary>
    <div class="pub-table-scroll">
      <table class="pub-data-table pub-chunks-table">
        <caption>SHA-256-attested lossless chunks for §${num} (reassembles to <code>${art.sourceSha256.slice(0, 16)}…</code>)</caption>
        <thead>
          <tr>
            <th scope="col">Part</th>
            <th scope="col">Plain-text chunk</th>
            <th scope="col">HTML view</th>
            <th scope="col">Payload size</th>
            <th scope="col">Payload SHA-256</th>
            <th scope="col">Sections covered</th>
          </tr>
        </thead>
        <tbody>
          ${parts.map(pt => `<tr>
            <td class="pub-mono">${pt.partNum}/${pt.totalParts}</td>
            <td><a href="/${num}/part-${pt.partNum}.txt"><code>/${num}/part-${pt.partNum}.txt</code></a></td>
            <td><a href="${pt.relUrl}">Open HTML</a></td>
            <td class="pub-mono">${pt.bytes.toLocaleString()} B</td>
            <td class="pub-mono"><span class="pub-id-chip"><code title="${pt.payloadSha256}">${pt.payloadSha256.slice(0, 12)}…</code><button type="button" class="pub-copy-mini" data-copy="${pt.payloadSha256}" aria-label="Copy full SHA-256 for part ${pt.partNum}">Copy</button></span></td>
            <td>${pt.sections.map(s => esc(s)).join(' · ')}</td>
          </tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <p class="pub-resources-nav">
      Series digests &amp; indexes:
      <a href="/articles/">All 10 Articles</a> ·
      <a href="/claims/">Claim Registry</a> ·
      <a href="/act-lab/">Act Lab</a> ·
      <a href="/articles/digest-1/">Digest 1</a> ·
      <a href="/articles/digest-2/">Digest 2</a> ·
      <a href="/articles/digest-3/">Digest 3</a>${prevArticle ? ` · Prev: <a href="/${prevArticle.slug}/">§${prevArticle.num}</a>` : ''}${nextArticle ? ` · Next: <a href="/${nextArticle.slug}/">§${nextArticle.num}</a>` : ''}
    </p>
  </details>
</section>`;
}

function renderInteriorFooter() {
  return `<footer class="site-footer pub-site-footer">
  <div class="pub-footer-grid">
    <div class="pub-footer-brand">
      <strong>BLAYNE AINA</strong>
      <p>Architectural invariants, verifiable execution, and production governance for autonomous systems. Denver, CO · © 2026 Blayne Aina.</p>
      <a class="pub-footer-mail" href="mailto:me@blayneaina.com">me@blayneaina.com</a>
    </div>
    <div class="pub-footer-col">
      <span>Publication</span>
      <a href="/ai-brief/">Master Brief (§01–§10)</a>
      <a href="/articles/">All 10 Articles &amp; Chunks</a>
      <a href="/articles/digest-1/">Digest 1</a>
      <a href="/articles/digest-2/">Digest 2</a>
      <a href="/articles/digest-3/">Digest 3</a>
    </div>
    <div class="pub-footer-col">
      <span>Verification</span>
      <a href="/research-assurance/">Research &amp; Assurance</a>
      <a href="/refusal-proof/">Refusal Proof</a>
      <a href="/claims/">Claim Registry</a>
      <a href="/act-lab/">Act Lab</a>
    </div>
    <div class="pub-footer-col">
      <span>Machine Index</span>
      <a href="/ai-brief.txt">ai-brief.txt</a>
      <a href="/llms.txt">llms.txt</a>
      <a href="/llms-full.txt">llms-full.txt</a>
      <a href="/sitemap/">Sitemap</a>
    </div>
  </div>
</footer>`;
}

module.exports = {
  SERIES_NAV_ITEMS,
  renderInteriorHeader,
  renderLeftSeriesRail,
  renderRightContextRail,
  renderCompactOnThisPage,
  renderAuthorFooterCard,
  renderPublicationResources,
  renderInteriorFooter
};
