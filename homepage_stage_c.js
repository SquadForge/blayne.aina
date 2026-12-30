'use strict';

// Both public maps are rendered from the presentation contract; claims remain in CLAIM_REGISTRY.
const { LIFECYCLE_LAYERS_MODEL: lifecycle, ARCHITECTURE_QUESTIONS_MAP: zones } = require('./homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js');
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prose = value => String(value).split(/(`[^`]+`)/g).map(part =>
  part.startsWith('`') && part.endsWith('`')
    ? `<code>${esc(part.slice(1, -1)).replace(/_/g, '_<wbr>')}</code>`
    : esc(part)
).join('');

// Enlarged Full-Width Oxide CAD Dual-Bus Vector Architecture Schematic
const dualLayerArchitectureSvg = `<div class="ox-schematic-frame ox-dual-bus-frame" role="img" aria-label="AINA Dual-Layer Execution Architecture: Untrusted AI Proposal enters the Reference Monitor Gate, splitting into the physical Operation Bus and the organizational Responsibility Bus, spanned by Forensic Recovery Vaults and Sovereign Break-Glass Latches">
  <svg viewBox="0 0 1180 326" class="ox-svg-diagram" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <!-- Left Untrusted Planner Node -->
    <rect x="12" y="28" width="212" height="202" rx="10" fill="#0c1322" stroke="#475569" stroke-width="1.4"/>
    <text x="30" y="60" fill="#b4c2d4" font-size="11.5" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.2">PHASE 1 // UNTRUSTED</text>
    <text x="30" y="92" fill="#f8fafc" font-size="17" font-weight="700" font-family="Inter, Segoe UI, sans-serif">AI Model / Planner</text>
    <text x="30" y="126" fill="#dbe4f0" font-size="13" font-family="Inter, Segoe UI, sans-serif">• Free cognitive latitude</text>
    <text x="30" y="152" fill="#dbe4f0" font-size="13" font-family="Inter, Segoe UI, sans-serif">• Emits typed proposals</text>
    <text x="30" y="184" fill="#fca5a5" font-size="12" font-family="JetBrains Mono, Consolas, monospace">0 write credentials</text>
    <text x="30" y="209" fill="#b4c2d4" font-size="11.5" font-family="JetBrains Mono, Consolas, monospace">srv_ / ev_ refs required</text>

    <!-- Connector into Reference Monitor Gate -->
    <line x1="224" y1="129" x2="270" y2="129" stroke="#5eead4" stroke-width="2.2"/>
    <polygon points="270,129 260,123 260,135" fill="#5eead4"/>

    <!-- Center Double-Walled Reference Monitor Gate -->
    <rect x="272" y="16" width="242" height="224" rx="10" fill="#071a18" stroke="#34d399" stroke-width="1.8"/>
    <rect x="280" y="24" width="226" height="208" rx="6" fill="none" stroke="#34d399" stroke-opacity="0.32" stroke-width="1"/>
    <circle cx="298" cy="50" r="4.5" fill="#34d399"/>
    <text x="312" y="54" fill="#6ee7b7" font-size="11.2" font-weight="700" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.1">REFERENCE MONITOR</text>
    <text x="296" y="86" fill="#f8fafc" font-size="16.5" font-weight="700" font-family="Inter, Segoe UI, sans-serif">Machine Standing Gate</text>
    <text x="296" y="118" fill="#e2e8f0" font-size="12.5" font-family="JetBrains Mono, Consolas, monospace">1. Closed 7-opcode EISA</text>
    <text x="296" y="143" fill="#e2e8f0" font-size="12.5" font-family="JetBrains Mono, Consolas, monospace">2. Pinned RequestedAct</text>
    <text x="296" y="168" fill="#e2e8f0" font-size="12.5" font-family="JetBrains Mono, Consolas, monospace">3. CREATE_SUSPENDED</text>
    <text x="296" y="193" fill="#e2e8f0" font-size="12.5" font-family="JetBrains Mono, Consolas, monospace">4. Gen + SQLite v-lock</text>
    <text x="296" y="218" fill="#5eead4" font-size="12" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">model_calls: 0 at gate</text>

    <!-- Branching Buses out of Gate -->
    <path d="M 514 78 L 552 78" stroke="#34d399" stroke-width="2.2"/>
    <path d="M 514 184 L 552 184" stroke="#38bdf8" stroke-width="2.2"/>

    <!-- Upper Bus: Operation Layer -->
    <rect x="552" y="28" width="616" height="94" rx="9" fill="#0b1526" stroke="#34d399" stroke-opacity="0.52" stroke-width="1.3"/>
    <text x="572" y="53" fill="#6ee7b7" font-size="11.2" font-weight="700" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.2">UPPER BUS // OPERATION LAYER (PHYSICAL DESTINATION &amp; RECEIPTS)</text>
    <rect x="572" y="66" width="131" height="42" rx="6" fill="#06101c" stroke="#1e3a34" stroke-width="1.1"/>
    <text x="586" y="92" fill="#f8fafc" font-size="12.8" font-weight="600" font-family="Inter, Segoe UI, sans-serif">01 Proposal</text>
    <line x1="703" y1="87" x2="720" y2="87" stroke="#34d399" stroke-width="1.5"/>
    <rect x="720" y="66" width="132" height="42" rx="6" fill="#06101c" stroke="#1e3a34" stroke-width="1.1"/>
    <text x="734" y="92" fill="#f8fafc" font-size="12.8" font-weight="600" font-family="Inter, Segoe UI, sans-serif">02 Admission</text>
    <line x1="852" y1="87" x2="869" y2="87" stroke="#34d399" stroke-width="1.5"/>
    <rect x="869" y="66" width="132" height="42" rx="6" fill="#06101c" stroke="#1e3a34" stroke-width="1.1"/>
    <text x="883" y="92" fill="#f8fafc" font-size="12.8" font-weight="600" font-family="Inter, Segoe UI, sans-serif">03 Execution</text>
    <line x1="1001" y1="87" x2="1018" y2="87" stroke="#34d399" stroke-width="1.5"/>
    <rect x="1018" y="66" width="132" height="42" rx="6" fill="#06101c" stroke="#1e3a34" stroke-width="1.1"/>
    <text x="1032" y="92" fill="#f8fafc" font-size="12.8" font-weight="600" font-family="Inter, Segoe UI, sans-serif">04 Effect Log</text>

    <!-- Lower Bus: Responsibility Layer -->
    <rect x="552" y="134" width="616" height="94" rx="9" fill="#0b1526" stroke="#38bdf8" stroke-opacity="0.52" stroke-width="1.3"/>
    <text x="572" y="159" fill="#7dd3fc" font-size="11.2" font-weight="700" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.2">LOWER BUS // RESPONSIBILITY LAYER (CUSTODY, DELIVERY &amp; COMPLETION)</text>
    <rect x="572" y="172" width="106" height="42" rx="6" fill="#06101c" stroke="#1e334a" stroke-width="1.1"/>
    <text x="583" y="198" fill="#f8fafc" font-size="12.2" font-weight="600" font-family="Inter, Segoe UI, sans-serif">01 Assign</text>
    <line x1="678" y1="193" x2="690" y2="193" stroke="#38bdf8" stroke-width="1.5"/>
    <rect x="690" y="172" width="106" height="42" rx="6" fill="#06101c" stroke="#1e334a" stroke-width="1.1"/>
    <text x="701" y="198" fill="#f8fafc" font-size="12.2" font-weight="600" font-family="Inter, Segoe UI, sans-serif">02 Deliver</text>
    <line x1="796" y1="193" x2="808" y2="193" stroke="#38bdf8" stroke-width="1.5"/>
    <rect x="808" y="172" width="108" height="42" rx="6" fill="#06101c" stroke="#1e334a" stroke-width="1.1"/>
    <text x="818" y="198" fill="#f8fafc" font-size="12.2" font-weight="600" font-family="Inter, Segoe UI, sans-serif">03 Custody</text>
    <line x1="916" y1="193" x2="928" y2="193" stroke="#38bdf8" stroke-width="1.5"/>
    <rect x="928" y="172" width="106" height="42" rx="6" fill="#06101c" stroke="#1e334a" stroke-width="1.1"/>
    <text x="939" y="198" fill="#f8fafc" font-size="12.2" font-weight="600" font-family="Inter, Segoe UI, sans-serif">04 Return</text>
    <line x1="1034" y1="193" x2="1046" y2="193" stroke="#38bdf8" stroke-width="1.5"/>
    <rect x="1046" y="172" width="104" height="42" rx="6" fill="#06101c" stroke="#1e334a" stroke-width="1.1"/>
    <text x="1057" y="198" fill="#f8fafc" font-size="12.2" font-weight="600" font-family="Inter, Segoe UI, sans-serif">05 Accept</text>

    <!-- Full-Span Cross-Cutting Chassis Rail -->
    <rect x="12" y="258" width="1156" height="50" rx="8" fill="#17140b" stroke="#f59e0b" stroke-opacity="0.54" stroke-width="1.3"/>
    <circle cx="34" cy="283" r="4.5" fill="#f59e0b"/>
    <text x="50" y="287" fill="#fcd34d" font-size="11.8" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">CROSS-CUTTING //</text>
    <text x="200" y="287" fill="#f1f5f9" font-size="13" font-family="Inter, Segoe UI, sans-serif">LPAC Parser Jails &amp; 35-Reason Omissions (§02)  ·  Mid-Session Revocation (§07)  ·  Primary/Amber Vaults (§06)  ·  Sovereign Break-Glass (§08)</text>
  </svg>
</div>`;

const orderedStages = layer => `<section class="lifecycle-layer">
  <div class="ox-layer-meta"><h3>${esc(layer.name)}</h3><p>${esc(layer.subtitle)}</p></div>
  <ol>${layer.stages.map(stage => `<li>${esc(stage)}</li>`).join('')}</ol>
</section>`;

const articleLinks = article => {
  const primary = `/${article.slug}/`, brief = `/${article.num}/brief/`;
  const extra = article.artifactLinks.filter(link => link.href !== primary && link.href !== brief);
  return `<a class="node-primary-link" href="${esc(primary)}">Read §${esc(article.num)} →</a><a class="ox-chip-link" href="${esc(brief)}">Brief</a>${extra.map(link => `<a class="ox-chip-link" href="${esc(link.href)}">${esc(link.label)}</a>`).join('')}`;
};

const renderQuestion = article => `<article class="question-node" id="map-node-${esc(article.num)}" data-claim-ids="${esc(article.claimIds.join(' '))}">
  <div class="ox-node-top">
    <div class="node-header">
      <span class="card-num">§${esc(article.num)}</span>
      <span class="node-maturity">${esc(article.maturity)}</span>
    </div>
    <h4 class="node-question"><a href="/${esc(article.slug)}/">${esc(article.humanQuestion)}</a></h4>
    <p class="node-canonical-title">${esc(article.technicalTitle)}</p>
  </div>
  <div class="ox-node-body">
    <p class="node-short-answer">${prose(article.shortAnswer)}</p>
    <details class="node-disclosure">
      <summary>Mechanism, evidence &amp; scope limits</summary>
      <dl>
        <dt>Mechanism</dt>
        <dd>${prose(article.mechanism)}</dd>
        <dt>Evidence &amp; limitations</dt>
        <dd>${prose(article.evidenceAndLimits)}</dd>
      </dl>
      <p class="node-claims">Claim registry: ${article.claimIds.map(id => `<a href="/claims/#${esc(id)}">${esc(id)}</a>`).join(' · ')}</p>
    </details>
    <div class="node-links">${articleLinks(article)}</div>
  </div>
</article>`;

const zoneShortLabel = zone => ({
  'foundation': 'Foundation',
  'evidence': 'Evidence',
  'coordination-authority': 'Coordination & Authority',
  'execution-outcome': 'Execution & Outcome',
  'recovery-containment': 'Recovery & Containment',
  'independent-challenge': 'Independent Challenge'
}[zone.zoneId] || zone.zoneLabel);

const zoneNavHtml = `<nav class="ox-zone-nav" aria-label="Architecture zones">
  ${zones.map(z => `<a href="#zone-sec-${esc(z.zoneId)}" data-zone-target="${esc(z.zoneId)}">${esc(zoneShortLabel(z))}</a>`).join('')}
</nav>`;

const evidenceEpistemicCallout = `<aside class="ox-epistemic-callout" aria-labelledby="epistemic-callout-title">
  <p class="ox-zone-kicker">Epistemic Boundary · Omissions, Formulas &amp; Origin Lineage</p>
  <h4 id="epistemic-callout-title">What does the machine know it has not seen?</h4>
  <p>An unreadable contract page is part of the evidence problem. So is a spreadsheet formula hidden behind a cached number, or a conclusion repeated by three agents who inherited it from one original observation — three prints from the same negative.</p>
  <p>A trustworthy system needs a way to preserve the limits of its knowledge, particularly when an answer will be used to justify an action.</p>
</aside>`;

const renderZone = zone => `<section id="zone-sec-${esc(zone.zoneId)}" class="architecture-zone${zone.isCrossCutting ? ' zone-cross-cutting' : ''}${zone.isEvaluationTrack ? ' zone-evaluation' : ''}" aria-labelledby="zone-${esc(zone.zoneId)}">
  <div class="zone-intro">
    <div class="ox-zone-title-group">
      <p class="ox-zone-kicker">Zone ${esc(zone.zoneOrder)} · ${esc(zone.zoneRole)}</p>
      <h3 id="zone-${esc(zone.zoneId)}">${esc(zone.zoneLabel)}</h3>
    </div>
    <p class="ox-zone-desc">${esc(zone.zoneSummary)}</p>
  </div>
  ${zone.zoneId === 'evidence' ? evidenceEpistemicCallout : ''}
  <div class="zone-nodes zone-count-${zone.articles.length}">${zone.articles.map(renderQuestion).join('')}</div>
</section>`;

const tiers = `<section id="formal-confinement" class="assurance-continuum" aria-labelledby="assurance-continuum-title">
  <div class="ox-tier-head">
    <p class="lab-eyebrow">Assurance Continuum</p>
    <h3 id="assurance-continuum-title">Four tiers — implemented baseline to hardware roadmap</h3>
  </div>
  <div class="assurance-tier-grid">
    <article class="ox-tier-blade is-built"><strong>Tier 1 · Author-tested</strong><p>Deterministic 7-opcode EISA chamber, typed leases, monotonic generations, and MIT offline verifier.</p></article>
    <article class="ox-tier-blade is-built"><strong>Tier 2 · Author-tested on Windows NT</strong><p>OS-enforced execution boundary, suspended process handle inspection, file-share locks, and SQLite version checks.</p></article>
    <article class="ox-tier-blade is-proposed"><strong>Tier 3 · Proposed R&amp;D</strong><p>Linux Landlock/seccomp pre-exec parity, TPM 2.0 / Ed25519 signed receipts, and Lean 4 mechanization.</p></article>
    <article class="ox-tier-blade is-spec"><strong>Tier 4 · Specified</strong><p>FPGA / ASIC physical proxy execution latch; architectural continuation, not built today.</p></article>
  </div>
</section>`;

const home = `<div class="editorial-home architecture-home">
  <section id="series-index" class="lab-section" aria-labelledby="series-index-title">
    <span id="architecture" class="ox-anchor-alias" aria-hidden="true"></span>
    <div class="ox-sec-head ox-sec-head-stacked">
      <p class="lab-eyebrow">03 / Explore the Architecture</p>
      <h2 id="series-index-title">Ten questions every autonomous system must answer.</h2>
      <p class="ox-sec-lead">A database can truthfully report that a change occurred. An AI worker can truthfully report that it received an error. The organization can still owe someone a verified answer. These are different operational facts. A trustworthy system must preserve all of them.</p>
      <p class="ox-sec-sublead">${esc(lifecycle.summary)}</p>
    </div>

    ${zoneNavHtml}

    <div id="lawful-act-argument" class="architecture-intro">
      <h3 id="argument-title" class="ox-subhead">${esc(lifecycle.heading)}</h3>
      <div class="ox-desktop-svg">${dualLayerArchitectureSvg}</div>
      <details class="ox-mobile-svg-toggle">
        <summary>View full dual-layer architecture diagram</summary>
        ${dualLayerArchitectureSvg}
      </details>
      <div class="lifecycle-layers" role="region" aria-label="Two-layer operation and responsibility model">
        ${orderedStages(lifecycle.operationLayer)}
        ${orderedStages(lifecycle.responsibilityLayer)}
        <section class="lifecycle-controls">
          <div class="ox-layer-meta"><h3>Cross-cutting controls</h3><p>Active across both layers</p></div>
          <ul>${lifecycle.crossCuttingControls.map(control => `<li>${esc(control)}</li>`).join('')}</ul>
        </section>
      </div>
      <p class="lifecycle-caption"><strong>Oct 13 @ 17:56:01 MT · Coexisting states:</strong> Admission <code>admitted</code> · Destination effect <code>committed (v15)</code> · Result delivery <code>failed (lock contention)</code> · Task obligation <code>open</code> · Reconciliation <code>required</code>.</p>
    </div>

    <div id="architecture-map" class="architecture-map">${zones.map(renderZone).join('')}</div>
    ${tiers}
  </section>
</div>`;

const assurance = `<section class="portability-note assurance-system-map" id="system-map" aria-labelledby="assurance-map-title"><h2 id="assurance-map-title">0a. Authoritative System Map &amp; Evaluator Pathways</h2><p>Explore the same six zones and ten questions as the <a href="/#architecture-map">homepage architecture map</a>. The evaluation track is separate from the runtime lifecycle; recovery and containment cut across it.</p><p><strong>60 seconds:</strong> <a href="/#refusal-cases">Recorded refusals</a> and <a href="/#non-claim-discipline">claim boundaries</a> · <strong>5 minutes:</strong> <a href="/act-lab/">Act Lab</a> and <a href="/claims/">claim registry</a> · <strong>30 minutes:</strong> <a href="#baseline-vs-proposed">baseline vs. proposed</a> and <a href="#research-questions">research questions</a>.</p><div id="sysmap-explorer" class="assurance-map-zones">${zones.map(zone => `<section class="assurance-zone${zone.isCrossCutting ? ' zone-cross-cutting' : ''}${zone.isEvaluationTrack ? ' zone-evaluation' : ''}" aria-labelledby="assurance-zone-${esc(zone.zoneId)}"><h3 id="assurance-zone-${esc(zone.zoneId)}">${esc(zone.zoneOrder)} · ${esc(zone.zoneLabel)}</h3><p>${esc(zone.zoneSummary)}</p><ul>${zone.articles.map(article => `<li data-claim-ids="${esc(article.claimIds.join(' '))}"><strong>§${esc(article.num)} · <a href="/${esc(article.slug)}/">${esc(article.humanQuestion)}</a></strong><br><span>${esc(article.technicalTitle)}</span> · <a href="/${esc(article.num)}/brief/">1-Call Brief</a> · <a href="/#map-node-${esc(article.num)}">Homepage explanation</a></li>`).join('')}</ul></section>`).join('')}</div></section>`;

module.exports = { home, assurance };