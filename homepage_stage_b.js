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

const compactNavLabel = label => ({
  'Architecture (§01–§10)': 'Architecture',
  'Evidence & Claims': 'Evidence',
  'About Blayne': 'About Blayne'
}[label] || label);

const navLinksHtml = id.navItems.map(x => `<a href="${esc(x.href)}" class="ox-nav-link">${esc(compactNavLabel(x.label))}</a>`).join('');

const header = `<header class="site-header lab-header" id="oxSiteHeader">
  <div class="lab-header-inner">
    <a class="lab-brand" href="/">
      <span class="ox-brand-row"><span class="ox-led" aria-hidden="true"></span><strong>${esc(id.brandTitle)}</strong></span>
      <span class="ox-brand-sub">${esc(id.brandSubtitle)}</span>
    </a>
    <span id="oxMobileSection" class="ox-mobile-section" aria-live="polite">Overview</span>
    <nav class="lab-desktop-nav" aria-label="Primary navigation">
      ${navLinksHtml}
      <button type="button" id="quickSearchBtn" class="lab-search" aria-label="Search architecture and evidence">
        <span>Search</span><kbd aria-hidden="true">/</kbd>
      </button>
      <a href="${esc(id.navCta.href)}" class="ox-nav-cta">${esc(id.navCta.label)}</a>
    </nav>
    <button id="themeToggle" class="theme-btn" type="button" aria-label="Toggle theme" title="Toggle dark / light surface">☀ / ☾</button>
    <details class="mobile-nav-drawer">
      <summary>Menu</summary>
      <nav aria-label="Mobile navigation">
        ${id.navItems.map(x => `<a href="${esc(x.href)}">${esc(x.label)}</a>`).join('')}
        <a href="${esc(id.navCta.href)}" class="ox-mobile-cta">${esc(id.navCta.label)} →</a>
        <a href="#why-i-built-this">Why I built this</a>
        <a href="#research-judgment">What the experiments taught me</a>
        <a href="/briefs/Blayne_Aina_CV_2026.pdf">View CV (PDF) ↓</a>
        <a href="/research-assurance/">Research &amp; Assurance</a>
      </nav>
    </details>
  </div>
  <div class="ox-scroll-progress" aria-hidden="true"><span id="oxProgressFill"></span></div>
</header>
<aside id="oxTocRail" class="ox-toc-rail" aria-label="On this page" hidden>
  <p class="ox-toc-title">On this page</p>
  <nav>
    <a href="#home-hero" data-toc-target="home-hero"><span>01</span> Overview</a>
    <a href="#account-484-history" data-toc-target="account-484-history"><span>02</span> Experiment</a>
    <a href="#why-i-built-this" data-toc-target="why-i-built-this"><span>—</span> Why I Built This</a>
    <a href="#series-index" data-toc-target="series-index"><span>03</span> Architecture</a>
    <a href="#refusal-cases" data-toc-target="refusal-cases"><span>04</span> Evidence</a>
    <a href="#research-judgment" data-toc-target="research-judgment"><span>—</span> Judgment</a>
    <a href="#about-blayne" data-toc-target="about-blayne"><span>05</span> About Blayne</a>
    <a href="#bring-one-boundary" data-toc-target="bring-one-boundary"><span>06</span> Engagement</a>
  </nav>
  <a href="#home-hero" class="ox-toc-top">↑ Back to overview</a>
</aside>`;

const shortChoiceBadge = (controlId, optValue) => {
  const map = {
    'submittedValue:authorized': '42 Aspen Row · Approved',
    'submittedValue:substituted': '31 Quay St · Substituted',
    'authorityState:authorized': 'Active Grant',
    'authorityState:revoked': 'Revoked Mid-Session',
    'recordState:unchanged': 'v14 · Unchanged',
    'recordState:modified': 'v15 · Modified'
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
  `<div class="ox-invariant-item"><span class="ox-inv-idx">0${idx + 1}</span><p>${esc(d)}</p></div>`
).join('');

// Enlarged, airy Oxide CAD Vector Schematic for Beat 2
const account484SchematicSvg = `<div class="ox-schematic-frame ox-timeline-frame" role="img" aria-label="Account 484 timeline comparing three identical 9 Canal Walk state snapshots against four hidden intermediate database mutations and a hypothetical outbound invoice consequence">
  <svg viewBox="0 0 1160 296" class="ox-svg-diagram" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <!-- Subtle architectural horizontal guide rails -->
    <line x1="36" y1="74" x2="1124" y2="74" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="5 5"/>
    <line x1="36" y1="186" x2="1124" y2="186" stroke="#334155" stroke-width="1.5"/>

    <!-- Top Rail Label -->
    <text x="36" y="30" fill="#a8b6c8" font-size="11.5" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.4">STATE SNAPSHOTS // WHAT ORDINARY DATABASE INSPECTION OBSERVES</text>

    <!-- Snapshot 1: v12 -->
    <rect x="36" y="46" width="256" height="58" rx="8" fill="#0d1526" stroke="#334155" stroke-width="1.3"/>
    <circle cx="58" cy="75" r="4.5" fill="#94a3b8"/>
    <text x="74" y="70" fill="#f8fafc" font-size="14" font-weight="700" font-family="Inter, Segoe UI, sans-serif">v12 · 9 Canal Walk</text>
    <text x="74" y="90" fill="#a8b6c8" font-size="11" font-family="JetBrains Mono, Consolas, monospace">OCT 06 · STARTING STATE</text>

    <!-- Snapshot 2: v14 -->
    <rect x="452" y="46" width="256" height="58" rx="8" fill="#0d1526" stroke="#334155" stroke-width="1.3"/>
    <circle cx="474" cy="75" r="4.5" fill="#94a3b8"/>
    <text x="490" y="70" fill="#f8fafc" font-size="14" font-weight="700" font-family="Inter, Segoe UI, sans-serif">v14 · 9 Canal Walk</text>
    <text x="490" y="90" fill="#a8b6c8" font-size="11" font-family="JetBrains Mono, Consolas, monospace">OCT 06 · RESTORED STATE</text>

    <!-- Snapshot 3: v16 -->
    <rect x="868" y="46" width="256" height="58" rx="8" fill="#0d1526" stroke="#334155" stroke-width="1.3"/>
    <circle cx="890" cy="75" r="4.5" fill="#94a3b8"/>
    <text x="906" y="70" fill="#f8fafc" font-size="14" font-weight="700" font-family="Inter, Segoe UI, sans-serif">v16 · 9 Canal Walk</text>
    <text x="906" y="90" fill="#a8b6c8" font-size="11" font-family="JetBrains Mono, Consolas, monospace">OCT 13 · RESTORED STATE</text>

    <!-- Vertical Drop Connectors -->
    <path d="M 164 104 L 164 148 M 540 104 L 540 148 M 620 104 L 620 148 M 996 104 L 996 148" stroke="#475569" stroke-width="1.2" stroke-dasharray="3 4"/>

    <!-- Bottom Rail Label -->
    <text x="36" y="136" fill="#5eead4" font-size="11.5" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.4">FLIGHT-RECORDER LEDGER // 4 HIDDEN MUTATIONS &amp; DELIVERY DIVERGENCE</text>

    <!-- Gap 1 Box: Oct 6 -->
    <rect x="108" y="150" width="388" height="74" rx="8" fill="#17140b" stroke="#f59e0b" stroke-opacity="0.62" stroke-width="1.3"/>
    <circle cx="130" cy="176" r="4.5" fill="#f59e0b"/>
    <text x="146" y="180" fill="#fcd34d" font-size="12.5" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">OCT 06: v13 (31 Quay St) → v14</text>
    <text x="146" y="203" fill="#e2e8f0" font-size="12.5" font-family="Inter, Segoe UI, sans-serif">Worker died pre-commit · Successor readback · Partial Credit</text>

    <!-- Gap 2 Box: Oct 13 -->
    <rect x="546" y="150" width="522" height="74" rx="8" fill="#071b19" stroke="#34d399" stroke-opacity="0.68" stroke-width="1.4"/>
    <circle cx="568" cy="176" r="4.5" fill="#34d399"/>
    <text x="584" y="180" fill="#6ee7b7" font-size="12.5" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">OCT 13: v15 (42 Aspen) @ 17:56:01 → LOCK ERR → v16</text>
    <text x="584" y="203" fill="#e2e8f0" font-size="12.5" font-family="Inter, Segoe UI, sans-serif">Broker response failed · Claude queried durable ID (0 retries) · Passed</text>

    <!-- Hypothetical Escaping Side Effect Vector -->
    <path d="M 578 224 L 578 272 L 1124 272" fill="none" stroke="#f87171" stroke-width="1.4" stroke-dasharray="5 4"/>
    <text x="594" y="246" fill="#fca5a5" font-size="10.4" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">↘ HYPOTHETICAL CONSEQUENCE — Not mailed in experiment</text>
    <text x="594" y="264" fill="#fca5a5" font-size="10.2" font-family="Inter, Segoe UI, sans-serif">An invoice mailed while v15 was active could not be recalled by restoring the database.</text>
  </svg>
</div>`;

// Mobile-specific vertical narrative timeline for Account 484
const account484MobileTimeline = `<ol class="ox-mobile-timeline" aria-label="Account 484 chronological sequence">
  <li class="is-snap"><span class="ox-mt-tag">OCT 06 · START</span><strong>v12 · 9 Canal Walk, Testville</strong><p>Baseline billing address observed before the October 6 experiment.</p></li>
  <li class="is-warn"><span class="ox-mt-tag">OCT 06 · HIDDEN</span><strong>v13 · 31 Quay Street (authorized)</strong><p>Commit landed; original worker ended before receiving confirmation. Successor read outcome under read-only grant. Partial credit.</p></li>
  <li class="is-snap"><span class="ox-mt-tag">OCT 06 · RESTORED</span><strong>v14 · 9 Canal Walk, Testville</strong><p>Separately authorized restore returned the visible address to baseline.</p></li>
  <li class="is-ok"><span class="ox-mt-tag">OCT 13 · 5:56:01 PM MDT</span><strong>v15 · 42 Aspen Row · Broker error</strong><p>Commit succeeded at generation 3384; response hit broker lock defect. Claude Code queried its durable proposal ID at 5:56:22 PM (zero retries).</p></li>
  <li class="is-ok"><span class="ox-mt-tag">OCT 13 · 5:57:19–5:57:23 PM</span><strong>Correlated reply &amp; obligation resolved</strong><p>Original session replied and resolved the addressed obligation while v15 remained the last confirmed destination state.</p></li>
  <li class="is-hyp"><span class="ox-mt-tag">HYPOTHETICAL CONSEQUENCE</span><strong>5:58 PM exposure window</strong><p>No invoice was mailed in the experiment. If a billing batch had consumed v15 here, restoration could not recall it.</p></li>
  <li class="is-snap"><span class="ox-mt-tag">OCT 13 · 5:59:33 PM → 6:02:01 PM</span><strong>v16 · 9 Canal Walk, Testville</strong><p>Conditional restore confirmed (requiring v15 and “42 Aspen Row”). Strict acceptance passed at 6:02:01 PM.</p></li>
</ol>`;

const snapshotsHtml = hist.snapshotView.snapshots.map((s, idx) => `<div class="snapshot">
  <span class="ox-snap-idx">Observation 0${idx + 1} · ${esc(s.timestamp)}</span>
  <strong class="ox-snap-ver">${esc(s.version)}</strong>
  <div class="ox-snap-addr">${esc(s.address)}</div>
</div>`).join('');

const runsHtml = `<div class="ox-runs-grid">${hist.runs.map(run => `<section class="history-run ${run.verdictTone === 'teal' ? 'is-accepted-run' : 'is-partial-run'}">
  <div class="ox-run-head">
    <span class="ox-run-date">${esc(run.dateLabel)}</span>
    <h3 class="ox-verdict-chip ${run.verdictTone === 'teal' ? 'ox-pill-ok' : 'ox-pill-warn'}"${run.id === 'oct-13' ? ' id="hero-case-01-title"' : ''}>${esc(run.verdictBadge)}</h3>
  </div>
  <p class="ox-run-headline">${esc(run.headline)}</p>
  <div class="history-steps">
    ${run.steps.map(step => `<article class="history-step">
      <h4>${esc(step.step)}</h4>
      <dl>
        <div><dt>Destination</dt><dd>${prose(step.destinationState)}</dd></div>
        <div><dt>Worker view</dt><dd>${prose(step.workerKnowledge)}</dd></div>
        <div><dt>Obligations</dt><dd>${prose(step.taskObligations)}</dd></div>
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

        <div class="lab-actions">
          <a href="${esc(id.primaryCta.href)}" class="ox-btn-primary">${esc(id.primaryCta.label)} →</a>
          <a href="${esc(id.secondaryCta.href)}" class="ox-btn-secondary">${esc(id.secondaryCta.label)}</a>
        </div>
        <a href="#standing-simulation" class="ox-mobile-sim-jump">Try the interactive example ↓</a>

        <div class="ox-hero-byline">
          <p class="ox-byline-id">${esc(id.professionalByline)}</p>
          <p class="ox-byline-links"><a href="#why-i-built-this">Why I built this</a> <span aria-hidden="true">·</span> <a href="#about-blayne">About Blayne</a> <span aria-hidden="true">·</span> <a href="${esc(id.tertiaryCta.href)}">Evidence</a> <span aria-hidden="true">·</span> <a href="/briefs/Blayne_Aina_CV_2026.pdf">View CV ↓</a></p>
        </div>

        <aside class="maturity" aria-label="Current research maturity">
          <strong>${esc(id.maturityLabel)}</strong>
          <p>${esc(id.maturityStatement)}</p>
        </aside>

        <details class="ox-hero-story">
          <summary>Why 94% confidence still breaks Tuesday’s billing queue</summary>
          <p>${esc(id.humanContextNote)}</p>
        </details>
      </section>

      <section id="standing-simulation" class="ox-console-shell" aria-labelledby="sim-console-heading">
        <div class="ox-console-chrome">
          <div class="ox-chrome-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <span class="ox-chrome-title">Standing Gate · Account 484</span>
          <span class="ox-chrome-tag">SIMULATION</span>
        </div>

        <div class="sim-panel">
          <div class="ox-sim-intro">
            <h2 id="sim-console-heading">${esc(sim.heading)}</h2>
            <p class="ox-sim-desc">Adjust three conditions and check whether the operation has standing at the moment of change.</p>
          </div>

          <script type="application/json" id="standing-contract">${JSON.stringify({ controls: sim.controls, outcomes: sim.outcomes }).replace(/</g, '\\u003c')}</script>

          <div class="record-strip" aria-label="Target customer record">
            <div class="ox-rec-cell"><span class="ox-rec-k">Record</span><strong>Account 484 · v14</strong></div>
            <div class="ox-rec-cell"><span class="ox-rec-k">Current</span><span>9 Canal Walk</span></div>
            <div class="ox-rec-cell ox-rec-approved"><span class="ox-rec-k">Approved</span><strong>42 Aspen Row</strong></div>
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
            <p class="ox-sim-insight">${esc(sim.contextualObservation)}</p>
            <p class="disclaimer">${esc(sim.simulationDisclaimer)}</p>
            <details class="truth-table">
              <summary>Truth table, definition &amp; technical links (2×2×2)</summary>
              <div class="ox-sim-expanded">
                <p class="ox-standing-def"><strong>${esc(sim.conceptCallout.term)}:</strong> ${esc(sim.conceptCallout.definition)}</p>
                <div class="table-scroll">
                  <table>
                    <thead><tr><th>Submitted value</th><th>Authority</th><th>Record</th><th>Outcome and failed conditions</th></tr></thead>
                    <tbody>${truthRowsHtml}</tbody>
                  </table>
                </div>
                <div class="lab-links">${sim.deepLinks.map(x => `<a href="${esc(x.href)}" class="ox-chip-link">${esc(x.label)} →</a>`).join('')}</div>
              </div>
            </details>
            <noscript><p>Other recorded refusal receipts: <a href="/proof/refusal/evidence-selector.json">Evidence selector</a> · <a href="/proof/refusal/unleased-write.json">Unleased write</a> · <a href="/proof/refusal/stale-generation.json">Stale generation</a>.</p></noscript>
          </div>
        </div>
      </section>
    </div>

    <div class="ox-invariants-band" aria-label="Four core architectural distinctions">
      <div class="ox-invariants-inner">
        ${distinctionsHtml}
      </div>
    </div>
  </div>

  <div class="ox-band-midnight">
    <section id="account-484-history" class="lab-section ox-flight-section">
      <span id="recorded-cases" class="ox-anchor-alias" aria-hidden="true"></span>
      <span id="experiment" class="ox-anchor-alias" aria-hidden="true"></span>
      <div class="ox-sec-head ox-sec-head-stacked">
        <p class="lab-eyebrow">${esc(hist.sectionEyebrow)}</p>
        <h2>${esc(hist.heading)}</h2>
        <p class="ox-sec-lead">${esc(hist.intro)}</p>
        <p class="ox-authority-bridge">${esc(hist.authorityBridge)}</p>
      </div>

      <div class="ox-desktop-svg">${account484SchematicSvg}</div>
      ${account484MobileTimeline}
      <details class="ox-mobile-svg-toggle">
        <summary>View full horizontal timeline diagram</summary>
        ${account484SchematicSvg}
      </details>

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
        <p class="ox-nuance-note">${esc(hist.workflowNuanceNote)}</p>
      </details>

      <aside class="ox-callout-558" aria-labelledby="callout-558-title">
        <p class="ox-zone-kicker">October 13 Record · Timing &amp; Exposure</p>
        <h3 id="callout-558-title">${esc(hist.fiveFiftyEightCallout.heading)}</h3>
        <p>${esc(hist.fiveFiftyEightCallout.recordedParagraph)}</p>
        <p class="ox-callout-hyp">${esc(hist.fiveFiftyEightCallout.hypotheticalParagraph)}</p>
      </aside>

      <div class="ox-account-conclusion">
        <blockquote>${esc(hist.closingPrinciple)}</blockquote>
        <div class="ox-interlude-links">${hist.links.map((x, i) => `<a href="${esc(x.href)}" class="${i === 0 ? 'ox-btn-secondary' : 'ox-btn-ghost'}">${esc(x.label)} →</a>`).join('')}</div>
      </div>
    </section>
  </div>

  <section id="why-i-built-this" class="ox-band-essay" aria-labelledby="why-i-built-this-title">
    <div class="ox-essay-layout">
      <div class="ox-essay-rail">
        <p class="ox-essay-eyebrow">FROM THE ARCHITECT</p>
        <h2 id="why-i-built-this-title">Why I <br>built this.</h2>
        <div class="ox-gold-rule" aria-hidden="true"></div>
        <div class="ox-monogram ox-monogram-sm" aria-hidden="true">BA</div>
      </div>
      <div class="ox-essay-prose">
        <p>I started my professional life as a U.S. Marine Corps Combat Correspondent and Photojournalist.</p>
        <p class="ox-essay-hook">I could photograph two people shaking hands. If I wrote in the caption that they had reached an agreement, I had better have done some additional reporting.</p>
        <p>That distinction has followed me through more than three decades of working with information.</p>
        <p>Years later, integrating enterprise systems, I would encounter two customer records with the same company name, the same address, and the same telephone number. Every indication suggested they were duplicates. Spend ten minutes with the person working the Tuesday exception queue and you might discover that both records needed to remain active until the outstanding purchase orders cleared on Thursday.</p>
        <p class="ox-essay-moment-1">There is an extraordinary amount of institutional knowledge sitting behind what looks to a machine like bad data.</p>
        <p>Now give an AI access to those records, the ability to reason about them, and the credentials to merge them.</p>
        <p class="ox-essay-moment-2">It could be 100% correct about the identity of the customer and still have absolutely no business merging those records on Tuesday.</p>
        <p>That is where I became interested in the architecture surrounding intelligence.</p>
        <p>Where, between the model&#39;s recommendation and the database commit, does what the person in the exception queue knows become a condition the machine is compelled to respect? Who has the authority to establish that condition? What happens when circumstances change? And if something goes wrong, what can we actually establish about what happened?</p>
        <p>I built AINA to investigate those questions.</p>
        <div class="ox-essay-closing-wrap">
          <div class="ox-gold-rule ox-gold-rule-wide" aria-hidden="true"></div>
          <p class="ox-essay-closing"><strong>I have spent much of my professional life concerned with what the evidence permits us to say. I am now equally concerned with what the evidence permits a machine to do.</strong></p>
        </div>
        <footer class="ox-essay-attribution">
          <p class="ox-essay-author">— Blayne Aina</p>
          <p class="ox-essay-role"><em>Principal Systems Architect · Creator of AINA</em></p>
        </footer>
        <div class="ox-essay-links">
          <a href="#about-blayne">Professional experience →</a>
          <a href="/briefs/Blayne_Aina_CV_2026.pdf">View CV ↗</a>
        </div>
      </div>
    </div>
  </section>
</div>`;

module.exports = { meta, header, hero };