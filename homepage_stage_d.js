'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { EVIDENCE_EXHIBITS: evidence, ARCHITECT_PROFILE: architect, CONVERSION_AND_DIRECTORY: next } = require('./homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js');
const root = __dirname, proof = path.join(root, 'proof');
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const prose = value => String(value).split(/(`[^`]+`)/g).map(part =>
  part.startsWith('`') && part.endsWith('`')
    ? `<code>${esc(part.slice(1, -1)).replace(/_/g, '_<wbr>')}</code>`
    : esc(part)
).join('');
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
      digest = `<div class="digest-line"><span>SHA-256: <code title="${esc(hash)}">${esc(hash.slice(0, 8))}…${esc(hash.slice(-8))}</code></span> <button type="button" class="copy-btn evidence-copy" data-copy="${esc(hash)}" aria-label="Copy full SHA-256 for ${esc(item.label.replace(/`/g, ''))}">Copy SHA-256</button></div>`;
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

  const profile = architect.recursiveEngineeringPoints.map((point, idx) => `<div class="ox-pillar-card">
    <span class="ox-step-num">0${idx + 1}</span>
    <h3>${esc(point.title)}</h3>
    <p>${prose(point.detail)}</p>
  </div>`).join('');

  const delivery = architect.deliveryGrid.map(entry => `<article class="ox-career-card">
    <p class="lab-eyebrow">${esc(entry.period)}</p>
    <h3>${esc(entry.role)}</h3>
    <p>${prose(entry.summary)}</p>
  </article>`).join('');

  const pathways = next.pathways.map(item => `<article class="pathway-card pathway-${esc(item.id)}" id="pathway-${esc(item.id)}">
    <p class="lab-eyebrow">${esc(item.audience)}</p>
    <h3>${esc(item.title)}</h3>
    <p>${prose(item.description)}</p>
    <div class="pathway-links">${item.links.map(l => `<a class="ox-chip-link" href="${esc(l.href)}">${esc(l.label)} →</a>`).join('')}</div>
  </article>`).join('');

  const tiers = next.machineReadableDirectory.tiers.map(item => {
    let label = item.label;
    if (item.href === '/articles/') label = `All ${metrics.articles} Articles & ${metrics.chunks} Chunks`;
    return `<li><a href="${esc(item.href)}"><span class="ox-dir-label">${esc(label)}</span><code>${esc(item.code)}</code></a></li>`;
  }).join('');

  return `<div class="editorial-home stage-d">
  <section class="lab-section evidence-section" id="refusal-cases" aria-labelledby="refusal-exhibit-title">
    <div class="ox-sec-head">
      <div>
        <p class="lab-eyebrow">${esc(evidence.sectionEyebrow)}</p>
        <h2 id="refusal-exhibit-title">${esc(evidence.heading)}</h2>
      </div>
      <p class="ox-sec-lead">${esc(evidence.intro)}</p>
    </div>

    <div class="evidence-grid">${cards}</div>
    <noscript><style>.stage-d [data-copy]{display:none}</style><p>The full fixture digests are available in each linked receipt.</p></noscript>

    <section class="verifier-panel" aria-labelledby="verifier-title">
      <div class="ox-console-chrome">
        <div class="ox-chrome-dots" aria-hidden="true"><span></span><span></span><span></span></div>
        <span class="ox-chrome-title">OFFLINE VERIFIER // PYTHON 3 STDLIB · ZERO API KEYS</span>
        <span class="ox-chrome-tag">${metrics.files}/${metrics.files} SHA-256</span>
      </div>
      <div class="ox-verifier-body">
        <div class="ox-verifier-copy">
          <h3 id="verifier-title">Verify the retained evidence offline in under 10 seconds</h3>
          <p>Verifies ${metrics.files} manifest digests, ${evidence.exhibits.length} refusal receipts, ${metrics.schemas} closed Draft-07 schemas (18 positive and 26 negative vectors), and ${metrics.total} recorded qualification cases without executing the private <code>squad.exe</code> runtime.</p>
          <div class="ox-metrics-strip">
            <span class="ox-metric-badge"><strong>${metrics.passed}/${metrics.total}</strong> isolated cases (${metrics.governance} gov + ${metrics.evidence} evidence · ${metrics.seconds.toFixed(2)}s harness; not a generalized safety score)</span>
            <a class="ox-chip-link" href="/proof/conformance/conformance_45_manifest.json">45-Case Manifest ↗</a>
            <a class="ox-chip-link" href="/refusal-proof/">Full Refusal Explorer →</a>
          </div>
        </div>
        <div class="ox-verifier-term">
          <p class="ox-term-label">Local checkout or one-line bundle check:</p>
          <pre><code>${esc(evidence.verifiedCliCommand)}\n${esc(evidence.verifiedAltCliCommand)}\n\n# Zero-clone archive check:\n${esc(evidence.verifiedCurlOneLiner)}</code></pre>
          <div class="ox-term-actions">
            <button type="button" class="evidence-copy ox-btn-primary" data-copy="${esc(evidence.verifiedCurlOneLiner)}">Copy one-line verifier</button>
            <a class="ox-btn-secondary" href="/proof/aina-refusal-proof-pack-v1.zip">Download Proof Pack (.zip)</a>
          </div>
        </div>
      </div>
    </section>
  </section>

  <section id="non-claim-discipline" class="lab-section" aria-labelledby="non-claim-title">
    <div class="ox-sec-head">
      <div>
        <p class="lab-eyebrow">RESEARCH MATURITY // CLAIM BOUNDARIES</p>
        <h2 id="non-claim-title">What is built, verified, and still proposed.</h2>
      </div>
      <p class="ox-sec-lead">Every proposition on this site maps to an explicit evidentiary tier. Inspect or challenge any individual claim in the <a href="/claims/">Claim-to-Evidence Registry →</a></p>
    </div>
    <div class="maturity-table-scroll">
      <table class="ox-maturity-table">
        <thead><tr><th scope="col">Status</th><th scope="col">Meaning</th><th scope="col">Current scope</th></tr></thead>
        <tbody>${maturity}</tbody>
      </table>
    </div>
    <p class="ox-ceiling-bar"><strong>V1 OPERATIONAL CEILING:</strong> Single-row SQLite acts (<code>&le; 64</code> fields, <code>&le; 16 KiB</code>), 15-minute lease TTL clamp, and solo-author single-workstation Windows NT baseline (no standalone per-gate latency benchmark published yet). <a href="/research-assurance/#baseline-vs-proposed">Baseline vs. Proposed R&amp;D →</a></p>
  </section>

  <section id="about-blayne" class="lab-section architect-section" aria-labelledby="about-blayne-title">
    <div class="ox-sec-head">
      <div>
        <p class="lab-eyebrow">${esc(architect.sectionEyebrow)}</p>
        <h2 id="about-blayne-title">${esc(architect.heading)}</h2>
      </div>
      <p class="ox-sec-lead">${esc(architect.lead)}</p>
    </div>
    <div class="architect-principles">${profile}</div>
    <p class="ox-defect-callout">Territory leases, transition contracts, and non-chat acceptance rules governed the nine-session fleet building AINA itself (<a href="/04-the-room-why-git-and-chat-are-not-coordination-planes/">read §04</a>) — while preserving both the <a href="/01-an-ai-output-is-not-an-act/">October 8 P04 test bug</a> and the <a href="/10-the-write-landed-the-call-failed/">October 13 broker lock defect</a> in the permanent record.</p>
    <div id="career-snapshot" class="delivery-grid" role="region" aria-label="Enterprise delivery snapshot">${delivery}</div>
    <div class="brief-links">
      ${architect.printableBriefs.map(b => `<a class="ox-btn-secondary" href="${esc(b.href)}">📄 ${esc(b.label)}</a>`).join('')}
      <a class="ox-btn-ghost" href="mailto:me@blayneaina.com">me@blayneaina.com →</a>
    </div>
  </section>

  <section id="bring-one-boundary" class="lab-section pathways-section" aria-labelledby="pathways-title">
    <div class="ox-sec-head">
      <div>
        <p class="lab-eyebrow">${esc(next.sectionEyebrow)}</p>
        <h2 id="pathways-title">${esc(next.heading)}</h2>
      </div>
      <p class="ox-sec-lead">${esc(next.intro)}</p>
    </div>
    <div class="pathways-grid">${pathways}</div>
    <blockquote class="ox-closing-quote">${esc(next.ClosingAphorism)}</blockquote>
  </section>

  <section id="ai-reading-tiers" class="lab-section machine-directory-stage-d" aria-labelledby="directory-title">
    <div class="ox-dir-head">
      <div>
        <p class="lab-eyebrow">AUTOMATED DISCOVERY // BOUNDED UTF-8 TIERS</p>
        <h2 id="directory-title">${esc(next.machineReadableDirectory.heading)}</h2>
      </div>
      <p>${esc(next.machineReadableDirectory.note)}</p>
    </div>
    <ul class="ox-sdk-endpoints">${tiers}</ul>
  </section>
</div>`;
}

module.exports = { render, evidence };
