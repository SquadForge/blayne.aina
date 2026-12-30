'use strict';

const meta = require('./homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js');
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prose = value => String(value).split(/(`[^`]+`)/g).map(part =>
  part.startsWith('`') && part.endsWith('`')
    ? `<code>${esc(part.slice(1, -1)).replace(/_/g, '_<wbr>')}</code>`
    : esc(part)
).join('');

const id = meta.SITE_IDENTITY;
const sim = meta.STANDING_SIMULATION_CONTRACT;
const hist = meta.ACCOUNT_484_HISTORY_CONTRACT;

const navLinksHtml = id.navItems.map(x => `<a href="${esc(x.href)}" class="ox-nav-link">${esc(x.label)}</a>`).join('');

const header = `<header class="site-header lab-header">
  <div class="lab-header-inner">
    <a class="lab-brand" href="/">
      <span class="ox-brand-row"><span class="ox-led" aria-hidden="true"></span><strong>${esc(id.brandTitle)}</strong></span>
      <span class="ox-brand-sub">${esc(id.brandSubtitle)}</span>
    </a>
    <nav class="lab-desktop-nav" aria-label="Primary navigation">
      ${navLinksHtml}
      <button type="button" id="quickSearchBtn" class="lab-search" aria-label="Search architecture and evidence">
        <span>Search</span><kbd aria-hidden="true">/</kbd>
      </button>
      <a href="${esc(id.navCta.href)}" class="ox-nav-cta">${esc(id.navCta.label)} →</a>
    </nav>
    <button id="themeToggle" class="theme-btn" type="button" aria-label="Toggle theme" title="Toggle dark / light surface">☀ / ☾</button>
    <details class="mobile-nav-drawer">
      <summary>Menu</summary>
      <nav aria-label="Mobile navigation">
        ${navLinksHtml}
        <a href="${esc(id.navCta.href)}" class="ox-mobile-cta">${esc(id.navCta.label)} →</a>
        <a href="/research-assurance/">Research &amp; Assurance</a>
      </nav>
    </details>
  </div>
</header>`;

const shortChoiceBadge = (controlId, optValue) => {
  const map = {
    'submittedValue:authorized': '42 Aspen Row · Approved',
    'submittedValue:substituted': '31 Quay St · Substituted',
    'authorityState:authorized': 'Live Grant · Active',
    'authorityState:revoked': 'Revoked Mid-Session',
    'recordState:unchanged': 'v14 · Expected Pre-State',
    'recordState:modified': 'v15 · Modified by Colleague'
  };
  return map[`${controlId}:${optValue}`] || optValue;
};

const controlsHtml = sim.controls.map(c => `<fieldset class="ox-sim-fieldset">
  <legend><span class="ox-step-num">${esc(c.number)}</span> ${esc(c.question)}</legend>
  <div class="ox-seg-track">
    ${c.options.map(o => `<label class="lab-option ${o.matchesPredicate ? 'is-pass-opt' : 'is-fail-opt'}">
      <input type="radio" name="${esc(c.id)}" value="${esc(o.value)}" ${o.value === c.defaultChoice ? 'checked' : ''}>
      <span class="ox-opt-dot" aria-hidden="true"></span>
      <span class="ox-opt-text">
        <strong class="ox-opt-short">${esc(shortChoiceBadge(c.id, o.value))}</strong>
        <small class="ox-opt-full">${esc(o.label)}</small>
      </span>
    </label>`).join('')}
  </div>
</fieldset>`).join('');

const truthRowsHtml = sim.truthTable.map(t => {
  const failText = t.failedPredicates.length
    ? ' — ' + t.failedPredicates.map(k => sim.controls.find(c => c.id === k).options.find(o => !o.matchesPredicate).failureTitle).map(esc).join('; ')
    : '';
  const stateNote = !t.expectedState ? ' — newer version-15 state preserved' : '';
  return `<tr>
    <td><code>${t.exactValue ? 'Exact (42 Aspen)' : 'Substituted (31 Quay)'}</code></td>
    <td><code>${t.currentAuthority ? 'Current' : 'Revoked'}</code></td>
    <td><code>${t.expectedState ? 'v14 Unchanged' : 'v15 Modified'}</code></td>
    <td><span class="ox-pill ${t.decision === 'ADMISSIBLE' ? 'ox-pill-ok' : 'ox-pill-err'}">${t.decision}</span>${failText}${stateNote}</td>
  </tr>`;
}).join('');

const distinctionsHtml = id.coreDistinctions.map((d, idx) =>
  `<div class="ox-invariant-chip"><span class="ox-inv-idx">0${idx + 1}</span><span>${esc(d)}</span></div>`
).join('');

// Inline Oxide CAD Vector Schematic for Beat 2: Three Identical CRUD Snapshots vs. Hidden Mutation Bus
const account484SchematicSvg = `<div class="ox-schematic-frame" role="img" aria-label="Account 484 timeline comparing three identical 9 Canal Walk state snapshots against four hidden intermediate database mutations and an irreversible outbound invoice">
  <svg viewBox="0 0 1120 214" class="ox-svg-diagram" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="oxEmeraldGlow" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#34d399" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.22"/>
      </linearGradient>
    </defs>
    <!-- Background technical grid lines -->
    <line x1="28" y1="54" x2="1092" y2="54" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4 4"/>
    <line x1="28" y1="146" x2="1092" y2="146" stroke="#334155" stroke-width="1.5"/>

    <!-- Top Rail Label -->
    <text x="28" y="24" fill="#94a3b8" font-size="10.5" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.4">STATE SNAPSHOT RAIL // WHAT ORDINARY CRUD INSPECTION OBSERVES</text>

    <!-- Snapshot 1: v12 -->
    <rect x="28" y="34" width="230" height="44" rx="6" fill="#0d1422" stroke="#334155" stroke-width="1.2"/>
    <circle cx="46" cy="56" r="4" fill="#64748b"/>
    <text x="60" y="52" fill="#f8fafc" font-size="12" font-weight="700" font-family="Inter, Segoe UI, sans-serif">v12 · 9 Canal Walk</text>
    <text x="60" y="68" fill="#94a3b8" font-size="10" font-family="JetBrains Mono, Consolas, monospace">OCT 06 START</text>

    <!-- Snapshot 2: v14 -->
    <rect x="445" y="34" width="230" height="44" rx="6" fill="#0d1422" stroke="#334155" stroke-width="1.2"/>
    <circle cx="463" cy="56" r="4" fill="#64748b"/>
    <text x="477" y="52" fill="#f8fafc" font-size="12" font-weight="700" font-family="Inter, Segoe UI, sans-serif">v14 · 9 Canal Walk</text>
    <text x="477" y="68" fill="#94a3b8" font-size="10" font-family="JetBrains Mono, Consolas, monospace">OCT 06 RESTORED</text>

    <!-- Snapshot 3: v16 -->
    <rect x="862" y="34" width="230" height="44" rx="6" fill="#0d1422" stroke="#334155" stroke-width="1.2"/>
    <circle cx="880" cy="56" r="4" fill="#64748b"/>
    <text x="894" y="52" fill="#f8fafc" font-size="12" font-weight="700" font-family="Inter, Segoe UI, sans-serif">v16 · 9 Canal Walk</text>
    <text x="894" y="68" fill="#94a3b8" font-size="10" font-family="JetBrains Mono, Consolas, monospace">OCT 13 RESTORED</text>

    <!-- Vertical Drop Connectors into Flight Recorder Rail -->
    <path d="M 180 78 L 180 122 M 520 78 L 520 122 M 600 78 L 600 122 M 970 78 L 970 122" stroke="#334155" stroke-width="1" stroke-dasharray="3 3"/>

    <!-- Bottom Rail Label -->
    <text x="28" y="106" fill="#5eead4" font-size="10.5" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.4">FLIGHT-RECORDER LEDGER // 4 HIDDEN MUTATIONS &amp; DELIVERY DIVERGENCE</text>

    <!-- Gap 1 Box: Oct 6 Hidden History -->
    <rect x="115" y="118" width="355" height="62" rx="6" fill="#14130c" stroke="#f59e0b" stroke-opacity="0.55" stroke-width="1.2"/>
    <circle cx="133" cy="138" r="4" fill="#f59e0b"/>
    <text x="146" y="142" fill="#fcd34d" font-size="11.5" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">OCT 06: v13 (31 Quay St) → v14</text>
    <text x="146" y="160" fill="#cbd5e1" font-size="11" font-family="Inter, Segoe UI, sans-serif">Worker died pre-commit · Successor readback · Partial Credit</text>

    <!-- Gap 2 Box: Oct 13 Hidden History -->
    <rect x="555" y="118" width="465" height="62" rx="6" fill="#071a18" stroke="#34d399" stroke-opacity="0.65" stroke-width="1.3"/>
    <circle cx="573" cy="138" r="4" fill="#34d399"/>
    <text x="586" y="142" fill="#6ee7b7" font-size="11.5" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">OCT 13: v15 (42 Aspen) @ 17:56:01 → LOCK ERR → v16</text>
    <text x="586" y="160" fill="#cbd5e1" font-size="11" font-family="Inter, Segoe UI, sans-serif">Broker response failed · Claude queried durable ID (0 retries) · Passed</text>

    <!-- Escaping Side Effect Vector -->
    <path d="M 575 180 L 575 202 L 1020 202" fill="none" stroke="#f87171" stroke-width="1.3" stroke-dasharray="4 3"/>
    <text x="588" y="197" fill="#fca5a5" font-size="10" font-family="JetBrains Mono, Consolas, monospace">↘ SIDE-EFFECT ESCAPE: Invoice mailed while v15 was live cannot be un-mailed</text>
  </svg>
</div>`;

const snapshotsHtml = hist.snapshotView.snapshots.map((s, idx) => `<div class="snapshot">
  <div class="ox-snap-meta">
    <span class="ox-snap-idx">OBS 0${idx + 1}</span>
    <strong>${esc(s.version)}</strong>
    <small>${esc(s.timestamp)}</small>
  </div>
  <div class="ox-snap-val">
    <span class="ox-db-col">billing_address</span>
    <strong>${esc(s.address)}</strong>
  </div>
</div>`).join('');

const runsHtml = `<div class="ox-runs-grid">${hist.runs.map(run => `<section class="history-run ${run.verdictTone === 'teal' ? 'is-accepted-run' : 'is-partial-run'}">
  <div class="ox-run-head">
    <p class="lab-eyebrow">${esc(run.dateLabel)}</p>
    <h3 class="ox-verdict-chip ${run.verdictTone === 'teal' ? 'ox-pill-ok' : 'ox-pill-warn'}"${run.id === 'oct-13' ? ' id="hero-case-01-title"' : ''}>${esc(run.verdictBadge)}</h3>
  </div>
  <p class="ox-run-headline">${esc(run.headline)}</p>
  <div class="history-steps">
    ${run.steps.map(step => `<article class="history-step">
      <h4>${esc(step.step)}</h4>
      <dl>
        <div><dt>Destination state</dt><dd>${prose(step.destinationState)}</dd></div>
        <div><dt>Worker knowledge</dt><dd>${prose(step.workerKnowledge)}</dd></div>
        <div><dt>Task obligations</dt><dd>${prose(step.taskObligations)}</dd></div>
      </dl>
    </article>`).join('')}
  </div>
</section>`).join('')}</div>`;

const hero = `<div class="editorial-home">
  <div class="ox-hero-stage">
    <div class="ox-hero-grid">
      <section id="home-hero" class="lab-hero">
        <p class="lab-eyebrow"><span class="ox-pulse-dot" aria-hidden="true"></span>${esc(id.eyebrow)}</p>
        <h1 id="home-hero-title">${esc(id.headlineLead)} <span>${esc(id.headlineQuestion)}</span></h1>
        <p class="ox-hero-lead">${esc(id.supportingParagraphs[0])}</p>
        <p class="ox-hero-sub">${esc(id.supportingParagraphs[1])}</p>

        <div class="ox-invariants-grid" aria-label="Four core architectural distinctions">
          ${distinctionsHtml}
        </div>

        <div class="lab-actions">
          <a href="${esc(id.primaryCta.href)}" class="ox-btn-primary">${esc(id.primaryCta.label)} →</a>
          <a href="${esc(id.secondaryCta.href)}" class="ox-btn-secondary">${esc(id.secondaryCta.label)}</a>
          <a href="/act-lab/" class="ox-btn-ghost">Open Act Lab ↗</a>
        </div>

        <details class="ox-story-pill">
          <summary>Why 94% model confidence still breaks Tuesday’s billing queue</summary>
          <p>${esc(id.humanContextNote)}</p>
        </details>

        <aside class="maturity" aria-label="Current research maturity">
          <strong>${esc(id.maturityLabel)}</strong>
          <p>${esc(id.maturityStatement)}</p>
        </aside>
      </section>

      <section id="standing-simulation" class="ox-console-shell" aria-labelledby="sim-console-heading">
        <div class="ox-console-chrome">
          <div class="ox-chrome-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <span class="ox-chrome-title">${esc(sim.sectionEyebrow)} // STANDING GATE</span>
          <span class="ox-chrome-tag">SIMULATION</span>
        </div>

        <div class="sim-panel">
          <div class="ox-sim-intro">
            <h2 id="sim-console-heading">${esc(sim.heading)}</h2>
            <p class="ox-sim-desc">${esc(sim.intro)}</p>
          </div>

          <script type="application/json" id="standing-contract">${JSON.stringify({ controls: sim.controls, outcomes: sim.outcomes }).replace(/</g, '\\u003c')}</script>

          <div class="record-strip" aria-label="Target customer record">
            <div class="ox-rec-cell"><span class="ox-rec-k">TARGET RECORD</span><strong>Account 484 · v14</strong></div>
            <div class="ox-rec-cell"><span class="ox-rec-k">CURRENT</span><span>9 Canal Walk</span></div>
            <div class="ox-rec-cell ox-rec-approved"><span class="ox-rec-k">PINNED APPROVAL</span><strong>42 Aspen Row</strong></div>
          </div>

          <noscript>
            <p class="ox-noscript-note">Interactive evaluation requires JavaScript. Inspect all eight states in the table below.</p>
            <style>#standing-form { display: none; }</style>
          </noscript>

          <form id="standing-form">
            ${controlsHtml}
            <div class="evaluate-group">
              <button type="submit">Evaluate proposed operation ↵</button>
              <div id="standing-result" class="verdict" aria-live="polite">Choose the conditions, then evaluate the proposed operation.</div>
            </div>
          </form>

          <div class="ox-sim-footer">
            <p class="disclaimer">${esc(sim.simulationDisclaimer)}</p>
            <details class="truth-table">
              <summary>Inspect all eight possible outcomes (2×2×2 truth table)</summary>
              <div class="table-scroll">
                <table>
                  <thead><tr><th>Submitted value</th><th>Authority</th><th>Record</th><th>Outcome and failed conditions</th></tr></thead>
                  <tbody>${truthRowsHtml}</tbody>
                </table>
              </div>
            </details>
            <p class="ox-standing-def"><strong>${esc(sim.conceptCallout.term)}:</strong> ${esc(sim.conceptCallout.definition)}</p>
            <div class="lab-links">${sim.deepLinks.map(x => `<a href="${esc(x.href)}" class="ox-chip-link">${esc(x.label)} →</a>`).join('')}</div>
            <noscript><p>Other recorded refusal receipts: <a href="/proof/refusal/evidence-selector.json">Evidence selector</a> · <a href="/proof/refusal/unleased-write.json">Unleased write</a> · <a href="/proof/refusal/stale-generation.json">Stale generation</a>.</p></noscript>
          </div>
        </div>
      </section>
    </div>
  </div>

  <section id="account-484-history" class="lab-section ox-flight-section">
    <span id="recorded-cases"></span>
    <div class="ox-sec-head">
      <div>
        <p class="lab-eyebrow">${esc(hist.sectionEyebrow)}</p>
        <h2>${esc(hist.heading)}</h2>
      </div>
      <p class="ox-sec-lead">${esc(hist.intro)}</p>
    </div>

    ${account484SchematicSvg}

    <div class="snapshot-panel">
      <div class="ox-snap-header">
        <strong>${esc(hist.snapshotView.label)}</strong>
        <span>${esc(hist.snapshotView.caption)}</span>
      </div>
      <div class="ox-snapshots-row">${snapshotsHtml}</div>
    </div>

    <details class="history-reveal" open>
      <summary>${esc(hist.snapshotView.revealButtonLabel)}</summary>
      ${runsHtml}
      <div class="ox-history-coda">
        <blockquote>${esc(hist.closingPrinciple)}</blockquote>
        <p class="ox-nuance-note">${esc(hist.workflowNuanceNote)}</p>
        <div class="lab-links">${hist.links.map(x => `<a href="${esc(x.href)}" class="ox-btn-secondary">${esc(x.label)} →</a>`).join('')}</div>
      </div>
    </details>
  </section>
</div>`;

module.exports = { meta, header, hero };
