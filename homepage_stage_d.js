'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { EVIDENCE_EXHIBITS: evidence, ARCHITECT_PROFILE: architect, CONVERSION_AND_DIRECTORY: next } = require('./homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js');
const root = __dirname, proof = path.join(root, 'proof');
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prose = value => String(value).split(/(`[^`]+`)/g).map(part => {
  if (part.startsWith('`') && part.endsWith('`')) {
    const inner = part.slice(1, -1);
    const safe = inner.length > 26 ? esc(inner).replace(/_/g, '_<wbr>') : esc(inner);
    return `<code>${safe}</code>`;
  }
  return esc(part);
}).join('');
const json = file => JSON.parse(fs.readFileSync(path.join(proof, file), 'utf8'));

function statusToneClass(status) {
  const s = status.toLowerCase();
  if (s.includes('offline') || s.includes('implemented')) return 'ox-pill-ok';
  if (s.includes('author')) return 'ox-pill-cyan';
  if (s.includes('specified')) return 'ox-pill-warn';
  return 'ox-pill-muted';
}

function render(articles) {
  const qualification = json('conformance/conformance_45_manifest.json');
  const evidenceManifest = json('conformance/evidence_20_manifest.json');
  const checksums = fs.readFileSync(path.join(proof, 'SHA256SUMS.txt'), 'utf8').split(/\r?\n/).filter(line => /^[a-f0-9]{64}\s+/.test(line));
  const schemaCount = fs.readdirSync(path.join(proof, 'schemas')).filter(name => name.endsWith('.json')).length;
  const chunkCount = articles.reduce((sum, article) => sum + article.parts.length, 0);
  const metrics = {
    articles: articles.length,
    chunks: chunkCount,
    total: qualification.cases.length,
    passed: qualification.passed_cases,
    governance: qualification.governance_case_count,
    evidence: evidenceManifest.cases.length,
    seconds: qualification.execution.duration_seconds,
    schemas: schemaCount,
    files: checksums.length
  };
  if (
    metrics.articles !== 10 || metrics.chunks !== 57 || metrics.total !== 45 ||
    metrics.passed !== metrics.total || metrics.governance !== 25 || metrics.evidence !== 20 ||
    qualification.evidence_case_count !== metrics.evidence || metrics.schemas !== 12 ||
    metrics.files !== 39 || metrics.seconds.toFixed(2) !== '118.75'
  ) {
    throw new Error('Stage D presentation counts differ from authoritative publication artifacts');
  }
  const verifier = execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['-B', path.join(proof, 'verify_refusal_proof.py')], { encoding: 'utf8' });
  if (!verifier.includes('18/18 positive & 26/26 negative')) throw new Error('Stage D schema vector counts differ from the offline verifier');

  const cards = evidence.exhibits.map(item => {
    const receiptPath = item.artifact.href.replace(/^\/proof\//, '');
    const receipt = json(receiptPath);
    if (receipt.refusal_receipt.reason_code !== item.faultCode || receipt.refusal_receipt.disposition !== 'REFUSED') {
      throw new Error(`Receipt mismatch: ${item.id}`);
    }
    let fixture = '', digest = '';
    if (receipt.protected_target && receipt.protected_target.fixture) {
      const target = receipt.protected_target;
      const bytes = fs.readFileSync(path.join(proof, 'refusal', target.fixture));
      const hash = crypto.createHash('sha256').update(bytes).digest('hex');
      if (
        bytes.length !== target.bytes || receipt.pre_attempt.bytes !== bytes.length ||
        receipt.post_refusal.bytes !== bytes.length || receipt.pre_attempt.sha256 !== hash ||
        receipt.post_refusal.sha256 !== hash
      ) {
        throw new Error(`Fixture mismatch: ${item.id}`);
      }
      const excerpt = item.observation.match(/([a-f0-9]{8})…([a-f0-9]{6,8})/);
      if (!item.observation.includes(bytes.length.toLocaleString('en-US')) || !excerpt || !hash.startsWith(excerpt[1]) || !hash.endsWith(excerpt[2])) {
        throw new Error(`Presentation observation drift: ${item.id}`);
      }
      if (item.id === 'case-c' && (receipt.execution.model_calls !== 0 || receipt.pre_attempt.effects !== 0 || receipt.post_refusal.effects !== 0)) {
        throw new Error('Case C isolation or mutation count changed');
      }
      if (item.id === 'case-a' && (receipt.hostile_proposal.selector.unit !== 'unicode_scalar' || receipt.hostile_proposal.selector.start !== 0 || receipt.hostile_proposal.selector.end !== 9999)) {
        throw new Error('Case A selector differs from presentation');
      }
      fixture = `<a class="ox-chip-link" href="/proof/refusal/${esc(target.fixture)}">Fixture (${bytes.length.toLocaleString('en-US')} B) ↓</a>`;
      digest = `<div class="digest-line"><span>SHA-256: <code title="${esc(hash)}">${esc(hash.slice(0, 8))}…${esc(hash.slice(-8))}</code></span> <button type="button" class="copy-btn evidence-copy" data-copy="${esc(hash)}" aria-label="Copy full SHA-256 for ${esc(item.label.replace(/`/g, ''))}">Copy digest</button></div>`;
    } else {
      if (receipt.pre_attempt.file_presence !== 'absent' || receipt.post_refusal.file_presence !== 'absent' || receipt.pre_attempt.sha256 || receipt.post_refusal.sha256) {
        throw new Error('Reason-only refusal must not claim a preimage');
      }
      if (receipt.hostile_proposal.expected_generation !== 8 || receipt.hostile_proposal.observed_current_generation !== 1) {
        throw new Error('Case D generations differ from presentation');
      }
      fixture = '<span class="ox-absent-note">No fixture: destination was absent before and after refusal.</span>';
    }
    return `<article class="evidence-card" id="${esc(item.id)}" data-claim-ids="${esc(item.claimIds.join(' '))}">
      <div class="ox-ev-head">
        <span class="ox-pill ox-pill-err">REFUSED</span>
        <code class="ox-fault-code">${esc(item.faultCode)}</code>
      </div>
      <h3 id="tab-${esc(item.id)}"><span${item.id === 'case-c' ? ' id="hero-case-c-title"' : ''}>${prose(item.label)}</span></h3>
      <dl>
        <div><dt>Claim</dt><dd>${prose(item.claim)}</dd></div>
        <div><dt>Mechanism</dt><dd>${prose(item.mechanism)}</dd></div>
        <div><dt>Observation</dt><dd>${prose(item.observation)}${digest}</dd></div>
        <div><dt>Artifact</dt><dd class="ox-artifact-links"><a class="ox-chip-link" href="${esc(item.artifact.href)}">${esc(item.artifact.label)} ↗</a> ${fixture}</dd></div>
        <div><dt>Boundary</dt><dd>${prose(item.boundary)}</dd></div>
      </dl>
      <p class="evidence-claims">Bound claim: ${item.claimIds.map(id => `<a href="/claims/#${esc(id)}">${esc(id)}</a>`).join(' · ')}</p>
    </article>`;
  }).join('');

  const maturity = evidence.maturityVocabulary.map(row => `<tr>
    <th scope="row"><span class="ox-pill ${statusToneClass(row.status)}">${esc(row.status)}</span></th>
    <td data-label="Meaning">${prose(row.meaning)}</td>
    <td data-label="Current scope">${prose(row.currentScope)}</td>
  </tr>`).join('');

  const judgment = evidence.researchJudgment;
  const judgmentHtml = `<section id="research-judgment" class="lab-section ox-judgment-section" aria-labelledby="research-judgment-title">
      <div class="ox-sec-head ox-sec-head-stacked">
        <p class="lab-eyebrow">${esc(judgment.eyebrow)}</p>
        <h2 id="research-judgment-title">${esc(judgment.heading)}</h2>
      </div>
      <div class="ox-judgment-grid">
        ${judgment.items.map(item => `<article class="ox-judgment-item">
          <p class="ox-judgment-date">${esc(item.date)}</p>
          <h3>${esc(item.title)}</h3>
          <p class="ox-judgment-summary">${esc(item.summary)}</p>
          <p class="ox-judgment-outcome">${esc(item.outcome)}</p>
          <a class="ox-judgment-link" href="${esc(item.href)}">${esc(item.linkLabel)} →</a>
        </article>`).join('')}
      </div>
      <p class="ox-judgment-conclusion">${esc(judgment.conclusion)}</p>
    </section>`;

  const renderPathwayLabel = label => ({
    'Advisory & Engagement Scope (§09)': 'Advisory & Scope (§09)'
  }[label] || label);

  const pathways = next.pathways.map(item => `<article class="pathway-card pathway-${esc(item.id)}" id="pathway-${esc(item.id)}">
    <p class="ox-pathway-audience">${esc(item.audience)}</p>
    <h3>${esc(item.title)}</h3>
    <p>${prose(item.description)}</p>
    <div class="pathway-links">${item.links.map((l, i) => `<a class="${i === 0 ? 'ox-pathway-primary' : 'ox-pathway-link'}" href="${esc(l.href)}"><span>${esc(renderPathwayLabel(l.label))}</span><span aria-hidden="true">→</span></a>`).join('')}</div>
  </article>`).join('');

  // Categorize the 10 directory links into 3 calm columns inside #ai-reading-tiers
  const tiersList = next.machineReadableDirectory.tiers.map(item => {
    let label = item.label;
    if (item.href === '/articles/') label = `All ${metrics.articles} Articles & ${metrics.chunks} Chunks`;
    return { ...item, label };
  });
  const dirGroups = [
    {
      title: 'Bounded AI Feeds',
      items: tiersList.filter(t => ['/llms-orientation.txt', '/ai-brief.txt', '/llms.txt'].includes(t.href))
    },
    {
      title: 'Reading & Corpus',
      items: tiersList.filter(t => ['/ai-brief/', '/articles/', '/llms-full.txt'].includes(t.href))
    },
    {
      title: 'Verification & Source',
      items: tiersList.filter(t => !['/llms-orientation.txt', '/ai-brief.txt', '/llms.txt', '/ai-brief/', '/articles/', '/llms-full.txt'].includes(t.href))
    }
  ];
  const dirGroupsHtml = dirGroups.map(g => `<div class="ox-dir-col">
    <h3>${esc(g.title)}</h3>
    <ul class="ox-sdk-endpoints">${g.items.map(item => `<li><a href="${esc(item.href)}"><span class="ox-dir-label">${esc(item.label)}</span><code>${esc(item.code)}</code></a></li>`).join('')}</ul>
  </div>`).join('');

  return `<div class="editorial-home stage-d">
  <div class="ox-band-forensic">
    <section class="lab-section evidence-section" id="refusal-cases" aria-labelledby="refusal-exhibit-title">
      <span id="evidence" class="ox-anchor-alias" aria-hidden="true"></span>
      <div class="ox-sec-head ox-sec-head-stacked">
        <p class="lab-eyebrow">${esc(evidence.sectionEyebrow)}</p>
        <h2 id="refusal-exhibit-title">${esc(evidence.heading)}</h2>
        <p class="ox-sec-lead">${esc(evidence.intro)}</p>
        <p class="ox-ev-jump">See also: <a href="#research-judgment">What the experiments taught me →</a> (October 8, October 13, and Semantic Switch)</p>
      </div>

      <section class="verifier-panel" aria-labelledby="verifier-title">
        <div class="ox-console-chrome">
          <div class="ox-chrome-dots" aria-hidden="true"><span></span><span></span><span></span></div>
          <span class="ox-chrome-title">Offline Verifier · Python 3 Stdlib · Zero API Keys</span>
          <span class="ox-chrome-tag">${metrics.files}/${metrics.files} SHA-256</span>
        </div>
        <div class="ox-verifier-body">
          <div class="ox-verifier-copy">
            <h3 id="verifier-title">Verify the retained evidence offline in under 10 seconds</h3>
            <p>Checks ${metrics.files} manifest digests, ${evidence.exhibits.length} refusal receipts, ${metrics.schemas} closed Draft-07 schemas (18 positive and 26 negative vectors), and ${metrics.total} recorded qualification cases without executing the private <code>squad.exe</code> runtime.</p>
            <div class="ox-metrics-strip">
              <span class="ox-metric-badge"><strong>${metrics.passed}/${metrics.total}</strong> isolated cases (${metrics.governance} gov + ${metrics.evidence} evidence · ${metrics.seconds.toFixed(2)}s harness; not a generalized safety score)</span>
              <a class="ox-chip-link" href="/proof/conformance/conformance_45_manifest.json">45-Case Manifest ↗</a>
              <a class="ox-chip-link" href="/refusal-proof/">Refusal Explorer →</a>
            </div>
          </div>
          <div class="ox-verifier-term">
            <p class="ox-term-label">Local checkout or zero-clone archive check</p>
            <pre><code>${esc(evidence.verifiedCliCommand)}\n${esc(evidence.verifiedAltCliCommand)}\n\n# Zero-clone archive check:\n${esc(evidence.verifiedCurlOneLiner)}</code></pre>
            <div class="ox-term-actions">
              <button type="button" class="evidence-copy ox-btn-primary" data-copy="${esc(evidence.verifiedCurlOneLiner)}">Copy one-line verifier</button>
              <a class="ox-btn-secondary" href="/proof/aina-refusal-proof-pack-v1.zip">Download Proof Pack (.zip)</a>
            </div>
          </div>
        </div>
      </section>

      <div class="evidence-grid">${cards}</div>
      <noscript><style>.stage-d [data-copy]{display:none}</style><p>The full fixture digests are available in each linked receipt.</p></noscript>
    </section>

    <section id="non-claim-discipline" class="lab-section ox-maturity-section" aria-labelledby="non-claim-title">
      <div class="ox-sec-head ox-sec-head-stacked">
        <p class="lab-eyebrow">Research Maturity · Claim Boundaries</p>
        <h2 id="non-claim-title">What is built, verified, and still proposed.</h2>
        <p class="ox-sec-lead">Every proposition maps to an explicit evidentiary tier. Challenge any individual claim in the <a href="/claims/">Claim-to-Evidence Registry →</a></p>
      </div>
      <div class="maturity-table-scroll">
        <table class="ox-maturity-table">
          <thead><tr><th scope="col">Status</th><th scope="col">Meaning</th><th scope="col">Current scope</th></tr></thead>
          <tbody>${maturity}</tbody>
        </table>
      </div>
      <p class="ox-ceiling-bar"><strong>v1 operational ceiling:</strong> Single-row SQLite acts (<code>&le; 64</code> fields, <code>&le; 16 KiB</code>), 15-minute lease TTL clamp, and solo-author single-workstation Windows NT baseline (no standalone per-gate latency benchmark published yet). <a href="/research-assurance/#baseline-vs-proposed">Baseline vs. Proposed R&amp;D →</a></p>
    </section>

    ${judgmentHtml}
  </div>

  <div class="ox-band-architect">
    <section id="about-blayne" class="lab-section architect-section" aria-labelledby="about-blayne-title">
      <span id="architect" class="ox-anchor-alias" aria-hidden="true"></span>
      <div class="ox-architect-layout">
        <aside class="ox-architect-identity">
          <div class="ox-monogram" aria-hidden="true">BA</div>
          <p class="ox-architect-kicker">05 / THE ARCHITECT</p>
          <p class="ox-architect-name">Blayne Aina</p>
          <p class="ox-architect-title">Principal Systems Architect</p>
          <p class="ox-architect-specs">Enterprise Systems Integration · AI Governance · Autonomous Systems</p>
          <p class="ox-architect-meta">U.S. Marine Corps Veteran · <span class="ox-nowrap">Denver, Colorado</span></p>
          <div class="brief-links">
            <a class="ox-brief-link is-primary-row" href="/briefs/Blayne_Aina_CV_2026.pdf">Professional CV <span aria-hidden="true">↓</span></a>
            <a class="ox-brief-link" href="/briefs/AINA_Technical_Overview_2026.pdf">Technical Overview <span aria-hidden="true">↓</span></a>
            <a class="ox-brief-link is-primary-row" href="mailto:me@blayneaina.com?subject=Professional%20Opportunity">Get in touch <span aria-hidden="true">→</span></a>
            <a class="ox-brief-mail" href="mailto:me@blayneaina.com">me@blayneaina.com</a>
          </div>
        </aside>

        <div class="ox-architect-content">
          <div class="ox-arch-opening">
            <h2 id="about-blayne-title">I like to get the people who built the system and the people who have to live with it in the same room.</h2>
            <p>Give us a whiteboard, a couple of hours, and one reasonably complicated business process.</p>
            <p>Somewhere during that conversation, somebody from operations is going to get up, take the marker out of my hand, and explain why what I just drew on the board won&#39;t work on the last Friday of the month.</p>
            <p class="ox-arch-beat">That&#39;s the person I wanted in the meeting.</p>
            <p>I have spent a considerable portion of my career working across the boundaries of engineering, business operations, data management, and executive decision-making. I am comfortable discussing the implications of an architectural decision with a CEO in the morning and spending the afternoon investigating why two systems disagree about the state of a single record.</p>
            <p>I enjoy both conversations. Frequently, they&#39;re about the same problem.</p>
          </div>

          <div class="ox-arch-chapters">
            <section class="ox-arch-chapter" aria-labelledby="arch-ch-01">
              <span class="ox-arch-ch-num">01</span>
              <div class="ox-arch-ch-body">
                <h3 id="arch-ch-01">Understanding the business the software is supposed to serve</h3>
                <p>I have worked with six-location retail operations, seven affiliated logistics companies, more than 800 intermodal freight carriers, and education datasets containing millions of personnel records across hundreds of organizations.</p>
                <p>These environments have very different definitions of identity, ownership, completion, and acceptable risk.</p>
                <p>Before I design an integration, I want to know who owns the information, who depends on it, what decisions are being made with it, what happens when it arrives late, and who gets the phone call when it&#39;s wrong.</p>
                <p>The answers have a considerable influence on the architecture.</p>
              </div>
            </section>

            <section class="ox-arch-chapter" aria-labelledby="arch-ch-02">
              <span class="ox-arch-ch-num">02</span>
              <div class="ox-arch-ch-body">
                <h3 id="arch-ch-02">Directing nine concurrent AI engineering environments</h3>
                <p>Building AINA gave me an opportunity to investigate a question that I suspect a great many engineering organizations are going to have to answer.</p>
                <p class="ox-arch-pull-q">What happens to the responsibilities of the systems architect when the cost of producing code drops dramatically?</p>
                <p>At one point I had nine concurrent AI coding environments working on different portions of the same architecture, in the same repository, on the same workstation.</p>
                <p>I could assign one environment the implementation of a document parser, another the mechanics of a Windows file lock, and a third the development of tests intended to break both.</p>
                <p>Somebody still had to understand what a change in the parser&#39;s treatment of missing evidence would mean to a decision being made several components downstream.</p>
                <p class="ox-arch-beat">That was my responsibility.</p>
                <p>I retained ownership of the system architecture, state machines, interface contracts, engineering decomposition, acceptance criteria, and the technical claims I was prepared to publish.</p>
                <p>An interesting consequence of building AINA this way was that I became one of the first people who needed the machinery I was building.</p>
                <p class="ox-arch-inline-links"><a href="/04-the-room-why-git-and-chat-are-not-coordination-planes/">Read §04 — The Room: Why Git and Chat Are Not Coordination Planes →</a></p>
              </div>
            </section>

            <section class="ox-arch-chapter" aria-labelledby="arch-ch-03">
              <span class="ox-arch-ch-num">03</span>
              <div class="ox-arch-ch-body">
                <h3 id="arch-ch-03">Knowing when the architect is wrong</h3>
                <p>On October 8, I wrote an acceptance test that was impossible to satisfy.</p>
                <p>I had authorized two successive changes to a database record and then asked the system to establish that both values were still present in the same field at the same time.</p>
                <p>It refused to certify completion.</p>
                <p>Five days later, a different experiment satisfied its acceptance criteria while exposing a genuine defect in my own broker.</p>
                <p>I published both results.</p>
                <div class="ox-arch-disagree">
                  <p>One of the more useful characteristics of a well-designed engineering environment is its ability to disagree with the person who designed it.</p>
                  <p>I want that characteristic in the people I work with, too.</p>
                </div>
                <p class="ox-arch-inline-links">
                  <a href="/01-an-ai-output-is-not-an-act/#record-p04">Examine the experimental record →</a>
                  <a href="/10-the-write-landed-the-call-failed/#case-2026-10-13">Read the October 13 case study →</a>
                </p>
              </div>
            </section>
          </div>

          <div class="ox-arch-experience">
            <h2 class="ox-arch-subhead">Selected professional experience</h2>
            <div id="career-snapshot" class="ox-arch-timeline" role="region" aria-label="Selected professional experience">
              <article class="ox-career-row">
                <p class="ox-career-period">2025–Present · Independent Research &amp; Engineering</p>
                <div class="ox-career-detail">
                  <h3>Creator &amp; Principal Systems Architect — AINA</h3>
                  <p>Designed and directed the development of an independent AI execution-governance architecture, including a Windows Rust reference implementation, multi-agent coordination environment, document evidence infrastructure, deterministic proposal evaluation, governed execution, recovery mechanisms, and publicly inspectable verification materials.</p>
                  <p>Three independently authored U.S. provisional patent applications filed in 2026.</p>
                </div>
              </article>
              <article class="ox-career-row">
                <p class="ox-career-period">2022–2025 · Enterprise Education Data &amp; CRM</p>
                <div class="ox-career-detail">
                  <h3>Integrations Specialist / Data Engineer</h3>
                  <p>Worked across an education technology ecosystem of approximately 300 organizations and five million personnel records. Designed and maintained enterprise data integrations, entity-resolution processes, organizational hierarchies, deduplication workflows, and synchronization pipelines spanning Salesforce, HubSpot, Microsoft Dynamics, NetSuite, and SQL.</p>
                </div>
              </article>
              <article class="ox-career-row">
                <p class="ox-career-period">2019–2022 · TCompanies / DrayMaster</p>
                <div class="ox-career-detail">
                  <h3>Director, Marketing Automation Systems</h3>
                  <p>Consolidated six years of operational history across seven affiliated logistics businesses. Developed CRM infrastructure and conditional onboarding workflows supporting 800+ intermodal freight carriers. Facilitated operational scenario development and workflow design for photographic-evidence systems.</p>
                </div>
              </article>
              <article class="ox-career-row">
                <p class="ox-career-period">2015–2018 · Jacuzzi Colorado / Spa Palace</p>
                <div class="ox-career-detail">
                  <h3>Marketing &amp; Technology Director</h3>
                  <p>Modernized interconnected retail, inventory, communications, customer management, and e-commerce systems across six locations, including the migration of more than 15,000 products.</p>
                </div>
              </article>
              <div class="ox-career-row ox-career-earlier">
                <p class="ox-career-period">Earlier career · Enterprise Technology, Independent Consulting &amp; Military Service</p>
                <div class="ox-career-detail">
                  <p>Founded and operated technology consulting businesses, delivered hundreds of custom software and database systems, trained technical and marketing teams across 13 states, and served in the United States Marine Corps as a Combat Correspondent, Photojournalist, and Northern Bureau Chief.</p>
                </div>
              </div>
            </div>
            <p class="ox-arch-cv-link"><a href="/briefs/Blayne_Aina_CV_2026.pdf">View complete professional history and technical qualifications ↓</a></p>
          </div>

          <div class="ox-arch-bring" id="employment-invitation">
            <h2 class="ox-arch-subhead">What I would bring to your organization</h2>
            <p>If you already have an experienced engineering department, an established technology stack, and several years invested in your existing infrastructure, the first thing I would want to do is understand what you&#39;ve built.</p>
            <p>You may already have many of the mechanisms I&#39;ve spent the last year investigating. You may have solved some of these problems considerably better than I have.</p>
            <p class="ox-arch-beat">I&#39;d like to find out.</p>
            <p>I&#39;m particularly interested in working with organizations that are moving AI into consequential enterprise operations and are prepared to think seriously about the engineering responsibilities that accompany that decision.</p>
            <p>I welcome conversations about principal-level architecture, engineering leadership, enterprise AI integration, and applied AI governance roles.</p>
            <p><strong>You don&#39;t have to be interested in adopting AINA to be interested in employing me.</strong> The research is an opportunity for you to examine how I think, how I approach unfamiliar problems, how I organize complex engineering work, and what I do when the evidence disagrees with me.</p>

            <div class="ox-arch-closing">
              <div class="ox-gold-rule ox-gold-rule-wide" aria-hidden="true"></div>
              <p class="ox-arch-closing-intro"><strong>If we were sitting across the table from one another tomorrow morning, I&#39;d probably start with a fairly simple question.</strong></p>
              <p class="ox-arch-closing-question">What is something you&#39;d like to let AI do in your organization that you still aren&#39;t comfortable letting it do?</p>
              <p class="ox-arch-closing-reply">I&#39;d be interested in hearing why.</p>
              <div class="ox-arch-actions">
                <a class="ox-btn-primary" href="mailto:me@blayneaina.com?subject=Professional%20Opportunity">Discuss a professional opportunity&nbsp;→</a>
                <a class="ox-btn-secondary" href="/briefs/Blayne_Aina_CV_2026.pdf">Download my CV&nbsp;↓</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>

  <div class="ox-band-horizon">
    <section id="bring-one-boundary" class="lab-section pathways-section" aria-labelledby="pathways-title">
      <span id="engagement" class="ox-anchor-alias" aria-hidden="true"></span>
      <div class="ox-sec-head ox-sec-head-stacked">
        <p class="lab-eyebrow">${esc(next.sectionEyebrow)}</p>
        <h2 id="pathways-title">${esc(next.heading)}</h2>
        <p class="ox-sec-lead">${esc(next.intro)}</p>
      </div>
      <div class="pathways-grid">${pathways}</div>
      <div class="ox-closing-statement">
        <blockquote>${esc(next.ClosingAphorism)}</blockquote>
      </div>
    </section>

    <section id="ai-reading-tiers" class="lab-section machine-directory-stage-d" aria-labelledby="directory-title">
      <div class="ox-dir-head">
        <div>
          <p class="ox-zone-kicker">Automated Discovery · Bounded UTF-8 Tiers</p>
          <h2 id="directory-title">${esc(next.machineReadableDirectory.heading)}</h2>
        </div>
        <p>${esc(next.machineReadableDirectory.note)}</p>
      </div>
      <div class="ox-dir-groups">${dirGroupsHtml}</div>
    </section>
  </div>
</div>`;
}

module.exports = { render, evidence };