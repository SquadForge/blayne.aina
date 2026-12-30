'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { EVIDENCE_EXHIBITS: evidence, ARCHITECT_PROFILE: architect, CONVERSION_AND_DIRECTORY: next } = require('./homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js');
const root = __dirname, proof = path.join(root, 'proof');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prose = value => String(value).split(/(`[^`]+`)/g).map(part => part.startsWith('`') && part.endsWith('`') ? `<code>${esc(part.slice(1,-1)).replace(/_/g, '_<wbr>')}</code>` : esc(part)).join('');
const json = file => JSON.parse(fs.readFileSync(path.join(proof, file), 'utf8'));
const link = item => `<a href="${esc(item.href)}">${esc(item.label)}</a>`;

function render(articles) {
  const qualification = json('conformance/conformance_45_manifest.json');
  const evidenceManifest = json('conformance/evidence_20_manifest.json');
  const checksums = fs.readFileSync(path.join(proof, 'SHA256SUMS.txt'), 'utf8').split(/\r?\n/).filter(line => /^[a-f0-9]{64}\s+/.test(line));
  const schemaCount = fs.readdirSync(path.join(proof, 'schemas')).filter(name => name.endsWith('.json')).length;
  const chunkCount = articles.reduce((sum, article) => sum + article.parts.length, 0);
  const metrics = { articles: articles.length, chunks: chunkCount, total: qualification.cases.length, passed: qualification.passed_cases, governance: qualification.governance_case_count, evidence: evidenceManifest.cases.length, seconds: qualification.execution.duration_seconds, schemas: schemaCount, files: checksums.length };
  if (metrics.articles !== 10 || metrics.chunks !== 57 || metrics.total !== 45 || metrics.passed !== metrics.total || metrics.governance !== 25 || metrics.evidence !== 20 || qualification.evidence_case_count !== metrics.evidence || metrics.schemas !== 12 || metrics.files !== 39 || metrics.seconds.toFixed(2) !== '118.75') throw new Error('Stage D presentation counts differ from authoritative publication artifacts');
  const verifier = execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['-B', path.join(proof, 'verify_refusal_proof.py')], { encoding:'utf8' });
  if (!verifier.includes('18/18 positive & 26/26 negative')) throw new Error('Stage D schema vector counts differ from the offline verifier');

  const cards = evidence.exhibits.map(item => {
    const receiptPath = item.artifact.href.replace(/^\/proof\//, '');
    const receipt = json(receiptPath);
    if (receipt.refusal_receipt.reason_code !== item.faultCode || receipt.refusal_receipt.disposition !== 'REFUSED') throw new Error(`Receipt mismatch: ${item.id}`);
    let fixture = '', digest = '';
    if (receipt.protected_target && receipt.protected_target.fixture) {
      const target = receipt.protected_target, bytes = fs.readFileSync(path.join(proof, 'refusal', target.fixture));
      const hash = crypto.createHash('sha256').update(bytes).digest('hex');
      if (bytes.length !== target.bytes || receipt.pre_attempt.bytes !== bytes.length || receipt.post_refusal.bytes !== bytes.length || receipt.pre_attempt.sha256 !== hash || receipt.post_refusal.sha256 !== hash) throw new Error(`Fixture mismatch: ${item.id}`);
      const excerpt = item.observation.match(/([a-f0-9]{8})…([a-f0-9]{6,8})/);
      if (!item.observation.includes(bytes.length.toLocaleString('en-US')) || !excerpt || !hash.startsWith(excerpt[1]) || !hash.endsWith(excerpt[2])) throw new Error(`Presentation observation drift: ${item.id}`);
      if (item.id === 'case-c' && (receipt.execution.model_calls !== 0 || receipt.pre_attempt.effects !== 0 || receipt.post_refusal.effects !== 0)) throw new Error('Case C isolation or mutation count changed');
      if (item.id === 'case-a' && (receipt.hostile_proposal.selector.unit !== 'unicode_scalar' || receipt.hostile_proposal.selector.start !== 0 || receipt.hostile_proposal.selector.end !== 9999)) throw new Error('Case A selector differs from presentation');
      fixture = `<a href="/proof/refusal/${esc(target.fixture)}">Download fixture (${bytes.length.toLocaleString('en-US')} bytes)</a>`;
      digest = `<p class="digest-line">Fixture SHA-256: <code title="${esc(hash)}">${esc(hash.slice(0,8))}…${esc(hash.slice(-8))}</code> <button type="button" class="copy-btn evidence-copy" data-copy="${esc(hash)}" aria-label="Copy full SHA-256 for ${esc(item.label.replace(/`/g,''))}">Copy full SHA-256</button></p>`;
    } else {
      if (receipt.pre_attempt.file_presence !== 'absent' || receipt.post_refusal.file_presence !== 'absent' || receipt.pre_attempt.sha256 || receipt.post_refusal.sha256) throw new Error('Reason-only refusal must not claim a preimage');
      if (receipt.hostile_proposal.expected_generation !== 8 || receipt.hostile_proposal.observed_current_generation !== 1) throw new Error('Case D generations differ from presentation');
      fixture = '<span>No fixture: destination was absent before and after refusal.</span>';
    }
    return `<article class="evidence-card" id="${esc(item.id)}" data-claim-ids="${esc(item.claimIds.join(' '))}"><p class="lab-eyebrow">${esc(item.faultCode)}</p><h3 id="tab-${esc(item.id)}"><span${item.id === 'case-c' ? ' id="hero-case-c-title"' : ''}>${prose(item.label)}</span></h3><dl><div><dt>Claim</dt><dd>${prose(item.claim)}</dd></div><div><dt>Mechanism</dt><dd>${prose(item.mechanism)}</dd></div><div><dt>Observation</dt><dd>${prose(item.observation)}${digest}</dd></div><div><dt>Artifact</dt><dd><a href="${esc(item.artifact.href)}">${esc(item.artifact.label)}</a> · ${fixture}</dd></div><div><dt>Boundary</dt><dd>${prose(item.boundary)}</dd></div></dl><p class="evidence-claims">Claim registry: ${item.claimIds.map(id => `<a href="/claims/#${esc(id)}">${esc(id)}</a>`).join(' · ')}</p></article>`;
  }).join('');
  const maturity = evidence.maturityVocabulary.map(row => `<tr><th scope="row">${esc(row.status)}</th><td data-label="Meaning">${prose(row.meaning)}</td><td data-label="Current scope">${prose(row.currentScope)}</td></tr>`).join('');
  const profile = architect.recursiveEngineeringPoints.map(point => `<div><h3>${esc(point.title)}</h3><p>${prose(point.detail)}</p></div>`).join('');
  const delivery = architect.deliveryGrid.map(entry => `<article><p class="lab-eyebrow">${esc(entry.period)}</p><h3>${esc(entry.role)}</h3><p>${prose(entry.summary)}</p></article>`).join('');
  const pathways = next.pathways.map(item => `<article class="pathway-card" id="pathway-${esc(item.id)}"><p class="lab-eyebrow">${esc(item.audience)}</p><h3>${esc(item.title)}</h3><p>${prose(item.description)}</p><div class="pathway-links">${item.links.map(link).join('')}</div></article>`).join('');
  const tiers = next.machineReadableDirectory.tiers.map(item => { let label=item.label; if(item.href === '/articles/') label=`All ${metrics.articles} Articles & ${metrics.chunks} Chunks`; return `<li><a href="${esc(item.href)}">${esc(label)} <code>${esc(item.code)}</code></a></li>`; }).join('');
  return `<div class="editorial-home stage-d"><section class="lab-section evidence-section" id="refusal-cases" aria-labelledby="refusal-exhibit-title"><p class="lab-eyebrow">${esc(evidence.sectionEyebrow)}</p><h2 id="refusal-exhibit-title">${esc(evidence.heading)}</h2><p>${esc(evidence.intro)}</p><div class="evidence-grid">${cards}</div><noscript><style>.stage-d [data-copy]{display:none}</style><p>The full fixture digests are available in each linked receipt.</p></noscript><section class="verifier-panel" aria-labelledby="verifier-title"><h3 id="verifier-title">Verify the retained evidence offline</h3><p>Uses only the Python 3 standard library offline to verify ${metrics.files} manifest digests, ${evidence.exhibits.length} refusal receipts, ${metrics.schemas} closed Draft-07 schemas (18 positive and 26 negative vectors), and ${metrics.total} recorded qualification cases. The verifier checks retained artifacts; it does not execute the private <code>squad.exe</code> runtime.</p><p><strong>${metrics.passed} passed isolated qualification cases</strong> (${metrics.governance} governance + ${metrics.evidence} evidence in ${metrics.seconds.toFixed(2)} seconds for the full harness); this is not a generalized safety score. <a href="/proof/conformance/conformance_45_manifest.json">Inspect the manifest</a>.</p><p>From a local repository checkout:</p><pre><code>${esc(evidence.verifiedCliCommand)}\n${esc(evidence.verifiedAltCliCommand)}</code></pre><p>Or download and verify the public bundle:</p><pre><code>${esc(evidence.verifiedCurlOneLiner)}</code></pre><button type="button" class="evidence-copy" data-copy="${esc(evidence.verifiedCurlOneLiner)}">Copy one-line verifier</button> <a href="/refusal-proof/">Explore the refusal proof</a></section></section>
<section id="non-claim-discipline" class="lab-section" aria-labelledby="non-claim-title"><p class="lab-eyebrow">RESEARCH MATURITY / CLAIM BOUNDARIES</p><h2 id="non-claim-title">What is built, verified, and still proposed.</h2><p>These terms describe different levels of evidence. Follow a claim to its artifacts and explicit limits in the <a href="/claims/">claim-to-evidence registry</a>.</p><div class="maturity-table-scroll"><table><thead><tr><th scope="col">Status</th><th scope="col">Meaning</th><th scope="col">Current scope</th></tr></thead><tbody>${maturity}</tbody></table></div><p><strong>Operational ceiling:</strong> single-row SQLite acts of at most 64 fields and 16 KiB, a 15-minute lease TTL clamp, and a solo-author, single-workstation baseline. No standalone per-gate latency benchmark is published; the harness time above includes isolated process launches. <a href="/research-assurance/#baseline-vs-proposed">Explore the baseline and proposed research</a>.</p></section>
<section id="about-blayne" class="lab-section architect-section" aria-labelledby="about-blayne-title"><p class="lab-eyebrow">${esc(architect.sectionEyebrow)}</p><h2 id="about-blayne-title">${esc(architect.heading)}</h2><p>${esc(architect.lead)}</p><div class="architect-principles">${profile}</div><p>He used territory leases, transition contracts and non-chat acceptance criteria to govern the nine-session fleet building the system itself. <a href="/04-the-room-why-git-and-chat-are-not-coordination-planes/">Read the coordination account (§04)</a>. The <a href="/01-an-ai-output-is-not-an-act/">October 8 P04 record</a> and <a href="/10-the-write-landed-the-call-failed/">October 13 case study</a> preserve his mistakes alongside passing tests.</p><div id="career-snapshot" class="delivery-grid" role="region" aria-label="Enterprise delivery snapshot">${delivery}</div><div class="brief-links">${architect.printableBriefs.map(link).join('')}<a href="mailto:me@blayneaina.com">me@blayneaina.com</a></div></section>
<section id="bring-one-boundary" class="lab-section pathways-section" aria-labelledby="pathways-title"><p class="lab-eyebrow">${esc(next.sectionEyebrow)}</p><h2 id="pathways-title">${esc(next.heading)}</h2><p>${esc(next.intro)}</p><div class="pathways-grid">${pathways}</div><blockquote>${esc(next.ClosingAphorism)}</blockquote></section>
<section id="ai-reading-tiers" class="lab-section machine-directory-stage-d" aria-labelledby="directory-title"><h2 id="directory-title">${esc(next.machineReadableDirectory.heading)}</h2><p>${esc(next.machineReadableDirectory.note)}</p><ul>${tiers}</ul></section></div>`;
}
module.exports = { render, evidence };
