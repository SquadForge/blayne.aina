'use strict';

// Both public maps are rendered from the presentation contract; claims remain in CLAIM_REGISTRY.
const { LIFECYCLE_LAYERS_MODEL: lifecycle, ARCHITECTURE_QUESTIONS_MAP: zones } = require('./homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js');
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prose = value => String(value).split(/(`[^`]+`)/g).map(part =>
  part.startsWith('`') && part.endsWith('`')
    ? `<code>${esc(part.slice(1, -1)).replace(/_/g, '_<wbr>')}</code>`
    : esc(part)
).join('');

// Bespoke Oxide Computer CAD-Style Dual-Bus Vector Architecture Schematic
const dualLayerArchitectureSvg = `<div class="ox-schematic-frame ox-dual-bus-frame" role="img" aria-label="AINA Dual-Layer Execution Architecture: Untrusted AI Proposal enters the Reference Monitor Gate, splitting into the physical Operation Bus and the organizational Responsibility Bus, spanned by Forensic Recovery Vaults and Sovereign Break-Glass Latches">
  <svg viewBox="0 0 1120 268" class="ox-svg-diagram" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <!-- Left Untrusted Planner Node -->
    <rect x="20" y="34" width="188" height="148" rx="8" fill="#0d1422" stroke="#475569" stroke-width="1.3"/>
    <text x="36" y="58" fill="#94a3b8" font-size="10" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.2">PHASE 1 // UNTRUSTED</text>
    <text x="36" y="82" fill="#f8fafc" font-size="14" font-weight="700" font-family="Inter, Segoe UI, sans-serif">AI Model / Planner</text>
    <text x="36" y="106" fill="#cbd5e1" font-size="11" font-family="Inter, Segoe UI, sans-serif">• Free cognitive latitude</text>
    <text x="36" y="125" fill="#cbd5e1" font-size="11" font-family="Inter, Segoe UI, sans-serif">• Emits typed proposals</text>
    <text x="36" y="144" fill="#fca5a5" font-size="10.5" font-family="JetBrains Mono, Consolas, monospace">0 write credentials</text>
    <text x="36" y="164" fill="#94a3b8" font-size="10" font-family="JetBrains Mono, Consolas, monospace">srv_ / ev_ refs required</text>

    <!-- Connector into Reference Monitor Gate -->
    <line x1="208" y1="108" x2="256" y2="108" stroke="#5eead4" stroke-width="2"/>
    <polygon points="256,108 248,103 248,113" fill="#5eead4"/>

    <!-- Center Double-Walled Reference Monitor Gate -->
    <rect x="258" y="24" width="214" height="168" rx="8" fill="#071a18" stroke="#34d399" stroke-width="1.8"/>
    <rect x="264" y="30" width="202" height="156" rx="5" fill="none" stroke="#34d399" stroke-opacity="0.32" stroke-width="1"/>
    <circle cx="280" cy="48" r="4.5" fill="#34d399"/>
    <text x="292" y="52" fill="#6ee7b7" font-size="10" font-weight="700" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.1">REFERENCE MONITOR</text>
    <text x="278" y="76" fill="#f8fafc" font-size="14" font-weight="700" font-family="Inter, Segoe UI, sans-serif">Machine Standing Gate</text>
    <text x="278" y="98" fill="#cbd5e1" font-size="10.8" font-family="JetBrains Mono, Consolas, monospace">1. Closed 7-opcode EISA</text>
    <text x="278" y="117" fill="#cbd5e1" font-size="10.8" font-family="JetBrains Mono, Consolas, monospace">2. Pinned RequestedAct</text>
    <text x="278" y="136" fill="#cbd5e1" font-size="10.8" font-family="JetBrains Mono, Consolas, monospace">3. CREATE_SUSPENDED</text>
    <text x="278" y="155" fill="#cbd5e1" font-size="10.8" font-family="JetBrains Mono, Consolas, monospace">4. Gen + SQLite v-lock</text>
    <text x="278" y="175" fill="#5eead4" font-size="10.5" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">model_calls: 0 at gate</text>

    <!-- Branching Buses out of Gate -->
    <path d="M 472 72 L 516 72" stroke="#34d399" stroke-width="2"/>
    <path d="M 472 146 L 516 146" stroke="#38bdf8" stroke-width="2"/>

    <!-- Upper Bus: Operation Layer -->
    <rect x="516" y="28" width="584" height="80" rx="8" fill="#0b1524" stroke="#34d399" stroke-opacity="0.5" stroke-width="1.2"/>
    <text x="530" y="48" fill="#6ee7b7" font-size="10" font-weight="700" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.1">UPPER BUS // OPERATION LAYER (PHYSICAL DESTINATION &amp; RECEIPTS)</text>
    <rect x="530" y="59" width="126" height="34" rx="5" fill="#07111e" stroke="#1e3a34" stroke-width="1"/>
    <text x="541" y="80" fill="#f8fafc" font-size="10.8" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">01 Proposal</text>
    <line x1="656" y1="76" x2="672" y2="76" stroke="#34d399" stroke-width="1.3"/>
    <rect x="672" y="59" width="126" height="34" rx="5" fill="#07111e" stroke="#1e3a34" stroke-width="1"/>
    <text x="683" y="80" fill="#f8fafc" font-size="10.8" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">02 Admission</text>
    <line x1="798" y1="76" x2="814" y2="76" stroke="#34d399" stroke-width="1.3"/>
    <rect x="814" y="59" width="126" height="34" rx="5" fill="#07111e" stroke="#1e3a34" stroke-width="1"/>
    <text x="825" y="80" fill="#f8fafc" font-size="10.8" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">03 Execution</text>
    <line x1="940" y1="76" x2="956" y2="76" stroke="#34d399" stroke-width="1.3"/>
    <rect x="956" y="59" width="130" height="34" rx="5" fill="#07111e" stroke="#1e3a34" stroke-width="1"/>
    <text x="966" y="80" fill="#f8fafc" font-size="10.8" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">04 Effect Log</text>

    <!-- Lower Bus: Responsibility Layer -->
    <rect x="516" y="116" width="584" height="80" rx="8" fill="#0b1524" stroke="#38bdf8" stroke-opacity="0.5" stroke-width="1.2"/>
    <text x="530" y="136" fill="#7dd3fc" font-size="10" font-weight="700" font-family="JetBrains Mono, Consolas, monospace" letter-spacing="1.1">LOWER BUS // RESPONSIBILITY LAYER (CUSTODY, DELIVERY &amp; COMPLETION)</text>
    <rect x="530" y="147" width="102" height="34" rx="5" fill="#07111e" stroke="#1e334a" stroke-width="1"/>
    <text x="539" y="168" fill="#f8fafc" font-size="10.3" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">01 Assign</text>
    <line x1="632" y1="164" x2="643" y2="164" stroke="#38bdf8" stroke-width="1.3"/>
    <rect x="643" y="147" width="102" height="34" rx="5" fill="#07111e" stroke="#1e334a" stroke-width="1"/>
    <text x="652" y="168" fill="#f8fafc" font-size="10.3" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">02 Deliver</text>
    <line x1="745" y1="164" x2="756" y2="164" stroke="#38bdf8" stroke-width="1.3"/>
    <rect x="756" y="147" width="104" height="34" rx="5" fill="#07111e" stroke="#1e334a" stroke-width="1"/>
    <text x="764" y="168" fill="#f8fafc" font-size="10.3" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">03 Custody</text>
    <line x1="860" y1="164" x2="871" y2="164" stroke="#38bdf8" stroke-width="1.3"/>
    <rect x="871" y="147" width="102" height="34" rx="5" fill="#07111e" stroke="#1e334a" stroke-width="1"/>
    <text x="880" y="168" fill="#f8fafc" font-size="10.3" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">04 Return</text>
    <line x1="973" y1="164" x2="984" y2="164" stroke="#38bdf8" stroke-width="1.3"/>
    <rect x="984" y="147" width="102" height="34" rx="5" fill="#07111e" stroke="#1e334a" stroke-width="1"/>
    <text x="993" y="168" fill="#f8fafc" font-size="10.3" font-weight="600" font-family="JetBrains Mono, Consolas, monospace">05 Accept</text>

    <!-- Full-Span Cross-Cutting Chassis Rail -->
    <rect x="20" y="210" width="1080" height="44" rx="7" fill="#14120b" stroke="#f59e0b" stroke-opacity="0.5" stroke-width="1.2"/>
    <circle cx="40" cy="232" r="4" fill="#f59e0b"/>
    <text x="54" y="236" fill="#fcd34d" font-size="10.5" font-weight="700" font-family="JetBrains Mono, Consolas, monospace">CROSS-CUTTING SUBSTRATE //</text>
    <text x="256" y="236" fill="#e2e8f0" font-size="10.5" font-family="Inter, Segoe UI, sans-serif">LPAC Parser Jails &amp; 35-Reason Omissions (§02) · Mid-Session Revocation (§07) · Primary/Amber Vaults (§06) · Sovereign Break-Glass (§08)</text>
  </svg>
</div>`;

const orderedStages = layer => `<section class="lifecycle-layer">
  <div class="ox-layer-meta"><h3>${esc(layer.name)}</h3><p>${esc(layer.subtitle)}</p></div>
  <ol>${layer.stages.map(stage => `<li>${esc(stage)}</li>`).join('')}</ol>
</section>`;

const articleLinks = article => {
  const primary = `/${article.slug}/`, brief = `/${article.num}/brief/`;
  const extra = article.artifactLinks.filter(link => link.href !== primary && link.href !== brief);
  return `<a class="node-primary-link" href="${esc(primary)}">Read §${esc(article.num)} →</a><a class="ox-chip-link" href="${esc(brief)}">1-Call Brief</a>${extra.map(link => `<a class="ox-chip-link" href="${esc(link.href)}">${esc(link.label)}</a>`).join('')}`;
};

const renderQuestion = article => `<article class="question-node" id="map-node-${esc(article.num)}" data-claim-ids="${esc(article.claimIds.join(' '))}">
  <div class="node-header">
    <span class="card-num">§${esc(article.num)}</span>
    <span class="node-maturity">${esc(article.maturity)}</span>
  </div>
  <h4 class="node-question"><a href="/${esc(article.slug)}/">${esc(article.humanQuestion)}</a></h4>
  <p class="node-canonical-title">§${esc(article.num)} · ${esc(article.technicalTitle)}</p>
  <p class="node-short-answer">${prose(article.shortAnswer)}</p>
  <details class="node-disclosure">
    <summary>Inspect mechanism, evidence &amp; scope limits</summary>
    <dl>
      <dt>Mechanism</dt>
      <dd>${prose(article.mechanism)}</dd>
      <dt>Evidence &amp; limitations</dt>
      <dd>${prose(article.evidenceAndLimits)}</dd>
    </dl>
    <p class="node-claims">Claim registry: ${article.claimIds.map(id => `<a href="/claims/#${esc(id)}">${esc(id)}</a>`).join(' · ')}</p>
  </details>
  <div class="node-links">${articleLinks(article)}</div>
</article>`;

const renderZone = zone => `<section class="architecture-zone${zone.isCrossCutting ? ' zone-cross-cutting' : ''}${zone.isEvaluationTrack ? ' zone-evaluation' : ''}" aria-labelledby="zone-${esc(zone.zoneId)}">
  <div class="zone-intro">
    <div class="ox-zone-title-group">
      <p class="lab-eyebrow">ZONE ${esc(zone.zoneOrder)} // ${esc(zone.zoneRole)}</p>
      <h3 id="zone-${esc(zone.zoneId)}">${esc(zone.zoneLabel)}</h3>
    </div>
    <p class="ox-zone-desc">${esc(zone.zoneSummary)}</p>
  </div>
  <div class="zone-nodes zone-count-${zone.articles.length}">${zone.articles.map(renderQuestion).join('')}</div>
</section>`;

const tiers = `<section id="formal-confinement" class="assurance-continuum" aria-labelledby="assurance-continuum-title">
  <div class="ox-tier-head">
    <p class="lab-eyebrow">ASSURANCE CONTINUUM // IMPLEMENTED BASELINE TO HARDWARE ROADMAP</p>
    <h3 id="assurance-continuum-title">Four tiers of enforcement assurance</h3>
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
    <div class="ox-sec-head">
      <div>
        <p class="lab-eyebrow">03 / EXPLORE THE ARCHITECTURE</p>
        <h2 id="series-index-title">The architecture through ten human questions.</h2>
      </div>
      <p class="ox-sec-lead">${esc(lifecycle.summary)}</p>
    </div>

    <div id="lawful-act-argument" class="architecture-intro">
      <h3 id="argument-title" class="ox-subhead">${esc(lifecycle.heading)}</h3>
      ${dualLayerArchitectureSvg}
      <div class="lifecycle-layers" role="region" aria-label="Two-layer operation and responsibility model">
        ${orderedStages(lifecycle.operationLayer)}
        ${orderedStages(lifecycle.responsibilityLayer)}
        <section class="lifecycle-controls">
          <div class="ox-layer-meta"><h3>Cross-cutting controls</h3><p>Active across both layers</p></div>
          <ul>${lifecycle.crossCuttingControls.map(control => `<li>${esc(control)}</li>`).join('')}</ul>
        </section>
      </div>
      <p class="lifecycle-caption"><strong>OCTOBER 13 @ 17:56:01 MT // COEXISTING STATES:</strong> Admission: <code>admitted</code> · Destination effect: <code>committed (v15)</code> · Result delivery: <code>failed (lock contention)</code> · Task obligation: <code>open</code> · Reconciliation: <code>required</code>.</p>
    </div>

    <div id="architecture-map" class="architecture-map">${zones.map(renderZone).join('')}</div>
    ${tiers}
  </section>
</div>`;

const assurance = `<section class="portability-note assurance-system-map" id="system-map" aria-labelledby="assurance-map-title"><h2 id="assurance-map-title">0a. Authoritative System Map &amp; Evaluator Pathways</h2><p>Explore the same six zones and ten questions as the <a href="/#architecture-map">homepage architecture map</a>. The evaluation track is separate from the runtime lifecycle; recovery and containment cut across it.</p><p><strong>60 seconds:</strong> <a href="/#refusal-cases">Recorded refusals</a> and <a href="/#non-claim-discipline">claim boundaries</a> · <strong>5 minutes:</strong> <a href="/act-lab/">Act Lab</a> and <a href="/claims/">claim registry</a> · <strong>30 minutes:</strong> <a href="#baseline-vs-proposed">baseline vs. proposed</a> and <a href="#research-questions">research questions</a>.</p><div id="sysmap-explorer" class="assurance-map-zones">${zones.map(zone => `<section class="assurance-zone${zone.isCrossCutting ? ' zone-cross-cutting' : ''}${zone.isEvaluationTrack ? ' zone-evaluation' : ''}" aria-labelledby="assurance-zone-${esc(zone.zoneId)}"><h3 id="assurance-zone-${esc(zone.zoneId)}">${esc(zone.zoneOrder)} · ${esc(zone.zoneLabel)}</h3><p>${esc(zone.zoneSummary)}</p><ul>${zone.articles.map(article => `<li data-claim-ids="${esc(article.claimIds.join(' '))}"><strong>§${esc(article.num)} · <a href="/${esc(article.slug)}/">${esc(article.humanQuestion)}</a></strong><br><span>${esc(article.technicalTitle)}</span> · <a href="/${esc(article.num)}/brief/">1-Call Brief</a> · <a href="/#map-node-${esc(article.num)}">Homepage explanation</a></li>`).join('')}</ul></section>`).join('')}</div></section>`;

module.exports = { home, assurance };
