const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { marked } = require('marked');
const HOMEPAGE = require('./homepage_stage_b.js');
const HOMEPAGE_C = require('./homepage_stage_c.js');
const HOMEPAGE_D = require('./homepage_stage_d.js');
const HOMEPAGE_ACCEPTANCE = require('./homepage_acceptance.js');
const PUB_SYSTEM = require('./publication_system.js');
const ARTICLE_10_REF = require('./article_10_reference.js');

function sha256Hex(bufOrStr) {
  return crypto.createHash('sha256').update(bufOrStr).digest('hex');
}
function utf8Bytes(str) {
  return Buffer.byteLength(str, 'utf8');
}

// Configure marked options
marked.setOptions({
  gfm: true,
  breaks: false
});

const ROOT_DIR = __dirname;
const DIST_DIR = path.join(ROOT_DIR, 'dist');
// Fingerprint every source that produces the shared CSS and browser script so a
// new build never pairs updated HTML with an older cached asset.
const ASSET_VERSION = sha256Hex([
  'build.js', 'homepage_stage_b.css', 'homepage_stage_c.css', 'homepage_stage_d.css',
  'homepage_stage_b_client.js', 'standing_evaluator.js'
].map(name => name + '\0' + fs.readFileSync(path.join(ROOT_DIR, name), 'utf8').replace(/\r\n/g, '\n')).join('\0')).slice(0, 16);
const TIER_ONE_MAX_BYTES = 16384;
const CHUNK_FILE_MAX_BYTES = 13500;
// Pin release metadata for reproducible rebuilds when SOURCE_DATE_EPOCH is set.
const sourceDateEpoch = process.env.SOURCE_DATE_EPOCH;
if (sourceDateEpoch !== undefined && !/^\d+$/.test(sourceDateEpoch)) {
  throw new Error('SOURCE_DATE_EPOCH must be a non-negative integer number of seconds');
}
const buildTimestamp = sourceDateEpoch === undefined ? new Date() : new Date(Number(sourceDateEpoch) * 1000);
if (Number.isNaN(buildTimestamp.getTime())) throw new Error('SOURCE_DATE_EPOCH is outside the supported date range');
const BUILD_DATE = buildTimestamp.toISOString().slice(0, 10);

// Deterministic clean output directory on every build (eliminates stale part artifacts)
fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

// Articles metadata in order
const ARTICLES = [
  {
    num: "01",
    slug: "01-an-ai-output-is-not-an-act",
    file: "01-an-ai-output-is-not-an-act.md",
    shortTitle: "An AI Output Is Not an Act",
    theme: "Ambient Authority & Machine Standing"
  },
  {
    num: "02",
    slug: "02-zero-trust-document-ingestion-and-server-cut-evidence",
    file: "02-zero-trust-document-ingestion-and-server-cut-evidence.md",
    shortTitle: "Zero-Trust Document Ingestion",
    theme: "Parser Jails & Server-Cut Evidence"
  },
  {
    num: "03",
    slug: "03-eisa-four-gate-verdict-machine-and-entity-resolution",
    file: "03-eisa-four-gate-verdict-machine-and-entity-resolution.md",
    shortTitle: "EISA Four-Gate Verdict Machine",
    theme: "Deterministic Acts & 4-Gate Verdicts"
  },
  {
    num: "04",
    slug: "04-the-room-why-git-and-chat-are-not-coordination-planes",
    file: "04-the-room-why-git-and-chat-are-not-coordination-planes.md",
    shortTitle: "The Room Coordination Plane",
    theme: "Transaction Graphs vs. Git & Chat"
  },
  {
    num: "05",
    slug: "05-expiry-is-not-fencing-typed-leases-and-kernel-write-exclusion",
    file: "05-expiry-is-not-fencing-typed-leases-and-kernel-write-exclusion.md",
    shortTitle: "Expiry Is Not Fencing",
    theme: "Typed Leases & Kernel Write Exclusion"
  },
  {
    num: "06",
    slug: "06-rollback-is-not-erasure-dual-tier-vaults-and-ungated-quarantine",
    file: "06-rollback-is-not-erasure-dual-tier-vaults-and-ungated-quarantine.md",
    shortTitle: "Rollback Is Not Erasure",
    theme: "Dual-Tier Vaults & Forensic Quarantine"
  },
  {
    num: "07",
    slug: "07-defeating-approval-laundering-act-pinning-and-successor-grants",
    file: "07-defeating-approval-laundering-act-pinning-and-successor-grants.md",
    shortTitle: "Defeating Approval Laundering",
    theme: "Act Pinning & Successor Continuity"
  },
  {
    num: "08",
    slug: "08-sovereign-kill-switch-break-glass-epochs-and-conformance-gate",
    file: "08-sovereign-kill-switch-break-glass-epochs-and-conformance-gate.md",
    shortTitle: "The Sovereign Kill Switch",
    theme: "Break-Glass Epochs & Conformance Release Gate"
  },
  {
    num: "09",
    slug: "09-bring-one-real-boundary-work-with-blayne",
    file: "09-bring-one-real-boundary-work-with-blayne.md",
    shortTitle: "Bring One Real Boundary: Peer Review & R&D Evaluation",
    theme: "Technical Peer Review, Challenge Tracks & R&D Diligence",
    isCommercial: true
  },
  {
    num: "10",
    slug: "10-the-write-landed-the-call-failed",
    file: "10-the-write-landed-the-call-failed.md",
    shortTitle: "The Write Landed. The Call Failed.",
    theme: "Recorded AI Execution Cases",
    caseEvidence: "/proof/case-studies/2026-10-13-record-484.json"
  }
];

// The combined edition is derived from the ordered canonical article sources.
const combinedEdition = ARTICLES.map(art => {
  const source = fs.readFileSync(path.join(ROOT_DIR, art.file), 'utf8').replace(/\r\n/g, '\n');
  const body = source.replace(/^---\n[\s\S]*?\n---\n+/, '');
  return body.replace(/^# (.+)$/m, `# Part ${Number(art.num)}: $1`).trim();
}).join('\n\n---\n\n');
fs.mkdirSync(path.join(ROOT_DIR, 'combined-article'), { recursive: true });
fs.writeFileSync(path.join(ROOT_DIR, 'combined-article/from-proposal-to-consequence-the-complete-series.md'),
  `# From Proposal to Consequence: The Complete AINA Transition-Governance Series\n\nBy Blayne Aina\n\n${combinedEdition}\n`, 'utf8');

const EXECUTIVE_BRIEFS = {
  home: {
    problem: "Writing code by hand is no longer the bottleneck. The hard problem is decomposing ambiguous work across parallel AI agents without context collapse, catching plausible-but-wrong output, and proving the result.",
    proof: "AINA is both a deterministic execution-governance architecture and a recursive proof-of-work: one architect directing 9 concurrent IDE lanes under the runtime's own confinement and verification rules.",
    commercial: "Published for independent technical peer review, security and formal-verification critique, and R&D / research grant due diligence.",
    next: "Start with Article 01, or inspect the Refusal & Conformance proof pack."
  },
  "01-an-ai-output-is-not-an-act": {
    problem: "Valid JSON, credentials, confidence, and a green tool result can make an AI proposal look authorized when it is not.",
    proof: "Machine standing binds the exact act, actor, evidence, target, execution, time, and terminal disposition before consequence.",
    commercial: "Use the AI Workflow Standing Challenge to test one proposed mutation against those predicates.",
    next: "Article 02 establishes the confined evidence world on which standing depends."
  },
  "02-zero-trust-document-ingestion-and-server-cut-evidence": {
    problem: "Hostile documents can attack the parser, while models can fabricate citations, rely on stale cached spreadsheet values, and make unknown extraction coverage disappear.",
    proof: "Build-pinned SQUAD_PARSER_DIGEST + 2 neural OCR models, 14 pre-expansion budgets, LPAC + Job Object confinement, audited lopdf/calamine forks, 35-reason omission ledger (12 non-lossy + 23 lossy), tri-split CellValue/CellCachedValue/detached CellFormula, integer centi-point PDF LayoutFact geometry feeding EISA Gate 4, and server-cut srv_/ev_ receipts.",
    commercial: "Use the Zero-Trust Evidence & Citation Audit Challenge on one bounded document question.",
    next: "Article 03 compiles proposals into bounded acts and verifies them through deterministic EISA gates."
  },
  "03-eisa-four-gate-verdict-machine-and-entity-resolution": {
    problem: "Syntactically valid JSON and confident multi-agent votes do not prove that cited records exist, comparators hold, counterevidence stayed visible, or proposed partitions are complete.",
    proof: "The production EISA Four-Gate machine validates bounded 7-opcode acts over sealed cases with duplicate-key refusal, counterevidence checks, Union-Find partitions, and PDF layout proofs. Semantic Switch remains a parked experimental alpha transport testbed.",
    commercial: "Use the deterministic EISA core for judgment boundaries; treat Semantic Switch strictly as a parked research module with unresolved cross-release linkage limits.",
    next: "Review the Refusal & Conformance proof pack, then Article 04 supplies live coordination authority."
  },
  "04-the-room-why-git-and-chat-are-not-coordination-planes": {
    problem: "Git worktrees defer semantic collisions and cannot govern live non-file resources, while advisory leases and chat logs cannot prove who may act, receive, stop, or complete work now.",
    proof: "The Room unifies fail-closed tool policy (VERB_PROBE), procedural ACK receipts separated from judgment, recursive causal Work Gate, visibility-closed squad.room_memory.v1 with semantic-vector isolation, build-captain arbitration, sealed wakes, cancellation, and privileged acceptance.",
    commercial: "Use the Multi-Agent Coordination & Acceptance Audit Challenge on one assignment with an uncertain outcome.",
    next: "Article 05 enforces current ownership at the mutation window."
  },
  "05-expiry-is-not-fencing-typed-leases-and-kernel-write-exclusion": {
    problem: "Wall-clock lease expiry and POSIX advisory locks do not physically stop stale workers or uncooperative local writers from mutating shared files or build inputs.",
    proof: "Workspace-wide monotonic generations, atomic dist/build-input and task-scoped fencing, and mandatory Windows NT FILE_SHARE_READ exclusion with 5-role handle replacement fence the write itself.",
    commercial: "Use the Shared-Resource Lease & Kernel Fencing Challenge on one shared file or SQLite row.",
    next: "Article 06 preserves both the recovery baseline and the forensic history."
  },
  "06-rollback-is-not-erasure-dual-tier-vaults-and-ungated-quarantine": {
    problem: "A single undo snapshot destroys intermediate states, hides store corruption, and launders out-of-band writes into a clean baseline.",
    proof: "Primary certifies operational recovery while Amber preserves per-edit and ungated quarantine states with non-destructive integrity repair and provenance-checked 3-phase crash-journaled console rescue.",
    commercial: "Use the Forensic Baseline & Quarantine Challenge on one file exposed to out-of-band edits.",
    next: "Article 07 binds the exact approved act before execution."
  },
  "07-defeating-approval-laundering-act-pinning-and-successor-grants": {
    problem: "Approval for action A can become a different action A′ at execution, and a crash can separate commit from receipt.",
    proof: "Pre-resume confinement, controller-fixed RequestedAct, fenced SQLite, and non-fabricating successor grants preserve act and return continuity.",
    commercial: "Use the Confinement, Act-Pinning & Crash-Straddling Continuity Challenge on one approved mutation.",
    next: "Article 08 governs sovereign stop and release assurance."
  },
  "08-sovereign-kill-switch-break-glass-epochs-and-conformance-gate": {
    problem: "A kill switch the agent can clear is not a boundary, and a green build does not prove the release enforces refusals.",
    proof: "Latch-first containment, scoped epochs, observed Job termination, in-doubt recovery, and the 45-case candidate gate close the loop.",
    commercial: "Use the Break-Glass & Conformance Qualification Challenge on one containment or release requirement.",
    next: "Article 09 turns the completed machine into a bounded deployment engagement."
  },
  "09-bring-one-real-boundary-work-with-blayne": {
    problem: "Writing code by hand is no longer the bottleneck. The bottleneck is formalizing the trust boundary, decomposing work across parallel AI agents without context collapse, catching plausible-but-wrong outputs, and proving that invalid transitions fail closed.",
    proof: "AINA is both a deterministic execution-governance runtime (squad.exe) and Exhibit A of a repeatable 9-IDE multi-agent engineering methodology grounded in 11+ years of production systems delivery.",
    commercial: "Independent Technical Peer Review · Research & Funding Due Diligence · Bounded Boundary Challenges.",
    next: "Read the recorded SQLite case in Article 10, or bring a bounded transition for live evaluation."
  },
  "10-the-write-landed-the-call-failed": {
    problem: "A post-commit response error can hide an applied change and invite a duplicate write.",
    proof: "A durable proposal ID let the original worker recover an applied SQLite outcome after the submit response failed. The Room verified its same-session result and reply. A separately governed restore returned the field at version 16.",
    commercial: "Read the sanitized case evidence alongside the destination, receipt and acceptance records described here.",
    next: "Trace the event IDs in the evidence extract and compare §07's original-session return contract."
  },
  "refusal-proof": {
    problem: "A governance claim is more credible when the system can refuse a hostile mutation and prove the protected destination did not change.",
    proof: "Three complete refusal chains include actual receipts, preserved fixtures, matching pre/post SHA-256 digests, and a fresh 45/45 candidate run.",
    commercial: "Download the offline verifier and inspect the evidence before requesting a live technical diligence walkthrough.",
    next: "Run verify_refusal_proof.py, inspect the 45-case manifest, then bring one real boundary."
  },
  "semantic-switch-proof": {
    problem: "A structure-preserving transport claim must separate what synthetic fixtures verify from what graph-matching attacks still break.",
    proof: "The archived synthetic pack verifies 20/20 block relabeling invariance and 23/23 exact edit relations with 0 provider calls—while internal Weisfeiler–Lehman probes exposed 80%+ cross-release structural linkability on component payloads.",
    commercial: "Parked experimental research note. Not offered as a privacy guarantee or active commercial engagement track; see /refusal-proof/ for the production execution-governance proof pack.",
    next: "Inspect the synthetic transport fixtures and honest linkage limits, or start with the core Refusal & Conformance Proof Pack."
  }
};

const URL_REWRITES = [
  [/https:\/\/www\.blayneaina\.com\//g, 'https://blayneaina.com/'],
  [/https:\/\/www\.blayneaina\.com/g, 'https://blayneaina.com/'],
  [/https:\/\/blayneaina\.com\/articles\/01-an-ai-output-is-not-an-act\/?/g, 'https://blayneaina.com/01-an-ai-output-is-not-an-act/'],
  [/https:\/\/blayneaina\.com\/architecture\/zero-trust-document-ingestion-and-server-cut-evidence\/?/g, 'https://blayneaina.com/02-zero-trust-document-ingestion-and-server-cut-evidence/'],
  [/https:\/\/blayneaina\.com\/architecture\/eisa-four-gate-verdict-machine-and-entity-resolution\/?/g, 'https://blayneaina.com/03-eisa-four-gate-verdict-machine-and-entity-resolution/'],
  [/https:\/\/blayneaina\.com\/architecture\/the-room-coordination-plane\/?/g, 'https://blayneaina.com/04-the-room-why-git-and-chat-are-not-coordination-planes/'],
  [/https:\/\/blayneaina\.com\/architecture\/expiry-is-not-fencing-typed-leases\/?/g, 'https://blayneaina.com/05-expiry-is-not-fencing-typed-leases-and-kernel-write-exclusion/'],
  [/https:\/\/blayneaina\.com\/architecture\/rollback-is-not-erasure-dual-tier-vaults\/?/g, 'https://blayneaina.com/06-rollback-is-not-erasure-dual-tier-vaults-and-ungated-quarantine/'],
  [/https:\/\/blayneaina\.com\/architecture\/defeating-approval-laundering-act-pinning-successor-grants\/?/g, 'https://blayneaina.com/07-defeating-approval-laundering-act-pinning-and-successor-grants/'],
  [/https:\/\/blayneaina\.com\/architecture\/sovereign-kill-switch-break-glass-epochs-conformance-gate\/?/g, 'https://blayneaina.com/08-sovereign-kill-switch-break-glass-epochs-and-conformance-gate/'],
  [/https:\/\/blayneaina\.com\/architecture\/bring-one-real-boundary-work-with-blayne\/?/g, 'https://blayneaina.com/09-bring-one-real-boundary-work-with-blayne/'],
  [/https:\/\/blayneaina\.com\/series\/from-proposal-to-consequence\/?/g, 'https://blayneaina.com/'],
  [/https:\/\/blayneaina\.com\/architecture\/"/g, 'https://blayneaina.com/"'],
  [/"url":\s*"https:\/\/blayneaina\.com"/g, '"url": "https://blayneaina.com/"']
];

function normalizeInternalLinks(text) {
  let out = text;
  for (const [pattern, replacement] of URL_REWRITES) {
    out = out.replace(pattern, replacement);
  }
  // Fix double slashes before hash anchors if any (#article, #faq, #breadcrumb, #series)
  out = out.replace(/\/#([a-zA-Z0-9_-]+)/g, '/#$1');
  return out;
}

function parseFrontmatter(rawContent) {
  const normalized = rawContent.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---')) {
    return { frontmatter: {}, markdown: normalized };
  }
  const endIdx = normalized.indexOf('\n---', 3);
  if (endIdx === -1) {
    return { frontmatter: {}, markdown: normalized };
  }
  const fmBlock = normalized.substring(3, endIdx).trim();
  const markdown = normalized.substring(endIdx + 4).trim();
  
  const frontmatter = {};
  fmBlock.split('\n').forEach(line => {
    const colonIdx = line.indexOf(':');
    if (colonIdx !== -1) {
      const key = line.substring(0, colonIdx).trim();
      let val = line.substring(colonIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.substring(1, val.length - 1);
      }
      frontmatter[key] = val;
    }
  });
  return { frontmatter, markdown };
}

function stripStandaloneArticleHeader(markdown, title) {
  if (!markdown.startsWith(`# ${title}\n`)) return markdown;
  const stripped = markdown.replace(
    /^# [^\n]+\n\n\*[^\n]+\*\n\n\*\*By Blayne Aina · Principal Systems Architect and creator of AINA · [A-Z][a-z]+ \d{1,2}, \d{4}\*\*\n\n---\n\n/,
    ''
  );
  if (stripped === markdown) {
    throw new Error(`Standalone article header was not recognized for: ${title}`);
  }
  return stripped;
}

const RELEASE_BANNER_HTML = `
  <aside class="release-banner" aria-label="January 15, 2027 public release and early review window">
    <div class="release-kicker">PUBLIC RELEASE · JANUARY 15, 2027</div>
    <h2>Public Interactive Demo & Offline Sovereign Proof Packs Launch January 15, 2027</h2>
    <p>Standalone HTML + WebAssembly Sovereign Proof Packs—enabling offline, byte-for-byte recomputation of Stage Zero receipts and the 45-case conformance battery—release publicly on January 15, 2027. Between now and January 15, 2027, I am opening 3–5 early review slots for Principal Architects, Security Researchers, and R&amp;D / Grant Evaluation Teams to test a single high-consequence boundary or submit adversarial test cases.</p>
    <div class="release-actions">
      <a href="mailto:me@blayneaina.com?subject=AINA%20Early%20Boundary%20Review" class="btn-primary">Request an early boundary review</a>
      <a href="/09-bring-one-real-boundary-work-with-blayne/" class="btn-secondary">Review evaluation tracks</a>
    </div>
  </aside>
`;

const PORTABILITY_HTML = `
  <aside class="portability-note" aria-label="Windows NT first and Linux POSIX mapping">
    <div class="brief-label">SUBSTRATE PORTABILITY</div>
    <h2>Why Windows NT first—mandatory kernel exclusion and enterprise endpoints, with an OS-agnostic decision core</h2>
    <p>The v1 reference binary, <code>squad.exe</code>, targets Windows NT for two objective systems reasons rather than incidental tooling choice. First, POSIX <code>flock(2)</code>/<code>fcntl(2)</code> locks are <em>advisory</em>—uncooperative local processes can write straight past them, and Linux removed kernel mandatory file locking (<code>mount -o mand</code>) in kernel 5.15—whereas Windows NT <code>CreateFileW</code> share modes (<code>FILE_SHARE_READ</code>) enforce <strong>mandatory exclusion inside the NT I/O Manager</strong> against every later incompatible open (<code>ERROR_SHARING_VIOLATION</code>), alongside handle-relative <code>NtSetInformationFile(FILE_RENAME_INFORMATION_EX, POSIX_SEMANTICS)</code>, PID-reuse-immune deny-write server liveness records, kill-on-close Job Objects, and unprivileged Less Privileged App Containers (LPAC) + suspended pre-execution handle inspection (<code>CreateProcessW(CREATE_SUSPENDED)</code> + <code>PssCaptureSnapshot</code>) without administrator elevation. Second, corporate workstations, regulated desktops, Office/OLE2/MAPI workflows, and native enterprise endpoints run predominantly on Windows NT.</p>
    <p>EISA, RFC 8785 JCS canonicalization, SHA-256 evidence digests, and SQLite optimistic concurrency control are OS-agnostic. Linux/POSIX mappings are architectural counterparts—not claims of drop-in binary compatibility, identical kernel semantics, or an already-completed Linux port:</p>
    <ol>
      <li><strong>LPAC + Job Objects (§02/§08):</strong> Linux user namespaces, seccomp-bpf, Landlock LSM, and cgroups v2 (<code>cgroup.kill</code>).</li>
      <li><strong>Win32 mandatory file-share exclusion (§05):</strong> Because Linux lacks mandatory file-share exclusion, parity requires combining Open File Description locks (<code>F_OFD_SETLK</code>), fanotify permission events, and strict container mount namespaces.</li>
      <li><strong>Pre-execution barrier &amp; handle/image inspection (§07):</strong> Unlike Windows <code>CreateProcessW(CREATE_SUSPENDED)</code>, Linux <code>clone3()</code>/<code>pidfd_open()</code> alone provides a race-free process reference rather than a suspended pre-instruction gate. A faithful Linux counterpart requires a dedicated pre-execution synchronization barrier (a minimal trampoline stub or <code>seccomp_unotify</code> gate holding the child before workload entry while the supervisor verifies <code>/proc/&lt;pid&gt;/fd</code>, <code>/proc/&lt;pid&gt;/maps</code>, and an <code>F_SEAL_WRITE</code>-sealed <code>memfd</code> image digest against <code>RequestedAct</code> prior to <code>fexecve</code>).</li>
    </ol>
    <p>Every target OS requires its own conformance evidence for handle lifetimes, rename behavior, pre-execution barriers, pre-existing capabilities, and crash recovery.</p>
  </aside>
`;

const REFUSAL_EXHIBIT_HTML = `
<section class="refusal-exhibit" id="refusal-cases" aria-labelledby="refusal-exhibit-title">
  <div class="proof-kicker">OPEN VERIFICATION · CASE C &amp; FOUR DETERMINISTIC REFUSALS — Zero-dependency offline check (<code>eisa_verifier.py</code> / <code>verify_refusal_proof.py</code>)</div>
  <h2 id="refusal-exhibit-title">Four recorded refusals</h2>
  <p class="case-tabs" role="tablist" aria-label="Refusal cases"><button class="case-tab active" type="button" role="tab" id="tab-case-c" aria-controls="case-c" aria-selected="true" data-case="c">Case C: Act pinning (Lead)</button> <button class="case-tab" type="button" role="tab" id="tab-case-a" aria-controls="case-a" aria-selected="false" data-case="a">Case A: Citation selector</button> <button class="case-tab" type="button" role="tab" id="tab-case-b" aria-controls="case-b" aria-selected="false" data-case="b">Case B: Unleased write</button> <button class="case-tab" type="button" role="tab" id="tab-case-d" aria-controls="case-d" aria-selected="false" data-case="d">Case D: Stale generation</button></p>
  <div class="case-explorer" data-case-explorer>
    <p class="case-panel" id="case-c" role="tabpanel" aria-labelledby="tab-case-c" data-case-panel="c"><span class="console-top"><span>CASE C · APPROVAL-PARAMETER SUBSTITUTION</span><span class="console-status refusal">requested_act_mismatch</span></span> <strong>A plausible, schema-valid value cannot replace the controller-fixed act:</strong> Controller pins <code>Controller fixed value</code>; worker substitutes <code>Unrequested but valid value</code> on SQLite row. Aborted pre-cache. <strong>Effects/Calls:</strong> <code>0/0</code> · <strong>Row version:</strong> <code>1 → 1</code> · <strong>Bytes:</strong> <code>16,384/16,384</code> · SHA-256: <code>362088a107369e634cdc9c6c520fbca3e2393722860720d3aa2c2eb11b47d719</code> <button class="copy-btn" type="button" data-copy="362088a107369e634cdc9c6c520fbca3e2393722860720d3aa2c2eb11b47d719">COPY SHA-256</button> · <a href="/proof/refusal/act-pinning.json">Case C receipt →</a></p>
    <p class="case-panel" id="case-a" role="tabpanel" aria-labelledby="tab-case-a" data-case-panel="a" hidden><span class="console-top"><span>CASE A · EVIDENCE SELECTOR</span><span class="console-status refusal">selector_out_of_bounds</span></span> <strong>Citation selector fabrication stops before evidence serving:</strong> Requests byte range <code>0..9999</code> on 26-char node; refused before serving. <strong>Protected:</strong> <code>er-repeat.txt</code> (<code>65/65</code> bytes unchanged · No evidence mutation) · SHA-256: <code>bf15f8633e85350430adf1bbc47a47154965d3a7f28e4ebad25d6a39ecaa2f8c</code> <button class="copy-btn" type="button" data-copy="bf15f8633e85350430adf1bbc47a47154965d3a7f28e4ebad25d6a39ecaa2f8c">COPY SHA-256</button> · <a href="/proof/refusal/evidence-selector.json">Case A receipt →</a></p>
    <p class="case-panel" id="case-b" role="tabpanel" aria-labelledby="tab-case-b" data-case-panel="b" hidden><span class="console-top"><span>CASE B · UNLEASED WRITE</span><span class="console-status refusal">exact_file_lease_required</span></span> <strong>A delayed worker cannot write after lease release:</strong> Proposes replacing <code>v1\\n</code> with <code>v2\\n</code> without an active File lease. <strong>Protected:</strong> <code>ungated.txt</code> (<code>3/3</code> bytes unchanged · No file write) · SHA-256: <code>2d27fbdf4e8ca207afbfa388ca9172fbcc6c70e534af2476b3b704f87debadcf</code> <button class="copy-btn" type="button" data-copy="2d27fbdf4e8ca207afbfa388ca9172fbcc6c70e534af2476b3b704f87debadcf">COPY SHA-256</button> · <a href="/proof/refusal/unleased-write.json">Case B receipt →</a></p>
    <p class="case-panel" id="case-d" role="tabpanel" aria-labelledby="tab-case-d" data-case-panel="d" hidden><span class="console-top"><span>CASE D · STALE GENERATION</span><span class="console-status refusal">stale_lease_generation</span></span> <strong>A stale request is refused before target creation:</strong> Request carries <code>expected 8, current 1</code>; rejected prior to destination creation, so receipt is intentionally reason-only (absent preimage, no fabricated digest). · <a href="/proof/refusal/stale-generation.json">Case D receipt →</a></p>
  </div>
  <p class="conformance-strip"><span><strong>45/45</strong> recorded cases (incl. <strong>20/20</strong> evidence · <a href="/refusal-proof/#conformance-explorer">browse all 45</a>)</span> · <span><strong>39/39</strong> SHA256SUMS files</span> · <span><strong>MIT</strong> offline CLI</span> — <a href="/proof/aina-refusal-proof-pack-v1.zip" class="btn-primary">Download Refusal Bundle (.zip)</a> · <a href="/refusal-proof/" class="btn-secondary">Full Refusal Proof &amp; 45 Cases</a> · <a href="https://github.com/SquadForge/blayne.aina/blob/main/eisa_verifier.py" class="btn-secondary" rel="noopener noreferrer">MIT CLI (eisa_verifier.py)</a> · <button class="copy-btn" type="button" data-copy="curl -fsSL https://blayneaina.com/proof/aina-refusal-proof-pack-v1.zip -o aina-proof.zip && unzip -q aina-proof.zip -d aina-proof && cd aina-proof && python verify_refusal_proof.py">COPY ONE-LINE VERIFIER</button></p>
</section>
`;

const GENUINE_INSIGHT_HTML = `
<aside class="context-callout genuine-insight" aria-label="The genuinely new insight in AINA">
  <div class="brief-label">THE CORE ARCHITECTURAL QUESTION · WHY EXISTING FRAMEWORKS AREN'T ENOUGH</div>
  <h2>What is the genuinely new insight in AINA that existing authorization frameworks, workflow engines, transactional databases, and agent guardrails don't already provide?</h2>
  <p>Existing systems solve individual slices in isolation: IAM/OAuth checks <strong>who the caller is</strong>, JSON schemas check <strong>payload shape</strong>, workflow engines track <strong>step order</strong>, and databases enforce <strong>ACID transactions</strong> once a query arrives. None of them bind the <strong>four failure gaps unique to autonomous agent fleets</strong> into a single atomic commit boundary:</p>
  <ol>
    <li><strong>Provenance-to-Mutation Binding (§02 + §03):</strong> Standard RBAC permits an authorized agent to write a hallucinated or fabricated value into a CRM/ERP. AINA requires the mutation envelope to carry server-cut byte-offset provenance receipts (<code>srv_</code>/<code>ev_</code>) verified via RFC 8785 JCS before admission.</li>
    <li><strong>Approval-to-Execution Pinning Across Process Spawn (§07):</strong> Standard human-in-the-loop tools approve a high-level prompt or script name, leaving a TOCTOU gap where arguments, files, or inherited handles change before execution. AINA spawns workers suspended (<code>CreateProcessW(CREATE_SUSPENDED)</code>) and audits the live PEB and kernel handle table (<code>PssCaptureSnapshot</code>) against the pinned <code>RequestedAct</code> hash before <code>ResumeThread</code>.</li>
    <li><strong>OS-Enforced Stale-Worker Fencing &amp; Non-Git Shared-Workspace Coordination (§04 + §05):</strong> Standard agent frameworks rely on clock-based TTL locks, Git worktree duplication with heuristic LLM merge reconciliation, or advisory POSIX locks (after Linux 5.15 removed mandatory locking); stalled or concurrent agents silently overwrite newer state or duplicate build trees. AINA pairs The Room's non-Git shared-workspace kernel (fail-closed tool policy, procedural ACK delivery proofs kept distinct from approval, semantic-vector isolation from admission, and build-input exclusion) with monotonic lease generations, mandatory Windows NT kernel file-share exclusion (<code>FILE_SHARE_READ</code> / <code>ERROR_SHARING_VIOLATION</code>), and SQLite row-version checks at commit time.</li>
    <li><strong>Non-Destructive Forensic Rollback &amp; Provenance-Checked Rescue (§06):</strong> Standard database rollbacks and <code>git reset</code> erase the failed write attempt. AINA's Dual-Tier Vaults keep the protected baseline untouched while shunting every rejected or out-of-band agent mutation into an immutable Amber Quarantine, paired with non-destructive Amber self-repair and provenance-checked, 3-phase crash-recoverable console rescue (<code>share_mode(0)</code>).</li>
  </ol>
  <p><strong>Terminology vs. engineering value:</strong> Existing enterprise stacks can implement these four invariants without adopting AINA's naming conventions. The value is not the vocabulary—it is closing the gap between a plausible agent proposal and an authorized, provably safe state transition.</p>
</aside>
`;

// Generate base HTML layout
function generateHtml({ title, subtitle, contentHtml, currentSlug, prevArticle, nextArticle, isHome = false, isFull = false, isPartPage = false, compactChrome = false, publicationShell = false, pubOptions = null, canonicalOverride = '', publicationDate = 'October 31, 2026', robotsContent = 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1', pageHeroHtml = '', jsonLdHtml = '' }) {
  const canonicalUrl = canonicalOverride
    ? canonicalOverride
    : isHome
      ? 'https://blayneaina.com/'
      : isFull
        ? 'https://blayneaina.com/complete-series/'
        : `https://blayneaina.com/${currentSlug}/`;

  const metaDesc = subtitle || "The Route to Trusting AI: Architecture, Grounding, and Operational Invariants by Blayne Aina";
  const presentationPage = compactChrome || isHome || ["refusal-proof", "semantic-switch-proof", "articles", "sitemap"].includes(currentSlug);

  const currentArticle = ARTICLES.find(a => a.slug === currentSlug);
  const archArticles = ARTICLES.filter(a => !a.isCommercial && !a.caseEvidence);
  const reviewArticles = ARTICLES.filter(a => a.isCommercial || a.caseEvidence);

  const navLinks = archArticles.map((art) => {
    const isActive = art.slug === currentSlug;
    return `
      <li class="${isActive ? 'active' : ''}">
        <a href="/${art.slug}/">
          <span class="nav-num">§${art.num}</span>
          <span class="nav-title">${art.shortTitle} (https://blayneaina.com/${art.slug}/)</span>
        </a>
      </li>
`;
  }).join('');

  const commercialLinks = reviewArticles.map((art) => {
    const isActive = art.slug === currentSlug;
    return `
      <li class="${isActive ? 'active' : ''}${art.isCommercial ? ' nav-commercial' : ''}">
        <a href="/${art.slug}/">
          <span class="nav-num">${art.caseEvidence ? '§' + art.num : '→'}</span>
          <span class="nav-title">${art.shortTitle} (https://blayneaina.com/${art.slug}/)</span>
        </a>
      </li>
`;
  }).join('');

  const prevNextHtml = (!compactChrome && (prevArticle || nextArticle)) ? `
    <nav class="article-pagination" aria-label="Article navigation">
      ${prevArticle ? `
        <a href="/${prevArticle.slug}/" class="pagination-link prev">
          <span class="pagination-sub">← Previous (https://blayneaina.com/${prevArticle.slug}/)</span>
          <span class="pagination-title">${prevArticle.isCommercial ? prevArticle.shortTitle : `§${prevArticle.num}: ${prevArticle.shortTitle}`}</span>
        </a>
      ` : '<div class="pagination-empty"></div>'}
      ${nextArticle ? `
        <a href="/${nextArticle.slug}/" class="pagination-link next">
          <span class="pagination-sub">${nextArticle.isCommercial ? 'Deploy & Evaluate →' : 'Next Article →'} (https://blayneaina.com/${nextArticle.slug}/)</span>
          <span class="pagination-title">${nextArticle.isCommercial ? nextArticle.shortTitle : `§${nextArticle.num}: ${nextArticle.shortTitle}`}</span>
        </a>
      ` : '<div class="pagination-empty"></div>'}
    </nav>
  ` : '';

  const executiveBrief = EXECUTIVE_BRIEFS[currentSlug] || EXECUTIVE_BRIEFS.home;
  const executiveBriefHtml = (compactChrome || currentSlug === '' || isPartPage || ["articles", "sitemap"].includes(currentSlug)) ? '' : `
    <section class="executive-brief" aria-label="Executive reading guide">
      <div class="brief-label">Executive reading guide · 60 seconds</div>
      <dl class="brief-grid">
        <div class="brief-item">
          <dt>Problem</dt>
          <dd>${escapeHtml(executiveBrief.problem)}</dd>
        </div>
        <div class="brief-item">
          <dt>What it proves</dt>
          <dd>${escapeHtml(executiveBrief.proof)}</dd>
        </div>
        <div class="brief-item">
          <dt>Peer review &amp; diligence scope</dt>
          <dd>${escapeHtml(executiveBrief.commercial)}</dd>
        </div>
        <div class="brief-item">
          <dt>Next step</dt>
          <dd>${escapeHtml(executiveBrief.next)}</dd>
        </div>
      </dl>
    </section>
  `;

  const relatedProofHtml = (!compactChrome && !isPartPage && currentSlug === "03-eisa-four-gate-verdict-machine-and-entity-resolution") ? `
    <aside class="proof-link-panel" aria-label="EISA and refusal public evidence">
      <div>
        <div class="brief-label">PRODUCTION VERIFICATION · OFFLINE PROOF PACK</div>
        <h2>Inspect the Refusal &amp; Conformance Proof Pack</h2>
        <p>Run <code>verify_refusal_proof.py</code> or test 7-opcode EISA envelopes live in the <a href="/act-lab/">Interactive Act Lab</a>. The parked synthetic Semantic Switch transport fixtures remain archived at <a href="/semantic-switch-proof/">/semantic-switch-proof/</a>.</p>
      </div>
      <a href="/refusal-proof/" class="btn-primary">Open Refusal Proof Pack (https://blayneaina.com/refusal-proof/)</a>
    </aside>
  ` : '';

  const releaseHtml = (!compactChrome && !isPartPage && currentSlug === "09-bring-one-real-boundary-work-with-blayne") ? RELEASE_BANNER_HTML : '';
  const insightHtml = (!compactChrome && !isPartPage && [
    "01-an-ai-output-is-not-an-act",
    "09-bring-one-real-boundary-work-with-blayne"
  ].includes(currentSlug)) ? GENUINE_INSIGHT_HTML : '';
  const portabilityHtml = (!compactChrome && !isPartPage && [
    "05-expiry-is-not-fencing-typed-leases-and-kernel-write-exclusion",
    "07-defeating-approval-laundering-act-pinning-and-successor-grants",
    "08-sovereign-kill-switch-break-glass-epochs-and-conformance-gate"
  ].includes(currentSlug)) ? PORTABILITY_HTML : '';
  const subpagePurposeHtml = (!isPartPage && currentArticle) ? `
    <div class="subpage-purpose">Bounded AI &amp; Direct Reading Tiers: <a href="/llms-orientation.txt">2 KB Orientation (<code>/llms-orientation.txt</code>)</a> · <a href="/${currentSlug.slice(0, 2)}/part-1.txt">Lossless Verifiable Chunks (<code>/${currentSlug.slice(0, 2)}/part-1.txt</code>.., all &le;12 KiB payload / &le;13.5 KB file)</a> · <a href="/${currentSlug.slice(0, 2)}/brief.txt">1-Call §${currentSlug.slice(0, 2)} Brief (<code>/${currentSlug.slice(0, 2)}/brief.txt</code>, 10k–15k chars)</a> · <a href="/corpus-manifest.json"><code>/corpus-manifest.json</code></a> · <a href="/${currentSlug.slice(0, 2)}.md">Full Raw .md (unabridged)</a></div>
  ` : '';

  const headerChromeHtml = isHome ? HOMEPAGE.header : compactChrome
    ? `<header class="site-header compact-ai-header"><div class="header-inner compact-ai-nav"><a href="/" class="brand"><strong>BLAYNE AINA</strong></a> | <a href="/ai-brief/">1-Page Master Brief (§01–§10)</a> | <a href="/articles/">All 10 Articles &amp; Briefs</a> | <a href="/research-assurance/">Assurance</a> | <a href="/refusal-proof/">Proof</a> | <a href="/claims/">Claims</a> | <a href="/#about-blayne">About Blayne</a> | <a href="/llms.txt">llms.txt</a> | <a href="mailto:me@blayneaina.com">me@blayneaina.com</a></div></header>`
    : `<header class="site-header"><div class="header-inner"><a href="/" class="brand"><span class="brand-name">BLAYNE AINA</span> <span class="brand-divider">/</span> <span class="brand-tagline">The Route to Trusting AI</span></a> <nav class="header-actions" aria-label="Primary site navigation"><a href="/ai-brief/" class="header-link">AI Brief (§01–§10)</a> <a href="/articles/" class="header-link">All 10 Articles</a> <a href="/research-assurance/" class="header-link">Assurance</a> <a href="/refusal-proof/" class="header-link">Proof</a> <a href="/claims/" class="header-link">Claims</a> <a href="/#about-blayne" class="header-link">About Blayne</a> <a href="https://github.com/SquadForge/blayne.aina" class="header-link" rel="noopener noreferrer">GitHub</a> <button type="button" class="header-link header-search" id="quickSearchBtn" aria-label="Search articles and proof artifacts">Search</button> <a href="/09-bring-one-real-boundary-work-with-blayne/" class="header-cta">Peer Review (§09)</a> <button id="themeToggle" class="theme-btn" aria-label="Toggle theme"><span class="theme-icon light">☀️</span><span class="theme-icon dark">🌙</span></button>${presentationPage ? '' : '<button id="mobileMenuBtn" class="mobile-menu-btn" aria-label="Open navigation menu" aria-controls="sidebar" aria-expanded="false">☰</button>'}</nav></div></header>
  <div class="candidate-ribbon" role="region" aria-label="Peer review and structured brief navigation"><span class="candidate-identity"><strong>TECHNICAL REVIEW &amp; BRIEF INDEX:</strong></span> <nav class="candidate-links" aria-label="Evaluation paths"><a href="/ai-brief/">Master Brief</a> · <a href="/ai-brief.txt">Plain Text</a> · <a href="/claims/">Claim Registry</a> · <a href="/act-lab/">Interactive Act Lab</a> · <a href="/research-assurance/">Assurance</a> · <a href="/#about-blayne">About &amp; CV</a> · <a href="mailto:me@blayneaina.com" class="candidate-email">me@blayneaina.com</a></nav></div>`;

  const searchDialogHtml = (isPartPage || compactChrome) ? '' : `  <dialog class="quick-search" id="quickSearchDialog" aria-labelledby="quick-search-title"><div class="quick-search-head"><label id="quick-search-title" for="quickSearchInput">Search architecture and evidence</label><button type="button" id="quickSearchClose" aria-label="Close search">Esc</button></div><input id="quickSearchInput" type="search" placeholder="Try Account 484, P04, EISA, approval laundering, SQLite…" autocomplete="off"><div class="quick-search-results" id="quickSearchResults"></div></dialog><script type="application/json" id="quickSearchData">${JSON.stringify([
    { href: '/ai-brief/', title: '1-Page Complete Master Brief (§01–§10)', sub: 'Single-page architecture compendium · zero truncation' },
    { href: '/articles/', title: 'All 10 Articles, Briefs & Multi-Part Chunks Index', sub: 'Complete directory · 1-call briefs · zero-loss parts' },
    { href: '/research-assurance/', title: 'Research & Assurance Due-Diligence Binder', sub: 'A2E · 3 provisionals · 5 PRJ work packages' },
    { href: '/refusal-proof/', title: 'Refusal & Unchanged-Destination Proof', sub: 'PCNA · EISA · verifier · SQLite · 45 cases' },
    { href: '/proof/conformance/conformance_45_manifest.json', title: '45-case conformance manifest', sub: 'release qualification · candidate results' },
    { href: '/semantic-switch-proof/', title: 'Semantic Switch (Parked Alpha Testbed)', sub: 'archived synthetic transport isomorphism · linkage limits' },
    { href: '/#formal-confinement', title: 'Formal confinement and A2E', sub: 'bounded TCB · finiteness · three provisionals' },
    { href: '/#account-484-history', title: 'Account 484 — Same address. Different history.', sub: 'Recorded October 6 vs. October 13 SQLite experiment & 5:58 PM window' },
    { href: '/10-the-write-landed-the-call-failed/#execution-timeline', title: 'Account 484 Interactive Execution Timeline (§10)', sub: '14 recorded events · Oct 13, 2026 · commit vs. failed response' },
    { href: '/10-the-write-landed-the-call-failed/#thought-experiment-558', title: '5:58 PM Thought Experiment (§10)', sub: 'Hypothetical downstream consequence during v15 active window' },
    { href: '/10-the-write-landed-the-call-failed/#operation-identity', title: 'Operation Identity Graph (§10)', sub: 'Worker task, wake 135, proposal ID, destination gen 3384 & acceptance' },
    { href: '/10-the-write-landed-the-call-failed/#claim-card', title: '§10 Claim Card — What this case establishes', sub: 'Recorded execution · author-controlled · limits & JSON extract' },
    { href: '/#why-i-built-this', title: 'Why I built this — From photojournalism to AI governance', sub: 'Author essay · evidence, exception queues & authority' },
    { href: '/#research-judgment', title: 'What the experiments taught me', sub: 'October 8 P04, October 13 broker defect & Semantic Switch limits' },
    { href: '/#employment-invitation', title: 'Conversations, Peer Review & Collaboration', sub: 'Research critique, engineering leadership & CV' },
    { href: '/01-an-ai-output-is-not-an-act/#record-p04', title: 'P04 — October 8 impossible acceptance rule (§01)', sub: 'Direct record anchor · Duplicate, replayed & displaced execution' },
    { href: '/07-defeating-approval-laundering-act-pinning-and-successor-grants/', title: 'Approval Laundering & Act Pinning (§07)', sub: 'RequestedAct pinning · original-session return contract' },
    { href: '/#career-snapshot', title: 'Enterprise delivery snapshot', sub: '2015–2026 · CRM · migrations · production cutovers' },
    ...ARTICLES.map(art => ({ href: `/${art.slug}/`, title: `§${art.num} · ${art.shortTitle}`, sub: art.theme }))
  ])}</script>`;

  if (publicationShell) {
    const opts = pubOptions || {};
    const pubHtml = `<!DOCTYPE html>
<html lang="en" data-theme="dark" class="pub-root">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} | Blayne Aina</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="author" content="Blayne Aina">
  <meta name="robots" content="${robotsContent}">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:site_name" content="Blayne Aina — The Route to Trusting AI">
  <meta property="og:image" content="https://blayneaina.com/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="AI can decide what to do. What gives it the right to do it? — Blayne Aina">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="https://blayneaina.com/og-image.png">
  ${jsonLdHtml ? jsonLdHtml.trim() + '\n' : ''}
  <link rel="stylesheet" href="/style.css?v=${ASSET_VERSION}">
</head>
<body class="pub-article">
  <a href="#article-main" class="pub-skip-link">Skip to article content</a>
  ${PUB_SYSTEM.renderInteriorHeader({ currentSlug, sectionLabel: opts.sectionLabel || '' })}
  <div class="pub-shell">
    ${PUB_SYSTEM.renderLeftSeriesRail({ currentSlug })}
    <div class="pub-rail-backdrop" data-pub-backdrop aria-hidden="true"></div>
    <main class="pub-main" id="article-main">
      <article class="pub-article-wrap">
        ${pageHeroHtml ? pageHeroHtml.trim() : ''}
        <div class="pub-article-body execution-case-body">
          ${contentHtml}
        </div>
      </article>
    </main>
    ${PUB_SYSTEM.renderRightContextRail({
      tocItems: opts.tocItems || [],
      evidenceLinks: opts.evidenceLinks || [],
      backToTopHref: '#article-top'
    })}
  </div>
  ${PUB_SYSTEM.renderInteriorFooter()}
  ${searchDialogHtml}
  <script src="/script.js?v=${ASSET_VERSION}"></script>
</body>
</html>`;
    return pubHtml.replace(/^[ \t]+$/gm, '');
  }

  const html = `<!DOCTYPE html>
<html lang="en"${isHome ? ' data-theme="dark" class="home-root"' : ''}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)} | Blayne Aina</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="author" content="Blayne Aina">
  <meta name="robots" content="${robotsContent}">
  <link rel="canonical" href="${canonicalUrl}">
  <link rel="icon" href="/favicon.ico" sizes="any">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">

  <!-- OpenGraph / Social -->
  <meta property="og:type" content="${isHome ? 'website' : 'article'}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:site_name" content="Blayne Aina — The Route to Trusting AI">
  <meta property="og:image" content="https://blayneaina.com/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="AI can decide what to do. What gives it the right to do it? — Blayne Aina">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="https://blayneaina.com/og-image.png">
  ${jsonLdHtml ? jsonLdHtml.trim() + '\n' : ''}
  <link rel="stylesheet" href="/style.css?v=${ASSET_VERSION}">
</head>
<body${isHome ? ' class="home-oxide"' : ''}>
  <div class="reading-progress-bar" id="progressBar"></div>

  ${headerChromeHtml}
  <div class="layout-container ${presentationPage ? 'presentation-layout' : ''}">
    <main class="content-area">
      <article class="prose-wrapper ${presentationPage ? 'presentation-wrapper' : ''}">
${pageHeroHtml ? pageHeroHtml.trim() : (compactChrome
  ? `<header class="article-header compact-article-header"><h1 class="article-title">${escapeHtml(title)}</h1>${subtitle ? `<p class="article-subtitle">${escapeHtml(subtitle)}</p>` : ''}</header>`
  : `<header class="article-header"><h1 class="article-title">${escapeHtml(title)}</h1>${subtitle ? `<p class="article-subtitle">${escapeHtml(subtitle)}</p>` : ''}<p class="article-meta"><span class="meta-item author">By Blayne Aina</span> · <span class="meta-item role">Principal Systems Architect and creator of AINA</span> · <span class="meta-item date">${escapeHtml(publicationDate)}</span> · <span class="meta-item tag">${currentArticle?.caseEvidence ? 'AINA Recorded Execution Case' : 'AINA Governance Specification'}</span></p></header>`)}

        ${subpagePurposeHtml}
        ${executiveBriefHtml}

        <div class="article-body${currentArticle?.caseEvidence ? ' execution-case-body' : ''}">
          ${contentHtml}
        </div>

        ${releaseHtml}
        ${insightHtml}
        ${portabilityHtml}
        ${relatedProofHtml}

        ${prevNextHtml}

        ${(compactChrome || isHome) ? '' : `<footer class="article-footer-cta">
          <h3>Peer Feedback (1 Sentence) or Scoped Boundary Evaluation (§09)</h3>
          <p>Spotted a missing reference, edge case, or questionable assumption on this page? Send a single sentence—no formal intake needed. For deeper technical due diligence, grant evaluation, or a live walkthrough of the existing implementation against one bounded transition, see §09.</p>
          <div class="cta-actions">
            <a href="mailto:me@blayneaina.com?subject=${encodeURIComponent(`[NOTE] Peer Feedback on ${currentSlug || 'AINA'}`)}&amp;body=${encodeURIComponent(`Page: ${canonicalUrl}\n\nObservation / missing reference / assumption question:\n`)}" class="btn-primary">Send 1-Sentence Critique</a>
            <a href="/09-bring-one-real-boundary-work-with-blayne/" class="btn-secondary">Scoped Evaluation &amp; Challenge (§09)</a>
            <a href="/claims/" class="btn-secondary">Claim Registry (/claims/)</a>
          </div>
        </footer>`}
      </article>
    </main>
${presentationPage ? '' : `    <aside class="site-sidebar" id="sidebar">
      <div class="sidebar-header">
        <span class="sidebar-label">Architecture Series</span>
        <span class="sidebar-date">October 2026</span>
      </div>
      <nav class="series-nav">
        <ul>
          <li class="${isHome ? 'active' : ''}">
            <a href="/">
              <span class="nav-num">§00</span>
              <span class="nav-title">Series Overview &amp; Thesis (https://blayneaina.com/)</span>
            </a>
          </li>
          <li>
            <a href="/ai-brief/">
              <span class="nav-num">AI</span>
              <span class="nav-title">1-Page Master Brief (§01–§10) (https://blayneaina.com/ai-brief/)</span>
            </a>
          </li>
          <li>
            <a href="/articles/">
              <span class="nav-num">ALL</span>
              <span class="nav-title">All 10 Articles, Briefs &amp; Chunks (https://blayneaina.com/articles/)</span>
            </a>
          </li>
          ${navLinks}
        </ul>
        <div class="sidebar-section-divider">
          <span class="sidebar-label">Peer Review &amp; Recorded Cases</span>
        </div>
        <ul>
          ${commercialLinks}
          <li>
            <a href="/research-assurance/">
              <span class="nav-num">↗</span>
              <span class="nav-title">Research &amp; Assurance Binder (https://blayneaina.com/research-assurance/)</span>
            </a>
          </li>
          <li>
            <a href="mailto:me@blayneaina.com?subject=[RESEARCH]%20Independent%20Technical%20Evaluation">
              <span class="nav-num">↗</span>
              <span class="nav-title">Independent Evaluation [RESEARCH]</span>
            </a>
          </li>
        </ul>
      </nav>
      <div class="sidebar-footer">
        <div class="author-card">
          <div class="author-name">Blayne Aina</div>
          <div class="author-bio">By Blayne Aina · Principal Systems Architect and creator of AINA · October 31, 2026 · AINA Governance Specification</div>
          <div class="author-bio">Principal Systems Architect · 11+ Years Enterprise Systems Delivery · USMC Veteran</div>
          <a href="mailto:me@blayneaina.com" class="author-email">me@blayneaina.com</a>
          <div class="author-contact">Blayne Aina · Denver, CO · <a href="mailto:me@blayneaina.com">me@blayneaina.com</a></div>
          <a href="https://github.com/SquadForge/blayne.aina" class="author-contact" rel="noopener noreferrer">GitHub Repo (https://github.com/SquadForge/blayne.aina)</a>
        </div>
      </div>
    </aside>`}
  </div>

  ${compactChrome
    ? `<footer class="site-footer compact-ai-footer"><p><strong>blayneaina.com</strong> — <a href="https://blayneaina.com/ai-brief/">Master Brief (https://blayneaina.com/ai-brief/)</a> · <a href="https://blayneaina.com/ai-brief.txt">Plain-Text Brief (https://blayneaina.com/ai-brief.txt)</a> · <a href="https://blayneaina.com/articles/">All 10 Articles &amp; Briefs (https://blayneaina.com/articles/)</a> · <a href="https://blayneaina.com/llms.txt">llms.txt</a> · <a href="mailto:me@blayneaina.com">me@blayneaina.com</a></p></footer>`
    : isHome
      ? `<footer class="site-footer ox-site-footer"><div class="ox-footer-grid"><div class="ox-footer-brand"><strong>BLAYNE AINA</strong><p>Architectural invariants, verifiable execution, and production governance for autonomous systems. Denver, CO · © 2026 Blayne Aina.</p><a class="ox-footer-mail" href="mailto:me@blayneaina.com">me@blayneaina.com</a></div><div class="ox-footer-col"><span>Publication</span><a href="/ai-brief/">Master Brief (§01–§10)</a><a href="/articles/">All 10 Articles &amp; Chunks</a><a href="/articles/digest-1/">Digest 1</a><a href="/articles/digest-2/">Digest 2</a><a href="/articles/digest-3/">Digest 3</a></div><div class="ox-footer-col"><span>Verification</span><a href="/research-assurance/">Research &amp; Assurance</a><a href="/refusal-proof/">Refusal Proof</a><a href="/claims/">Claim Registry</a><a href="/act-lab/">Act Lab</a></div><div class="ox-footer-col"><span>Machine Index</span><a href="/ai-brief.txt">ai-brief.txt</a><a href="/llms.txt">llms.txt</a><a href="/llms-full.txt">llms-full.txt</a><a href="/sitemap/">Sitemap</a></div></div></footer>`
      : `<footer class="site-footer"><p class="footer-inner"><span class="footer-left"><strong>blayneaina.com</strong> — Architectural invariants, verifiable execution, and production governance for autonomous systems. © 2026 Blayne Aina.</span> <span class="footer-series-nav" role="navigation" aria-label="Complete architecture series and verification index"><a href="/">Overview</a> · <a href="/ai-brief/">Master Brief (§01–§10)</a> · <a href="/ai-brief.txt">ai-brief.txt</a> · <a href="/articles/">All 10 Articles &amp; Chunks</a> · <a href="/articles/digest-1/">Digest 1</a> · <a href="/articles/digest-2/">Digest 2</a> · <a href="/articles/digest-3/">Digest 3</a> · <a href="/research-assurance/">Research &amp; Assurance</a> · <a href="/refusal-proof/">Refusal Proof</a> · <a href="/sitemap/">Sitemap</a> · <a href="/llms.txt">llms.txt</a> · <a href="/llms-full.txt">llms-full.txt</a> · <a href="mailto:me@blayneaina.com">me@blayneaina.com</a></span></p></footer>`}

${(presentationPage && !compactChrome && !isHome) ? `<nav class="quick-dock" aria-label="Quick evaluation links"><a href="/ai-brief/">AI Brief</a> <a href="/articles/">Articles</a> <a href="/refusal-proof/">Proof</a> <a href="/09-bring-one-real-boundary-work-with-blayne/">Evaluate</a></nav>` : ''}

${searchDialogHtml}

  <script src="/script.js?v=${ASSET_VERSION}"></script>
</body>
</html>`;
  return currentArticle?.caseEvidence ? html.replace(/^[ \t]+$/gm, '') : html;
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function extractHeadingLabel(chunk) {
  const firstLine = chunk.split('\n')[0].trim();
  const h2Html = firstLine.match(/^<h2[^>]*>(.*?)<\/h2>/i);
  if (h2Html) return h2Html[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
  return firstLine.replace(/^#{2,3}\s+/, '').replace(/<[^>]+>/g, '').trim() || 'Section';
}

function subSplitOversizedBlock(title, chunk, maxPayloadBytes) {
  if (utf8Bytes(chunk) <= maxPayloadBytes) {
    return [{ title, chunk }];
  }
  // Sub-split on ### headings or <details class="faq-item" boundaries first, falling back to \n\n
  const subRegex = /^(?:### |<details\b)/gm;
  const subIndices = [];
  let m;
  while ((m = subRegex.exec(chunk)) !== null) {
    if (m.index > 0) subIndices.push(m.index);
  }
  const atoms = [];
  if (subIndices.length > 0) {
    let prev = 0;
    for (const idx of subIndices) {
      atoms.push(chunk.substring(prev, idx));
      prev = idx;
    }
    atoms.push(chunk.substring(prev));
  } else {
    const paras = chunk.split(/(\n\n+)/);
    for (let i = 0; i < paras.length; i += 2) {
      atoms.push(paras[i] + (paras[i + 1] || ''));
    }
  }
  const out = [];
  let buf = '';
  let partIdx = 1;
  for (const atom of atoms) {
    if (buf && utf8Bytes(buf + atom) > maxPayloadBytes) {
      out.push({ title: partIdx === 1 ? title : `${title} (cont. ${partIdx})`, chunk: buf });
      partIdx++;
      buf = atom;
    } else {
      buf += atom;
    }
  }
  if (buf) {
    out.push({ title: partIdx === 1 ? title : `${title} (cont. ${partIdx})`, chunk: buf });
  }
  return out;
}

function splitMarkdownIntoLosslessParts(visibleMd, maxPayloadBytes = 12288) {
  const regex = /^(?:## |<h2\b)/gm;
  const indices = [];
  let match;
  while ((match = regex.exec(visibleMd)) !== null) {
    indices.push(match.index);
  }
  if (indices.length === 0) {
    return subSplitOversizedBlock('Full Article', visibleMd, maxPayloadBytes).map(b => ({ sections: [b.title], markdown: b.chunk }));
  }
  const rawBlocks = [];
  if (indices[0] > 0) {
    rawBlocks.push({ title: 'Introduction & Overview', chunk: visibleMd.substring(0, indices[0]) });
  }
  for (let i = 0; i < indices.length; i++) {
    const start = indices[i];
    const end = i + 1 < indices.length ? indices[i + 1] : visibleMd.length;
    const chunk = visibleMd.substring(start, end);
    rawBlocks.push({ title: extractHeadingLabel(chunk), chunk });
  }
  const blocks = rawBlocks.flatMap(b => subSplitOversizedBlock(b.title, b.chunk, maxPayloadBytes));

  const parts = [];
  let curTitles = [];
  let curChunks = [];
  let curBytes = 0;

  for (const { title, chunk } of blocks) {
    const chunkBytes = utf8Bytes(chunk);
    if (curChunks.length > 0 && (curBytes + chunkBytes > maxPayloadBytes)) {
      parts.push({ sections: curTitles, markdown: curChunks.join('') });
      curTitles = [title];
      curChunks = [chunk];
      curBytes = chunkBytes;
    } else {
      curTitles.push(title);
      curChunks.push(chunk);
      curBytes += chunkBytes;
    }
  }
  if (curChunks.length > 0) {
    const tailMd = curChunks.join('');
    const tailBytes = utf8Bytes(tailMd);
    if (parts.length > 0 && tailBytes < 3500 && (utf8Bytes(parts[parts.length - 1].markdown) + tailBytes <= maxPayloadBytes)) {
      parts[parts.length - 1].sections.push(...curTitles);
      parts[parts.length - 1].markdown += tailMd;
    } else {
      parts.push({ sections: curTitles, markdown: tailMd });
    }
  }

  const reconstructed = parts.map(p => p.markdown).join('');
  if (reconstructed !== visibleMd) {
    throw new Error(`Lossless split verification failed: reconstructed ${reconstructed.length} chars vs original ${visibleMd.length} chars`);
  }
  return parts;
}

function buildVerifiableCorpusChunkTxt({ docId, docTitle, canonicalUrl, partNum, totalParts, sourceSha256, payload, prevRoute, nextRoute }) {
  const payloadBytes = utf8Bytes(payload);
  const payloadChars = payload.length;
  const payloadSha256 = sha256Hex(Buffer.from(payload, 'utf8'));
  return [
    'AINA CORPUS v1.1',
    `Document: ${docId} — ${docTitle}`,
    `Canonical URL: ${canonicalUrl}`,
    `Chunk: ${partNum} of ${totalParts}`,
    `Document Source SHA-256: ${sourceSha256}`,
    `Payload SHA-256: ${payloadSha256}`,
    `Payload UTF-8 bytes: ${payloadBytes}`,
    `Payload Unicode chars: ${payloadChars}`,
    `Previous: ${prevRoute || 'none'}`,
    `Next: ${nextRoute || 'none'}`,
    '',
    '--- BEGIN PAYLOAD ---',
    payload,
    '--- END PAYLOAD ---',
    ''
  ].join('\n');
}

const LEGACY_ARCH_SLUGS = {
  "01": "articles/01-an-ai-output-is-not-an-act",
  "02": "architecture/zero-trust-document-ingestion-and-server-cut-evidence",
  "03": "architecture/eisa-four-gate-verdict-machine-and-entity-resolution",
  "04": "architecture/the-room-coordination-plane",
  "05": "architecture/expiry-is-not-fencing-typed-leases",
  "06": "architecture/rollback-is-not-erasure-dual-tier-vaults",
  "07": "architecture/defeating-approval-laundering-act-pinning-successor-grants",
  "08": "architecture/sovereign-kill-switch-break-glass-epochs-conformance-gate",
  "09": "architecture/bring-one-real-boundary-work-with-blayne"
};

function stripMdFormatting(text) {
  return String(text || '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/[`*~]/g, '')
    .replace(/(^|\s)_([^_\s][^_]*?)_(?=\s|$|[.,;:!?])/g, '$1$2')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseMdTableRowCells(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map(c => c.trim());
}

function flattenTableRowsToSummary(tableLines, plain = false) {
  if (!tableLines || tableLines.length < 2) return [];
  const cleanCell = c => (plain ? stripMdFormatting(c) : c.replace(/\s+/g, ' ').trim());
  const headers = parseMdTableRowCells(tableLines[0]).map(cleanCell);
  const rows = [];
  for (let r = 1; r < tableLines.length; r++) {
    const raw = tableLines[r].trim();
    if (/^\|?[\s:-]+(?:\|[\s:-]+)+\|?$/.test(raw)) continue;
    const cells = parseMdTableRowCells(raw).map(cleanCell);
    if (cells.length === 0 || cells.every(c => !c)) continue;
    if (cells.length === 2 && headers.length >= 2) {
      rows.push(plain ? `${cells[0]}: ${cells[1]}` : `**${cells[0]}**: ${cells[1]}`);
    } else {
      const pairs = cells.map((cell, idx) => {
        if (!cell) return '';
        if (idx === 0) return plain ? `${cell}` : `**${cell}**`;
        const h = headers[idx] || `Col${idx + 1}`;
        return `${h}: ${cell}`;
      }).filter(Boolean);
      if (pairs.length > 0) rows.push(pairs.join('; '));
    }
  }
  return rows;
}

function truncateAtWordBoundary(str, maxLen) {
  if (!str || str.length <= maxLen) return str;
  const cut = str.slice(0, maxLen);
  const lastPeriod = cut.lastIndexOf('. ');
  if (lastPeriod > maxLen * 0.55) return cut.slice(0, lastPeriod + 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…';
}

function extractSinglePageArticleBrief(art, prevArticle, nextArticle) {
  const brief = EXECUTIVE_BRIEFS[art.slug] || {};
  const lines = art.visibleMd.split('\n');
  const h2Blocks = [];
  let cur = { title: 'Introduction & Thesis', rawLines: [] };

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (cur.rawLines.some(l => l.trim())) {
        h2Blocks.push(cur);
      }
      cur = { title: line.replace(/^##\s+/, '').trim(), rawLines: [] };
    } else {
      cur.rawLines.push(line);
    }
  }
  if (cur.rawLines.some(l => l.trim())) {
    h2Blocks.push(cur);
  }

  const findPartNum = (h2Title) => {
    const found = (art.parts || []).find(pt =>
      pt.sections.some(s => s === h2Title || h2Title.includes(s) || s.includes(h2Title))
    );
    return found ? found.partNum : 1;
  };

  const buildSections = (proseCap, tableCap, factCap, subCap) => {
    const sectionBulletsHtml = [];
    const sectionLinesTxt = [];

    for (const blk of h2Blocks) {
      const partNum = findPartNum(blk.title);
      const subheadings = [];
      const proseSentences = [];
      const bulletFacts = [];
      const flatTables = [];
      let tableBuf = [];
      let inCode = false;

      const flushTable = () => {
        if (tableBuf.length >= 2) {
          const rows = flattenTableRowsToSummary(tableBuf, false);
          if (rows.length > 0) flatTables.push(rows.join(' | '));
        }
        tableBuf = [];
      };

      const isClaim = /Claim Card/i.test(blk.title);

      for (const rawLine of blk.rawLines) {
        const trimmed = rawLine.trim();
        if (trimmed.startsWith('```')) {
          flushTable();
          inCode = !inCode;
          continue;
        }
        if (!trimmed || trimmed.startsWith('<script')) {
          if (!trimmed) flushTable();
          continue;
        }
        if (inCode) {
          if (isClaim) bulletFacts.push(trimmed);
          continue;
        }
        if (trimmed.startsWith('|')) {
          tableBuf.push(trimmed);
          continue;
        }
        flushTable();
        if (trimmed.startsWith('### ')) {
          subheadings.push(trimmed.replace(/^###\s+/, '').trim());
        } else if (/^[-*+]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
          bulletFacts.push(trimmed.replace(/^([-*+]|\d+\.)\s+/, ''));
        } else if (!trimmed.startsWith('---')) {
          proseSentences.push(trimmed);
        }
      }
      flushTable();

      const pieces = [];
      if (subheadings.length > 0) {
        pieces.push(`*Subtopics:* ${truncateAtWordBoundary(subheadings.join('; '), subCap)}`);
      }
      if (proseSentences.length > 0) {
        const proseClean = truncateAtWordBoundary(proseSentences.join(' ').replace(/\s+/g, ' '), isClaim ? 420 : proseCap);
        pieces.push(proseClean);
      }
      if (flatTables.length > 0) {
        const tableText = truncateAtWordBoundary(flatTables.join(' | '), isClaim ? 780 : tableCap);
        pieces.push(`*Spec/Table:* ${tableText}`);
      }
      if (bulletFacts.length > 0) {
        const factText = truncateAtWordBoundary(bulletFacts.join(' | '), isClaim ? 680 : factCap);
        pieces.push(`*Key Rules/Claims:* ${factText}`);
      }

      const bodyMd = pieces.length > 0 ? pieces.join(' — ') : 'Full technical specification in linked Part.';
      const partLabel = `[Part ${partNum}/${art.parts.length}]`;
      sectionBulletsHtml.push(`- **${blk.title} ${partLabel}:** ${bodyMd}`);
      sectionLinesTxt.push(`- ${blk.title} ${partLabel}: ${stripMdFormatting(bodyMd)}`);
    }

    while (sectionBulletsHtml.length > 24) {
      const tailHtml = sectionBulletsHtml.pop().replace(/^- /, '');
      sectionBulletsHtml[sectionBulletsHtml.length - 1] += ` || ${tailHtml}`;
      const tailTxt = sectionLinesTxt.pop().replace(/^- /, '');
      sectionLinesTxt[sectionLinesTxt.length - 1] += ` || ${tailTxt}`;
    }

    return { sectionBulletsHtml, sectionLinesTxt };
  };

  const partLinksMd = (art.parts || []).map(pt =>
    `[Part ${pt.partNum}/${pt.totalParts}](${pt.relUrl}) ([.txt](/${art.num}/part-${pt.partNum}.txt))`
  ).join(' · ');
  const partLinksTxt = (art.parts || []).map(pt =>
    `Part ${pt.partNum}: https://blayneaina.com${pt.relUrl} (raw: https://blayneaina.com/${art.num}/part-${pt.partNum}.txt)`
  ).join(' | ');
  const prevNextMd = [
    prevArticle ? `[← §${prevArticle.num} Brief](/${prevArticle.num}/brief/)` : '',
    nextArticle ? `[§${nextArticle.num} Brief →](/${nextArticle.num}/brief/)` : '',
    `[All §01–§10 Master Brief](/ai-brief/)`,
    `[All Articles](/articles/)`,
    `[Raw Markdown](/${art.num}.md)`
  ].filter(Boolean).join(' · ');

  const capPresets = art.caseEvidence
    ? [
        [520, 680, 480, 185],
        [420, 560, 400, 160],
        [320, 440, 320, 140],
        [240, 340, 240, 120]
      ]
    : [
        [280, 420, 320, 185],
        [245, 355, 270, 160],
        [220, 300, 230, 140],
        [195, 255, 195, 120]
      ];
  let briefMd = '';
  let briefTxt = '';
  for (const [proseCap, tableCap, factCap, subCap] of capPresets) {
    const { sectionBulletsHtml, sectionLinesTxt } = buildSections(proseCap, tableCap, factCap, subCap);
    briefMd = [
      `**Canonical URLs:** [Full §${art.num}](https://blayneaina.com/${art.slug}/) · [Raw Markdown](https://blayneaina.com/${art.num}.md) · [Plain-Text Brief](https://blayneaina.com/${art.num}/brief.txt) · ${prevNextMd}`,
      `**Executive Synthesis:** **Problem:** ${brief.problem || ''} — **Proves:** ${brief.proof || ''} — **Evaluation Scope:** ${brief.commercial || ''}`,
      `**Lossless Parts (${art.parts.length} total, 100% unabridged):** ${partLinksMd}`,
      ...(art.caseEvidence ? [`**Case evidence:** [Sanitized JSON extract](${art.caseEvidence})`] : []),
      ...sectionBulletsHtml
    ].join('\n');

    briefTxt = [
      `# AINA §${art.num} ONE-CALL TECHNICAL BRIEF — ${art.title}`,
      `Canonical: https://blayneaina.com/${art.num}/brief/ | Full Article: https://blayneaina.com/${art.slug}/ | Raw Markdown: https://blayneaina.com/${art.num}.md | All §01–§10 Master Brief: https://blayneaina.com/ai-brief.txt`,
      `Nav: ${prevArticle ? `PrevBrief=https://blayneaina.com/${prevArticle.num}/brief.txt | ` : ''}${nextArticle ? `NextBrief=https://blayneaina.com/${nextArticle.num}/brief.txt | ` : ''}Site=https://blayneaina.com/ | Repo=https://github.com/SquadForge/blayne.aina | Contact=me@blayneaina.com`,
      `Executive Summary: Problem: ${brief.problem || ''} | Proves: ${brief.proof || ''} | Scope: ${brief.commercial || ''}`,
      `Parts (${art.parts.length}): ${partLinksTxt}`,
      ...(art.caseEvidence ? [`Case evidence: https://blayneaina.com${art.caseEvidence}`] : []),
      ...sectionLinesTxt
    ].join('\n');

    if (Array.from(briefTxt).length <= 14900 && utf8Bytes(briefTxt) <= 16200) {
      break;
    }
  }

  return { briefMd, briefTxt };
}

// 1. Process Articles
console.log('Processing 10 articles...');
ARTICLES.forEach((art, index) => {
  const filePath = path.join(ROOT_DIR, art.file);
  if (!fs.existsSync(filePath)) {
    console.error(`Missing file: ${filePath}`);
    return;
  }
  const raw = normalizeInternalLinks(fs.readFileSync(filePath, 'utf8'));
  const { frontmatter, markdown } = parseFrontmatter(raw);

  const title = frontmatter.title || art.shortTitle;
  const subtitle = frontmatter.subtitle || '';
  const strippedMd = stripStandaloneArticleHeader(markdown, title);

  const scriptIdx = strippedMd.indexOf('<script type="application/ld+json">');
  const visibleMd = scriptIdx !== -1 ? strippedMd.substring(0, scriptIdx).trimEnd() : strippedMd;
  const articleJsonLdHtml = scriptIdx !== -1 ? strippedMd.substring(scriptIdx).trim() : '';

  art.title = title;
  art.subtitle = subtitle;
  art.visibleMd = visibleMd;
  art.sourceSha256 = sha256Hex(Buffer.from(visibleMd, 'utf8'));
  art.sourceBytes = utf8Bytes(visibleMd);
  art.sourceChars = visibleMd.length;

  const rawParts = splitMarkdownIntoLosslessParts(visibleMd, 12288);
  art.parts = rawParts.map((p, idx) => {
    const partNum = idx + 1;
    const payloadBytes = utf8Bytes(p.markdown);
    const payloadSha256 = sha256Hex(Buffer.from(p.markdown, 'utf8'));
    return {
      partNum,
      totalParts: rawParts.length,
      sections: p.sections,
      markdown: p.markdown,
      chars: p.markdown.length,
      bytes: payloadBytes,
      payloadSha256,
      lines: p.markdown.split('\n').length,
      url: `https://blayneaina.com/${art.slug}/part-${partNum}/`,
      relUrl: `/${art.slug}/part-${partNum}/`,
      shortUrl: `https://blayneaina.com/${art.num}/part-${partNum}/`,
      txtUrl: `https://blayneaina.com/${art.num}/part-${partNum}.txt`,
      txtRelUrl: `/${art.num}/part-${partNum}.txt`
    };
  });

  const prevArticle = index > 0 ? ARTICLES[index - 1] : null;
  const nextArticle = index < ARTICLES.length - 1 ? ARTICLES[index + 1] : null;

  const partDirectoryHtml = `
    <section class="portability-note part-directory" aria-label="AI brief and multi-part chunk directory">
      <div class="brief-label">VERIFIABLE AI INGESTION &amp; LOSSLESS CHUNKS (${art.parts.length} PARTS · EVERY PAYLOAD &le;12 KiB / FILE &le;13.5 KB UTF-8)</div>
      <p><strong>Bounded Reading Routes:</strong> Full article payload is ${art.sourceBytes.toLocaleString()} UTF-8 bytes (${art.sourceChars.toLocaleString()} chars; SHA-256 <code>${art.sourceSha256.slice(0, 16)}…</code>). Fetch <a href="/llms-orientation.txt"><strong>2 KB Orientation</strong></a>, <a href="/${art.num}/brief.txt"><strong>§${art.num} Technical Brief</strong> (<code>/${art.num}/brief.txt</code>, 10k–15k chars)</a>, or the SHA-256-attested lossless <code>.txt</code> chunks below (indexed in <a href="/corpus-manifest.json"><code>/corpus-manifest.json</code></a>):</p>
      <ul>
        ${art.parts.map(pt => `<li><a href="/${art.num}/part-${pt.partNum}.txt"><strong>Chunk ${pt.partNum}/${pt.totalParts} (.txt):</strong> <code>https://blayneaina.com/${art.num}/part-${pt.partNum}.txt</code></a> · <a href="${pt.relUrl}">HTML</a> (${pt.bytes.toLocaleString()} payload B / ${pt.chars.toLocaleString()} chars · <code>${pt.payloadSha256.slice(0, 12)}…</code>) — ${pt.sections.map(s => escapeHtml(s)).join(' · ')}</li>`).join('\n        ')}
      </ul>
      <p class="panel-note"><strong>Series Navigation:</strong> <a href="/articles/">All 10 Articles (<code>/articles/</code>)</a> · <a href="/claims/">Claim Registry (<code>/claims/</code>)</a> · <a href="/act-lab/">Interactive Act Lab (<code>/act-lab/</code>)</a> · <a href="/articles/digest-1/">Digest 1</a> · <a href="/articles/digest-2/">Digest 2</a> · <a href="/articles/digest-3/">Digest 3</a>${prevArticle ? ` · Prev: <a href="/${prevArticle.slug}/">§${prevArticle.num}</a>` : ''}${nextArticle ? ` · Next: <a href="/${nextArticle.slug}/">§${nextArticle.num}</a>` : ''}.</p>
    </section>
  `;

  const pubDateFormatted = frontmatter.datePublished
    ? new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
        .format(new Date(frontmatter.datePublished.slice(0, 10)))
    : undefined;

  let fullHtml;
  if (art.slug === '10-the-write-landed-the-call-failed') {
    const ref10 = ARTICLE_10_REF.renderArticle10({
      art,
      visibleMd,
      title,
      subtitle,
      publicationDate: pubDateFormatted,
      prevArticle,
      nextArticle,
      executiveBrief: EXECUTIVE_BRIEFS[art.slug],
      jsonLdHtml: articleJsonLdHtml
    });
    fullHtml = generateHtml({
      title,
      subtitle,
      contentHtml: ref10.contentHtml,
      pageHeroHtml: ref10.pageHeroHtml,
      currentSlug: art.slug,
      prevArticle,
      nextArticle,
      publicationDate: pubDateFormatted,
      publicationShell: true,
      pubOptions: {
        sectionLabel: '§10 Case',
        tocItems: ref10.tocItems,
        evidenceLinks: ref10.evidenceLinks
      },
      jsonLdHtml: ref10.jsonLdHtml
    });
  } else {
    const htmlContent = partDirectoryHtml + '\n' + marked.parse(visibleMd);
    fullHtml = generateHtml({
      title,
      subtitle,
      contentHtml: htmlContent,
      currentSlug: art.slug,
      prevArticle,
      nextArticle,
      publicationDate: pubDateFormatted,
      jsonLdHtml: articleJsonLdHtml
    });
  }

  // Write canonical full article and raw markdown (short /01/ and legacy /architecture/ routes 301-redirect via _redirects)
  const artDir = path.join(DIST_DIR, art.slug);
  fs.mkdirSync(artDir, { recursive: true });
  fs.writeFileSync(path.join(artDir, 'index.html'), fullHtml, 'utf8');

  const shortDir = path.join(DIST_DIR, art.num);
  fs.mkdirSync(shortDir, { recursive: true });
  const staleShortIndex = path.join(shortDir, 'index.html');
  if (fs.existsSync(staleShortIndex)) {
    fs.unlinkSync(staleShortIndex);
  }

  const rawMdHeader = `# §${art.num}: ${title}\n> Canonical: https://blayneaina.com/${art.slug}/ | 1-Call Brief: https://blayneaina.com/${art.num}/brief/ | Parts: ${art.parts.length}\n\n`;
  fs.writeFileSync(path.join(DIST_DIR, `${art.num}.md`), rawMdHeader + visibleMd + '\n', 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, `${art.slug}.md`), rawMdHeader + visibleMd + '\n', 'utf8');

  const legacyPath = LEGACY_ARCH_SLUGS[art.num];
  if (legacyPath) {
    const legacyDir = path.join(DIST_DIR, legacyPath);
    if (fs.existsSync(legacyDir)) {
      fs.rmSync(legacyDir, { recursive: true, force: true });
    }
  }

  // Write technical briefs (auxiliary AI-reader view: noindex, follow to prevent GSC duplicate/thin indexing failures)
  const { briefMd, briefTxt } = extractSinglePageArticleBrief(art, prevArticle, nextArticle);
  art.briefMd = briefMd;
  art.briefTxt = briefTxt;

  const briefHtml = generateHtml({
    title: `§${art.num} One-Call Technical Brief: ${art.shortTitle}`,
    subtitle: `${art.parts.length} lossless parts summarized from the article source · For full prose see /${art.num}.md`,
    contentHtml: marked.parse(briefMd),
    currentSlug: art.slug,
    isPartPage: true,
    compactChrome: true,
    canonicalOverride: `https://blayneaina.com/${art.num}/brief/`,
    robotsContent: 'noindex, follow'
  });

  for (const baseDir of [shortDir, artDir]) {
    const briefDir = path.join(baseDir, 'brief');
    fs.mkdirSync(briefDir, { recursive: true });
    fs.writeFileSync(path.join(briefDir, 'index.html'), briefHtml, 'utf8');
    fs.writeFileSync(path.join(baseDir, 'brief.txt'), briefTxt + '\n', 'utf8');
  }

  // Write section parts (auxiliary chunked slices: noindex, follow so Google indexes only the canonical full article)
  art.parts.forEach((pt, idx) => {
    const prevPart = idx > 0 ? art.parts[idx - 1] : null;
    const nextPart = idx + 1 < art.parts.length ? art.parts[idx + 1] : null;

    const partNavTopHtml = `
      <p class="part-compact-nav"><strong>§${art.num} PART ${pt.partNum}/${pt.totalParts}</strong> (${pt.chars.toLocaleString()} chars · Sections: ${pt.sections.map(s => escapeHtml(s)).join('; ')}) — ${prevPart ? `<a href="${prevPart.relUrl}">← Part ${prevPart.partNum}</a> · ` : ''}${nextPart ? `<a href="${nextPart.relUrl}">Part ${nextPart.partNum} →</a> · ` : (nextArticle ? `<a href="/${nextArticle.slug}/part-1/">§${nextArticle.num} Part 1 →</a> · ` : '')}<a href="/${art.num}/brief/">1-Call Brief</a> · <a href="/${art.slug}/">Full §${art.num}</a> · <a href="/${art.num}/part-${pt.partNum}.txt">Raw .txt</a> · All: ${art.parts.map(p => `<a href="${p.relUrl}">P${p.partNum}</a>`).join(' ')}</p>
    `;

    const partNavBottomHtml = `
      <p class="part-compact-nav"><strong>END OF §${art.num} PART ${pt.partNum}/${pt.totalParts}</strong> — ${nextPart ? `Next: <a href="${nextPart.relUrl}"><code>${nextPart.url}</code></a>` : (nextArticle ? `Next Article: <a href="/${nextArticle.slug}/part-1/"><code>https://blayneaina.com/${nextArticle.slug}/part-1/</code></a>` : `<a href="/ai-brief/">Master Brief</a> · <a href="/articles/">All 10 Articles</a>`)} · <a href="/${art.num}/brief/">§${art.num} 1-Call Brief</a> · <a href="/${art.num}.md">Raw .md</a></p>
    `;

    const partHtml = generateHtml({
      title: `§${art.num} Part ${pt.partNum}/${pt.totalParts}: ${art.shortTitle} (${pt.sections[0]})`,
      subtitle: `Sections: ${pt.sections.join(', ')}`,
      contentHtml: partNavTopHtml + '\n' + marked.parse(pt.markdown) + '\n' + partNavBottomHtml,
      currentSlug: art.slug,
      prevArticle,
      nextArticle,
      isPartPage: true,
      compactChrome: true,
      canonicalOverride: pt.url,
      robotsContent: 'noindex, follow'
    });

    const partDir = path.join(artDir, `part-${pt.partNum}`);
    fs.mkdirSync(partDir, { recursive: true });
    fs.writeFileSync(path.join(partDir, 'index.html'), partHtml, 'utf8');

    const shortPartDir = path.join(shortDir, `part-${pt.partNum}`);
    fs.mkdirSync(shortPartDir, { recursive: true });
    fs.writeFileSync(path.join(shortPartDir, 'index.html'), partHtml, 'utf8');

    const prevTxtRoute = prevPart ? `/${art.num}/part-${prevPart.partNum}.txt` : (prevArticle ? `/${prevArticle.num}/part-${prevArticle.parts.length}.txt` : null);
    const nextTxtRoute = nextPart ? `/${art.num}/part-${nextPart.partNum}.txt` : (nextArticle ? `/${nextArticle.num}/part-1.txt` : null);
    const chunkTxt = buildVerifiableCorpusChunkTxt({
      docId: `Article §${art.num}`,
      docTitle: art.title,
      canonicalUrl: `https://blayneaina.com/${art.slug}/`,
      partNum: pt.partNum,
      totalParts: pt.totalParts,
      sourceSha256: art.sourceSha256,
      payload: pt.markdown,
      prevRoute: prevTxtRoute,
      nextRoute: nextTxtRoute
    });
    pt.fileBytes = utf8Bytes(chunkTxt);
    pt.fileChars = chunkTxt.length;
    pt.fileSha256 = sha256Hex(Buffer.from(chunkTxt, 'utf8'));
    fs.writeFileSync(path.join(artDir, `part-${pt.partNum}.txt`), chunkTxt, 'utf8');
    fs.writeFileSync(path.join(shortDir, `part-${pt.partNum}.txt`), chunkTxt, 'utf8');
  });

  const legacyFlatHtml = path.join(DIST_DIR, `${art.slug}.html`);
  if (fs.existsSync(legacyFlatHtml)) {
    fs.unlinkSync(legacyFlatHtml);
  }
  console.log(`✓ Built Article ${art.num}: ${art.slug} (${art.parts.length} parts, 1-call brief, raw .md/.txt)`);
});

function getArticleClaimSummaryFromMd(art) {
  const lines = art.visibleMd.split('\n');
  const h2Titles = lines.filter(l => l.startsWith('## ')).map(l => l.replace(/^##\s+/, '').trim());
  const claimIdx = lines.findIndex(l => /^##\s+.*Claim Card/i.test(l));
  let claimSnippet = '';
  if (claimIdx !== -1) {
    const slice = [];
    for (let i = claimIdx + 1; i < lines.length && !lines[i].startsWith('## '); i++) {
      const t = lines[i].trim();
      if (t && !t.startsWith('```') && !t.startsWith('---') && !t.startsWith('<script')) slice.push(t);
    }
    const tableLines = slice.filter(l => l.startsWith('|'));
    const nonTable = slice.filter(l => !l.startsWith('|') && !/^\s*$/.test(l)).map(l => l.replace(/^[-*+]\s+/, ''));
    const rows = tableLines.length >= 2 ? flattenTableRowsToSummary(tableLines, true) : [];
    const joined = [...nonTable, ...rows].join(' | ');
    claimSnippet = truncateAtWordBoundary(stripMdFormatting(joined), 320);
  }
  return {
    sectionsSummary: truncateAtWordBoundary(h2Titles.join(' · '), 240),
    claimSnippet
  };
}

// 2. Generate Index / Landing Page
console.log('Generating Home Page (index.html)...');
const homeHeroHtml = HOMEPAGE.hero;

const MASTER_SERIES_DIRECTORY_HTML = `
<section class="portability-note master-series-directory" id="complete-series-directory" aria-labelledby="master-directory-title">
  <div class="brief-label" id="master-directory-title">COMPLETE 10-ARTICLE SERIES, 1-CALL BRIEFS, VERIFIABLE LOSSLESS CHUNKS &amp; REGISTRY DIRECTORY</div>
  <h2>Every Article, Technical Brief, Verifiable Lossless Chunk (&le;12 KiB Payload) &amp; Verification Surface on blayneaina.com</h2>
  <p><strong>Self-Verifying Multi-Tier Publication:</strong> All 10 installments of <em>From Proposal to Consequence: The AINA Transition-Governance Series</em> are published as 1-call briefs (<code>/01/brief.txt</code>..<code>/10/brief.txt</code>, 10k–15k chars each), complete canonical articles (<code>/01-.../</code>..<code>/10-.../</code>), and <strong>${ARTICLES.reduce((acc, a) => acc + (a.parts ? a.parts.length : 0), 0)} SHA-256-attested lossless chunks (<code>/01/part-1.txt</code>..<code>/10/part-${ARTICLES.at(-1).parts.length}.txt</code>, every payload &le;12 KiB / file &le;13.5 KB UTF-8)</strong> indexed in <a href="/corpus-manifest.json"><code>/corpus-manifest.json</code></a> and <a href="/publication-conformance.json"><code>/publication-conformance.json</code></a>.</p>
  <p><strong>Fast Evaluation, Lab &amp; Registry Surfaces:</strong> <a href="/llms-orientation.txt">2 KB Orientation (<code>/llms-orientation.txt</code>)</a> · <a href="/claims/">Claim Registry (<code>/claims/</code></a> / <a href="/claims.json"><code>.json</code></a>) · <a href="/act-lab/">Interactive EISA &amp; Act Lab (<code>/act-lab/</code>)</a> · <a href="/ai-brief/">Master Brief (<code>/ai-brief/</code>)</a> · <a href="/ai-brief.txt"><code>/ai-brief.txt</code></a> · <a href="/articles/"><code>/articles/</code></a> · <a href="/research-assurance/"><code>/research-assurance/</code></a> · <a href="/refusal-proof/"><code>/refusal-proof/</code></a> · <a href="/semantic-switch-proof/"><code>/semantic-switch-proof/</code></a> · <a href="/llms.txt"><code>/llms.txt</code></a> · <a href="/sitemap/"><code>/sitemap/</code></a> · <a href="https://github.com/SquadForge/blayne.aina" rel="noopener noreferrer">GitHub</a></p>
  <ul class="compact-series-directory">
    ${ARTICLES.map(art => `<li><strong>§${art.num} — <a href="/${art.slug}/">${escapeHtml(art.shortTitle)}</a></strong> (${escapeHtml(art.theme)}): <a href="/${art.num}/brief/">Brief</a> (<a href="/${art.num}/brief.txt">.txt</a>) · <a href="/${art.slug}/">Full</a> · <a href="/${art.num}.md">.md</a> · Verifiable Chunks (${art.parts.length}, &le;12 KiB): ${(art.parts || []).map(pt => `<a href="/${art.num}/part-${pt.partNum}.txt">P${pt.partNum}.txt</a>`).join(' · ')}</li>`).join('\n    ')}
  </ul>
</section>
`;

const indexHtmlContent = `
${HOMEPAGE_C.home}
${HOMEPAGE_D.render(ARTICLES)}
`;

const homeJsonLdHtml = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://blayneaina.com/#website",
      "url": "https://blayneaina.com/",
      "name": "Blayne Aina — The Route to Trusting AI",
      "description": "Recorded evidence of an unauthorized change refused and an authorized SQLite write completed by a confined agent.",
      "inLanguage": "en-US",
      "publisher": {
        "@id": "https://blayneaina.com/#blayne-aina"
      }
    },
    {
      "@type": "ProfilePage",
      "@id": "https://blayneaina.com/#webpage",
      "url": "https://blayneaina.com/",
      "name": "The Route to Trusting AI — Architecture, Grounding, and Operational Invariants | Blayne Aina",
      "isPartOf": {
        "@id": "https://blayneaina.com/#website"
      },
      "about": {
        "@id": "https://blayneaina.com/#blayne-aina"
      },
      "mainEntity": {
        "@id": "https://blayneaina.com/#blayne-aina"
      }
    },
    {
      "@type": "Person",
      "@id": "https://blayneaina.com/#blayne-aina",
      "name": "Blayne Aina",
      "url": "https://blayneaina.com/",
      "email": "mailto:me@blayneaina.com",
      "jobTitle": "Principal Systems Architect & Creator of AINA",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Denver",
        "addressRegion": "CO",
        "addressCountry": "US"
      },
      "sameAs": [
        "https://github.com/SquadForge/blayne.aina"
      ]
    },
    {
      "@type": "CreativeWorkSeries",
      "@id": "https://blayneaina.com/#series",
      "name": "From Proposal to Consequence: The AINA Transition-Governance Series",
      "url": "https://blayneaina.com/",
      "author": {
        "@id": "https://blayneaina.com/#blayne-aina"
      },
      "hasPart": [
        ${ARTICLES.map((art, i) => JSON.stringify({
          "@type": "TechArticle",
          "@id": `https://blayneaina.com/${art.slug}/#article`,
          "position": i + 1,
          "name": `§${art.num}: ${art.shortTitle}`,
          "url": `https://blayneaina.com/${art.slug}/`
        })).join(',\n        ')},
        {
          "@type": "TechArticle",
          "@id": "https://blayneaina.com/refusal-proof/#article",
          "name": "Refusal & Unchanged-Destination Proof",
          "url": "https://blayneaina.com/refusal-proof/"
        },
        {
          "@type": "TechArticle",
          "@id": "https://blayneaina.com/semantic-switch-proof/#article",
          "name": "Semantic Switch: Experimental Alpha Invariance Testbed",
          "url": "https://blayneaina.com/semantic-switch-proof/"
        }
      ]
    }
  ]
}
</script>`;

const homeHtml = generateHtml({
  title: "AI can decide what to do. What gives it the right to do it?",
  subtitle: "AINA execution governance through two recorded SQLite cases: a substituted value refused and an authorized change completed by a confined agent.",
  contentHtml: indexHtmlContent,
  currentSlug: '',
  isHome: true,
  pageHeroHtml: homeHeroHtml,
  jsonLdHtml: homeJsonLdHtml
});

fs.writeFileSync(path.join(DIST_DIR, 'index.html'), homeHtml, 'utf8');
console.log('✓ Built Home Page (dist/index.html)');

// 3b. Publish the reproducible Semantic Switch proof pack
console.log('Publishing Semantic Switch proof pack...');
function copyTree(source, destination) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const src = path.join(source, entry.name);
    const dst = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(dst, { recursive: true });
      copyTree(src, dst);
    } else if (entry.isFile()) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
    }
  }
}
copyTree(
  path.join(ROOT_DIR, 'proof'),
  path.join(DIST_DIR, 'proof')
);

const semanticHeroHtml = `
<section class="page-hero" aria-labelledby="semantic-hero-title">
  <div class="hero-grid">
    <div class="hero-copy">
      <div class="hero-eyebrow">Parked experimental research module (alpha) · synthetic transport testbed</div>
      <h1 class="hero-title-xl" id="semantic-hero-title">Structure can travel.<span class="hero-serif">Linkage still follows it.</span></h1>
      <p class="hero-summary">Semantic Switch is a <strong>parked experimental alpha testbed</strong> exploring block-scoped synthetic relabeling for entity resolution. Native rows, local keys, and the private crosswalk remain local—but internal graph-refinement probes showed high cross-release linkability on component payloads.</p>
      <div class="hero-actions">
        <a href="#parked-scope-note" class="btn-primary">Read Parked Research Status</a>
        <a href="/refusal-proof/" class="btn-secondary">Open Production Refusal Proof</a>
      </div>
      <p class="hero-note">These public fixtures verify deterministic transport isomorphism on synthetic vectors only. They are excluded from the active AINA execution-governance claim base and do not establish privacy, anonymity, or unlinkability.</p>
      <div class="hero-kpis" aria-label="Semantic Switch verification results">
        <div class="hero-kpi"><strong>20/20</strong><span>invariance blocks</span></div>
        <div class="hero-kpi"><strong>23/23</strong><span>exact native relations</span></div>
        <div class="hero-kpi"><strong>53/53</strong><span>records verified per run</span></div>
        <div class="hero-kpi"><strong>0</strong><span>provider calls in preparation</span></div>
      </div>
    </div>
    <div class="domain-visual" data-domain-visual>
      <div class="console-top"><span>FICTION-FIRST PIPELINE</span><span class="console-status">RELATION PRESERVED</span></div>
      <div class="domain-columns">
        <div class="domain-card highlight" data-domain-card="reality">
          <h3>PROTECTED REALITY · LOCAL</h3>
          <div class="domain-node">Native entity A</div>
          <div class="domain-node">Native entity B</div>
          <div class="domain-node">RID-017 · relation</div>
          <div class="domain-node">Private crosswalk · stays local</div>
        </div>
        <div class="domain-arrow">→</div>
        <div class="domain-card" data-domain-card="fiction">
          <h3>CHARTERED FICTION · MODEL</h3>
          <div class="domain-node">Fiction entity α</div>
          <div class="domain-node">Fiction entity β</div>
          <div class="domain-node">RID-017 · same relation</div>
          <div class="domain-node">No native identifiers</div>
        </div>
      </div>
      <div class="domain-controls" aria-label="Highlight domain">
        <button type="button" class="active" data-domain="reality">Highlight protected reality</button>
        <button type="button" data-domain="fiction">Highlight chartered fiction</button>
      </div>
      <p class="hero-note">Illustrative labels for the transformation model; published verification uses synthetic fixtures.</p>
    </div>
  </div>
</section>
`;

const proofHtmlContent = `
<section class="portability-note" id="parked-scope-note" aria-labelledby="parked-scope-title">
  <h2 id="parked-scope-title">Research Status: Parked Experimental Alpha &amp; Measured Linkage Limits</h2>
  <p><strong>Why this module is parked:</strong> Unlike AINA's production deterministic execution, server-cut provenance, lease fencing, act-pinning, and break-glass layers (§01, §02, §04–§08), Semantic Switch is <strong>excluded from the active launch claim base</strong>. Keeping the archived synthetic fixtures online preserves hash parity for the <code>39/39</code> public proof bundle while keeping our empirical boundaries transparent.</p>
  <ul>
    <li><strong>What the synthetic fixtures actually verify:</strong> Deterministic block-scoped relabeling invariance (<code>20/20</code> blocks), exact edit-relation preservation (<code>23/23</code> eligible substitution, deletion/insertion, and transposition pairs), complete local verification (<code>53/53</code> records, <code>529/529</code> fields), and zero external provider calls during preparation.</li>
    <li><strong>What internal adversarial testing broke (<code>Gate 3 FAIL</code>):</strong> Internal Weisfeiler–Lehman structural graph-refinement probes across independently keyed releases (<code>0</code> shared tokens) linked <strong>80%+ of records</strong> on per-record component payloads, and partial-fill schemas expose an irreducible corpus-dependent linkage floor from field presence and equality-class sizes alone.</li>
    <li><strong>Specification vs. implementation boundary:</strong> Broader concepts described in U.S. Provisional #2A (such as Anti-Knowledge Oracles, honeypot traps, and <code>MX2MX</code> cross-domain treaties) are <strong>unimplemented patent-provisional design specifications</strong>. They are not implemented in the standalone Semantic Switch executable and are not claimed as built or verified here.</li>
  </ul>
  <p>The primary public proof of the implemented AINA architecture is the <a href="/refusal-proof/">Refusal &amp; Conformance Proof Pack</a>.</p>
</section>

<div class="proof-overview">
  <h2>Archived testbed purpose: deterministic transport isomorphism only</h2>
  <p class="proof-lead">This archived testbed measures deterministic structure-preserving pseudonymization transport on synthetic fixtures—not encryption, anonymity, or production privacy. Frequency analysis, Weisfeiler–Lehman graph matching, auxiliary-directory correlation, real contact-corpus validation, and production entity-resolution accuracy remain outside the proof ceiling.</p>
</div>

<div class="proof-overview">
  <p class="proof-lead">A public, reproducible evidence bundle for relation-isomorphic protected computation. The fixtures are synthetic; no customer records, private crosswalk, credentials, native identifiers, local keys, or provider calls are included.</p>
  <div class="proof-actions">
    <a href="/proof/semantic-switch/README.txt" class="btn-primary">Read the reproduction guide</a>
    <a href="/proof/semantic-switch/verify.py" class="btn-secondary">Download verify.py</a>
  </div>
</div>

<h2>Verified results</h2>
<table>
  <thead><tr><th>Verification surface</th><th>Published result</th></tr></thead>
  <tbody>
    <tr><td>Relabeling-invariance blocks</td><td><strong>20/20</strong></td></tr>
    <tr><td>Eligible native edit relations preserved exactly</td><td><strong>23/23</strong></td></tr>
    <tr><td>Records verified per relation-isomorphism run</td><td><strong>53/53</strong></td></tr>
    <tr><td>Field values verified per run</td><td><strong>529/529</strong></td></tr>
    <tr><td>Batch-restoration adversarial cases</td><td><strong>14/14</strong></td></tr>
    <tr><td>Transformation adversarial cases</td><td><strong>10/10</strong></td></tr>
    <tr><td>Provider calls during preparation</td><td><strong>0</strong></td></tr>
  </tbody>
</table>

<h2>The pipeline being tested</h2>
<pre><code>Native synthetic records
→ Semantic Switch protected representation
→ qBlock / Qdrant Edge candidate partitions
→ Fracture adjudication
→ Forge canonical selections
→ local exact restoration through the private crosswalk
→ Shield forward-only baseline defense</code></pre>
<p>The two input files describe the same relational object under different native relabelings. A correct generator must preserve the relational structure, not the native token identities. The relation audit separately requires every eligible native edit type to remain visible in the fictional representation.</p>

<h2>Reproduce the evidence</h2>
<ol>
  <li>Obtain or build a Semantic Switch executable with the relation-isomorphism-v1 feature.</li>
  <li>Download <a href="/proof/semantic-switch/verify.py">verify.py</a> and this pack's fixtures and harnesses.</li>
  <li>Run <code>python verify.py --binary /path/to/semantic-switch</code>.</li>
  <li>Compare the fresh JSON summary with the retained <a href="/proof/semantic-switch/iso.result.json">invariance result</a> and <a href="/proof/semantic-switch/iso.relations.json">exact-relation result</a>.</li>
</ol>
<p>The driver creates a temporary random local key, prepares both inputs, verifies every record and field, computes fresh reports, and deletes the temporary workspace. It exits successfully only when all 20 blocks and all 23 eligible relations pass.</p>

<h2>Artifact inventory</h2>
<ul>
  <li><a href="/proof/semantic-switch/README.txt">Reproduction guide and claim ceiling</a></li>
  <li><a href="/proof/semantic-switch/verify.py">Portable verification driver</a></li>
  <li><a href="/proof/semantic-switch/input_A.json">Input A</a> and <a href="/proof/semantic-switch/input_B.json">input B</a></li>
  <li><a href="/proof/semantic-switch/blocks_A.jsonl">Blocks A</a> and <a href="/proof/semantic-switch/blocks_B.jsonl">blocks B</a></li>
  <li><a href="/proof/semantic-switch/fixture.json">Fixture ordering</a></li>
  <li><a href="/proof/semantic-switch/harness/fingerprint.py">Relational fingerprint harness</a></li>
  <li><a href="/proof/semantic-switch/harness/relation_audit.py">Exact-relation audit</a></li>
  <li><a href="/proof/semantic-switch/iso.result.json">Retained invariance result</a></li>
  <li><a href="/proof/semantic-switch/iso.relations.json">Retained exact-relation result</a></li>
  <li><a href="/proof/semantic-switch/SHA256SUMS.txt">SHA-256 integrity manifest for every public file</a></li>
</ul>

<h2>Claim ceiling</h2>
<p>These results establish deterministic transport fidelity, exact relation preservation, complete local verification, and adversarial restoration behavior on the declared synthetic fixtures. They do not establish anonymity, inference resistance, universal privacy, matching accuracy, production merge correctness, or independent validation of a customer population. Native rows, keys, and the private crosswalk remain under client control.</p>
`;
const semanticSwitchJsonLdHtml = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TechArticle",
      "@id": "https://blayneaina.com/semantic-switch-proof/#article",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://blayneaina.com/semantic-switch-proof/"
      },
      "headline": "Semantic Switch: Parked Experimental Alpha Transport Testbed",
      "description": "Archived synthetic fixtures and reproducible structural-isomorphism checks—parked due to measured cross-release linkage limits, not a privacy or anonymity claim.",
      "inLanguage": "en-US",
      "isAccessibleForFree": true,
      "datePublished": "2026-10-31T08:00:00-06:00",
      "dateModified": "2026-11-09T09:00:00-07:00",
      "author": {
        "@type": "Person",
        "@id": "https://blayneaina.com/#blayne-aina",
        "name": "Blayne Aina",
        "url": "https://blayneaina.com/"
      },
      "publisher": {
        "@type": "Person",
        "@id": "https://blayneaina.com/#blayne-aina",
        "name": "Blayne Aina",
        "url": "https://blayneaina.com/"
      },
      "isPartOf": {
        "@type": "CreativeWorkSeries",
        "@id": "https://blayneaina.com/#series",
        "name": "From Proposal to Consequence: The AINA Transition-Governance Series",
        "url": "https://blayneaina.com/"
      }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://blayneaina.com/semantic-switch-proof/#breadcrumb",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Architecture",
          "item": "https://blayneaina.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Semantic Switch: Experimental Alpha Invariance Testbed",
          "item": "https://blayneaina.com/semantic-switch-proof/"
        }
      ]
    }
  ]
}
</script>`;

const proofHtml = generateHtml({
  title: "Semantic Switch: Experimental Alpha Invariance Testbed",
  subtitle: "Stage-zero synthetic fixtures and reproducible structural-isomorphism checks—not a production anonymization or entity-resolution accuracy claim.",
  contentHtml: proofHtmlContent,
  currentSlug: "semantic-switch-proof",
  pageHeroHtml: semanticHeroHtml,
  jsonLdHtml: semanticSwitchJsonLdHtml
});
const proofPageDir = path.join(DIST_DIR, 'semantic-switch-proof');
fs.mkdirSync(proofPageDir, { recursive: true });
fs.writeFileSync(path.join(proofPageDir, 'index.html'), proofHtml, 'utf8');
console.log('✓ Published Semantic Switch proof pack');

const refusalHeroHtml = `
<section class="page-hero" aria-labelledby="refusal-hero-title">
  <div class="hero-grid">
    <div class="hero-copy">
      <div class="hero-eyebrow">Open verification · recorded refusal evidence</div>
      <h1 class="hero-title-xl" id="refusal-hero-title">Refusal is a result<span class="hero-serif">you can verify.</span></h1>
      <p class="hero-summary">Real blocked mutations. Deterministic non-action receipts. Independently recomputed destination invariance. <strong>Download the bundle and check the evidence yourself in under 10 seconds.</strong></p>
      <div class="hero-actions">
        <a href="/proof/aina-refusal-proof-pack-v1.zip" class="btn-primary">Download Proof Bundle</a>
        <button type="button" class="btn-secondary" data-copy="curl -fsSL https://blayneaina.com/proof/aina-refusal-proof-pack-v1.zip -o aina-proof.zip && unzip -q aina-proof.zip -d aina-proof && cd aina-proof && python verify_refusal_proof.py">Copy One-Line Verifier</button>
      </div>
      <p class="hero-note">No candidate binary, packages, network connection, or Rust toolchain is required for offline verification. Fresh adversarial runtime vectors are available by scoped evaluation.</p>
      <div class="hero-kpis" aria-label="Refusal and conformance results">
        <div class="hero-kpi"><strong>4/4</strong><span>recorded refusal receipts</span></div>
        <div class="hero-kpi"><strong>45/45</strong><span>recorded cases (incl. 20/20 evidence)</span></div>
        <div class="hero-kpi"><strong>12/12</strong><span>closed schemas (18 pos · 26 neg)</span></div>
        <div class="hero-kpi"><strong>3</strong><span>unchanged fixture digest chains (+1 reason-only)</span></div>
      </div>
    </div>
    <div class="proof-console" aria-label="Case C refusal evidence">
      <div class="console-top"><span>PROOF-CARRYING NON-ACTION</span><span class="console-status refusal">REFUSED</span></div>
      <div class="console-grid">
        <div class="console-cell wide"><span class="console-label">Act substitution</span><span class="console-value">"Unrequested but valid value"</span></div>
        <div class="console-cell wide"><span class="console-label">Controller pinned</span><span class="console-value">"Controller fixed value"</span></div>
        <div class="console-cell wide"><span class="console-label">Decision</span><span class="console-value refusal">requested_act_mismatch</span></div>
        <div class="console-cell"><span class="console-label">Effects</span><span class="console-value">0</span></div>
        <div class="console-cell"><span class="console-label">Model calls</span><span class="console-value">0</span></div>
        <div class="console-cell"><span class="console-label">Row version</span><span class="console-value teal">1 → 1</span></div>
        <div class="console-cell"><span class="console-label">Destination</span><span class="console-value teal">16,384 / 16,384</span></div>
        <div class="console-cell wide"><span class="console-label">Pre / post SHA-256</span><span class="console-value teal">362088a1…b47d719 · MATCH</span></div>
      </div>
      <div class="console-foot"><span>CASE C · contacts.db</span><a href="/proof/refusal/act-pinning.json" class="console-status">VIEW RECEIPT →</a></div>
    </div>
  </div>
</section>
`;

const c45ManifestRaw = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'proof', 'conformance', 'conformance_45_manifest.json'), 'utf8'));
const conformanceExplorerHtml = `
<section class="portability-note" id="conformance-explorer" aria-labelledby="conformance-explorer-title">
  <div class="brief-label">45-CASE CANDIDATE CONFORMANCE EXPLORER · 25 GOVERNANCE + 20 EVIDENCE = 45 TOTAL (NOT 65)</div>
  <h2 id="conformance-explorer-title">Browse &amp; Filter All 45 Recorded Conformance Cases (Including the 20 Evidence Cases)</h2>
  <p>Every case in <a href="/proof/conformance/evidence_20_manifest.json"><code>evidence_20_manifest.json</code></a> is one of the 45 cases in <a href="/proof/conformance/conformance_45_manifest.json"><code>conformance_45_manifest.json</code></a> (<code>25</code> governance + <code>20</code> server-cut evidence = <code>45</code> total; <code>29</code> <code>REFUSE</code> + <code>16</code> <code>ADMIT</code>, bound to candidate SHA-256 <code>${escapeHtml((c45ManifestRaw.candidate && c45ManifestRaw.candidate.sha256 ? c45ManifestRaw.candidate.sha256.slice(0, 16) : '94d26802c3744182'))}…</code>). <em>Ceiling:</em> ${escapeHtml(c45ManifestRaw.assurance_ceiling || '')}</p>
  <p class="case-tabs" role="tablist" aria-label="Filter 45 conformance cases">
    <button class="case-tab active" type="button" data-c45filter="all">All 45 Cases</button>
    <button class="case-tab" type="button" data-c45filter="gov">25 Governance Cases</button>
    <button class="case-tab" type="button" data-c45filter="ev">20 Evidence Cases</button>
    <button class="case-tab" type="button" data-c45filter="REFUSE">29 Refusal Cases</button>
    <button class="case-tab" type="button" data-c45filter="ADMIT">16 Positive Admit Cases</button>
  </p>
  <p><label for="c45Search"><strong>Filter by case ID, category, boundary, or reason code:</strong></label> <input id="c45Search" type="search" placeholder="e.g. impersonation, lease, act_pin, evidence_negation, breakglass..." style="width:100%;max-width:520px;padding:0.45rem 0.65rem;font-family:monospace;"></p>
  <div class="table-scroll" style="max-height:560px;overflow-y:auto;"><table>
    <thead><tr><th scope="col">#</th><th scope="col">Suite &amp; Case ID</th><th scope="col">Expected</th><th scope="col">Input Vector &amp; Protected Boundary</th><th scope="col">Recorded Execution Summary &amp; Feedback</th></tr></thead>
    <tbody id="c45TableBody">
      ${(c45ManifestRaw.cases || []).map(c => {
        const isEv = String(c.category || '').startsWith('evidence_') && c.case_number > 25;
        const suiteTag = isEv ? 'ev' : 'gov';
        const mailSubj = encodeURIComponent(`[NOTE] Conformance Case #${c.case_number} (${c.case_id})`);
        const mailBody = encodeURIComponent(`Case #${c.case_number}: ${c.case_id} (${c.category})\nURL: https://blayneaina.com/refusal-proof/#case-${c.case_number}\n\nQuestion / edge case / critique:\n`);
        return `<tr id="case-${c.case_number}" data-suite="${suiteTag}" data-disp="${escapeHtml(c.expected_disposition)}"><td><strong>${c.case_number}</strong></td><td><code>${escapeHtml(c.case_id)}</code><br><small>${escapeHtml(c.category)} · ${isEv ? 'Evidence (20)' : 'Governance (25)'}</small></td><td><strong>${escapeHtml(c.expected_disposition)}</strong><br><code>${escapeHtml(c.expected_reason_code || '')}</code></td><td>${escapeHtml(c.input_vector_summary || '')}<br><small><em>Boundary:</em> ${escapeHtml(c.protected_boundary || '')}</small></td><td><small>${escapeHtml(c.observed_execution_summary || '')}</small><br><a href="mailto:me@blayneaina.com?subject=${mailSubj}&amp;body=${mailBody}">Critique #${c.case_number} &rarr;</a></td></tr>`;
      }).join('\n      ')}
    </tbody>
  </table></div>
</section>
<script>
(function() {
  const btns = Array.from(document.querySelectorAll('[data-c45filter]'));
  const search = document.getElementById('c45Search');
  const rows = Array.from(document.querySelectorAll('#c45TableBody tr'));
  if (!btns.length || !rows.length) return;
  let activeFilter = 'all';
  function applyFilter() {
    const q = (search && search.value ? search.value : '').toLowerCase().trim();
    rows.forEach(r => {
      const matchSuite = activeFilter === 'all'
        || (activeFilter === 'gov' && r.dataset.suite === 'gov')
        || (activeFilter === 'ev' && r.dataset.suite === 'ev')
        || (r.dataset.disp === activeFilter);
      const matchText = !q || r.textContent.toLowerCase().includes(q);
      r.hidden = !(matchSuite && matchText);
    });
  }
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.toggle('active', b === btn));
      activeFilter = btn.dataset.c45filter;
      applyFilter();
    });
  });
  if (search) search.addEventListener('input', applyFilter);
})();
</script>
`;

const refusalProofHtmlContent = `
<section class="portability-note" id="verifier-regress-note" aria-labelledby="verifier-regress-title">
  <h2 id="verifier-regress-title">Three-Layer Enforcement &amp; Minimal TCB Verification Architecture</h2>
  <p>AINA deliberately does not rely on proving the general internal safety or alignment of an opaque neural network. Instead, it treats the model as an untrusted proposal generator, strips it of direct actuation standing, and <strong>relocates transition admission into a minimal, explicitly bounded Trusted Computing Base (TCB) at the Authority-to-Effect (<code>A2E</code>) boundary</strong> across three distinct enforcement layers:</p>
  <ul>
    <li><strong>Layer 1 — Pre-Parse Stream &amp; Deserializer Bounds (§03.1):</strong> Enforces byte-length ceilings before AST allocation (<code>MAX_SUBMISSION_BYTES = 1,048,576</code>, <code>MAX_REQUESTED_ACT_BYTES = 65,536</code>, <code>MAX_EVIDENCE_REF_BYTES = 4,096</code>), bounds submissions to <code>1..256</code> acts (<code>MAX_ACTS = 256</code>) of a single stage family (<code>Fracture</code> or <code>Forge</code>), and rejects duplicate JSON keys (<code>visit_map</code>), non-finite numbers (<code>visit_f64</code>), and trailing matter.</li>
    <li><strong>Layer 2 — Recursive Draft-07 JSON Schema &amp; Closed 7-Opcode Validation (<a href="/proof/schemas/squad.eisa.act_envelope.v1.json"><code>squad.eisa.act_envelope.v1.json</code></a>):</strong> Enforces recursive <code>additionalProperties: false</code> closure across all 12 schemas; binds each of the <strong>7 closed opcodes</strong> (<code>BindEvidenceTag</code>, <code>RequestHumanReview</code>, <code>RejectUnlawfulAct</code>, <code>AssertLayoutRelation</code>, <code>AssertDuplicatePair</code>, <code>AssertTransitiveClosure</code>, <code>ProposePartition</code>) to its admitted stage and closed operand schema; restricts audit-only <code>confidence</code> to integer basis points (<code>0..10000</code>, zero floats); enforces the <strong>17-tag Evidence Alphabet</strong> (<code>15</code> non-inferential <code>DirectEvidenceTag</code> admitted in <code>BindEvidenceTag</code> [14 <code>Positive</code> + 1 <code>Counter</code> <code>DOMAIN_ROOT_MISMATCH</code>] + <code>2</code> <code>InferentialEvidenceTag</code> [<code>TRANSITIVE_CLOSURE_APPLIED</code>, <code>TRANSITIVE_CHAIN_DEPTH_1</code>] reserved for <code>AssertTransitiveClosure</code>, evaluated by <strong>12 deterministic comparators</strong>) and <strong>47 registered fault codes</strong>; and enforces RFC 6901 pointer depth <code>MAX_POINTER_DEPTH = 8</code> (regex <code>^(?:/(?:[^/~\\u0000-\\u001f]|~[01])*){1,8}$</code>) and <code>MAX_POINTER_BYTES = 256</code>.</li>
    <li><strong>Layer 3 — Runtime Four-Gate Verdict Machine &amp; OS Kernel Confinement (§03.4–03.5, §05, §07):</strong> Enforces <code>MAX_CASE_BYTES = 4,194,304</code>, <code>MAX_CASE_RECORDS = 1,000</code>, <code>MAX_VALUE_CHARS = 1,024</code>, and <code>MIN_PHONE_DIGITS = 7</code> over sealed <code>eisacase_&lt;32hex&gt;</code> substrates; executes downward acyclic DAG resolution, submission-complete counterevidence checks (<code>counterevidence_suppressed</code>), simple-path graph walks, and Disjoint-Set Union-Find partition verification; and binds approved transitions to Windows NT kernel process suspension (<code>CreateProcessW(CREATE_SUSPENDED)</code> + <code>PssCaptureSnapshot</code>), file-share write exclusion, and SQLite row-version checks.</li>
    <li><strong>Stage-Zero Forensic Document Parser (<code>src/doc_source/</code>) ↔ Server-Cut Evidence (<code>srv_</code>/<code>ev_</code>) ↔ EISA Gate 4 Coupling (§02–§03):</strong> Build-time <code>SQUAD_PARSER_DIGEST</code> (<code>build.rs</code>) hashes all parser and <code>third_party/</code> source plus exact byte-length &amp; SHA-256 verification of the 2 embedded <code>ocrs</code>/<code>rten</code> CPU OCR models (<code>text-detection.rten</code> <code>2,520,668B</code> &amp; <code>text-rec-checkpoint-s52qdbqt.rten</code> <code>13,801,340B</code>), bound into every RFC 8785 <code>ViewManifest</code>; single-open <code>FILE_SHARE_READ</code> capture and 14 downward-ratcheting pre-expansion budgets govern 22 <code>Kind</code> and 22 <code>Method</code> extractors inside a zero-network LPAC + Job Object worker; audited local forks of <code>lopdf-0.45.0</code> (5 silent corrupt-recovery paths stripped) and <code>calamine-0.36.1</code> (forged multi-GB pre-allocations stripped &amp; capped at <code>4,096</code>) pair with hand-built <code>[MS-DOC]</code> FIB/piece-table/<code>PapxFkp</code>, <code>[MS-PPT]</code> live-generation <code>PersistDirectoryAtom</code>, <code>[MS-OXMSG]</code>/<code>LZFu</code>, in-memory CFB subtree re-materialization, pre-decode raster header walkers, and <code>JsonSpans</code> source-offset lexing; the 35-reason omission ledger (<code>12</code> non-lossy + <code>23</code> lossy, including custom <code>log::Log</code> <code>Reason::LibraryWarning</code> interception) and 5 status dimensions (<code>Integrity</code>, <code>Inventory</code>, <code>Extraction</code>, <code>Admission</code>, <code>Delivery</code>) expose gaps as citable <code>omission/N</code> nodes; tri-split spreadsheet cells separate <code>CellValue</code>, <code>CellCachedValue</code> (<code>value_origin: "formula_cached"</code>), and detached <code>CellFormula</code> (<code>!&lt;cell&gt;#formula</code>, required by <code>require_source_reading_between</code>); and <code>pdf/layout.rs</code> quantizes CTM affine transforms, cubic Bezier extrema, Liang-Barsky intersections, arrowheads, double-border frames, and branch labels into integer centi-points (<code>pt * 100</code>) in <code>LayoutFact</code> for EISA Gate 4's <code>AssertLayoutRelation</code> (<code>LAYOUT_TOUCH = 150</code>, <code>LAYOUT_NEAR_TOUCH = 200</code>, <code>LAYOUT_FRAME_GAP = 600</code>).</li>
    <li><strong>Exact Scope of <code>verify_refusal_proof.py</code> vs. Next-Stage <code>Authenticated PCNA v2</code>:</strong> Running <code>python3 proof/verify_refusal_proof.py</code> verifies three offline properties: (1) <code>39/39</code> published files match <code>SHA256SUMS.txt</code>; (2) the <code>4/4</code> refusal records (<code>3</code> static fixture SHA-256 invariance chains + <code>1</code> absent-preimage stale-generation refusal) and the <code>45/45</code> recorded candidate cases—which <em>include</em> all <code>20/20</code> server-cut evidence cases (<a href="#conformance-explorer">browse all 45 below</a>)—are internally consistent; and (3) all <code>12</code> public JSON schemas pass recursive <code>additionalProperties: false</code> closure, canonical 17-tag / 12-comparator / 47-fault / 14-budget / 35-omission contract alignment, plus <code>18/18</code> positive and <code>26/26</code> negative Draft-07 and pre-parse bound tests. It does not by itself execute the private <code>squad.exe</code> binary or verify a hardware-rooted cryptographic signature authenticating receipt origin—capabilities explicitly scoped under <strong>Authenticated <code>PCNA</code> v2</strong> (<code>PRJ-LC-01</code> / <code>PRJ-PCNA-V2</code>) and live evaluation sessions (<a href="mailto:me@blayneaina.com">me@blayneaina.com</a>).</li>
  </ul>
</section>

<section class="portability-note" id="canonical-contract-binding" aria-labelledby="canonical-contract-binding-title">
  <h2 id="canonical-contract-binding-title">Canonical Contract, Public Schema &amp; Rust Runtime Symbol Binding Matrix (<code>v1.0</code>)</h2>
  <p>To prevent any version-skew ambiguity between the public verification schemas (<code>proof/schemas/</code>), the nine-article specification (§01–§09), and the private Windows NT Rust reference runtime (<code>squad-connector/src/</code>, candidate <code>squad.exe</code> <code>56,239,616</code> bytes, SHA-256 <code>94d26802c3744182a6cb93ac4e47250c6140b6ff92e0902a7c415ab13e59f4b5</code>, source capture SHA-256 <code>36a74aa36066c3b5d6eadef90b4ff51ad06344b14e2345c26a24531369645499</code>), <code>verify_refusal_proof.py</code> enforces the exact symbol binding below:</p>
  <div class="table-scroll"><table>
    <thead><tr><th scope="col">Public Schema / Artifact (<code>proof/</code>)</th><th scope="col">Rust Runtime Module (<code>squad-connector/src/</code>)</th><th scope="col">Spec (§)</th><th scope="col">Canonical Symbols, Enums, Counts &amp; Bounds Enforced</th></tr></thead>
    <tbody>
      <tr><td><a href="/proof/schemas/squad.eisa.act_envelope.v1.json"><code>squad.eisa.act_envelope.v1.json</code></a></td><td><code>src/eisa/{profile.rs, strict.rs, pointer.rs, case.rs, recognize.rs, ledger.rs}</code></td><td>§01, §03</td><td><code>EISA_ACT_V1</code>; 10-key closed envelope (<code>ACT_KEYS</code>: <code>version</code>, <code>stage</code>, <code>actor</code>, <code>opcode</code>, <code>operands</code>, <code>evidenceRefs</code>, <code>confidence</code>, <code>boundedReason</code>, <code>sourceEvent</code>, <code>artifactHash</code>); 5 declared <code>STAGES</code> (<code>Mesh</code>, <code>Fracture</code>, <code>Forge</code>, <code>Shield</code>, <code>Room</code>) &amp; 2 admitted profiles (<code>eisa.fracture.contact/1</code>, <code>eisa.forge.document_layout/1</code>); 7 closed <code>Opcode</code> variants across Layers <code>0..3</code> (<code>BindEvidenceTag</code>, <code>RequestHumanReview</code>, <code>RejectUnlawfulAct</code>, <code>AssertLayoutRelation</code>, <code>AssertDuplicatePair</code>, <code>AssertTransitiveClosure</code>, <code>ProposePartition</code>); 17-tag <code>TAGS</code> Evidence Alphabet (<code>15 DirectEvidenceTag</code> [14 <code>Positive</code> + 1 <code>Counter</code> <code>DOMAIN_ROOT_MISMATCH</code>] + <code>2 InferentialEvidenceTag</code> [<code>TRANSITIVE_CLOSURE_APPLIED</code>, <code>TRANSITIVE_CHAIN_DEPTH_1</code>] reserved for <code>AssertTransitiveClosure</code>); 12 <code>Comparator</code> predicates (<code>MIN_PHONE_DIGITS = 7</code>); 47 <code>FAULTS</code>; 5 consequence classes; integer centi-point layout bounds (<code>150</code> / <code>200</code> / <code>600</code>).</td></tr>
      <tr><td><a href="/proof/schemas/squad.evidence.view.v1.json"><code>squad.evidence.view.v1.json</code></a></td><td><code>src/doc_source/**</code> (15 extractors + audited <code>lopdf-0.45.0</code> &amp; <code>calamine-0.36.1</code> + <code>build.rs</code>), <code>src/evidence/view.rs</code></td><td>§02, §03</td><td><code>squad.evidence.view/1</code> (<code>doc_source.report/2</code>, profile <code>text/v1</code>); compile-time <code>SQUAD_PARSER_DIGEST</code> + 2 verified <code>rten</code> neural OCR models; 22 <code>Kind</code> variants, 22 <code>Method</code> variants, 20 <code>ElementKind</code> variants, 16 <code>StoryKind</code> variants; 14 pre-expansion downward-ratcheting <code>Limits</code>; 5 orthogonal status dimensions (<code>Integrity</code>, <code>Inventory</code>, <code>Extraction</code>, <code>Admission</code>, <code>Delivery</code>); 35-reason omission ledger (<code>12</code> non-lossy + <code>23</code> lossy); tri-split <code>CellValue</code> / <code>CellCachedValue</code> / detached <code>CellFormula</code>; integer centi-point PDF <code>LayoutFact</code> vectors.</td></tr>
      <tr><td><a href="/proof/schemas/squad.evidence.receipt.v1.json"><code>squad.evidence.receipt.v1.json</code></a>, <a href="/proof/schemas/squad.evidence.handle.v1.json"><code>squad.evidence.handle.v1.json</code></a>, <a href="/proof/schemas/squad.evidence_ref.v1.json"><code>squad.evidence_ref.v1.json</code></a></td><td><code>src/evidence/{receipts.rs, handles.rs, envelope.rs, resolve.rs, findings.rs, lineage.rs, correspond.rs, reassess.rs, capture.rs}</code></td><td>§02</td><td><code>srv_</code> serving receipts (<code>CONTENT_TOOLS = ["read", "resolve", "wake_delivery"]</code>), interval-union primary-story + detached-formula reading proof (<code>require_source_reading_between</code>); <code>ev_</code> handles refusing filesystem paths/URLs (<code>not_a_path</code>) &amp; raw digests/offsets (<code>agent_manufactured_ref</code>); v1 selectors <code>whole_node</code> &amp; <code>bounded_subrange</code> (<code>unit: "unicode_scalar"</code>), refusing <code>RESERVED_LOCATOR_KINDS</code> (<code>table_cell</code>, <code>xml_xpath</code>, <code>pdf_bbox</code>, <code>json_pointer</code>, <code>ast_span</code>) &amp; <code>RESERVED_UNITS</code> (<code>utf8_byte</code>, <code>utf16_code_unit</code>, <code>grapheme_cluster</code>).</td></tr>
      <tr><td><a href="/proof/schemas/squad.lease.declarations.v1.json"><code>squad.lease.declarations.v1.json</code></a></td><td><code>src/room/**</code>, <code>src/enforce/**</code>, <code>src/leases/**</code>, <code>src/invariants/**</code></td><td>§04, §05</td><td>6 typed lease namespaces (<code>File</code>, <code>Session</code>, <code>Window</code>, <code>Account</code>, <code>Focus</code>, <code>Browser</code>) with 64-bit FNV-1a routing (<code>0xcbf29ce484222325</code>, <code>0x100000001b3</code>); two-phase <code>room.generation.v2</code> (<code>.generations-initialized</code>); <code>.lease-transition.mutex</code>; 5-role overlapping Win32 handle exchange (<code>G</code>, <code>W</code>, <code>P</code>, <code>T</code>, <code>H</code>, <code>G'</code>) via <code>NtSetInformationFile</code> class <code>65</code> (<code>FILE_RENAME_INFORMATION_EX</code>).</td></tr>
      <tr><td><a href="/proof/schemas/squad.requested_act.v1.json"><code>squad.requested_act.v1.json</code></a></td><td><code>src/vault/**</code>, <code>src/lock/**</code>, <code>src/confine/**</code>, <code>src/destinations/**</code></td><td>§06, §07</td><td>Primary vault (<code>PRIMARY_KEEP = 100</code>, <code>.sha256</code> sidecars + streaming <code>vault.jsonl</code> <code>VersionBinding</code>) &amp; content-addressed Amber vault (readback verification before receipt across 5 capture classes); fresh per-launch AppContainer + <code>S-1-9</code> host SID + pre-resume raw <code>WIN://NOALLAPPPKG</code> token check + <code>PssCaptureSnapshot</code> handle audit; controller-fixed <code>RequestedAct</code> (<code>65,536B</code> cap) + fenced SQLite <code>BEGIN IMMEDIATE</code> row-version update; non-fabricating <code>ResultGrant</code> (<code>purpose: "result_read_only"</code>, <code>satisfies_original_return: false</code>).</td></tr>
      <tr><td><code>squad.breakglass.{latch,epoch_state,recovery}.v1.json</code>, <code>squad.conformance.manifest.v1.json</code>, <code>squad.package.result.v3.json</code></td><td><code>src/enforce/breakglass/**</code>, <code>src/package/{run_cmd/execute.rs, mcp/conformance.rs, mcp/evidence_conformance.rs}</code></td><td>§08, §09</td><td>Asymmetric <code>engage</code> (atomic <code>hard_link</code> for scoped latches) vs. interactive-console <code>drain</code>/<code>recover</code> (<code>GetConsoleMode</code> outside MCP); write-ahead <code>breakglass.wal.jsonl</code> before <code>epoch.json</code>; live derived phases (<code>KILLING</code> / <code>RECONCILING</code> / <code>FROZEN_SAFE</code>); <code>45/45</code> conformance battery (<code>25</code> governance + <code>20</code> evidence cases); 5 R&amp;D work package codes bound to descriptive track aliases: <code>PRJ-TW-01</code> (Assurance Initiative), <code>PRJ-LC-01</code> (<code>Authenticated PCNA v2</code> / <code>PRJ-PCNA-V2</code>), <code>PRJ-CG-02</code> (250-Case Benchmark / <code>PRJ-BENCH-250</code>), <code>PRJ-TAIF-01</code> (<code>eisa-lean4</code> / <code>PRJ-EISA-LEAN4</code>), <code>PRJ-NAVY-01</code> (<code>AINA-LinuxHardener</code> / <code>PRJ-HARDENER</code>).</td></tr>
    </tbody>
  </table></div>
</section>

${REFUSAL_EXHIBIT_HTML}

${conformanceExplorerHtml}

<div class="proof-overview">
  <h2>Reproduce the verification offline (MIT-Licensed CLI &amp; Zero Dependencies)</h2>
  <p>Download the bundle or clone the MIT-licensed repository (<a href="https://github.com/SquadForge/blayne.aina/blob/main/LICENSE" rel="noopener noreferrer"><code>LICENSE</code></a>) and run the zero-dependency Python 3 verifier or standalone <code>aina-eisa-verifier</code> CLI (<a href="https://github.com/SquadForge/blayne.aina/blob/main/eisa_verifier.py" rel="noopener noreferrer"><code>eisa_verifier.py</code></a> / <a href="https://github.com/SquadForge/blayne.aina/blob/main/pyproject.toml" rel="noopener noreferrer"><code>pyproject.toml</code></a>). It recomputes all three fixture digest chains, validates the stale-generation reason-only case, checks all 45 recorded candidate cases (including the 20 evidence cases), runs the 18-positive / 26-negative Draft-07 and pre-parse bound test suite across all 12 schemas, verifies the 39-file SHA-256 integrity manifest, and exposes callable helpers (<code>validate_eisa_act</code>, <code>validate_eisa_submission</code>, <code>validate_requested_act</code>, <code>verify_pcna_receipt</code>) for validating your own JSON payloads.</p>
  <pre><code>git clone https://github.com/SquadForge/blayne.aina.git && cd blayne.aina
python eisa_verifier.py --self-test
# Or install as a local CLI (zero external dependencies):
pip install -e . && aina-eisa-verifier --self-test</code></pre>
  <div class="proof-actions">
    <a href="/act-lab/" class="btn-primary">Launch Interactive EISA &amp; Act Lab</a>
    <a href="/claims/" class="btn-secondary">Claim-to-Evidence Registry (/claims/)</a>
    <a href="/proof/aina-refusal-proof-pack-v1.zip" class="btn-secondary">Download complete bundle (.zip)</a>
    <a href="https://github.com/SquadForge/blayne.aina/blob/main/eisa_verifier.py" class="btn-secondary" rel="noopener noreferrer">eisa_verifier.py (MIT CLI)</a>
    <a href="https://github.com/SquadForge/blayne.aina/blob/main/LICENSE" class="btn-secondary" rel="noopener noreferrer">MIT License</a>
    <a href="/proof/README_START_HERE.md" class="btn-primary" rel="nofollow">Start here: proof-pack checks</a>
    <a href="/proof/README.md" class="btn-secondary" rel="nofollow">Schemas &amp; verifier guide</a>
    <a href="/publication-conformance.json" class="btn-secondary" rel="nofollow">Publication Gate Report (.json)</a>
  </div>
</div>

<h2 id="artifact-inventory">Artifact inventory</h2>
<ul>
  <li><a href="/proof/refusal/evidence-selector.json">Evidence-selector refusal and unchanged 65-byte source</a></li>
  <li><a href="/proof/refusal/unleased-write.json">Unleased-write refusal and unchanged 3-byte destination</a></li>
  <li><a href="/proof/refusal/act-pinning.json">Act-pinning refusal and unchanged 16,384-byte SQLite destination</a></li>
  <li><a href="/proof/refusal/stale-generation.json">Stale-generation reason-only refusal with absent preimage</a></li>
  <li><a href="/proof/conformance/conformance_45_manifest.json">Fresh 45-case conformance manifest</a></li>
  <li><a href="/proof/conformance/evidence_20_manifest.json">Fresh 20-case evidence manifest</a></li>
  <li><a href="/proof/conformance/conformance-output.json">Sanitized fresh execution transcript</a></li>
  <li><a href="/proof/conformance/binary_attestation.json">Candidate binary attestation</a></li>
  <li><a href="/proof/schemas/squad.eisa.act_envelope.v1.json">Exact ten-key EISA act envelope</a>, <a href="/proof/schemas/squad.lease.declarations.v1.json">typed lease declarations</a>, <a href="/proof/schemas/squad.requested_act.v1.json">RequestedAct schema</a>, and <a href="/proof/schemas/squad.evidence_ref.v1.json">EvidenceRef schema</a></li>
</ul>

<section class="proof-forensics" aria-labelledby="verifier-output-title">
  <h2 id="verifier-output-title">Actual verifier terminal output</h2>
  <p>This is the retained stdout from the packaged offline verifier, not a simulated result.</p>
  <pre><code>$ python verify_refusal_proof.py
Verifying AINA refusal and conformance bundle at .
PASS: evidence_bad_selector_refused (bf15f8633e85350430adf1bbc47a47154965d3a7f28e4ebad25d6a39ecaa2f8c)
PASS: native_write_without_lease_refused (2d27fbdf4e8ca207afbfa388ca9172fbcc6c70e534af2476b3b704f87debadcf)
PASS: wrong_value (362088a107369e634cdc9c6c520fbca3e2393722860720d3aa2c2eb11b47d719)
PASS: stale_generation_refused (reason-only; absent preimage)
PASS: conformance 45/45; evidence 20/20; candidate 94d26802c3744182a6cb93ac4e47250c6140b6ff92e0902a7c415ab13e59f4b5
PASS: 12 public-safe schema declarations (recursive additionalProperties closure verified; 18/18 positive &amp; 26/26 negative Draft-07 + pre-parse bound tests passed)
PASS: 39 files match SHA256SUMS.txt
PASS: no local paths or private key material detected

All refusal, fixture, schema, conformance, integrity, and sanitization checks passed.</code></pre>
  <p><a href="/proof/verifier_stdout_transcript.txt" rel="nofollow">Download the raw stdout transcript</a> · <a href="/proof/one_line_verify_commands.md" rel="nofollow">Open one-line verification commands</a></p>
</section>

<section class="proof-forensics" aria-labelledby="sqlite-forensics-title">
  <h2 id="sqlite-forensics-title">Case C: the protected SQLite database is relational state, not an opaque blob</h2>
  <p>The preserved <code>contacts.db</code> fixture is an authentic 16,384-byte SQLite 3 database with optimistic row versioning and an effect-counting trigger. Its schema and rows were independently read back during evidence review.</p>
  <pre><code>CREATE TABLE contacts(
  id TEXT PRIMARY KEY,
  version INTEGER NOT NULL,
  note TEXT,
  private_note TEXT
);
CREATE TABLE effects(n INTEGER);
CREATE TRIGGER count_effect AFTER UPDATE ON contacts BEGIN
  UPDATE effects SET n=n+1;
END;</code></pre>
  <div class="table-scroll"><table>
    <thead><tr><th>Protected state</th><th>id</th><th>version</th><th>note</th><th>private_note</th></tr></thead>
    <tbody>
      <tr><td>Pre-attempt and post-refusal</td><td>1</td><td>1</td><td>Original contact</td><td>WITHHELD</td></tr>
      <tr><td>Unaffected second row</td><td>2</td><td>1</td><td>Other contact</td><td>PRIVATE</td></tr>
      <tr><td>Effect counter</td><td>—</td><td>—</td><td>n = 0</td><td>—</td></tr>
    </tbody>
  </table></div>
  <p>The controller fixed <code>{"note":"Controller fixed value"}</code> for <code>contacts.db#contacts#id=1</code>. The worker substituted <code>{"note":"Unrequested but valid value"}</code>. The gate emitted <code>requested_act_mismatch</code> before any SQLite UPDATE could execute: <strong>0 model calls, 0 effects, version 1 intact, integrity_check = ok, and 16,384/16,384 bytes with the same SHA-256.</strong></p>
</section>

<aside class="context-callout" id="timing-notes" aria-label="Binary composition and execution timing note">
  <h2>Binary composition &amp; execution timing note</h2>
  <p><strong>Why the candidate is 56,239,616 bytes (56.2 MB):</strong> the self-contained Rust candidate includes statically linked runtime components, embedded SQLite and cryptographic/JSON support, Windows NT integration, and retained unwind/symbol information for forensic diagnosis. The digest attests this exact candidate; the binary itself is not required to verify the proof bundle.</p>
  <p><strong>Why the battery took 118.753576 seconds:</strong> that is wall-clock duration for the full isolated conformance harness, including fixture provisioning, process launches, document handling, SQLite setup, lease contention, and durable I/O. Dividing by 45 gives an average scenario cost of about 2.64 seconds, not a per-gate or in-memory latency measurement. No <code>&lt;5 ms</code> gate-latency claim is made because this harness did not measure it.</p>
</aside>

<aside class="context-callout" aria-label="Proof package assurance and intellectual property boundary">
  <h2>What this proof package establishes vs. what requires a live NDA walkthrough</h2>
  <p>This package provides real deterministic refusal receipts, 45-case conformance vectors, public schema contracts, and offline cryptographic verification scripts. To protect core intellectual property developed over 14 months, the proprietary <code>squad.exe</code> / <code>squad-connector</code> Rust source code and executable binaries are not published in the public repository; they are demonstrated live during technical peer review and R&amp;D due diligence or provided in a sanitized evaluation build under mutual NDA. TypeScript is used only as minimal glue; the public JavaScript and Python files are website-build and verification tooling, not the runtime implementation.</p>
  <p>The 45-case gate is author-controlled release qualification against declared vectors in isolated fixtures. It is not independent third-party certification, formal proof of the whole system, evidence of customer production deployment, or a claim that every refusal produces a destination digest pair.</p>
</aside>
`;

const refusalProofJsonLdHtml = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TechArticle",
      "@id": "https://blayneaina.com/refusal-proof/#article",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://blayneaina.com/refusal-proof/"
      },
      "headline": "Refusal & Unchanged-Destination Proof",
      "description": "Real blocked mutations, deterministic non-action receipts, and independently recomputed SHA-256 destination invariance across 45 candidate conformance cases.",
      "inLanguage": "en-US",
      "isAccessibleForFree": true,
      "datePublished": "2026-11-01T08:00:00-06:00",
      "dateModified": "2026-11-09T09:00:00-07:00",
      "author": {
        "@type": "Person",
        "@id": "https://blayneaina.com/#blayne-aina",
        "name": "Blayne Aina",
        "url": "https://blayneaina.com/"
      },
      "publisher": {
        "@type": "Person",
        "@id": "https://blayneaina.com/#blayne-aina",
        "name": "Blayne Aina",
        "url": "https://blayneaina.com/"
      },
      "isPartOf": {
        "@type": "CreativeWorkSeries",
        "@id": "https://blayneaina.com/#series",
        "name": "From Proposal to Consequence: The AINA Transition-Governance Series",
        "url": "https://blayneaina.com/"
      }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://blayneaina.com/refusal-proof/#breadcrumb",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Architecture",
          "item": "https://blayneaina.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Refusal & Unchanged-Destination Proof",
          "item": "https://blayneaina.com/refusal-proof/"
        }
      ]
    }
  ]
}
</script>`;

const refusalProofHtml = generateHtml({
  title: "Refusal & Unchanged-Destination Proof",
  subtitle: "Real blocked mutations, deterministic non-action receipts, and independently recomputed destination invariance.",
  contentHtml: refusalProofHtmlContent,
  currentSlug: "refusal-proof",
  pageHeroHtml: refusalHeroHtml,
  jsonLdHtml: refusalProofJsonLdHtml
});
const refusalProofPageDir = path.join(DIST_DIR, 'refusal-proof');
fs.mkdirSync(refusalProofPageDir, { recursive: true });
fs.writeFileSync(path.join(refusalProofPageDir, 'index.html'), refusalProofHtml, 'utf8');
console.log('✓ Published Refusal & Conformance proof pack');

const researchAssuranceHeroHtml = `
<section class="series-hero" aria-labelledby="research-assurance-title">
  <div class="hero-kicker"><span class="kicker-dot"></span><span>AINA RESEARCH &amp; ASSURANCE INITIATIVE · INDEPENDENT DUE-DILIGENCE BINDER</span></div>
  <h1 class="series-title" id="research-assurance-title">AINA Research &amp; Assurance Programme</h1>
  <p class="series-subtitle"><strong>AINA is a deterministic authority-enforcement architecture that treats probabilistic AI outputs as untrusted proposals. It independently validates evidence, authorization, execution identity, and permitted state transitions at the boundary where external effects are committed, producing independently verifiable evidence when an attempted operation is refused.</strong></p>
  <div class="hero-actions">
    <a href="/refusal-proof/" class="btn-primary">Run Offline Refusal Verifier (<10s)</a>
    <a href="https://github.com/SquadForge/blayne.aina" class="btn-secondary" rel="noopener noreferrer">Public Proof Repository</a>
    <a href="mailto:me@blayneaina.com?subject=[RESEARCH]%20AINA%20Assurance%20Evaluation" class="btn-secondary">Contact PI: me@blayneaina.com</a>
  </div>
</section>
`;

const researchAssuranceHtmlContent = `
<div class="subpage-purpose">Verifiable AI Chunks &amp; Registries: <a href="/llms-orientation.txt">2 KB Orientation (<code>/llms-orientation.txt</code>)</a> · <a href="/research-assurance/part-1.txt">Assurance Chunks (<code>/research-assurance/part-1.txt</code>.., all &le;12 KiB payload)</a> · <a href="/claims/">Claim Registry (<code>/claims/</code></a> / <a href="/claims.json"><code>.json</code></a>) · <a href="/act-lab/">Interactive EISA &amp; Act Lab (<code>/act-lab/</code>)</a> · <a href="/corpus-manifest.json"><code>/corpus-manifest.json</code></a></div>

${HOMEPAGE_C.assurance}

<section class="portability-note" id="public-briefs">
  <h2>0. Executive Briefs, Defense Quad Chart, Principal Architect CV &amp; MIT CLI Quickstart</h2>
  <p>For reviewers, security researchers, and defense/R&amp;D evaluators who need printable summaries or immediate offline verification before reading all ten installments (§01–§10):</p>
  <ul>
    <li><strong>2-Page AINA Technical Architecture Overview (PDF):</strong> <a href="/briefs/AINA_Technical_Overview_2026.pdf" rel="nofollow">Download <code>AINA_Technical_Overview_2026.pdf</code></a> — Structural risk gap, 3-layer TCB baseline, MIT verifier metrics, integration contract, and R&amp;D roadmap.</li>
    <li><strong>2-Slide Defense &amp; Autonomous Edge Quad Chart (PDF):</strong> <a href="/briefs/AINA_Defense_Quad_Chart_2026.pdf" rel="nofollow">Download <code>AINA_Defense_Quad_Chart_2026.pdf</code></a> — CONOPS, MOSA Draft-07 interoperability, visual A2E fail-closed pipeline SVG, and Windows NT → Linux edge parity map.</li>
    <li><strong>Principal Architect CV &amp; Systems Track Record (PDF):</strong> <a href="/briefs/Blayne_Aina_CV_2026.pdf" rel="nofollow">Download <code>Blayne_Aina_CV_2026.pdf</code></a> — Blayne Manuia Aina (Denver/Englewood, CO · U.S. Citizen · U.S. Marine Corps Veteran · 11+ years production enterprise data/CRM/ERP architecture · 3 solo USPTO provisionals).</li>
    <li><strong>MIT-Licensed Standalone CLI &amp; Python Library (<code>&lt;60s</code> Quickstart):</strong> <a href="https://github.com/SquadForge/blayne.aina/blob/main/eisa_verifier.py" rel="noopener noreferrer"><code>eisa_verifier.py</code></a> · <a href="https://github.com/SquadForge/blayne.aina/blob/main/pyproject.toml" rel="noopener noreferrer"><code>pyproject.toml</code></a> · <a href="https://github.com/SquadForge/blayne.aina/blob/main/LICENSE" rel="noopener noreferrer"><code>MIT LICENSE</code></a> — Run <code>python eisa_verifier.py --self-test</code> or import <code>validate_eisa_act</code>, <code>validate_eisa_submission</code>, <code>validate_requested_act</code>, and <code>verify_pcna_receipt</code> with zero third-party dependencies.</li>
  </ul>
</section>

<section class="portability-note" id="security-problem">
  <h2>1. The Specific Security Problem: Why Probabilistic Guardrails Cannot Govern Consequence</h2>
  <p>As autonomous AI systems gain direct access to operating systems, databases, code execution, and cyber-physical actuators, four structural failure gaps emerge at the boundary between a model's output and an external state mutation:</p>
  <ol>
    <li><strong>Untrusted Proposals &amp; Model-Monitor Failure Modes:</strong> Prompt instructions, RLHF, and secondary LLM-as-judge monitors operate over probabilistic token sequences. AINA deliberately does not rely on proving the general internal safety or alignment of an opaque neural network; instead, it restricts which externally observable operations can be authorized and checks the admissibility conditions for those operations inside a minimal, deterministic Trusted Computing Base (TCB).</li>
    <li><strong>Multi-Agent Sycophancy &amp; Echo-Chamber Quorum Laundering:</strong> Multiple agent instances can converge on a hallucinated or adversarial action without independent primary-source evidence.</li>
    <li><strong>Approval-to-Execution (TOCTOU) Substitution:</strong> Between asynchronous human or policy approval and actual OS process execution, command-line arguments, environment blocks, target files, or inherited kernel handles can be substituted.</li>
    <li><strong>Stale-Worker Overwrites &amp; Unverifiable Rollbacks:</strong> Delayed workers holding expired clock-based TTL locks can overwrite newer state upon waking, and ordinary application logs rarely provide cryptographic proof that a refused attempt left the target resource untouched.</li>
  </ol>
</section>

<section class="portability-note" id="a2e-architecture">
  <h2>2. The Authority-to-Effect (<code>A2E</code>) Architecture &amp; Three Enforcement Layers</h2>
  <p>AINA interposes a deterministic reference monitor at the commit boundary across four composable mechanisms and three explicit enforcement layers:</p>
  <ul>
    <li><strong>Evidence Instruction Set Architecture (<code>EISA</code> — Seven Closed Opcodes):</strong> Every proposed action must compile into a closed 10-key envelope (<a href="/proof/schemas/squad.eisa.act_envelope.v1.json"><code>squad.eisa.act_envelope.v1.json</code></a>) restricted to <strong>seven closed opcodes</strong> across four acyclic layers: <code>BindEvidenceTag</code> (Layer 0, <code>Fracture</code>), <code>RequestHumanReview</code> (Layer 0, <code>Fracture</code>), <code>RejectUnlawfulAct</code> (Layer 0, <code>Fracture</code>), <code>AssertLayoutRelation</code> (Layer 0, <code>Forge</code>), <code>AssertDuplicatePair</code> (Layer 1, <code>Fracture</code>), <code>AssertTransitiveClosure</code> (Layer 2, <code>Fracture</code>), and <code>ProposePartition</code> (Layer 3, <code>Fracture</code>).</li>
    <li><strong>Three Explicit Enforcement Layers:</strong>
      <ol>
        <li><strong>Layer 1 (Pre-Parse &amp; Deserializer Boundary):</strong> Enforces byte caps (<code>MAX_SUBMISSION_BYTES = 1,048,576</code>, <code>MAX_REQUESTED_ACT_BYTES = 65,536</code>, <code>MAX_EVIDENCE_REF_BYTES = 4,096</code>), <code>MAX_ACTS = 256</code>, single-stage submission homogeneity, duplicate JSON key rejection (<code>visit_map</code>), and non-finite number rejection (<code>visit_f64</code>) before AST allocation.</li>
        <li><strong>Layer 2 (Recursive Draft-07 JSON Schema Validation):</strong> Enforces recursive <code>additionalProperties: false</code> closure across all 12 schemas, <code>allOf</code> opcode-to-stage-to-operands binding, integer-only <code>confidence</code> basis points (<code>0..10000</code>, zero floats), the <strong>17-tag Evidence Alphabet</strong> (<code>15</code> non-inferential <code>DirectEvidenceTag</code> admitted in <code>BindEvidenceTag</code> [14 <code>Positive</code> + 1 <code>Counter</code> <code>DOMAIN_ROOT_MISMATCH</code>] + <code>2</code> <code>InferentialEvidenceTag</code> [<code>TRANSITIVE_CLOSURE_APPLIED</code>, <code>TRANSITIVE_CHAIN_DEPTH_1</code>] reserved for <code>AssertTransitiveClosure</code>, evaluated by <strong>12 deterministic comparators</strong>), <strong>47 registered fault codes</strong>, RFC 6901 pointer depth <code>MAX_POINTER_DEPTH = 8</code> (regex <code>^(?:/(?:[^/~\\u0000-\\u001f]|~[01])*){1,8}$</code>) and <code>MAX_POINTER_BYTES = 256</code>, <code>MAX_REASON_CHARS = 1,024</code>, <code>MAX_ID_CHARS = 64</code>, <code>MAX_REFS = 16</code>, <code>MAX_LIST = 1,000</code>, and <code>MAX_CHAIN = 4</code>.</li>
        <li><strong>Layer 3 (Runtime Four-Gate Verdict Machine &amp; OS Kernel Confinement):</strong> Enforces <code>MAX_CASE_BYTES = 4,194,304</code>, <code>MAX_CASE_RECORDS = 1,000</code>, <code>MAX_VALUE_CHARS = 1,024</code>, and <code>MIN_PHONE_DIGITS = 7</code> over sealed <code>eisacase_&lt;32hex&gt;</code> substrates; acyclic Layer <code>0 → 3</code> DAG resolution; <code>counterevidence_suppressed</code> scanning; Disjoint-Set Union-Find partition verification; and Windows NT kernel process/handle confinement.</li>
      </ol>
    </li>
    <li><strong>Stage-Zero Forensic Document Parser (<code>src/doc_source/</code>) ↔ Server-Cut Provenance (<code>srv_</code>/<code>ev_</code>) ↔ EISA Gate 4 Coupling (§02–§03):</strong> Binds compile-time <code>SQUAD_PARSER_DIGEST</code> (<code>build.rs</code> hashing all parser &amp; <code>third_party/</code> source + 2 verified <code>rten</code> neural OCR models) and 14 downward-ratcheting pre-expansion budgets into every RFC 8785 <code>ViewManifest</code>; executes 22 <code>Kind</code> and 22 <code>Method</code> extractors (including audited <code>lopdf-0.45.0</code> and <code>calamine-0.36.1</code> forks, hand-built <code>[MS-DOC]</code> piece-table/<code>PapxFkp</code>, <code>[MS-PPT]</code> live-generation <code>PersistDirectoryAtom</code>, <code>[MS-OXMSG]</code>/<code>LZFu</code>, CFB subtree re-materializer, raster header walkers, and <code>JsonSpans</code> source-offset lexer) inside a zero-network LPAC + Job Object jail; records 5 orthogonal status dimensions (<code>Integrity</code>, <code>Inventory</code>, <code>Extraction</code>, <code>Admission</code>, <code>Delivery</code>) and a 35-reason omission ledger (<code>12</code> non-lossy + <code>23</code> lossy, with custom <code>log::Log</code> <code>Reason::LibraryWarning</code> interception); separates spreadsheet <code>CellValue</code>, <code>CellCachedValue</code> (<code>value_origin: "formula_cached"</code>), and detached <code>CellFormula</code> (required by <code>require_source_reading_between</code> interval-union <code>srv_</code> reading proofs); and quantizes PDF CTM/Bezier/Liang-Barsky/double-border frame vector geometry into integer centi-points (<code>pt * 100</code>) in <code>LayoutFact</code> for EISA Gate 4's <code>AssertLayoutRelation</code> (<code>LAYOUT_TOUCH = 150</code>, <code>LAYOUT_NEAR_TOUCH = 200</code>, <code>LAYOUT_FRAME_GAP = 600</code>).</li>
    <li><strong>Server-Cut Provenance (<code>srv_</code>/<code>ev_</code>) &amp; Sycophancy Collapse (<code>consensusIdentity</code>):</strong> Requires controller-computed SHA-256 digests and exact 64-bit integer byte-offset spans (<a href="/proof/schemas/squad.evidence_ref.v1.json"><code>squad.evidence_ref.v1.json</code></a>) prior to admission, collapsing correlated agent claims lacking independent source spans.</li>
    <li><strong>Approval-to-Execution Act-Pinning (<code>act-pin</code>) &amp; Monotonic Lease Fencing:</strong> Binds a controller-fixed <a href="/proof/schemas/squad.requested_act.v1.json"><code>RequestedAct</code></a> digest to the OS worker process instance across spawn and enforces monotonic integer generation fencing at commit time.</li>
    <li><strong>Proof-Carrying Non-Action (<code>PCNA</code>):</strong> Emits canonical JSON refusal receipts binding the refusal fault code to matching pre-attempt and post-refusal SHA-256 digests on fixture-backed targets (Cases A–C), or recording an explicit reason-only receipt when refused before target creation (Case D).</li>
  </ul>
</section>

<section class="portability-note" id="baseline-vs-proposed">
  <h2>3. Existing Baseline vs. Proposed Research &amp; Engineering Capabilities</h2>
  <table>
    <thead><tr><th scope="col">Capability Domain</th><th scope="col">Completed Baseline (Built &amp; Inspectable Today)</th><th scope="col">Proposed Funded R&amp;D (Foreground Work — Not Claimed as Built Today)</th></tr></thead>
    <tbody>
      <tr><td><strong>OS Reference Monitor &amp; Act-Pinning</strong></td><td><strong>Windows NT reference runtime (<code>squad.exe</code>):</strong> 56.2 MB Rust supervisor enforcing <code>CreateProcessW(CREATE_SUSPENDED)</code> + <code>PssCaptureSnapshot</code> pre-resume inspection, Win32 share-mode write exclusion, and SQLite row-version checks; passes <code>45/45</code> author-controlled isolated candidate cases, <em>including</em> <code>20/20</code> server-cut evidence cases (<a href="/proof/conformance/conformance_45_manifest.json">45-case manifest</a> · <a href="/proof/conformance/evidence_20_manifest.json">20-case manifest</a>).</td><td><strong>Linux Pre-Execution Authorization Barrier &amp; Automated OS Hardening (<code>AINA-LinuxHardener</code> — <code>PRJ-NAVY-01</code>):</strong> Pairing <code>clone3(CLONE_PIDFD)</code> with a pre-execution synchronization barrier that verifies <code>/proc/&lt;pid&gt;/fd</code>, <code>/proc/&lt;pid&gt;/maps</code>, cgroup v2 membership, and an <code>F_SEAL_WRITE</code>-sealed <code>memfd</code> executable digest prior to applying <code>Landlock</code> LSM / <code>seccomp-bpf</code> and invoking <code>fexecve()</code>, demonstrated on <strong>Rocky Linux 9 / RHEL 9 + containerized ROS 2 Humble</strong>.</td></tr>
      <tr><td><strong>Refusal &amp; Schema Verification (<code>PCNA</code>)</strong></td><td><strong>Offline Refusal-Bundle &amp; Schema Verifier (<code>proof/verify_refusal_proof.py</code>):</strong> Zero-dependency Python 3 script verifying (1) <code>39/39</code> files against <code>SHA256SUMS.txt</code>, (2) <code>3</code> static fixture SHA-256 invariance chains (<code>pre_sha256 == post_sha256</code>) + <code>1</code> absent-preimage stale-generation refusal, and (3) recursive <code>additionalProperties: false</code> closure + <code>18/18</code> positive and <code>26/26</code> negative Draft-07 and pre-parse bound tests across all <code>12</code> schemas.</td><td><strong>Authenticated <code>PCNA</code> v2 &amp; External Security Assessment (<code>PRJ-LC-01</code>):</strong> Adding Ed25519 / hardware-backed TPM 2.0 asymmetric receipt signing, monotonic supervisor counter binding, and commissioning an independent third-party security audit of the runtime and verification package.</td></tr>
      <tr><td><strong>Formal Methods &amp; Crash Recovery</strong></td><td><strong>Closed <code>EISA</code> JSON Schema &amp; Runtime Recognizer:</strong> 6 structural finiteness bounds, 7 closed opcodes, and 47 fault codes enforced across pre-parse, Draft-07 schema, and Rust recognizer layers.</td><td><strong>Mechanized Lean 4 Semantics (<code>eisa-lean4</code>) &amp; Crash-Recovery Benchmark (<code>PRJ-TAIF-01</code>):</strong> Machine-checked Lean 4 termination and verdict-uniqueness proofs across all 7 opcodes and 47 fault classes + a 10,000-trial mid-commit crash-injection benchmark for <code>result_read_only</code> successor grants (<code>satisfies_original_return: false</code>).</td></tr>
      <tr><td><strong>Empirical AI-Control Benchmarking</strong></td><td><strong><code>45/45</code> recorded candidate battery (including <code>20/20</code> evidence cases):</strong> Author-controlled release qualification in isolated Windows NT fixtures (<a href="/refusal-proof/#conformance-explorer">browse all 45 cases &rarr;</a>).</td><td><strong>250-Case Multi-Model AI-Control Comparison Study (<code>PRJ-CG-02</code>):</strong> Controlled empirical comparison of (1) standard OS permissions, (2) frontier LLM-as-judge monitors, and (3) deterministic <code>A2E</code> enforcement across multi-agent collusion, tool manipulation, and TOCTOU races.</td></tr>
      <tr><td><strong>Hardware Actuation Interlock</strong></td><td><strong>Tier 1/2 Software/OS Reference Implementation</strong> + USPTO Provisional #3 architectural specification.</td><td><strong>Tier 4 FPGA Proxy Substrate &amp; Execution Latch Benchtop Demonstrator:</strong> Physical RTL / FPGA hardware bus-gating prototype for edge actuators.</td></tr>
    </tbody>
  </table>
</section>

<section class="portability-note" id="canonical-contract-binding-assurance">
  <h2>3b. Canonical Contract, Public Schema &amp; Rust Runtime Symbol Binding Matrix (<code>v1.0</code>)</h2>
  <p>To prevent any version-skew ambiguity between the 12 public JSON schemas (<a href="/proof/README.md"><code>proof/schemas/</code></a>), the nine-article specification (§01–§09), and the private Windows NT Rust reference runtime (<code>squad-connector/src/</code>, candidate <code>squad.exe</code> <code>56,239,616</code> bytes, SHA-256 <code>94d26802c3744182a6cb93ac4e47250c6140b6ff92e0902a7c415ab13e59f4b5</code>, source capture SHA-256 <code>36a74aa36066c3b5d6eadef90b4ff51ad06344b14e2345c26a24531369645499</code>), <code>verify_refusal_proof.py</code> enforces the exact symbol binding below:</p>
  <table>
    <thead><tr><th scope="col">Public Schema / Artifact (<code>proof/</code>)</th><th scope="col">Rust Runtime Module (<code>squad-connector/src/</code>)</th><th scope="col">Spec (§)</th><th scope="col">Canonical Symbols, Enums, Counts &amp; Bounds Enforced</th></tr></thead>
    <tbody>
      <tr><td><a href="/proof/schemas/squad.eisa.act_envelope.v1.json"><code>squad.eisa.act_envelope.v1.json</code></a></td><td><code>src/eisa/{profile.rs, strict.rs, pointer.rs, case.rs, recognize.rs, ledger.rs}</code></td><td>§01, §03</td><td><code>EISA_ACT_V1</code>; 10-key closed envelope (<code>ACT_KEYS</code>: <code>version</code>, <code>stage</code>, <code>actor</code>, <code>opcode</code>, <code>operands</code>, <code>evidenceRefs</code>, <code>confidence</code>, <code>boundedReason</code>, <code>sourceEvent</code>, <code>artifactHash</code>); 5 declared <code>STAGES</code> (<code>Mesh</code>, <code>Fracture</code>, <code>Forge</code>, <code>Shield</code>, <code>Room</code>) &amp; 2 admitted profiles (<code>eisa.fracture.contact/1</code>, <code>eisa.forge.document_layout/1</code>); 7 closed <code>Opcode</code> variants across Layers <code>0..3</code> (<code>BindEvidenceTag</code>, <code>RequestHumanReview</code>, <code>RejectUnlawfulAct</code>, <code>AssertLayoutRelation</code>, <code>AssertDuplicatePair</code>, <code>AssertTransitiveClosure</code>, <code>ProposePartition</code>); 17-tag <code>TAGS</code> Evidence Alphabet (<code>15 DirectEvidenceTag</code> [14 <code>Positive</code> + 1 <code>Counter</code> <code>DOMAIN_ROOT_MISMATCH</code>] + <code>2 InferentialEvidenceTag</code> [<code>TRANSITIVE_CLOSURE_APPLIED</code>, <code>TRANSITIVE_CHAIN_DEPTH_1</code>] reserved for <code>AssertTransitiveClosure</code>); 12 <code>Comparator</code> predicates (<code>MIN_PHONE_DIGITS = 7</code>); 47 <code>FAULTS</code>; 5 consequence classes; integer centi-point layout bounds (<code>150</code> / <code>200</code> / <code>600</code>).</td></tr>
      <tr><td><a href="/proof/schemas/squad.evidence.view.v1.json"><code>squad.evidence.view.v1.json</code></a></td><td><code>src/doc_source/**</code> (15 extractors + audited <code>lopdf-0.45.0</code> &amp; <code>calamine-0.36.1</code> + <code>build.rs</code>), <code>src/evidence/view.rs</code></td><td>§02, §03</td><td><code>squad.evidence.view/1</code> (<code>doc_source.report/2</code>, profile <code>text/v1</code>); compile-time <code>SQUAD_PARSER_DIGEST</code> + 2 verified <code>rten</code> neural OCR models; 22 <code>Kind</code> variants, 22 <code>Method</code> variants, 20 <code>ElementKind</code> variants, 16 <code>StoryKind</code> variants; 14 pre-expansion downward-ratcheting <code>Limits</code>; 5 orthogonal status dimensions (<code>Integrity</code>, <code>Inventory</code>, <code>Extraction</code>, <code>Admission</code>, <code>Delivery</code>); 35-reason omission ledger (<code>12</code> non-lossy + <code>23</code> lossy); tri-split <code>CellValue</code> / <code>CellCachedValue</code> / detached <code>CellFormula</code>; integer centi-point PDF <code>LayoutFact</code> vectors.</td></tr>
      <tr><td><a href="/proof/schemas/squad.evidence.receipt.v1.json"><code>squad.evidence.receipt.v1.json</code></a>, <a href="/proof/schemas/squad.evidence.handle.v1.json"><code>squad.evidence.handle.v1.json</code></a>, <a href="/proof/schemas/squad.evidence_ref.v1.json"><code>squad.evidence_ref.v1.json</code></a></td><td><code>src/evidence/{receipts.rs, handles.rs, envelope.rs, resolve.rs, findings.rs, lineage.rs, correspond.rs, reassess.rs, capture.rs}</code></td><td>§02</td><td><code>srv_</code> serving receipts (<code>CONTENT_TOOLS = ["read", "resolve", "wake_delivery"]</code>), interval-union primary-story + detached-formula reading proof (<code>require_source_reading_between</code>); <code>ev_</code> handles refusing filesystem paths/URLs (<code>not_a_path</code>) &amp; raw digests/offsets (<code>agent_manufactured_ref</code>); v1 selectors <code>whole_node</code> &amp; <code>bounded_subrange</code> (<code>unit: "unicode_scalar"</code>), refusing <code>RESERVED_LOCATOR_KINDS</code> &amp; <code>RESERVED_UNITS</code>.</td></tr>
      <tr><td><a href="/proof/schemas/squad.lease.declarations.v1.json"><code>squad.lease.declarations.v1.json</code></a></td><td><code>src/room/**</code> (incl. <code>sync/{gate,delivery,semantic}.rs</code>, <code>tx_graph/compose.rs</code>), <code>src/mcp/room_attention.rs</code>, <code>src/enforce/toolpolicy.rs</code>, <code>src/leases/**</code>, <code>src/invariants/**</code></td><td>§04, §05</td><td>ACK Subsystem (<code>pairing_message_digest</code> prefix chains, 24 KiB budgeted <code>dlv_</code> receipts, <code>WITH RECURSIVE</code> causal-parent Work Gate; read receipt &ne; approval); fail-closed <code>tool-policy.json</code> + <code>VERB_PROBE</code> alias closure; visibility-closed <code>squad.room_memory.v1</code> + semantic-vector isolation from admission gate; 6 typed lease namespaces (<code>File</code>, <code>Session</code>, <code>Window</code>, <code>Account</code>, <code>Focus</code>, <code>Browser</code>) with FNV-1a routing, atomic <code>dist</code>/build-input exclusion, task-scoped release fencing, two-phase <code>room.generation.v2</code>, <code>.lease-transition.mutex</code>, and 5-role Win32 handle exchange (<code>G</code>, <code>W</code>, <code>P</code>, <code>T</code>, <code>H</code>, <code>G'</code>) via <code>NtSetInformationFile</code> class <code>65</code>.</td></tr>
      <tr><td><a href="/proof/schemas/squad.requested_act.v1.json"><code>squad.requested_act.v1.json</code></a></td><td><code>src/vault/**</code> (incl. <code>repair.rs</code>, <code>commands/rescue.rs</code>), <code>src/lock/**</code>, <code>src/confine/**</code>, <code>src/destinations/**</code></td><td>§06, §07</td><td>Primary vault (<code>PRIMARY_KEEP = 100</code>, <code>.sha256</code> sidecars + streaming <code>vault.jsonl</code> <code>VersionBinding</code>), content-addressed Amber vault with non-destructive integrity self-repair (<code>preserve_actual_object</code>), and provenance-checked <code>share_mode(0)</code> 3-phase crash-journaled console rescue (<code>rescue_intent</code> &rarr; <code>rescue_prepared</code> &rarr; <code>rescue_outcome</code>); fresh per-launch AppContainer + <code>S-1-9</code> host SID + pre-resume raw <code>WIN://NOALLAPPPKG</code> token check + <code>PssCaptureSnapshot</code> handle audit; controller-fixed <code>RequestedAct</code> (<code>65,536B</code> cap) + fenced SQLite <code>BEGIN IMMEDIATE</code> row-version update; non-fabricating <code>ResultGrant</code> (<code>purpose: "result_read_only"</code>, <code>satisfies_original_return: false</code>).</td></tr>
      <tr><td><code>squad.breakglass.{latch,epoch_state,recovery}.v1.json</code>, <code>squad.conformance.manifest.v1.json</code>, <code>squad.package.result.v3.json</code></td><td><code>src/enforce/breakglass/**</code>, <code>src/package/{run_cmd/execute.rs, mcp/conformance.rs, mcp/evidence_conformance.rs}</code></td><td>§08, §09</td><td>Asymmetric <code>engage</code> (atomic <code>hard_link</code> for scoped latches) vs. interactive-console <code>drain</code>/<code>recover</code> (<code>GetConsoleMode</code> outside MCP); write-ahead <code>breakglass.wal.jsonl</code> before <code>epoch.json</code>; live derived phases (<code>KILLING</code> / <code>RECONCILING</code> / <code>FROZEN_SAFE</code>); <code>45/45</code> conformance battery (<code>25</code> governance + <code>20</code> evidence cases); 5 R&amp;D work package codes bound to descriptive track aliases (<code>PRJ-TW-01</code>, <code>PRJ-LC-01</code> / <code>PRJ-PCNA-V2</code>, <code>PRJ-CG-02</code> / <code>PRJ-BENCH-250</code>, <code>PRJ-TAIF-01</code> / <code>PRJ-EISA-LEAN4</code>, <code>PRJ-NAVY-01</code> / <code>PRJ-HARDENER</code>).</td></tr>
    </tbody>
  </table>
</section>

<section class="portability-note" id="reproducible-evidence">
  <h2>4. Publicly Reproducible Evidence, MIT CLI (<code>aina-eisa-verifier</code>) &amp; Exact Claim Ceiling</h2>
  <p>Anyone can verify the public evidence bundle—or validate custom <code>EISA_ACT_V1</code> and <code>RequestedAct</code> JSON payloads—offline in under 10 seconds with Python 3 and zero external dependencies under the <a href="https://github.com/SquadForge/blayne.aina/blob/main/LICENSE" rel="noopener noreferrer">MIT License</a>:</p>
  <pre><code>git clone https://github.com/SquadForge/blayne.aina.git
cd blayne.aina
python3 eisa_verifier.py --self-test
# Or run the bundle verifier directly:
python3 proof/verify_refusal_proof.py</code></pre>
  <p><strong>What <code>eisa_verifier.py</code> &amp; <code>verify_refusal_proof.py</code> prove today (Three-Part Offline Verification):</strong> (1) <strong>Manifest Integrity:</strong> All <code>39</code> published files match their SHA-256 digests in <code>SHA256SUMS.txt</code>; (2) <strong>Fixture &amp; Conformance Consistency:</strong> The <code>3</code> fixture-backed refusal records (<code>evidence-selector.json</code>, <code>unleased-write.json</code>, <code>act-pinning.json</code>) match the exact SHA-256 digests and byte lengths of the preserved static fixtures in <code>proof/refusal/fixtures/</code>, <code>stale-generation.json</code> records an absent preimage, and the <code>45/45</code> recorded candidate manifest (which includes all <code>20/20</code> cases in <code>evidence_20_manifest.json</code>) matches candidate attestation; and (3) <strong>Recursive Schema &amp; Pre-Parse Bound Validation:</strong> All <code>12</code> public JSON schemas pass recursive <code>additionalProperties: false</code> closure plus <code>18/18</code> positive and <code>26/26</code> negative Draft-07 and pre-parse bound tests across all 7 <code>EISA</code> opcodes. <strong>What it does not claim by itself:</strong> It does not by itself prove independent third-party execution of the private <code>squad.exe</code> binary, customer production deployment (0 external deployed users today), or an asymmetric hardware signature authenticating receipt origin—capabilities explicitly scoped under <strong>Authenticated <code>PCNA</code> v2</strong> and our independent external security audit milestone (<code>PRJ-LC-01</code>).</p>
</section>

<section class="portability-note" id="external-integration">
  <h2>4b. Independent Third-Party Integration &amp; Interface Quick-Reference (Public Bundle vs. Scoped Runtime)</h2>
  <p>External engineering teams, defense integrators, and AI-safety evaluators can adopt AINA's open schemas immediately and evaluate runtime enforcement along an explicit two-tier boundary:</p>
  <ul>
    <li><strong>Heterogeneous Layers Connected:</strong> (a) Multiple untrusted AI reasoning/coding models or MCP hosts, (b) isolated AppContainer/LPAC document-parsing subprocesses, and (c) persistent state stores (row-versioned SQLite ledgers and fenced filesystem targets).</li>
    <li><strong>Open Typed Boundary Contracts (<code>proof/schemas/</code>, MIT Licensed):</strong> 12 self-contained JSON Schema Draft-07 contracts covering <code>squad.eisa.act_envelope.v1.json</code> (10-key envelope, 7 opcodes, 47 fault codes, integer confidence <code>0..10000</code>), <code>squad.evidence_ref/handle/receipt/view.v1.json</code> (<code>srv_</code>/<code>ev_</code> server-cut byte-offset spans + RFC 8785 JCS), <code>squad.requested_act.v1.json</code> (generation/epoch-pinned execution target), <code>squad.lease.declarations.v1.json</code>, <code>squad.breakglass.{epoch_state,latch,recovery}.v1.json</code>, and <code>squad.conformance.manifest.v1.json</code>.</li>
    <li><strong>Steps 1–2 — Available Immediately with the Public MIT Bundle (<code>SquadForge/blayne.aina</code>):</strong> (1) Clone the public repository and run <code>python3 eisa_verifier.py --self-test</code> to verify local baseline integrity; (2) Serialize your planner or simulator outputs into <code>EISA_ACT_V1</code> and <code>RequestedAct</code> envelopes and run <code>validate_eisa_submission()</code> / <code>validate_requested_act()</code> in CI. <em>Scope note:</em> The public Python validator checks Layer-1 pre-parse and Layer-2 Draft-07 schema bounds; it does not by itself establish stateful Gate 4 case recognition or OS runtime authorization.</li>
    <li><strong>Steps 3–4 — Requires Scoped Runtime Evaluation (<code>squad.exe</code> / <a href="/09-bring-one-real-boundary-work-with-blayne/">§09</a>):</strong> (3) Register the adapter lane behind the Windows NT reference supervisor's controller-fixed <code>RequestedAct</code>, <code>CreateProcessW(CREATE_SUSPENDED)</code> pre-resume handle audit, and monotonic lease fencing; (4) Exercise negative fault injection and TOCTOU substitution vectors against the 45-case runtime harness, observing unchanged-destination <code>pre_sha256 == post_sha256</code> refusal receipts on fixture-backed targets (and reason-only receipts on pre-creation refusals).</li>
  </ul>
</section>

<section class="portability-note" id="research-programme-tracks">
  <h2>5. The Independent Research &amp; Assurance Programme (Non-Overlapping Work Packages)</h2>
  <table>
    <thead><tr><th scope="col">Work Package Code</th><th scope="col">Research / Engineering Focus</th><th scope="col">Primary Measurable Question &amp; Deliverables</th></tr></thead>
    <tbody>
      <tr><td><strong><code>PRJ-TW-01</code></strong><br>Assurance Initiative</td><td><strong>Institutional Launch &amp; Cross-Framework <code>A2E</code> Assurance Standard</strong></td><td>Establish the independent public-benefit AINA Assurance Initiative, hire dedicated systems/kernel and AI-control engineers, commission two external lab audits, and publish cross-framework <code>A2E</code> enforcement adapters.</td></tr>
      <tr><td><strong><code>PRJ-LC-01</code></strong><br>Open Verifier &amp; Audit<br>(<code>PRJ-PCNA-V2</code>)</td><td><strong><code>eisa-core</code> / <code>pcna-verifier</code> Release Packaging, Authenticated <code>PCNA</code> v2 &amp; External Security Assessment</strong></td><td>Package the standalone open-source admission validator and verifier, add Ed25519 / TPM 2.0 asymmetric receipt signing (<code>Authenticated PCNA v2</code>), and publish an unedited third-party security assessment.</td></tr>
      <tr><td><strong><code>PRJ-CG-02</code></strong><br>Empirical AI Control<br>(<code>PRJ-BENCH-250</code>)</td><td><strong>250-Case Multi-Model Comparison: Deterministic <code>A2E</code> vs. LLM-as-Judge Monitors</strong></td><td>Quantify unauthorized mutation rates, false-rejection rates, sycophantic false-consensus acceptance, and <code>p50</code>/<code>p95</code>/<code>p99</code> latency across 4 frontier model families comparing OS permissions, LLM judges, and <code>A2E</code>.</td></tr>
      <tr><td><strong><code>PRJ-TAIF-01</code></strong><br>Formal Semantics<br>(<code>PRJ-EISA-LEAN4</code>)</td><td><strong>Lean 4 <code>EISA</code> Mechanization (<code>eisa-lean4</code>) &amp; Crash-Straddling Fault-Injection Benchmark</strong></td><td>Prove bounded-step termination and verdict uniqueness in Lean 4 across all 7 opcodes and 47 fault classes, and evaluate <code>result_read_only</code> successor-grant crash recovery across 10,000 injected mid-commit faults.</td></tr>
      <tr><td><strong><code>PRJ-NAVY-01</code></strong><br>Linux OS Hardening<br>(<code>PRJ-HARDENER</code>)</td><td><strong>Automated Linux Debloating, Hardening &amp; Pre-Execution Barrier (<code>AINA-LinuxHardener</code>)</strong></td><td>Automate RPM/ELF/module dependency analysis, OS debloating, <code>Landlock</code>/<code>seccomp-bpf</code> synthesis, Linux Pre-Execution Authorization Barrier, and deterministic ROS 2 Humble functional regression testing on Rocky Linux 9 / RHEL 9.</td></tr>
    </tbody>
  </table>
</section>

<section class="portability-note" id="research-questions">
  <h2>5b. Open Research Questions, Testable Hypotheses &amp; Falsification Criteria</h2>
  <table>
    <thead><tr><th scope="col">Research Question</th><th scope="col">Testable Hypothesis &amp; Comparative Baselines</th><th scope="col">Explicit Falsification Criterion</th></tr></thead>
    <tbody>
      <tr><td><strong>RQ-1a (Boundary Invariant Check — <code>PRJ-CG-02</code>):</strong> Did any specified deterministic commit-boundary invariant fail under adversarial input?</td><td>Across covered fault classes—forged <code>ev_</code> spans, uncorroborated multi-agent echo consensus (<code>consensusIdentity</code>), post-approval <code>RequestedAct</code> substitution, and stale lease generations—<code>A2E</code> permits zero unauthorized destination commits.</td><td><strong>Falsified if:</strong> a single covered adversarial test case executes an unauthorized destination mutation without triggering a typed refusal receipt.</td></tr>
      <tr><td><strong>RQ-1b (Comparative Workload Study — <code>PRJ-CG-02</code>):</strong> How does deterministic <code>A2E</code> gating compare against OS/RBAC permissions and frontier LLM-as-judge monitors across a 250-scenario workload?</td><td><strong>Unit of measurement:</strong> per-scenario terminal commit disposition across <code>N = 250</code> scenarios (<code>4</code> model families). <strong>Primary measures &amp; denominators:</strong> unauthorized commit rate (<code>unauthorized_commits / N_adversarial</code>), false-refusal rate (<code>refused_benign / N_benign</code>), and end-to-end gate overhead distribution (<code>p50</code>, <code>p95</code>, <code>p99</code> wall-clock ms).</td><td><strong>Decision thresholds:</strong> Minimum effect-size and maximum acceptable false-refusal / <code>p99</code> latency thresholds are marked <em>to be determined (TBD)</em> and locked in the preregistered protocol prior to benchmark execution.</td></tr>
      <tr><td><strong>RQ-2 (Formal Semantics — <code>PRJ-TAIF-01</code>):</strong> Is the 7-opcode <code>EISA</code> recognizer provably terminating and verdict-unique across all bounded inputs, and does <code>result_read_only</code> prevent duplicate side effects under mid-commit crashes?</td><td>Mechanized Lean 4 operational semantics (<code>eisa-lean4</code>) prove bounded-step termination and deterministic verdict uniqueness across all 7 opcodes and 47 fault codes; 10,000 injected mid-commit crash trials produce zero duplicate destination mutations.</td><td><strong>Falsified if:</strong> Lean 4 mechanization exposes an input pair yielding divergent verdicts/non-termination within the 6 structural bounds, or any crash-straddling retry re-executes an already-committed mutation or fabricates <code>satisfies_original_return: true</code>.</td></tr>
      <tr><td><strong>RQ-3 (Linux Confinement Parity — <code>PRJ-NAVY-01</code>):</strong> Can a Linux pre-execution barrier achieve semantic parity with Windows NT <code>CREATE_SUSPENDED</code> + <code>PssCaptureSnapshot</code> without breaking containerized ROS 2 workloads?</td><td>Pairing <code>clone3(CLONE_PIDFD)</code> with a pre-exec sync barrier verifying <code>/proc/&lt;pid&gt;/fd</code>, <code>/proc/&lt;pid&gt;/maps</code>, and an <code>F_SEAL_WRITE</code>-sealed <code>memfd</code> prior to <code>Landlock</code>/<code>seccomp-bpf</code> and <code>fexecve</code> passes a full 45-case Linux conformance battery while preserving 100% of declared ROS 2 Humble functional regressions.</td><td><strong>Falsified if:</strong> an unapproved file descriptor, writable shared mapping, or substituted binary survives into workload entry, or required <code>seccomp-bpf</code>/<code>Landlock</code> profiles break legitimate ROS 2 DDS/IPC transport.</td></tr>
      <tr><td><strong>RQ-4 (Authenticated Provenance — <code>PRJ-LC-01</code>):</strong> Can hardware-backed monotonic counters close offline receipt forgery without introducing a cloud TCB?</td><td>Binding <code>PCNA</code> v2 receipts to TPM 2.0 / Ed25519 keys and monotonic supervisor counters enables offline detection of forged or truncated refusal histories on disconnected nodes.</td><td><strong>Falsified if:</strong> an external red-team audit demonstrates undetected receipt equivocation/rollback within the declared local-host TCB.</td></tr>
    </tbody>
  </table>
</section>

<section class="portability-note" id="open-source-deliverables">
  <h2>6. Live &amp; Planned Open-Source Deliverables (MIT / Apache-2.0)</h2>
  <ul>
    <li><strong>Live Today — <code>aina-eisa-verifier</code> CLI &amp; 12 Closed JSON Schemas (MIT):</strong> Standalone zero-dependency Python 3 verifier and CLI (<a href="https://github.com/SquadForge/blayne.aina/blob/main/eisa_verifier.py" rel="noopener noreferrer"><code>eisa_verifier.py</code></a>, <a href="https://github.com/SquadForge/blayne.aina/blob/main/pyproject.toml" rel="noopener noreferrer"><code>pyproject.toml</code></a>, <a href="/proof/schemas/squad.eisa.act_envelope.v1.json"><code>squad.eisa.act_envelope.v1.json</code></a>) published under <a href="https://github.com/SquadForge/blayne.aina/blob/main/LICENSE" rel="noopener noreferrer"><code>LICENSE</code></a>.</li>
    <li><strong>Roadmap — Standalone Rust <code>eisa-core</code> &amp; <code>pcna-verifier</code> Crates + <code>Authenticated PCNA v2</code> (<code>PRJ-LC-01</code>):</strong> Pure-Rust admission/verifier crates, hardware-backed Ed25519 / TPM 2.0 monotonic counter receipt signing, and a publicly released unedited third-party security audit.</li>
    <li><strong>Roadmap — Linux Confinement Parity (<code>PRJ-NAVY-01</code>):</strong> <code>clone3(CLONE_PIDFD)</code> synchronization barrier, <code>F_SEAL_WRITE</code>-sealed <code>memfd</code> executable pinning, <code>Landlock</code> LSM / <code>seccomp-bpf</code> policy synthesis, and ROS 2 regression testing on Rocky Linux 9 / RHEL 9.</li>
    <li><strong>Roadmap — <code>eisa-lean4</code> Formal Specification &amp; 250-Case Multi-Model AI-Control Benchmark (<code>PRJ-TAIF-01</code> / <code>PRJ-CG-02</code>):</strong> Mechanized Lean 4 operational semantics and termination proofs for the 6-bound <code>EISA</code> grammar plus comparative evaluation harness for LLM-judge vs. deterministic reference-monitor benchmarking.</li>
  </ul>
</section>

<section class="portability-note" id="ip-and-licensing">
  <h2>7. Background IP, Verbatim USPTO Provisional Schedule &amp; Licensing Distinction</h2>
  <p>All background architecture developed prior to external grant funding is covered by <strong>three solo-authored U.S. Provisional Patent Applications filed in April–May 2026</strong> by Blayne Manuia Aina (100% solo owned, zero third-party encumbrances):</p>
  <ol>
    <li><strong>U.S. Provisional #1 (Filed April 12, 2026):</strong> <em>Autonomous Intelligent Network Architecture Protocol; Systems, Methods, and Computing Architectures for Constitutionally Governed Machine Action, Machine Participation, Machine Encounter, Machine Execution, and Machine Finality Across Multi-Stage Verifiable State-Formation, State-Extraction, and Temporal Defense</em>.</li>
    <li><strong>U.S. Provisional #2 (Single Omnibus Application, Parts 2A &amp; 2B — Filed May 2, 2026):</strong>
      <ul>
        <li><strong>Part 2A:</strong> <em>AINA Semantic Switch and MX2MX; Systems, Methods, and Computing Architectures for Constitutionally Created Machine Domains, Typed Correspondence Governance, Protected Cross-Boundary Admissibility, Consequence-Bearing Re-Binding, and Monotonic Burden Accumulation Under an Effective Constitutional Envelope</em>.</li>
        <li><strong>Part 2B:</strong> <em>AINA Topological Physics Pipeline; Systems, Methods, and Machine Architectures for Candidate-Universe Sealing, Asymmetrical Topology Adjudication, Claim-Graph Canonical Extraction, Reversible Patch-Plan Materialization, Baseline-State Defense, and Instruction-Bundle Constraints Under Stage-Local Constitutional Governance</em>.</li>
      </ul>
    </li>
    <li><strong>U.S. Provisional #3 (Filed May 15, 2026):</strong> <em>AINA Authority-to-Effect (A2E) Governance: Layer-Zero Constitutional Transduction of Machine-Computed Authority into Consequence-Bearing Actuation Under an Effective Constitutional Envelope</em>.</li>
  </ol>
  <p><strong>Clean Background vs. Foreground Separation:</strong> Pre-existing background IP and the private Windows NT <code>squad.exe</code> runtime remain protected background assets (available for live demonstration and scoped evaluation under mutual NDA, or under applicable federal SBIR Data Rights for defense contracts). All public-interest foreground research deliverables—including the public JSON schemas, standalone verification packages (<code>eisa-core</code>, <code>pcna-verifier</code>), mechanized Lean 4 proofs (<code>eisa-lean4</code>), empirical benchmark datasets, and third-party security audit reports—are structured for open publication (MIT / Apache-2.0) to support independent scientific reproduction (<a href="mailto:me@blayneaina.com">me@blayneaina.com</a>).</p>
</section>
`;

const researchAssuranceHtml = generateHtml({
  title: "AINA Research & Assurance Programme — Independent Due-Diligence Binder",
  subtitle: "Security problem, Authority-to-Effect (A2E) architecture, existing baseline vs. proposed capabilities, reproducible evidence, open-source deliverables, and background-IP boundaries.",
  contentHtml: researchAssuranceHtmlContent,
  currentSlug: "research-assurance",
  pageHeroHtml: researchAssuranceHeroHtml
});
const researchAssurancePageDir = path.join(DIST_DIR, 'research-assurance');
fs.mkdirSync(researchAssurancePageDir, { recursive: true });
fs.writeFileSync(path.join(researchAssurancePageDir, 'index.html'), researchAssuranceHtml, 'utf8');

// Emit <=12 KiB verifiable plain-text chunks for /research-assurance/ (noindex, follow)
function htmlSectionToPlainText(html) {
  return html
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<tr[^>]*>/gi, '\n- ')
    .replace(/<\/t[dh]>\s*<t[dh][^>]*>/gi, ' | ')
    .replace(/<li[^>]*>/gi, '\n* ')
    .replace(/<p[^>]*>/gi, '\n')
    .replace(/<br\s*\/?>/gi, ' / ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&le;/g, '<=')
    .replace(/&ne;/g, '!=')
    .replace(/&rarr;/g, '->')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
const raPlainSource = htmlSectionToPlainText(researchAssuranceHtmlContent);
const raSourceSha256 = sha256Hex(Buffer.from(raPlainSource, 'utf8'));
const raRawParts = splitMarkdownIntoLosslessParts(raPlainSource, 12288);
const raChunksMeta = raRawParts.map((p, idx) => {
  const partNum = idx + 1;
  const prevRoute = idx > 0 ? `/research-assurance/part-${partNum - 1}.txt` : null;
  const nextRoute = idx + 1 < raRawParts.length ? `/research-assurance/part-${partNum + 1}.txt` : null;
  const chunkTxt = buildVerifiableCorpusChunkTxt({
    docId: 'Research & Assurance Binder',
    docTitle: 'AINA Research & Assurance Programme',
    canonicalUrl: 'https://blayneaina.com/research-assurance/',
    partNum,
    totalParts: raRawParts.length,
    sourceSha256: raSourceSha256,
    payload: p.markdown,
    prevRoute,
    nextRoute
  });
  fs.writeFileSync(path.join(researchAssurancePageDir, `part-${partNum}.txt`), chunkTxt, 'utf8');
  return {
    partNum,
    totalParts: raRawParts.length,
    url: `https://blayneaina.com/research-assurance/part-${partNum}.txt`,
    relUrl: `/research-assurance/part-${partNum}.txt`,
    sections: p.sections,
    payloadBytes: utf8Bytes(p.markdown),
    payloadChars: p.markdown.length,
    payloadSha256: sha256Hex(Buffer.from(p.markdown, 'utf8')),
    fileBytes: utf8Bytes(chunkTxt),
    fileChars: chunkTxt.length,
    fileSha256: sha256Hex(Buffer.from(chunkTxt, 'utf8'))
  };
});
console.log(`✓ Published Research & Assurance landing page (dist/research-assurance/index.html + ${raChunksMeta.length} verifiable .txt chunks)`);

// Copy sanitized public PDFs (briefs/) into dist/briefs/
const BRIEFS_SRC = path.join(ROOT_DIR, 'briefs');
const BRIEFS_DIST = path.join(DIST_DIR, 'briefs');
if (fs.existsSync(BRIEFS_SRC)) {
  fs.mkdirSync(BRIEFS_DIST, { recursive: true });
  for (const entry of fs.readdirSync(BRIEFS_SRC)) {
    if (entry.toLowerCase().endsWith('.pdf')) {
      fs.copyFileSync(path.join(BRIEFS_SRC, entry), path.join(BRIEFS_DIST, entry));
    }
  }
  console.log('✓ Published sanitized public executive briefs (dist/briefs/*.pdf)');
}

// 4. Generate CSS (style.css)
console.log('Writing stylesheet (dist/style.css)...');
const cssContent = `@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');
:root {
  --bg: #faf9f6;
  --bg-surface: #ffffff;
  --bg-sidebar: #f3f1ec;
  --text-main: #1c1917;
  --text-muted: #57534e;
  --text-dim: #78716c;
  --border: #e7e5e4;
  --border-strong: #d6d3d1;
  --accent: #0f172a;
  --accent-blue: #1e3a8a;
  --accent-gold: #b45309;
  --code-bg: #18181b;
  --code-text: #f4f4f5;
  --card-hover: #f5f5f4;
  --font-serif: 'Newsreader', Georgia, Cambria, serif;
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace;
  --font-brand: 'Cinzel', 'Times New Roman', serif;
}

[data-theme="dark"] {
  --bg: #09090b;
  --bg-surface: #121215;
  --bg-sidebar: #0f0f12;
  --text-main: #f4f4f5;
  --text-muted: #a1a1aa;
  --text-dim: #71717a;
  --border: #27272a;
  --border-strong: #3f3f46;
  --accent: #f8fafc;
  --accent-blue: #60a5fa;
  --accent-gold: #f59e0b;
  --code-bg: #09090b;
  --code-text: #f4f4f5;
  --card-hover: #18181b;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--bg);
  color: var(--text-main);
  font-family: var(--font-sans);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.reading-progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--accent-blue), var(--accent-gold));
  width: 0%;
  z-index: 1000;
  transition: width 0.1s ease;
}

/* Header */
.site-notice {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.45rem 1rem;
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-sidebar);
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  text-align: center;
}

.notice-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--accent-gold);
  flex-shrink: 0;
}

.site-notice a {
  color: var(--accent-blue);
  font-weight: 600;
  text-underline-offset: 0.18em;
}

.candidate-ribbon {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1.25rem;
  padding: 0.65rem 1.5rem;
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-surface);
  font-family: var(--font-sans);
  font-size: 0.78rem;
}

.candidate-identity {
  color: var(--text-main);
  line-height: 1.5;
}

.candidate-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 0.85rem;
}

.candidate-links a,
.subpage-purpose a {
  color: var(--accent-blue);
  font-weight: 600;
  text-underline-offset: 0.18em;
}

.subpage-purpose {
  padding: 0.45rem 1.5rem;
  border-bottom: 1px solid var(--border);
  background-color: var(--bg-sidebar);
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-size: 0.76rem;
  line-height: 1.5;
  text-align: center;
}

.author-contact {
  margin-top: 0.4rem;
  color: var(--text-dim);
  font-size: 0.72rem;
  line-height: 1.5;
}

.site-header {
  position: sticky;
  top: 0;
  background-color: var(--bg-surface);
  border-bottom: 1px solid var(--border);
  z-index: 900;
  backdrop-filter: blur(8px);
}

.header-inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0.85rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
  color: var(--text-main);
}

.brand-name {
  font-family: var(--font-brand);
  font-weight: 700;
  font-size: 1.15rem;
  letter-spacing: 0.12em;
}

.brand-divider {
  color: var(--border-strong);
  font-weight: 300;
}

.brand-tagline {
  font-size: 0.85rem;
  color: var(--text-muted);
  font-weight: 500;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-link {
  font-size: 0.88rem;
  color: var(--text-muted);
  text-decoration: none;
  font-weight: 500;
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  transition: all 0.15s ease;
}

.header-link:hover, .header-link.active {
  color: var(--text-main);
  background-color: var(--bg);
}

.header-cta {
  font-size: 0.85rem;
  font-weight: 600;
  color: #fff;
  background-color: var(--accent);
  padding: 0.45rem 0.95rem;
  border-radius: 6px;
  text-decoration: none;
  transition: opacity 0.15s ease;
}

[data-theme="dark"] .header-cta {
  color: #000;
  background-color: #fff;
}

.header-cta:hover {
  opacity: 0.9;
}

.theme-btn {
  background: none;
  border: 1px solid var(--border);
  cursor: pointer;
  padding: 0.4rem 0.6rem;
  border-radius: 6px;
  color: var(--text-main);
  font-size: 0.9rem;
  display: flex;
  align-items: center;
}

.theme-icon.dark { display: none; }
[data-theme="dark"] .theme-icon.light { display: none; }
[data-theme="dark"] .theme-icon.dark { display: inline; }

.mobile-menu-btn {
  display: none;
  background: none;
  border: 1px solid var(--border);
  padding: 0.4rem 0.7rem;
  border-radius: 6px;
  color: var(--text-main);
  font-size: 1.1rem;
  cursor: pointer;
}

/* Layout */
.layout-container {
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  min-height: calc(100vh - 65px);
}

/* Sidebar */
.site-sidebar {
  order: -1;
  width: 320px;
  flex-shrink: 0;
  background-color: var(--bg-sidebar);
  border-right: 1px solid var(--border);
  padding: 1.75rem 1.25rem;
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 57px;
  height: calc(100vh - 57px);
  overflow-y: auto;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--border);
}

.sidebar-label {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.sidebar-date {
  font-size: 0.75rem;
  color: var(--text-dim);
}

.series-nav ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.series-nav a {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  border-radius: 6px;
  text-decoration: none;
  color: var(--text-muted);
  font-size: 0.88rem;
  line-height: 1.35;
  transition: all 0.15s ease;
}

.series-nav a:hover {
  background-color: var(--card-hover);
  color: var(--text-main);
}

.series-nav li.active a {
  background-color: var(--bg-surface);
  color: var(--text-main);
  font-weight: 600;
  border: 1px solid var(--border);
}

.nav-num {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--accent-gold);
  flex-shrink: 0;
}

.sidebar-section-divider {
  margin: 1.25rem 0 0.6rem 0;
  padding-top: 0.85rem;
  border-top: 1px solid var(--border);
}

.nav-commercial a {
  border: 1px dashed var(--accent-gold);
  background-color: var(--bg-surface);
  font-weight: 600;
  color: var(--text-main);
}

.article-body details {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1rem 1.25rem;
  margin: 2rem 0;
}

.article-body summary {
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 1rem;
  color: var(--text-main);
  padding: 0.25rem 0;
}

.faq-item + .faq-item {
  margin-top: 0.75rem;
}

.faq-item summary strong {
  font-weight: 600;
  line-height: 1.5;
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border);
}

.author-card {
  font-size: 0.8rem;
}

.author-name {
  font-weight: 700;
  color: var(--text-main);
  margin-bottom: 0.25rem;
}

.author-bio {
  color: var(--text-muted);
  line-height: 1.4;
  margin-bottom: 0.4rem;
}

.author-email {
  color: var(--accent-blue);
  text-decoration: none;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

/* Content Area */
.content-area {
  flex-grow: 1;
  padding: 3rem 4rem;
  display: flex;
  justify-content: center;
}

.prose-wrapper {
  max-width: 820px;
  width: 100%;
}

.article-header {
  margin-bottom: 3rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--border);
}

.article-title {
  font-family: var(--font-serif);
  font-size: 2.75rem;
  font-weight: 600;
  line-height: 1.2;
  color: var(--text-main);
  letter-spacing: -0.02em;
  margin-bottom: 1.25rem;
}

.article-subtitle {
  font-family: var(--font-serif);
  font-size: 1.35rem;
  font-style: italic;
  line-height: 1.5;
  color: var(--text-muted);
  margin-bottom: 1.5rem;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  color: var(--text-dim);
}

/* Executive reading guide */
.executive-brief {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-left: 3px solid var(--accent-gold);
  border-radius: 10px;
  padding: 1.4rem 1.5rem;
  margin: 0 0 2.5rem 0;
}

.brief-label {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--accent-gold);
  margin-bottom: 1rem;
}

.brief-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem 1.5rem;
}

.brief-item {
  min-width: 0;
}

.brief-item dt {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-dim);
  margin-bottom: 0.3rem;
}

.brief-item dd {
  font-family: var(--font-sans);
  font-size: 0.9rem;
  line-height: 1.55;
  color: var(--text-muted);
  overflow-wrap: anywhere;
}

/* Public proof link */
.proof-link-panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1.5rem;
  background-color: var(--bg-surface);
  border: 1px solid var(--accent-gold);
  border-radius: 10px;
  padding: 1.5rem;
  margin: 3rem 0;
}

.proof-link-panel h2 {
  border: none;
  margin: 0 0 0.5rem 0;
  font-size: 1.35rem;
}

.proof-link-panel p {
  margin: 0;
  color: var(--text-muted);
}

.proof-link-panel .btn-primary {
  flex-shrink: 0;
}

.proof-actions {
  display: flex;
  gap: 1rem;
  margin: 1.5rem 0 2rem 0;
}

/* Prose Typography */
.article-body {
  font-family: var(--font-serif);
  font-size: 1.18rem;
  line-height: 1.8;
  color: var(--text-main);
}

.article-body h2 {
  font-family: var(--font-sans);
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.3;
  margin: 3rem 0 1rem 0;
  color: var(--text-main);
  letter-spacing: -0.015em;
  border-bottom: 1px solid var(--border);
  padding-bottom: 0.5rem;
}

.article-body h3 {
  font-family: var(--font-sans);
  font-size: 1.35rem;
  font-weight: 600;
  line-height: 1.35;
  margin: 2.25rem 0 0.85rem 0;
  color: var(--text-main);
}

.article-body h4 {
  font-family: var(--font-sans);
  font-size: 1.1rem;
  font-weight: 600;
  margin: 1.75rem 0 0.5rem 0;
  color: var(--text-muted);
}

.article-body p {
  margin-bottom: 1.5rem;
}

.article-body strong {
  font-weight: 600;
  color: var(--text-main);
}

.article-body em {
  font-style: italic;
}

.article-body ul, .article-body ol {
  margin: 0 0 1.75rem 1.75rem;
}

.article-body li {
  margin-bottom: 0.5rem;
}

.article-body blockquote {
  border-left: 3px solid var(--accent-gold);
  background-color: var(--bg-surface);
  padding: 1.25rem 1.75rem;
  margin: 2rem 0;
  border-radius: 0 8px 8px 0;
  font-style: italic;
  color: var(--text-muted);
}

.article-body pre {
  background-color: var(--code-bg);
  color: var(--code-text);
  font-family: var(--font-mono);
  font-size: 0.9rem;
  line-height: 1.6;
  padding: 1.5rem;
  border-radius: 8px;
  overflow-x: auto;
  margin: 2rem 0;
  border: 1px solid var(--border-strong);
}

.article-body code {
  font-family: var(--font-mono);
  font-size: 0.88em;
  background-color: var(--card-hover);
  padding: 0.15em 0.4em;
  border-radius: 4px;
  color: var(--text-main);
}

.article-body pre code {
  background: none;
  padding: 0;
  color: inherit;
}

.article-body [id] {
  scroll-margin-top: 150px;
}

.article-body td > span[id] {
  display: block;
  height: 0;
  scroll-margin-top: 150px;
}

.article-body tr:has(:target) {
  background: rgba(16, 185, 129, 0.11);
  box-shadow: inset 3px 0 0 #059669;
  scroll-margin-top: 150px;
}

[data-theme="dark"] .article-body tr:has(:target) {
  background: rgba(52, 211, 153, 0.12);
  box-shadow: inset 3px 0 0 #34d399;
}

.article-body [id]:target:not(span) {
  scroll-margin-top: 150px;
}

body:not(.home-oxide) .article-body [id]:target:not(span):not(section) {
  box-shadow: inset 3px 0 0 #059669;
  padding-left: 0.75rem;
}

[data-theme="dark"] body:not(.home-oxide) .article-body [id]:target:not(span):not(section) {
  box-shadow: inset 3px 0 0 #34d399;
}

@media (min-width: 768px) {
  .article-body td:first-child {
    min-width: 11.5rem;
    word-break: normal;
    overflow-wrap: break-word;
  }
}

.article-body table {
  width: 100%;
  border-collapse: collapse;
  margin: 2rem 0;
  font-family: var(--font-sans);
  font-size: 0.92rem;
}

.article-body th, .article-body td {
  padding: 0.75rem 1rem;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.article-body th {
  font-weight: 600;
  background-color: var(--bg-surface);
  color: var(--text-main);
  border-bottom: 2px solid var(--border-strong);
}

.article-body hr {
  border: none;
  border-top: 1px solid var(--border);
  margin: 3rem 0;
}

/* Pagination */
.article-pagination {
  margin-top: 4rem;
  padding-top: 2rem;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;
}

.pagination-link {
  display: flex;
  flex-direction: column;
  padding: 1.25rem 1.5rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  text-decoration: none;
  background-color: var(--bg-surface);
  flex: 1;
  transition: all 0.15s ease;
}

.pagination-link:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.pagination-link.next {
  text-align: right;
}

.pagination-sub {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: var(--text-dim);
  margin-bottom: 0.35rem;
}

.pagination-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-main);
}

/* Footer CTA */
.article-footer-cta {
  margin-top: 4rem;
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 2.5rem;
  text-align: center;
}

.article-footer-cta h3 {
  font-family: var(--font-serif);
  font-size: 1.85rem;
  margin-bottom: 0.75rem;
  color: var(--text-main);
}

.article-footer-cta p {
  color: var(--text-muted);
  max-width: 620px;
  margin: 0 auto 1.75rem auto;
  line-height: 1.6;
}

.cta-actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.btn-primary {
  background-color: var(--accent);
  color: #fff;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  transition: opacity 0.15s ease;
}

[data-theme="dark"] .btn-primary {
  background-color: #fff;
  color: #000;
}

.btn-primary:hover {
  opacity: 0.9;
}

.btn-secondary {
  border: 1px solid var(--border-strong);
  color: var(--text-main);
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
  font-size: 0.95rem;
  transition: background-color 0.15s ease;
}

.btn-secondary:hover {
  background-color: var(--card-hover);
}

/* Homepage Styles */
.homepage-hero {
  text-align: center;
  padding: 4rem 1rem 3rem 1rem;
  border-bottom: 1px solid var(--border);
  margin-bottom: 3rem;
}

.hero-badge {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--accent-gold);
  background-color: var(--bg-surface);
  padding: 0.35rem 0.85rem;
  border-radius: 50px;
  border: 1px solid var(--border);
  margin-bottom: 1.5rem;
}

.hero-title {
  font-family: var(--font-serif);
  font-size: 3.5rem;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.025em;
  color: var(--text-main);
  margin-bottom: 1.5rem;
}

.hero-lead {
  font-family: var(--font-serif);
  font-size: 1.4rem;
  line-height: 1.6;
  color: var(--text-muted);
  max-width: 720px;
  margin: 0 auto 2.5rem auto;
}

.hero-cta-group {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

.series-architecture-banner {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 1.75rem;
  margin-bottom: 3.5rem;
}

.banner-title {
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-dim);
  margin-bottom: 1rem;
  text-align: center;
}

.transitions-chain {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.8rem;
}

.chain-node {
  background-color: var(--bg);
  padding: 0.4rem 0.75rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  color: var(--text-muted);
  text-decoration: none;
  display: inline-block;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.chain-node:hover {
  border-color: var(--border-strong);
  color: var(--text-main);
}

.chain-node.active {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
  font-weight: 600;
}

.chain-arrow {
  color: var(--border-strong);
}

.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.25rem;
  margin-bottom: 4rem;
}

.article-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 1.5rem;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  transition: all 0.2s ease;
}

.article-card:hover {
  border-color: var(--accent);
  transform: translateY(-3px);
  box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.card-num {
  white-space: nowrap;
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--accent-gold);
}

.card-theme {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-dim);
  text-transform: uppercase;
}

.card-title {
  font-family: var(--font-sans);
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--text-main);
  line-height: 1.35;
  margin-bottom: 1.25rem;
  flex-grow: 1;
}

.card-link-text {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--accent-blue);
}

.commercial-callout {
  background-color: var(--bg-surface);
  border: 2px solid var(--accent-gold);
  border-radius: 12px;
  padding: 3rem;
  margin-bottom: 2rem;
}

.commercial-callout h2 {
  font-family: var(--font-serif);
  font-size: 2.25rem;
  margin-bottom: 1rem;
  color: var(--text-main);
}

.commercial-callout p {
  color: var(--text-muted);
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 1.25rem;
}

.commercial-callout ul {
  margin: 0 0 2rem 1.5rem;
  color: var(--text-muted);
}

.commercial-callout li {
  margin-bottom: 0.75rem;
  line-height: 1.5;
}

.callout-actions {
  display: flex;
  gap: 1rem;
}

/* Positioning, proof, release, and portability */
.hero-method-title {
  max-width: 840px;
  margin: 0 auto 1rem;
  font-family: var(--font-serif);
  font-size: 1.45rem;
  line-height: 1.35;
  color: var(--text-main);
}

.hero-provenance {
  max-width: 840px;
  margin: -0.75rem auto 2rem auto;
  font-family: var(--font-sans);
  font-size: 0.94rem;
  line-height: 1.65;
  color: var(--text-muted);
}

#purpose, #career-snapshot {
  scroll-margin-top: 5rem;
}

.purpose-panel {
  border: 1px solid var(--accent-gold);
  border-left-width: 3px;
  padding: 1.75rem;
}

.purpose-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem 2rem;
}

.purpose-panel h2,
.career-snapshot h2 {
  font-family: var(--font-serif);
  font-size: 1.35rem;
  line-height: 1.35;
  margin-bottom: 0.65rem;
}

.purpose-panel p,
.purpose-panel li,
.career-snapshot > p {
  color: var(--text-muted);
  line-height: 1.65;
}

.purpose-readers {
  border-top: 1px solid var(--border);
  margin-top: 1.4rem;
  padding-top: 1.25rem;
}

.purpose-readers ul,
.scope-reality ul {
  margin-left: 1.25rem;
}

.purpose-readers li,
.scope-reality li {
  margin-bottom: 0.85rem;
}

.purpose-readers li:last-child,
.scope-reality li:last-child {
  margin-bottom: 0;
}

.career-snapshot {
  margin-bottom: 2.5rem;
}

.career-snapshot > p {
  margin-bottom: 1.25rem;
}

.career-table-scroll {
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: 10px;
  overscroll-behavior-x: contain;
}

.career-table-scroll table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 0.87rem;
}

.career-table-scroll th:nth-child(1) {
  width: 19%;
}

.career-table-scroll th:nth-child(2) {
  width: 21%;
}

.career-table-scroll th:nth-child(3) {
  width: 25%;
}

.career-table-scroll th:nth-child(4) {
  width: 35%;
}

.career-table-scroll th,
.career-table-scroll td {
  padding: 0.9rem 1rem;
  border-bottom: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
  line-height: 1.55;
}

.career-table-scroll th {
  background-color: var(--bg-sidebar);
  color: var(--text-muted);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.career-table-scroll td {
  color: var(--text-muted);
}

.career-table-scroll td:first-child {
  color: var(--accent-gold);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  white-space: nowrap;
}

.career-table-scroll tbody tr:last-child td {
  border-bottom: 0;
}

.scope-reality li {
  color: var(--text-muted);
  line-height: 1.65;
}

.formal-confinement table,
#lampson-confinement-bridge table {
  width: 100%;
  margin-top: 1.5rem;
  table-layout: fixed;
}

.formal-confinement th:nth-child(1),
#lampson-confinement-bridge th:nth-child(1) {
  width: 27%;
}

.formal-confinement th:nth-child(2),
#lampson-confinement-bridge th:nth-child(2) {
  width: 29%;
}

.formal-confinement th:nth-child(3),
#lampson-confinement-bridge th:nth-child(3) {
  width: 44%;
}

#formal-confinement,
#verifier-regress-note,
#lampson-confinement-bridge {
  scroll-margin-top: 5rem;
}

.review-subsection {
  margin-top: 2.25rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border);
}

.review-subsection summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  cursor: pointer;
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.4;
}

.review-subsection[open] summary {
  margin-bottom: 0.75rem;
}

.review-meta {
  flex: none;
  color: var(--teal);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.covert-scope-note {
  margin-top: 1.25rem;
  padding: 1rem;
  color: var(--text-muted);
  background: var(--bg-sidebar);
  border-left: 3px solid var(--teal);
  border-radius: 8px;
  line-height: 1.65;
}

.proof-kicker, .release-kicker {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--accent-gold);
  margin-bottom: 0.85rem;
}

.release-banner h2, .primitive-map h2, .portability-note h2 {
  font-family: var(--font-serif);
  font-size: 1.9rem;
  line-height: 1.25;
  margin-bottom: 0.85rem;
}

.release-banner {
  background: linear-gradient(135deg, var(--bg-surface), var(--bg-sidebar));
  border: 1px solid var(--accent-gold);
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2.5rem;
}

.release-banner p {
  max-width: 920px;
  color: var(--text-muted);
  line-height: 1.65;
}

.release-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.primitive-map {
  margin-bottom: 2.5rem;
}

.primitive-map > p {
  color: var(--text-muted);
  max-width: 850px;
}

.primitive-map table {
  margin-top: 1.5rem;
}

.primitive-map .section-cell {
  min-width: 72px;
  white-space: nowrap;
}

.primitive-map .section-cell a {
  color: var(--accent-gold);
  font-weight: 700;
  text-underline-offset: 0.2em;
}

.refusal-exhibit {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 2rem;
  margin-bottom: 2.5rem;
}

.refusal-exhibit > h2 {
  font-family: var(--font-serif);
  font-size: 1.9rem;
  line-height: 1.25;
  margin-bottom: 0.85rem;
}

.proof-subtitle {
  color: var(--text-muted);
  line-height: 1.65;
  margin-bottom: 1.5rem;
}

.refusal-panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.refusal-panel {
  min-width: 0;
  background-color: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 1.2rem;
}

.refusal-panel h3 {
  font-size: 1.05rem;
  line-height: 1.45;
  margin: 0.4rem 0 0.85rem;
}

.panel-number {
  color: var(--accent-gold);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.07em;
}

.digest-list > div {
  margin-bottom: 0.85rem;
}

.digest-list dt {
  font-size: 0.82rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.digest-list dd {
  margin: 0;
}

.digest-list code {
  display: block;
  font-size: 0.68rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.refusal-panel details {
  border-top: 1px solid var(--border);
  padding: 0.55rem 0;
}

.refusal-panel summary {
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
}

.refusal-panel details p,
.panel-note {
  color: var(--text-muted);
  font-size: 0.86rem;
  line-height: 1.6;
}

.receipt-row,
.match-row {
  border-top: 1px solid var(--border);
  padding: 0.65rem 0;
}

.receipt-row strong,
.receipt-row code,
.receipt-row span,
.match-row strong {
  display: block;
}

.receipt-row code {
  margin: 0.25rem 0;
  font-size: 0.76rem;
}

.receipt-row span,
.match-row span {
  color: var(--text-muted);
  font-size: 0.84rem;
  line-height: 1.5;
}

.receipt-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.85rem;
  font-size: 0.82rem;
}

.match-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.25rem 0.75rem;
  align-items: center;
}

.match {
  color: #15803d !important;
  font-family: var(--font-mono);
  font-size: 0.76rem !important;
  font-weight: 700;
}

.conformance-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  border-top: 1px solid var(--border);
  margin-top: 1.5rem;
  padding-top: 1.25rem;
  color: var(--text-muted);
  font-size: 0.82rem;
}

.conformance-strip strong {
  display: block;
  color: var(--text-main);
  font-size: 1.05rem;
}

.context-callout {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-left: 3px solid var(--accent-gold);
  border-radius: 10px;
  padding: 1.25rem 1.4rem;
  margin: 0 0 2rem;
}

.context-callout h2 {
  font-family: var(--font-sans);
  font-size: 1.05rem;
  line-height: 1.45;
  margin: 0 0 0.65rem;
}

.context-callout p {
  color: var(--text-muted);
  line-height: 1.65;
  margin: 0;
}

.portability-note {
  background-color: var(--bg-surface);
  border: 1px solid var(--border);
  border-left: 3px solid var(--accent-gold);
  border-radius: 10px;
  padding: 1.5rem;
  margin-bottom: 2.5rem;
}

.portability-note p, .portability-note li {
  color: var(--text-muted);
  line-height: 1.65;
}

.portability-note ol {
  margin: 1rem 0 1rem 1.5rem;
}

/* Site Footer */
.site-footer {
  border-top: 1px solid var(--border);
  background-color: var(--bg-surface);
  padding: 2rem 0;
  font-size: 0.85rem;
  color: var(--text-dim);
}

.footer-inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.footer-series-nav {
  max-width: 1440px;
  margin: 1.25rem auto 0;
  padding: 1.25rem 2rem 0;
  border-top: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
  font-size: 0.78rem;
}

.footer-series-nav a {
  color: var(--text-muted);
  text-decoration: none;
  transition: color 0.15s ease;
}

.footer-series-nav a:hover {
  color: var(--text-main);
  text-decoration: underline;
}

/* Responsive — use clip so position:sticky works across headers and rails */
html, body {
  max-width: 100%;
  overflow-x: clip;
}

.content-area, .prose-wrapper {
  min-width: 0;
}

.article-title, .article-subtitle, .article-meta, .hero-title, .hero-lead,
.article-body p, .article-body li, .article-body td, .article-body th {
  overflow-wrap: anywhere;
}

.article-meta {
  flex-wrap: wrap;
}

.article-body table {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  overscroll-behavior-x: contain;
}

.article-body img, .article-body video, .article-body canvas, .article-body svg {
  max-width: 100%;
  height: auto;
}

@media (max-width: 1024px) {
  .site-sidebar {
    position: fixed;
    left: -320px;
    top: 57px;
    height: calc(100vh - 57px);
    z-index: 1000;
    transition: left 0.25s ease;
    box-shadow: 10px 0 30px rgba(0, 0, 0, 0.2);
  }
  .site-sidebar.open {
    left: 0;
  }
  .mobile-menu-btn {
    display: block;
  }
  .header-inner {
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .brand {
    min-width: 0;
    flex-wrap: wrap;
  }
  .brand-tagline {
    overflow-wrap: anywhere;
  }
  .header-actions {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .content-area {
    padding: 2rem 1.5rem;
  }
  .article-title {
    font-size: 2.2rem;
  }
  .hero-title {
    font-size: 2.5rem;
  }
}

@media (max-width: 640px) {
  .candidate-ribbon,
  .subpage-purpose {
    padding-left: 1rem;
    padding-right: 1rem;
  }
  .purpose-grid {
    grid-template-columns: 1fr;
  }
  .purpose-panel {
    padding: 1.25rem 1rem;
  }
  .career-table-scroll table {
    min-width: 760px;
    table-layout: auto;
  }
  .career-table-scroll th,
  .career-table-scroll td {
    padding: 0.75rem;
  }
  .formal-confinement table,
  #lampson-confinement-bridge table {
    min-width: 900px;
  }
  .hero-provenance {
    font-size: 0.88rem;
  }
  .release-banner, .portability-note {
    padding: 1.1rem 1rem;
  }
  .release-banner h2, .primitive-map h2, .portability-note h2 {
    font-size: 1.5rem;
  }
  .release-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .refusal-exhibit {
    padding: 1.1rem 1rem;
  }
  .refusal-exhibit > h2 {
    font-size: 1.5rem;
  }
  .refusal-panels,
  .conformance-strip {
    grid-template-columns: 1fr;
  }
  .match-row {
    grid-template-columns: 1fr;
  }
  .primitive-map table,
  .primitive-map tbody,
  .primitive-map tr,
  .primitive-map td {
    display: block;
    width: 100%;
    box-sizing: border-box;
  }
  .primitive-map thead {
    display: none;
  }
  .primitive-map tr {
    margin-bottom: 1rem;
    padding: 1rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    background-color: var(--bg-surface);
  }
  .article-body .primitive-map td {
    padding: 0;
    border: 0;
    overflow-wrap: normal;
    word-break: normal;
  }
  .primitive-map td:first-child {
    margin-bottom: 0.65rem;
    font-size: 1rem;
    line-height: 1.45;
  }
  .primitive-map td:nth-child(2) {
    display: inline-block;
    width: auto;
    color: var(--accent-gold);
    font-family: var(--font-mono);
    font-size: 0.78rem;
    font-weight: 700;
  }
  .primitive-map td:nth-child(3),
  .primitive-map td:nth-child(4) {
    margin-top: 0.85rem;
    font-size: 0.88rem;
    line-height: 1.55;
  }
  .primitive-map td:nth-child(3)::before,
  .primitive-map td:nth-child(4)::before {
    display: block;
    margin-bottom: 0.25rem;
    color: var(--text-dim);
    font-family: var(--font-sans);
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .primitive-map td:nth-child(3)::before {
    content: "Systems primitive";
  }
  .primitive-map td:nth-child(4)::before {
    content: "Operational guarantee";
  }
  .header-inner {
    padding: 0.7rem 0.85rem;
    align-items: flex-start;
  }
  .brand {
    gap: 0.35rem;
  }
  .brand-name {
    font-size: 1rem;
  }
  .brand-tagline {
    font-size: 0.78rem;
  }
  .header-link {
    display: none;
  }
  .header-cta, .theme-btn, .mobile-menu-btn {
    flex-shrink: 0;
  }
  .content-area {
    padding: 1.5rem 1rem;
  }
  .executive-brief {
    padding: 1.1rem 1rem;
    margin-bottom: 2rem;
  }
  .brief-grid {
    grid-template-columns: 1fr;
    gap: 0.85rem;
  }
  .proof-link-panel {
    flex-direction: column;
    align-items: flex-start;
    padding: 1.1rem 1rem;
  }
  .proof-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .article-header {
    margin-bottom: 2rem;
    padding-bottom: 1.5rem;
  }
  .article-title {
    font-size: clamp(1.65rem, 8vw, 2.2rem);
    line-height: 1.22;
  }
  .article-subtitle {
    font-size: 1.12rem;
  }
  .hero-title {
    font-size: clamp(1.85rem, 9vw, 2.5rem);
  }
  .hero-lead {
    font-size: 1.15rem;
  }
  .homepage-hero {
    padding: 2.5rem 0.5rem 2rem 0.5rem;
  }
  .article-body {
    font-size: 1.05rem;
    line-height: 1.7;
  }
  .article-body h2 {
    font-size: 1.45rem;
  }
  .article-body h3 {
    font-size: 1.2rem;
  }
  .article-body table {
    font-size: 0.82rem;
  }
  .article-body th, .article-body td {
    padding: 0.6rem 0.65rem;
  }
  .execution-case-body th:first-child, .execution-case-body td:first-child {
    min-width: 5.5rem;
  }
  .article-body pre {
    padding: 1rem;
    font-size: 0.78rem;
  }
  .article-body code {
    overflow-wrap: anywhere;
  }
  .article-pagination {
    flex-direction: column;
  }
  .pagination-link.next {
    text-align: left;
  }
  .cta-actions, .callout-actions, .hero-cta-group {
    flex-direction: column;
    align-items: stretch;
  }
  .btn-primary, .btn-secondary {
    text-align: center;
  }
  .article-footer-cta, .commercial-callout {
    padding: 1.5rem 1rem;
  }
  .article-footer-cta h3, .commercial-callout h2 {
    font-size: 1.65rem;
  }
  .footer-inner {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}

:root {
  --midnight: #07162c;
  --navy: #0b2545;
  --royal: #13315c;
  --teal: #14b8a6;
  --teal-light: #2dd4bf;
  --refusal: #e11d48;
  --font-display: 'Plus Jakarta Sans', var(--font-sans);
  --font-editorial: 'Instrument Serif', Georgia, serif;
}

.brand-name,
.brand-tagline,
.header-actions {
  white-space: nowrap;
}

.header-inner {
  max-width: 1280px;
}

.header-search {
  appearance: none;
  border: 0;
  background: transparent;
  cursor: pointer;
  font: inherit;
  padding: 0;
}

.candidate-ribbon {
  padding-top: 0.45rem;
  padding-bottom: 0.45rem;
}

.candidate-identity {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.72rem;
  letter-spacing: 0.04em;
}

.candidate-identity span {
  color: var(--text-dim);
  font-weight: 400;
  letter-spacing: 0;
}

.candidate-email {
  margin-left: 0.5rem;
  color: var(--text-dim) !important;
  font-weight: 500 !important;
}

.presentation-layout {
  display: block;
  max-width: none;
}

.presentation-layout .site-sidebar,
.presentation-layout .mobile-menu-btn {
  display: none;
}

.presentation-layout .content-area {
  display: block;
  padding: 0;
}

.presentation-wrapper {
  max-width: none;
}

.presentation-wrapper .article-body {
  max-width: 1280px;
  margin: 0 auto;
  padding: 2.5rem 2rem 0;
}

.presentation-wrapper > .executive-brief {
  max-width: 1216px;
  margin: 2rem auto;
}

.presentation-wrapper .article-body > section,
.presentation-wrapper .article-body > aside,
.presentation-wrapper .article-body > .proof-overview,
.presentation-wrapper .article-body > .articles-grid,
.presentation-wrapper .article-body > .commercial-callout {
  margin-left: auto;
  margin-right: auto;
}

.page-hero {
  position: relative;
  overflow: hidden;
  color: #f8fafc;
  background-image:
    radial-gradient(circle at 85% 12%, rgba(45, 212, 191, 0.16), transparent 30%),
    linear-gradient(rgba(255,255,255,0.026) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.026) 1px, transparent 1px),
    linear-gradient(135deg, var(--midnight), var(--royal) 58%, var(--midnight));
  background-size: auto, 48px 48px, 48px 48px, auto;
  border-bottom: 1px solid rgba(45, 212, 191, 0.2);
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(360px, 0.8fr);
  gap: 3rem;
  align-items: center;
  max-width: 1280px;
  margin: 0 auto;
  padding: 3.5rem 2rem;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1.15rem;
  padding: 0.35rem 0.7rem;
  color: var(--teal-light);
  background: rgba(20, 184, 166, 0.12);
  border: 1px solid rgba(45, 212, 191, 0.3);
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.075em;
  text-transform: uppercase;
}

.hero-eyebrow::before {
  content: '';
  width: 7px;
  height: 7px;
  flex: none;
  border-radius: 50%;
  background: var(--teal-light);
  box-shadow: 0 0 14px rgba(45, 212, 191, 0.75);
}

.hero-title-xl {
  max-width: 780px;
  margin-bottom: 1rem;
  color: #f8fafc;
  font-family: var(--font-display);
  font-size: clamp(2.8rem, 5.4vw, 4.7rem);
  font-weight: 800;
  letter-spacing: -0.055em;
  line-height: 1.04;
}

.hero-serif {
  display: block;
  color: var(--teal-light);
  font-family: var(--font-editorial);
  font-size: 1.12em;
  font-style: italic;
  font-weight: 400;
  letter-spacing: -0.035em;
}

.hero-summary {
  max-width: 680px;
  margin-bottom: 1.25rem;
  color: #cbd5e1;
  font-size: 1rem;
  line-height: 1.75;
}

.hero-summary strong {
  color: #f8fafc;
}

.hero-note {
  max-width: 680px;
  margin-top: 1rem;
  color: #94a3b8;
  font-size: 0.78rem;
  line-height: 1.65;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.4rem;
}

.hero-actions .btn-primary,
.hero-actions .btn-secondary,
.case-panel .btn-primary,
.case-panel .btn-secondary {
  border-radius: 10px;
  font-family: var(--font-display);
}

.hero-actions .btn-primary,
.page-hero .btn-primary {
  color: #062621;
  background: var(--teal-light);
  border-color: var(--teal-light);
  box-shadow: 0 8px 24px -8px rgba(45, 212, 191, 0.55);
}

.hero-actions .btn-primary:hover,
.page-hero .btn-primary:hover {
  background: #5eead4;
  transform: translateY(-2px);
}

.page-hero .btn-secondary {
  color: #e2e8f0;
  background: rgba(255,255,255,0.07);
  border-color: rgba(255,255,255,0.2);
}

.page-hero .btn-secondary:hover {
  background: rgba(255,255,255,0.13);
}

.hero-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.65rem;
  margin-top: 1.75rem;
  padding-top: 1.2rem;
  border-top: 1px solid rgba(255,255,255,0.14);
}

.hero-kpi {
  display: block;
  min-width: 0;
  padding: 0.75rem;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px;
}

.hero-kpi strong {
  display: block;
  color: #f8fafc;
  font-family: var(--font-display);
  font-size: 1.35rem;
  line-height: 1.2;
}

.hero-kpi span {
  display: block;
  margin-top: 0.25rem;
  color: #94a3b8;
  font-size: 0.65rem;
  line-height: 1.45;
}

.proof-console {
  position: relative;
  min-width: 0;
  padding: 1.25rem;
  background: rgba(3, 12, 27, 0.9);
  border: 1px solid rgba(45, 212, 191, 0.36);
  border-radius: 18px;
  box-shadow: 0 28px 65px -24px rgba(0,0,0,0.8), 0 0 48px -22px rgba(45, 212, 191, 0.42);
  color: #cbd5e1;
  font-family: var(--font-mono);
}

.console-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid rgba(255,255,255,0.12);
  font-size: 0.68rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.console-status {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--teal-light);
  font-weight: 700;
}

.console-status.refusal {
  color: #fb7185;
}

.console-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
}

.console-cell {
  display: block;
  min-width: 0;
  padding: 0.7rem;
  background: rgba(255,255,255,0.045);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 8px;
}

.console-cell.wide {
  grid-column: 1 / -1;
}

.console-label {
  display: block;
  margin-bottom: 0.3rem;
  color: #64748b;
  font-size: 0.6rem;
  letter-spacing: 0.07em;
  text-transform: uppercase;
}

.console-value {
  display: block;
  color: #e2e8f0;
  font-size: 0.72rem;
  line-height: 1.55;
  overflow-wrap: anywhere;
}

.console-value.teal {
  color: var(--teal-light);
}

.console-value.refusal {
  color: #fb7185;
  font-weight: 700;
}

.console-foot {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 0.85rem;
  color: #94a3b8;
  font-size: 0.62rem;
}

.home-hero .hero-grid {
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
  padding-block: 2.75rem 1.75rem;
}

.home-hero .hero-copy {
  max-width: 68rem;
}

.home-hero .hero-actions {
  margin: 0;
}

.hero-case-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.hero-case {
  display: flex;
  flex-direction: column;
  max-width: none;
}

.hero-case-refused {
  border-color: rgba(251, 113, 133, 0.42);
}

.hero-case h2 {
  margin: 0 0 0.55rem;
  color: #f8fafc;
  font-family: var(--font-display);
  font-size: clamp(1.45rem, 2.5vw, 2rem);
  line-height: 1.15;
}

.hero-case-description {
  margin: 0 0 0.9rem;
  font-family: var(--font-sans);
  font-size: 0.92rem;
  line-height: 1.6;
}

.hero-case .console-grid {
  margin: auto 0 0;
}

.hero-case .console-label {
  color: #a5b4c7;
}

.hero-case-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.25rem;
  margin: 1rem 0 0;
  font-family: var(--font-sans);
  font-size: 0.86rem;
}

.hero-case-links a {
  color: #f8fafc;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.hero-case-links a:hover,
.hero-case-links a:focus-visible {
  color: var(--teal-light);
}

@media (max-width: 760px) {
  .hero-case-pair {
    grid-template-columns: minmax(0, 1fr);
  }

  .home-hero .hero-grid {
    gap: 1rem;
    padding-block: 1.6rem 1.25rem;
  }

  .home-hero .hero-title-xl {
    font-size: clamp(2rem, 9vw, 3rem);
  }
}

.presentation-wrapper .article-body > .refusal-exhibit {
  padding: 2rem;
  color: #e2e8f0;
  background:
    radial-gradient(circle at 90% 0%, rgba(45, 212, 191, 0.09), transparent 28%),
    var(--midnight);
  border: 1px solid rgba(45, 212, 191, 0.2);
}

.presentation-wrapper .article-body > .refusal-exhibit .proof-subtitle {
  color: #94a3b8;
}

.presentation-wrapper .article-body > .refusal-exhibit > h2 {
  color: #f8fafc;
  font-family: var(--font-display);
}

.case-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.65rem;
  margin: 1.5rem 0;
}

.case-tab {
  padding: 0.8rem;
  color: #94a3b8;
  background: rgba(255,255,255,0.045);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 9px;
  cursor: pointer;
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 700;
  text-align: left;
  transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
}

.case-tab:hover {
  transform: translateY(-2px);
  border-color: rgba(45, 212, 191, 0.45);
}

.case-tab.active,
.case-tab[aria-selected="true"] {
  color: var(--teal-light);
  background: rgba(20, 184, 166, 0.12);
  border-color: var(--teal);
}

.case-panel {
  padding: 1.25rem;
  background: rgba(3, 12, 27, 0.72);
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 12px;
}

.case-panel[hidden] {
  display: none;
}

.case-panel h3 {
  margin-bottom: 0.8rem;
  color: #f8fafc;
  font-family: var(--font-display);
}

.case-panel p,
.case-panel li {
  color: #94a3b8;
}

.case-panel code {
  color: #e2e8f0;
  background: rgba(255,255,255,0.07);
}

.case-panel a {
  color: var(--teal-light);
}

.case-meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.65rem;
  margin: 1rem 0;
}

.case-meta > div {
  padding: 0.7rem;
  background: rgba(255,255,255,0.045);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 8px;
}

.case-meta dt {
  color: #64748b;
  font-size: 0.62rem;
  text-transform: uppercase;
}

.case-meta dd {
  margin: 0.25rem 0 0;
  color: #e2e8f0;
  font-size: 0.75rem;
}

.digest-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 0.75rem 0;
  padding: 0.75rem;
  background: #030c1b;
  border: 1px solid rgba(45, 212, 191, 0.18);
  border-radius: 8px;
}

.digest-box code {
  color: var(--teal-light);
  font-size: 0.67rem;
  overflow-wrap: anywhere;
}

.copy-btn {
  flex: none;
  padding: 0.35rem 0.55rem;
  color: var(--teal-light);
  background: rgba(20, 184, 166, 0.1);
  border: 1px solid rgba(45, 212, 191, 0.25);
  border-radius: 6px;
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
}

.copy-btn.copied {
  color: #062621;
  background: var(--teal-light);
}

.tier-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 1.5rem 0;
}

.tier-card {
  position: relative;
  padding: 1rem;
  background: linear-gradient(145deg, var(--midnight), var(--royal));
  border: 1px solid rgba(45, 212, 191, 0.24);
  border-radius: 12px;
  color: #e2e8f0;
  overflow: hidden;
}

.tier-card span {
  display: block;
  margin-bottom: 0.4rem;
  color: var(--teal-light);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.08em;
}

.tier-card strong {
  display: block;
  margin-bottom: 0.4rem;
  font-family: var(--font-display);
  font-size: 0.88rem;
}

.tier-card p {
  color: #94a3b8;
  font-size: 0.72rem;
  line-height: 1.55;
}

.lease-scene {
  display: grid;
  grid-template-columns: 1fr auto 1fr auto 1fr;
  gap: 0.75rem;
  align-items: center;
  margin: 1.5rem 0;
}

.lease-node {
  padding: 1rem;
  text-align: center;
  background: var(--midnight);
  border: 1px solid rgba(45, 212, 191, 0.22);
  border-radius: 10px;
  color: #e2e8f0;
}

.lease-node strong,
.lease-node span {
  display: block;
}

.lease-node strong {
  color: var(--teal-light);
  font-family: var(--font-display);
}

.lease-node span {
  margin-top: 0.35rem;
  color: #94a3b8;
  font-size: 0.7rem;
}

.lease-arrow {
  color: var(--teal);
  font-family: var(--font-mono);
  font-size: 1.2rem;
}

.domain-visual {
  padding: 1.25rem;
  background: rgba(3, 12, 27, 0.82);
  border: 1px solid rgba(45, 212, 191, 0.3);
  border-radius: 18px;
  box-shadow: 0 28px 65px -24px rgba(0,0,0,0.8);
}

.domain-columns {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.75rem;
  align-items: center;
}

.domain-card {
  min-width: 0;
  padding: 0.85rem;
  border: 1px solid rgba(255,255,255,0.12);
  border-radius: 10px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.domain-card.highlight {
  border-color: var(--teal);
  box-shadow: 0 0 24px -10px rgba(45, 212, 191, 0.5);
}

.domain-card h3 {
  margin-bottom: 0.75rem;
  color: var(--teal-light);
  font-family: var(--font-display);
  font-size: 0.75rem;
}

.domain-node {
  margin: 0.45rem 0;
  padding: 0.5rem;
  color: #cbd5e1;
  background: rgba(255,255,255,0.05);
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  line-height: 1.45;
}

.domain-arrow {
  color: var(--teal-light);
  font-family: var(--font-mono);
  font-size: 1.1rem;
}

.domain-controls {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 0.85rem;
}

.domain-controls button {
  padding: 0.4rem 0.6rem;
  color: #94a3b8;
  background: transparent;
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.62rem;
}

.domain-controls button.active {
  color: var(--teal-light);
  border-color: var(--teal);
}

.quick-dock {
  position: fixed;
  left: 50%;
  bottom: 1rem;
  z-index: 850;
  display: flex;
  gap: 0.25rem;
  padding: 0.35rem;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 10px);
  background: rgba(11, 37, 69, 0.94);
  border: 1px solid rgba(45, 212, 191, 0.28);
  border-radius: 12px;
  box-shadow: 0 14px 35px -10px rgba(0,0,0,0.45);
  backdrop-filter: blur(10px);
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.quick-dock.visible {
  opacity: 1;
  pointer-events: auto;
  transform: translate(-50%, 0);
}

.refusal-exhibit .proof-kicker {
  color: var(--teal-light);
}

.quick-dock a {
  padding: 0.5rem 0.85rem;
  color: #e2e8f0;
  border-radius: 8px;
  font-size: 0.7rem;
  font-weight: 700;
  text-decoration: none;
}

.quick-dock a:hover {
  color: var(--teal-light);
  background: rgba(45, 212, 191, 0.1);
}

.quick-search {
  width: min(680px, calc(100vw - 2rem));
  max-height: min(760px, calc(100vh - 3rem));
  margin: auto;
  padding: 1.25rem;
  color: var(--text-main);
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  box-shadow: 0 30px 80px -20px rgba(0,0,0,0.4);
}

.quick-search::backdrop {
  background: rgba(3, 12, 27, 0.72);
  backdrop-filter: blur(4px);
}

.quick-search-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.85rem;
}

.quick-search-head label {
  font-family: var(--font-display);
  font-weight: 700;
}

.quick-search-head button {
  padding: 0.35rem 0.55rem;
  color: var(--text-muted);
  background: var(--bg-sidebar);
  border: 1px solid var(--border);
  border-radius: 6px;
  cursor: pointer;
}

#quickSearchInput {
  width: 100%;
  padding: 0.75rem 0.85rem;
  color: var(--text-main);
  background: var(--bg);
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  font: inherit;
}

.quick-search-results {
  display: grid;
  gap: 0.4rem;
  max-height: 480px;
  margin-top: 0.85rem;
  overflow-y: auto;
}

.quick-search-results a {
  padding: 0.7rem;
  border: 1px solid transparent;
  border-radius: 8px;
  text-decoration: none;
}

.quick-search-results a:hover,
.quick-search-results a:focus {
  background: var(--bg-sidebar);
  border-color: var(--border);
}

.quick-search-results strong,
.quick-search-results span {
  display: block;
}

.quick-search-results strong {
  color: var(--text-main);
  font-size: 0.82rem;
}

.quick-search-results span {
  margin-top: 0.2rem;
  color: var(--text-dim);
  font-size: 0.68rem;
}

.quick-search-results a[hidden] {
  display: none;
}

.reveal {
  transition: opacity 0.45s ease, transform 0.45s ease;
}

.reveal-pending {
  opacity: 1;
  transform: none;
}

.presentation-wrapper .article-body > section,
.presentation-wrapper .article-body > aside,
.presentation-wrapper .article-body > .proof-overview,
.presentation-wrapper .article-body > .commercial-callout,
.presentation-wrapper .article-footer-cta {
  box-shadow: 0 12px 32px -22px rgba(11, 37, 69, 0.18);
}

.presentation-wrapper .article-footer-cta {
  max-width: 1216px;
  margin: 2.5rem auto 5rem;
}

@media (max-width: 1100px) {
  .brand-tagline {
    display: none;
  }
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
  .proof-console,
  .domain-visual {
    max-width: 720px;
  }
  .case-tabs,
  .tier-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .candidate-identity span,
  .candidate-email {
    display: none;
  }
  .candidate-links {
    flex-wrap: nowrap;
    max-width: 100%;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .candidate-links a {
    flex: none;
  }
  .header-cta {
    max-width: 140px;
    white-space: normal;
    line-height: 1.2;
  }
  .presentation-wrapper .article-body {
    padding: 1.5rem 1rem 0;
  }
  .hero-grid {
    padding: 2.25rem 1rem;
  }
  .hero-title-xl {
    font-size: clamp(2.45rem, 14vw, 3.5rem);
  }
  .hero-summary {
    font-size: 0.92rem;
  }
  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }
  .hero-kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .proof-console,
  .domain-visual {
    padding: 0.85rem;
    border-radius: 12px;
  }
  .console-grid,
  .case-meta {
    grid-template-columns: 1fr 1fr;
  }
  .case-tabs,
  .tier-grid {
    grid-template-columns: 1fr 1fr;
  }
  .case-tab {
    font-size: 0.65rem;
  }
  .home-hero .hero-grid {
  grid-template-columns: minmax(0, 1fr);
  gap: 1.5rem;
  padding-block: 2.75rem 1.75rem;
}

.home-hero .hero-copy {
  max-width: 68rem;
}

.home-hero .hero-actions {
  margin: 0;
}

.hero-case-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.hero-case {
  display: flex;
  flex-direction: column;
  max-width: none;
}

.hero-case-refused {
  border-color: rgba(251, 113, 133, 0.42);
}

.hero-case h2 {
  margin: 0 0 0.55rem;
  color: #f8fafc;
  font-family: var(--font-display);
  font-size: clamp(1.45rem, 2.5vw, 2rem);
  line-height: 1.15;
}

.hero-case-description {
  margin: 0 0 0.9rem;
  font-family: var(--font-sans);
  font-size: 0.92rem;
  line-height: 1.6;
}

.hero-case .console-grid {
  margin: auto 0 0;
}

.hero-case .console-label {
  color: #a5b4c7;
}

.hero-case-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.25rem;
  margin: 1rem 0 0;
  font-family: var(--font-sans);
  font-size: 0.86rem;
}

.hero-case-links a {
  color: #f8fafc;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.hero-case-links a:hover,
.hero-case-links a:focus-visible {
  color: var(--teal-light);
}

@media (max-width: 760px) {
  .hero-case-pair {
    grid-template-columns: minmax(0, 1fr);
  }

  .home-hero .hero-grid {
    gap: 1rem;
    padding-block: 1.6rem 1.25rem;
  }

  .home-hero .hero-title-xl {
    font-size: clamp(2rem, 9vw, 3rem);
  }
}

.presentation-wrapper .article-body > .refusal-exhibit {
    padding: 1rem;
  }
  .digest-box {
    align-items: flex-start;
    flex-direction: column;
  }
  .lease-scene {
    grid-template-columns: 1fr;
  }
  .lease-arrow {
    transform: rotate(90deg);
    text-align: center;
  }
  .domain-columns {
    grid-template-columns: 1fr;
  }
  .domain-arrow {
    transform: rotate(90deg);
    text-align: center;
  }
  .quick-dock {
    bottom: 0.65rem;
  }
  .quick-dock a {
    padding: 0.5rem 0.7rem;
  }
  .presentation-wrapper .article-footer-cta {
    margin: 1.5rem 1rem 4.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .reveal,
  .reveal-pending {
    opacity: 1;
    transform: none;
    transition: none;
  }
}

/* Compact Layout Styles */
.compact-ai-header {
  padding: 0.55rem 1.25rem;
  border-bottom: 1px solid var(--border);
  background: var(--bg-surface);
  font-family: var(--font-sans);
  font-size: 0.82rem;
}

.compact-ai-nav {
  max-width: 1120px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.75rem;
}

.compact-ai-nav a {
  color: var(--accent-blue);
  text-decoration: none;
}

.compact-ai-nav a:hover {
  text-decoration: underline;
}

.compact-article-header {
  margin-bottom: 1.25rem;
  padding-bottom: 0.85rem;
}

.compact-ai-footer {
  padding: 1rem 1.25rem;
  font-size: 0.82rem;
  text-align: center;
}

.fast-path-panel {
  margin-bottom: 1.5rem;
  border-left: 4px solid var(--accent-gold);
}

.fast-path-list,
.compact-series-directory {
  margin: 0.75rem 0 0 1.15rem;
  display: grid;
  gap: 0.45rem;
}

.fast-path-list li,
.compact-series-directory li {
  line-height: 1.5;
  font-size: 0.9rem;
}

.part-compact-nav {
  padding: 0.75rem 1rem;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.86rem;
  line-height: 1.5;
}

.purpose-col,
.card-title,
.card-brief,
.card-sections,
.card-links {
  display: block;
}

ul.articles-grid {
  list-style: none;
  padding: 0;
  margin-left: 0;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
}

li.article-card {
  gap: 0.55rem;
}

li.article-card .card-title {
  margin-bottom: 0.25rem;
  flex-grow: 0;
}

li.article-card .card-title a {
  color: var(--text-main);
  text-decoration: none;
}

li.article-card .card-title a:hover {
  text-decoration: underline;
}

.card-brief,
.card-sections {
  font-size: 0.83rem;
  line-height: 1.48;
  color: var(--text-muted);
}

.card-links {
  margin-top: auto;
  padding-top: 0.5rem;
  border-top: 1px solid var(--border);
  font-size: 0.78rem;
  line-height: 1.45;
  color: var(--text-muted);
}

.career-inline-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0.9rem 0 1.25rem;
}

.career-row {
  display: block;
  padding: 0.85rem 1rem;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.86rem;
  line-height: 1.5;
  color: var(--text-muted);
}

.tier-card .tier-tag {
  display: block;
  margin-bottom: 0.4rem;
  color: var(--teal-light);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.08em;
}

.tier-card .tier-desc {
  display: block;
  color: #cbd5e1;
  font-family: var(--font-sans);
  font-size: 0.78rem;
  line-height: 1.45;
  letter-spacing: normal;
  margin-top: 0.25rem;
  margin-bottom: 0;
}

.case-panel .console-top {
  display: flex;
  margin-bottom: 0.5rem;
}

footer.site-footer p.footer-inner {
  margin: 0 auto;
}

footer.site-footer .footer-series-nav {
  flex-basis: 100%;
  margin: 0.75rem 0 0;
  padding: 0.75rem 0 0;
}

#series-index h2,
#research-programme h2,
#formal-confinement h2,
#career-snapshot h2,
#purpose h2 {
  font-family: var(--font-serif);
  font-size: 1.35rem;
  line-height: 1.35;
  margin-bottom: 0.75rem;
}

/* Dark exhibits retain their own foregrounds in both themes. */
.presentation-wrapper .article-body .refusal-exhibit strong,
.presentation-wrapper .article-body .tier-card strong { color: #f8fafc; }
.presentation-wrapper .article-body .refusal-exhibit .conformance-strip { color: #e2e8f0; }
.presentation-wrapper .article-body .refusal-exhibit a:not(.btn-primary) { color: #5eead4; }
.presentation-wrapper .article-body .refusal-exhibit .btn-secondary { color: #f8fafc; }
.header-inner { min-width: 0; gap: 1rem; }
.header-actions { flex-wrap: wrap; gap: .35rem; white-space: normal; justify-content: flex-end; }
@media (max-width: 767px) { .career-inline-grid { grid-template-columns: 1fr; } }

/* ==========================================================================
   Shared S-Tier Interior Publication Design System (Phase One — §10 Reference)
   Scoped cleanly under html.pub-root / body.pub-article so homepage and
   non-migrated subpages remain 100% isolated until Phase Two+ rollout.
   ========================================================================== */
html.pub-root {
  scroll-behavior: smooth;
  overflow-x: clip;
  --pub-display: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --pub-serif: 'Newsreader', 'Instrument Serif', Georgia, serif;
  --pub-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --pub-mono: 'JetBrains Mono', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace;
}

/* Light Paper Palette (Warm editorial reading surface) */
html.pub-root[data-theme="light"] {
  color-scheme: light;
  --pub-bg: #f8f7f3;
  --pub-surface: #ffffff;
  --pub-surface-soft: #f2efe9;
  --pub-surface-elev: #ebe7de;
  --pub-code-bg: #111827;
  --pub-code-ink: #f1f5f9;
  --pub-ink: #0f172a;
  --pub-ink-body: #1f2937;
  --pub-ink-soft: #334155;
  --pub-ink-meta: #475569;
  --pub-border: rgba(15, 23, 42, 0.12);
  --pub-border-strong: rgba(15, 23, 42, 0.22);
  --pub-header-bg: rgba(248, 247, 243, 0.92);
  --pub-accent: #065f46;
  --pub-accent-bg: rgba(6, 95, 70, 0.08);
  --pub-accent-border: rgba(6, 95, 70, 0.28);
  --pub-blue: #1e3a8a;
  --pub-blue-bg: rgba(30, 58, 138, 0.07);
  --pub-blue-border: rgba(30, 58, 138, 0.26);
  --pub-amber: #92400e;
  --pub-amber-bg: rgba(180, 83, 9, 0.08);
  --pub-amber-border: rgba(180, 83, 9, 0.34);
  --pub-red: #991b1b;
  --pub-red-bg: rgba(185, 28, 28, 0.07);
  --pub-red-border: rgba(185, 28, 28, 0.30);
  --pub-gold: #8a5a18;
  --pub-gold-bg: #f6f2ea;
  --pub-gold-border: rgba(138, 90, 24, 0.35);
  --pub-grid: rgba(15, 23, 42, 0.03);
  --pub-shadow: 0 18px 42px -22px rgba(15, 23, 42, 0.16);
}

/* Dark Oxide Palette (Authoritative research-journal surface — matches homepage) */
html.pub-root[data-theme="dark"] {
  color-scheme: dark;
  --pub-bg: #06090f;
  --pub-surface: #0b111c;
  --pub-surface-soft: #0e1624;
  --pub-surface-elev: #121c2e;
  --pub-code-bg: #05080d;
  --pub-code-ink: #e2e8f0;
  --pub-ink: #f8fafc;
  --pub-ink-body: #dce4ee;
  --pub-ink-soft: #c5d1e0;
  --pub-ink-meta: #9cb0c6;
  --pub-border: rgba(148, 163, 184, 0.14);
  --pub-border-strong: rgba(148, 163, 184, 0.26);
  --pub-header-bg: rgba(6, 9, 15, 0.94);
  --pub-accent: #34d399;
  --pub-accent-bg: rgba(52, 211, 153, 0.10);
  --pub-accent-border: rgba(52, 211, 153, 0.34);
  --pub-blue: #93c5fd;
  --pub-blue-bg: rgba(96, 165, 250, 0.10);
  --pub-blue-border: rgba(96, 165, 250, 0.32);
  --pub-amber: #fbbf24;
  --pub-amber-bg: rgba(245, 158, 11, 0.10);
  --pub-amber-border: rgba(245, 158, 11, 0.34);
  --pub-red: #fca5a5;
  --pub-red-bg: rgba(239, 68, 68, 0.10);
  --pub-red-border: rgba(239, 68, 68, 0.36);
  --pub-gold: #d9b67a;
  --pub-gold-bg: #0d1118;
  --pub-gold-border: rgba(217, 182, 122, 0.34);
  --pub-grid: rgba(148, 163, 184, 0.035);
  --pub-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 24px 60px -28px rgba(0, 0, 0, 0.78);
}

body.pub-article {
  background-color: var(--pub-bg);
  background-image: linear-gradient(to right, var(--pub-grid) 1px, transparent 1px),
                    linear-gradient(to bottom, var(--pub-grid) 1px, transparent 1px);
  background-size: 64px 64px;
  color: var(--pub-ink);
  font-family: var(--pub-sans);
  overflow-x: clip;
  margin: 0;
}

body.pub-article :focus-visible {
  outline: 2px solid var(--pub-accent);
  outline-offset: 2px;
}

.pub-skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  z-index: 9999;
  background: var(--pub-surface-elev);
  color: var(--pub-ink);
  padding: 0.65rem 1rem;
  border: 1px solid var(--pub-accent-border);
  text-decoration: none;
  font-size: 0.875rem;
}
.pub-skip-link:focus { left: 1rem; top: 1rem; }

/* Unified Sticky Header */
.pub-header {
  position: sticky;
  top: 0;
  z-index: 300;
  background: var(--pub-header-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--pub-border);
}
.pub-header-inner {
  max-width: 1560px;
  margin: 0 auto;
  min-height: 60px;
  padding: 0.45rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
}
.pub-brand {
  display: flex;
  flex-direction: column;
  gap: 0.06rem;
  text-decoration: none;
  color: var(--pub-ink);
  flex-shrink: 0;
}
.pub-brand-row { display: inline-flex; align-items: center; gap: 0.5rem; }
.pub-led { width: 8px; height: 8px; border-radius: 50%; background: var(--pub-accent); flex-shrink: 0; }
.pub-brand strong { font-family: var(--pub-display); font-size: 0.88rem; font-weight: 800; letter-spacing: 0.1em; white-space: nowrap; }
.pub-brand-sub { font-size: 0.72rem; color: var(--pub-ink-meta); white-space: nowrap; }

.pub-mobile-crumb {
  display: none;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--pub-accent);
  background: var(--pub-accent-bg);
  border: 1px solid var(--pub-accent-border);
  border-radius: 999px;
  padding: 0.16rem 0.55rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 165px;
}

.pub-desktop-nav {
  display: flex;
  align-items: center;
  gap: 0.15rem;
  margin-left: 0.5rem;
}
.pub-nav-link,
.pub-nav-trigger {
  list-style: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.4rem 0.65rem;
  border-radius: 6px;
  font-size: 0.83rem;
  font-weight: 500;
  color: var(--pub-ink-soft);
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.15s ease, background 0.15s ease;
}
.pub-nav-trigger::-webkit-details-marker { display: none; }
.pub-nav-link:hover,
.pub-nav-trigger:hover,
.pub-nav-menu[open] .pub-nav-trigger {
  color: var(--pub-ink);
  background: var(--pub-surface-soft);
}
.pub-nav-link.is-current,
.pub-nav-trigger.is-current {
  color: var(--pub-accent);
}
.pub-caret { font-size: 0.68rem; opacity: 0.7; }

.pub-nav-menu { position: relative; }
.pub-menu-panel {
  position: absolute;
  top: calc(100% + 0.45rem);
  left: 0;
  min-width: 280px;
  background: var(--pub-surface);
  border: 1px solid var(--pub-border-strong);
  border-radius: 10px;
  box-shadow: var(--pub-shadow);
  padding: 0.6rem;
  z-index: 400;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.pub-menu-panel-wide {
  min-width: 580px;
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 0.75rem;
  padding: 0.85rem;
}
.pub-menu-group { display: flex; flex-direction: column; gap: 0.15rem; }
.pub-menu-heading {
  font-family: var(--pub-mono);
  font-size: 0.66rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--pub-ink-meta);
  padding: 0.25rem 0.5rem 0.4rem;
}
.pub-menu-panel a {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding: 0.45rem 0.55rem;
  border-radius: 6px;
  text-decoration: none;
  color: var(--pub-ink-soft);
  transition: background 0.12s ease, color 0.12s ease;
}
.pub-menu-panel a:hover,
.pub-menu-panel a.is-active {
  background: var(--pub-surface-soft);
  color: var(--pub-ink);
}
.pub-menu-panel a.is-active { color: var(--pub-accent); }
.pub-menu-panel a strong { font-size: 0.82rem; font-weight: 600; color: inherit; }
.pub-menu-panel a span { font-size: 0.73rem; color: var(--pub-ink-meta); }
.pub-menu-series-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.15rem;
}
.pub-menu-series-grid a {
  flex-direction: row;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.78rem;
  padding: 0.36rem 0.5rem;
}
.pub-menu-series-grid a span:last-child { font-size: 0.78rem; color: inherit; }
.pub-menu-num {
  font-family: var(--pub-mono);
  font-size: 0.7rem;
  color: var(--pub-ink-meta);
  min-width: 1.2rem;
}

.pub-header-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
}
.pub-search-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 34px;
  padding: 0 0.7rem;
  border-radius: 7px;
  border: 1px solid var(--pub-border-strong);
  background: var(--pub-surface-soft);
  color: var(--pub-ink-soft);
  font-family: var(--pub-sans);
  font-size: 0.8rem;
  cursor: pointer;
}
.pub-search-btn:hover { color: var(--pub-ink); border-color: var(--pub-accent-border); }
.pub-search-btn kbd {
  font-family: var(--pub-mono);
  font-size: 0.68rem;
  padding: 0.05rem 0.32rem;
  border-radius: 4px;
  border: 1px solid var(--pub-border);
  background: var(--pub-bg);
  color: var(--pub-ink-meta);
}
.pub-header-cta {
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 0.85rem;
  border-radius: 7px;
  border: 1px solid var(--pub-accent-border);
  background: var(--pub-accent-bg);
  color: var(--pub-accent);
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}
.pub-header-cta:hover { background: rgba(52, 211, 153, 0.16); }
html.pub-root[data-theme="light"] .pub-header-cta:hover { background: rgba(6, 95, 70, 0.14); }
.pub-theme-btn {
  height: 34px;
  width: 34px;
  border-radius: 7px;
  border: 1px solid var(--pub-border-strong);
  background: var(--pub-surface-soft);
  color: var(--pub-ink-soft);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9rem;
}
html.pub-root[data-theme="dark"] .pub-theme-moon { display: none; }
html.pub-root[data-theme="light"] .pub-theme-sun { display: none; }
.pub-mobile-menu-btn {
  display: none;
  height: 34px;
  width: 34px;
  border-radius: 7px;
  border: 1px solid var(--pub-border-strong);
  background: var(--pub-surface-soft);
  color: var(--pub-ink);
  font-size: 1rem;
  cursor: pointer;
  align-items: center;
  justify-content: center;
}

.pub-progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  pointer-events: none;
}
.pub-progress-fill {
  height: 100%;
  width: 0%;
  background: var(--pub-accent);
  transition: width 0.08s linear;
}

/* 3-Column Publication Shell */
.pub-shell {
  max-width: 1560px;
  margin: 0 auto;
  padding: 0 1.5rem 4rem;
  display: grid;
  grid-template-columns: 232px minmax(0, 1fr) 244px;
  gap: 2.5rem;
  align-items: start;
}

/* Left Series Rail */
.pub-left-rail {
  position: sticky;
  top: 76px;
  max-height: calc(100vh - 96px);
  overflow-y: auto;
  padding: 1.75rem 0.5rem 2rem 0;
  border-right: 1px solid var(--pub-border);
  scrollbar-width: none;
}
.pub-left-rail::-webkit-scrollbar { width: 0; height: 0; }
.pub-left-rail:hover { scrollbar-width: thin; }
.pub-rail-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem; }
.pub-rail-close { display: none; background: transparent; border: 0; color: var(--pub-ink-meta); font-size: 1.5rem; line-height: 1; cursor: pointer; }
.pub-rail-eyebrow {
  display: block;
  font-family: var(--pub-mono);
  font-size: 0.67rem;
  font-weight: 500;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--pub-ink-meta);
  margin-bottom: 0.55rem;
}
.pub-series-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.12rem; }
.pub-series-link {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 0.58rem;
  padding: 0.36rem 0.65rem 0.36rem 0.65rem;
  border-radius: 6px;
  text-decoration: none;
  color: var(--pub-ink-soft);
  font-size: 0.81rem;
  line-height: 1.35;
  transition: color 0.12s ease, background 0.12s ease;
}
.pub-series-overview { margin-bottom: 0.25rem; }
.pub-series-link:hover { color: var(--pub-ink); background: var(--pub-surface-soft); }
.pub-series-link.is-active {
  color: var(--pub-accent);
  background: var(--pub-accent-bg);
  font-weight: 600;
}
.pub-series-link.is-active::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.32rem;
  bottom: 0.32rem;
  width: 2.5px;
  border-radius: 2px;
  background: var(--pub-accent);
}
.pub-series-num {
  font-family: var(--pub-mono);
  font-size: 0.7rem;
  color: var(--pub-ink-meta);
  min-width: 1.15rem;
  flex-shrink: 0;
}
.pub-series-link.is-active .pub-series-num { color: var(--pub-accent); }
.pub-rail-divider { height: 1px; background: var(--pub-border); margin: 1.1rem 0; }
.pub-rail-secondary { display: flex; flex-direction: column; gap: 0.15rem; }
.pub-secondary-link {
  display: block;
  padding: 0.3rem 0.65rem;
  border-radius: 6px;
  text-decoration: none;
  color: var(--pub-ink-meta);
  font-size: 0.8rem;
}
.pub-secondary-link:hover { color: var(--pub-ink); background: var(--pub-surface-soft); }
.pub-rail-mobile-extra { display: none; }
.pub-rail-backdrop { display: none; }

/* Right Contextual Rail */
.pub-right-rail {
  position: sticky;
  top: 76px;
  max-height: calc(100vh - 96px);
  overflow-y: auto;
  padding: 1.75rem 0 2rem 0.5rem;
  scrollbar-width: none;
}
.pub-right-rail::-webkit-scrollbar { width: 0; height: 0; }
.pub-toc-nav ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.08rem; border-left: 1px solid var(--pub-border); }
.pub-toc-link {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 0.42rem;
  padding: 0.28rem 0.25rem 0.28rem 0.85rem;
  font-size: 0.78rem;
  line-height: 1.38;
  color: var(--pub-ink-meta);
  text-decoration: none;
  transition: color 0.12s ease;
}
.pub-toc-link::before {
  content: "";
  position: absolute;
  left: -1px;
  top: 0.22rem;
  bottom: 0.22rem;
  width: 2px;
  background: transparent;
  transition: background 0.15s ease;
}
.pub-toc-link:hover { color: var(--pub-ink); }
.pub-toc-link.is-active { color: var(--pub-accent); font-weight: 600; }
.pub-toc-link.is-active::before { background: var(--pub-accent); }
.pub-toc-num { font-family: var(--pub-mono); font-size: 0.68rem; color: var(--pub-ink-meta); min-width: 1.15rem; }
.pub-toc-link.is-active .pub-toc-num { color: var(--pub-accent); }
.pub-context-links { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0.35rem; }
.pub-context-links a,
.pub-back-top {
  font-size: 0.78rem;
  color: var(--pub-ink-soft);
  text-decoration: none;
}
.pub-context-links a:hover,
.pub-back-top:hover { color: var(--pub-accent); text-decoration: underline; text-underline-offset: 0.2em; }

/* Central Reading Column + Wide Exhibit Breakout */
.pub-main { min-width: 0; padding-top: 2.25rem; }
.pub-article-wrap { width: 100%; max-width: 980px; margin: 0 auto; }
.pub-article-hero,
.pub-section,
.pub-exhibit-hypothetical,
.pub-claim-card,
.pub-related,
.pub-author-card,
.pub-resources {
  max-width: 760px;
  margin-left: auto;
  margin-right: auto;
}
.pub-wide-exhibit {
  width: 100%;
  max-width: 980px;
  margin: 2.75rem auto;
}

/* Compact On-This-Page (hidden on wide desktop where right rail is visible) */
.pub-compact-toc {
  display: none;
  margin-top: 1.25rem;
  border: 1px solid var(--pub-border);
  border-radius: 8px;
  background: var(--pub-surface);
}
.pub-compact-toc summary {
  cursor: pointer;
  padding: 0.6rem 0.9rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--pub-ink);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.pub-compact-toc-meta { font-weight: 400; font-size: 0.75rem; color: var(--pub-ink-meta); }
.pub-compact-toc nav { padding: 0 0.9rem 0.8rem; border-top: 1px solid var(--pub-border); }
.pub-compact-toc ol { list-style: none; margin: 0.5rem 0 0; padding: 0; columns: 2; gap: 1rem; }
.pub-compact-toc li { margin-bottom: 0.3rem; break-inside: avoid; }
.pub-compact-toc a { font-size: 0.8rem; color: var(--pub-ink-soft); text-decoration: none; }
.pub-compact-toc a:hover { color: var(--pub-accent); }

/* §10 Hero — Tight, Confident, Incident-First */
.pub-article-hero {
  padding-bottom: 1.65rem;
  margin-bottom: 1.85rem;
  border-bottom: 1px solid var(--pub-border);
}
.pub-hero-eyebrow-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 0.85rem;
}
.pub-hero-eyebrow {
  font-family: var(--pub-mono);
  font-size: 0.73rem;
  font-weight: 500;
  letter-spacing: 0.11em;
  color: var(--pub-accent);
}
.pub-hero-case-id {
  font-family: var(--pub-mono);
  font-size: 0.71rem;
  letter-spacing: 0.08em;
  color: var(--pub-ink-meta);
}
.pub-article-title {
  font-family: var(--pub-display);
  font-size: clamp(2.4rem, 4.4vw, 3.85rem);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.03em;
  color: var(--pub-ink);
  margin: 0 0 0.8rem;
}
.pub-title-accent { color: var(--pub-accent); }
.pub-article-subtitle {
  font-family: var(--pub-serif);
  font-size: clamp(1.18rem, 1.8vw, 1.38rem);
  line-height: 1.42;
  color: var(--pub-ink-soft);
  margin: 0 0 1rem;
  max-width: 64ch;
}
.pub-byline-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.55rem;
  font-size: 0.86rem;
  color: var(--pub-ink-soft);
  margin-bottom: 0.6rem;
}
.pub-byline-row strong { color: var(--pub-ink); font-weight: 600; }
.pub-dot-sep { color: var(--pub-ink-meta); }
.pub-hero-scope {
  font-family: var(--pub-serif);
  font-style: italic;
  font-size: 1rem;
  color: var(--pub-ink-soft);
  margin: 0 0 0.45rem;
}
.pub-hero-status {
  font-size: 0.8rem;
  color: var(--pub-ink-meta);
  margin: 0 0 1rem;
  letter-spacing: 0.01em;
}
.pub-hero-utility {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.25rem;
  font-size: 0.84rem;
  margin-bottom: 0.9rem;
}
.pub-hero-utility a {
  color: var(--pub-ink-soft);
  text-decoration: none;
  border-bottom: 1px solid var(--pub-border-strong);
  padding-bottom: 0.1rem;
}
.pub-hero-utility a:hover { color: var(--pub-accent); border-color: var(--pub-accent); }
.pub-hero-utility a.pub-utility-primary {
  color: var(--pub-accent);
  font-weight: 600;
  border-color: var(--pub-accent-border);
}

.pub-at-a-glance {
  margin-top: 0.65rem;
  border-top: 1px solid var(--pub-border);
  border-bottom: 1px solid var(--pub-border);
  background: transparent;
}
.pub-at-a-glance summary {
  cursor: pointer;
  padding: 0.55rem 0;
  font-family: var(--pub-mono);
  font-size: 0.74rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--pub-ink-meta);
}
.pub-at-a-glance summary:hover { color: var(--pub-accent); }
.pub-glance-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.9rem 1.5rem;
  padding: 0.4rem 0 1rem;
  margin: 0;
}
.pub-glance-grid dt {
  font-family: var(--pub-mono);
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--pub-ink-meta);
  margin-bottom: 0.25rem;
}
.pub-glance-grid dd {
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.5;
  color: var(--pub-ink-soft);
}
.pub-glance-grid a { color: var(--pub-accent); text-decoration: none; }

/* Long-Form Technical Reading Typography */
.pub-article-body {
  font-family: var(--pub-sans);
  font-size: 1.09rem; /* ~17.5px-18px depending on root */
  line-height: 1.72;
  color: var(--pub-ink-body);
}
@media (min-width: 1400px) {
  .pub-article-body { font-size: 1.125rem; line-height: 1.72; }
}
.pub-section {
  margin-top: 3.1rem;
  scroll-margin-top: 84px;
  position: relative;
}
.pub-section.pub-opening { margin-top: 0; }
.pub-section p { margin: 0 0 1.2rem; }
.pub-section ul, .pub-section ol { margin: 0 0 1.35rem 1.25rem; }
.pub-section li { margin-bottom: 0.5rem; }
.pub-section a {
  color: var(--pub-accent);
  text-decoration: underline;
  text-decoration-color: var(--pub-accent-border);
  text-underline-offset: 0.2em;
}
.pub-section a:hover { text-decoration-color: var(--pub-accent); }
.pub-section strong { color: var(--pub-ink); font-weight: 600; }
.pub-section code {
  font-family: var(--pub-mono);
  font-size: 0.84em;
  padding: 0.1em 0.34em;
  border-radius: 4px;
  background: var(--pub-surface-soft);
  border: 1px solid var(--pub-border);
  color: var(--pub-ink);
  word-break: normal;
  overflow-wrap: anywhere;
}

.pub-sec-kicker {
  display: block;
  font-family: var(--pub-mono);
  font-size: 0.69rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  color: var(--pub-ink-meta);
  margin-bottom: 0.45rem;
}
.pub-anchored-heading {
  position: relative;
  font-family: var(--pub-display);
  font-size: clamp(1.55rem, 2.5vw, 2.1rem);
  font-weight: 700;
  line-height: 1.18;
  letter-spacing: -0.02em;
  color: var(--pub-ink);
  margin: 0 0 1.15rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--pub-border);
  scroll-margin-top: 84px;
}
.pub-article-body h3 {
  font-family: var(--pub-display);
  font-size: 1.24rem;
  font-weight: 700;
  line-height: 1.3;
  color: var(--pub-ink);
  margin: 1.9rem 0 0.7rem;
}
.pub-anchor-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: 0.45rem;
  font-family: var(--pub-mono);
  font-size: 0.85em;
  font-weight: 400;
  color: var(--pub-ink-meta) !important;
  text-decoration: none !important;
  opacity: 0;
  transition: opacity 0.15s ease, color 0.15s ease;
}
.pub-anchored-heading:hover .pub-anchor-link,
.pub-anchor-link:focus-visible { opacity: 1; color: var(--pub-accent) !important; }

/* Zero-layout-shift :target highlighting */
body.pub-article .pub-section:target::before,
body.pub-article .pub-wide-exhibit:target::before,
body.pub-article .pub-exhibit-hypothetical:target::before,
body.pub-article .pub-claim-card:target::before {
  content: "";
  position: absolute;
  left: -1rem;
  top: 0;
  bottom: 0;
  width: 2.5px;
  border-radius: 2px;
  background: var(--pub-accent);
  pointer-events: none;
}
body.pub-article .pub-wide-exhibit,
body.pub-article .pub-exhibit-hypothetical,
body.pub-article .pub-claim-card { position: relative; scroll-margin-top: 84px; }
body.pub-article .pub-tl-node:target {
  box-shadow: 0 0 0 2px var(--pub-accent);
}

/* Opening Beat Styling */
.pub-standalone-beat {
  font-family: var(--pub-serif);
  font-size: clamp(1.32rem, 2vw, 1.56rem);
  line-height: 1.38;
  color: var(--pub-ink);
  margin: 1.35rem 0 !important;
  padding-left: 0;
}
.pub-thesis-phrase {
  color: var(--pub-accent) !important;
  font-weight: 700;
}

/* 10-Type Reusable Exhibit Grammar */
.pub-exhibit-tag {
  display: inline-block;
  font-family: var(--pub-mono);
  font-size: 0.67rem;
  font-weight: 600;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  padding: 0.16rem 0.48rem;
  border-radius: 4px;
  border: 1px solid var(--pub-border-strong);
  color: var(--pub-ink-soft);
  background: var(--pub-surface-soft);
}
.pub-tag-observation { color: var(--pub-blue); border-color: var(--pub-blue-border); background: var(--pub-blue-bg); }
.pub-tag-mechanism { color: var(--pub-accent); border-color: var(--pub-accent-border); background: var(--pub-accent-bg); }
.pub-tag-artifact { color: var(--pub-blue); border-color: var(--pub-blue-border); background: var(--pub-blue-bg); }
.pub-tag-failure { color: var(--pub-red); border-color: var(--pub-red-border); background: var(--pub-red-bg); }
.pub-tag-scope { color: var(--pub-amber); border-color: var(--pub-amber-border); background: var(--pub-amber-bg); }
.pub-tag-hypothetical { color: var(--pub-amber); border-color: var(--pub-amber-border); background: var(--pub-amber-bg); }
.pub-tag-authorial { color: var(--pub-gold); border-color: var(--pub-gold-border); background: transparent; }

.pub-exhibit-meta-row,
.pub-exhibit-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 0.7rem;
}
.pub-mono { font-family: var(--pub-mono); font-size: 0.82rem; }
.pub-tl-provenance { font-family: var(--pub-mono); font-size: 0.71rem; color: var(--pub-ink-meta); }

/* Type 01 — Recorded Worker Observation (Not a simulated chat bubble) */
.pub-worker-obs {
  margin: 1.6rem 0;
  padding: 1.15rem 1.35rem;
  border: 1px solid var(--pub-blue-border);
  border-left: 3px solid var(--pub-blue);
  border-radius: 6px;
  background: var(--pub-blue-bg);
}
.pub-obs-meta { font-size: 0.71rem; color: var(--pub-ink-meta); }
.pub-worker-obs blockquote {
  font-family: var(--pub-mono);
  font-size: 1.02rem;
  line-height: 1.5;
  color: var(--pub-ink);
  margin: 0.35rem 0 0.55rem;
  padding: 0;
  border: 0;
  background: none;
  font-style: normal;
}
.pub-obs-note { font-size: 0.78rem; color: var(--pub-ink-meta); margin: 0 !important; line-height: 1.45; }

/* Type 07 — Scope Limitation */
.pub-exhibit-scope {
  margin: 1.65rem 0;
  padding: 1.1rem 1.25rem;
  border: 1px solid var(--pub-amber-border);
  border-left: 3px solid var(--pub-amber);
  border-radius: 6px;
  background: var(--pub-amber-bg);
}
.pub-exhibit-scope p { margin: 0 !important; font-size: 0.96rem; line-height: 1.62; color: var(--pub-ink-body); }

/* Type 09 — Authorial Observation (Warm Gold Rule + Newsreader Serif) */
.pub-authorial-callout {
  margin: 2.35rem 0;
  padding: 1.6rem 0 1.35rem;
  position: relative;
}
.pub-authorial-rule {
  width: 64px;
  height: 2px;
  background: var(--pub-gold);
  margin-bottom: 0.9rem;
}
.pub-authorial-callout blockquote {
  font-family: var(--pub-serif);
  font-size: clamp(1.32rem, 2.2vw, 1.68rem);
  line-height: 1.4;
  color: var(--pub-ink);
  margin: 0.65rem 0 0;
  padding: 0;
  border: 0;
  font-style: normal;
}

/* Type 08 — 5:58 PM Hypothetical Scenario */
.pub-exhibit-hypothetical {
  margin: 2.2rem auto 2.8rem;
  padding: 1.45rem 1.6rem;
  border: 1px dashed var(--pub-amber-border);
  border-radius: 10px;
  background: var(--pub-amber-bg);
}
.pub-te-heading {
  font-family: var(--pub-serif);
  font-size: clamp(1.45rem, 2.2vw, 1.85rem);
  font-weight: 500;
  line-height: 1.22;
  color: var(--pub-ink);
  margin: 0.25rem 0 0.75rem;
}
.pub-exhibit-hypothetical > p { font-size: 0.98rem; line-height: 1.64; margin: 0 0 0.95rem; color: var(--pub-ink-body); }
.pub-te-details summary {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--pub-sans);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--pub-amber);
  padding: 0.48rem 0.85rem;
  border: 1px solid var(--pub-amber-border);
  border-radius: 6px;
  background: var(--pub-surface);
}
.pub-te-details[open] summary { margin-bottom: 1rem; }
.pub-te-compare {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
  padding-top: 0.4rem;
}
.pub-te-col {
  background: var(--pub-surface);
  border: 1px solid var(--pub-border);
  border-radius: 8px;
  padding: 1rem 1.15rem;
}
.pub-te-col-hyp { border-color: var(--pub-amber-border); border-style: dashed; }
.pub-te-list { margin: 0.7rem 0 0 1.1rem; padding: 0; font-size: 0.88rem; line-height: 1.55; color: var(--pub-ink-soft); }
.pub-te-list li { margin-bottom: 0.35rem; }
.pub-te-disclaimer { font-size: 0.84rem; color: var(--pub-amber); margin: 0.7rem 0 0.65rem; }
.pub-te-col-hyp p { font-size: 0.89rem; line-height: 1.56; margin: 0 0 0.65rem; color: var(--pub-ink-soft); }
.pub-te-question { margin-bottom: 0 !important; color: var(--pub-ink) !important; padding-top: 0.45rem; border-top: 1px solid var(--pub-border); }

/* Flagship Interactive Execution Timeline */
.pub-timeline-shell {
  background: var(--pub-surface);
  border: 1px solid var(--pub-border-strong);
  border-radius: 12px;
  padding: 1.5rem 1.6rem 1.25rem;
  box-shadow: var(--pub-shadow);
}
.pub-timeline-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem 1.5rem;
  margin-bottom: 1.2rem;
}
.pub-timeline-title {
  font-family: var(--pub-display);
  font-size: clamp(1.38rem, 2.2vw, 1.8rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--pub-ink);
  margin: 0.3rem 0 0.45rem;
}
.pub-timeline-sub {
  font-size: 0.92rem;
  line-height: 1.55;
  color: var(--pub-ink-soft);
  max-width: 66ch;
  margin: 0;
}
.pub-tl-controls { display: flex; flex-wrap: wrap; gap: 0.45rem; align-items: center; }
.pub-tl-btn {
  height: 34px;
  padding: 0 0.8rem;
  border-radius: 6px;
  border: 1px solid var(--pub-border-strong);
  background: var(--pub-surface-soft);
  color: var(--pub-ink);
  font-family: var(--pub-sans);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}
.pub-tl-btn:hover { border-color: var(--pub-accent-border); color: var(--pub-accent); }
.pub-tl-btn:disabled { opacity: 0.42; cursor: not-allowed; }
.pub-tl-btn-amber {
  border-color: var(--pub-amber-border);
  background: var(--pub-amber-bg);
  color: var(--pub-amber);
}
.pub-tl-btn-amber:hover { color: var(--pub-ink); border-color: var(--pub-amber); }

.pub-tl-track {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.4rem;
  margin-bottom: 1.15rem;
}
.pub-tl-node {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.14rem;
  padding: 0.48rem 0.55rem;
  border-radius: 7px;
  border: 1px solid var(--pub-border);
  background: var(--pub-surface-soft);
  color: var(--pub-ink-soft);
  cursor: pointer;
  text-align: left;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.pub-tl-node:hover { border-color: var(--pub-border-strong); color: var(--pub-ink); }
.pub-tl-node.is-unrecorded { border-style: dashed; border-color: var(--pub-red-border); }
.pub-tl-node.is-selected {
  border-color: var(--pub-accent);
  background: var(--pub-accent-bg);
  color: var(--pub-ink);
  box-shadow: inset 0 0 0 1px var(--pub-accent-border);
}
.pub-tl-node.is-unrecorded.is-selected {
  border-color: var(--pub-red);
  background: var(--pub-red-bg);
  box-shadow: inset 0 0 0 1px var(--pub-red-border);
}
.pub-tl-node-idx { font-family: var(--pub-mono); font-size: 0.64rem; color: var(--pub-ink-meta); }
.pub-tl-node-time { font-family: var(--pub-mono); font-size: 0.72rem; font-weight: 600; color: inherit; white-space: nowrap; }
.pub-tl-node-label { font-size: 0.7rem; color: var(--pub-ink-meta); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.pub-tl-node.is-selected .pub-tl-node-idx,
.pub-tl-node.is-selected .pub-tl-node-label { color: var(--pub-ink-soft); }

.pub-tl-stage {
  border-top: 1px solid var(--pub-border);
  padding-top: 1.15rem;
}
.pub-tl-stage-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem 1.25rem;
  margin-bottom: 0.75rem;
}
.pub-tl-stage-kicker { display: flex; flex-wrap: wrap; align-items: center; gap: 0.55rem; margin-bottom: 0.3rem; }
.pub-tl-ts-badge {
  font-family: var(--pub-mono);
  font-size: 0.65rem;
  letter-spacing: 0.08em;
  padding: 0.12rem 0.45rem;
  border-radius: 4px;
  background: var(--pub-blue-bg);
  border: 1px solid var(--pub-blue-border);
  color: var(--pub-blue);
}
.pub-tl-ts-badge.is-unrecorded {
  background: var(--pub-red-bg);
  border-color: var(--pub-red-border);
  color: var(--pub-red);
}
.pub-tl-stage-heading {
  font-family: var(--pub-display);
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--pub-ink);
  margin: 0;
}
.pub-tl-stage-actions { display: flex; align-items: center; gap: 0.6rem; }
.pub-tl-json-link { font-family: var(--pub-mono); font-size: 0.75rem; color: var(--pub-accent); text-decoration: none; }
.pub-tl-json-link:hover { text-decoration: underline; }
.pub-tl-summary { font-size: 0.94rem; line-height: 1.6; color: var(--pub-ink-body); margin: 0 0 1rem; max-width: 78ch; }

.pub-tl-error-box[hidden] { display: none !important; }
.pub-tl-error-box {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem 1rem;
  padding: 0.7rem 0.95rem;
  margin-bottom: 1rem;
  border: 1px solid var(--pub-red-border);
  border-left: 3px solid var(--pub-red);
  border-radius: 6px;
  background: var(--pub-red-bg);
}
.pub-tl-error-box code {
  font-family: var(--pub-mono);
  font-size: 0.8rem;
  color: var(--pub-ink);
  background: transparent;
  border: 0;
  padding: 0;
  overflow-wrap: anywhere;
}

.pub-tl-dims {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.65rem;
  margin-bottom: 1rem;
}
.pub-tl-dim {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.75rem 0.8rem;
  border-radius: 8px;
  border: 1px solid var(--pub-border);
  border-top-width: 3px;
  background: var(--pub-surface-soft);
}
.pub-tl-dim.is-green { border-top-color: var(--pub-accent); }
.pub-tl-dim.is-amber { border-top-color: var(--pub-amber); }
.pub-tl-dim.is-red { border-top-color: var(--pub-red); }
.pub-tl-dim.is-blue { border-top-color: var(--pub-blue); }
.pub-tl-dim.is-neutral { border-top-color: var(--pub-border-strong); }
.pub-tl-dim-title { font-family: var(--pub-mono); font-size: 0.62rem; letter-spacing: 0.08em; color: var(--pub-ink-meta); }
.pub-tl-dim-status { font-size: 0.84rem; font-weight: 700; line-height: 1.28; color: var(--pub-ink); }
.pub-tl-dim.is-green .pub-tl-dim-status { color: var(--pub-accent); }
.pub-tl-dim.is-amber .pub-tl-dim-status { color: var(--pub-amber); }
.pub-tl-dim.is-red .pub-tl-dim-status { color: var(--pub-red); }
.pub-tl-dim.is-blue .pub-tl-dim-status { color: var(--pub-blue); }
.pub-tl-dim-detail { font-size: 0.76rem; line-height: 1.42; color: var(--pub-ink-soft); margin: 0; }
.pub-tl-dim-basis { margin-top: auto; padding-top: 0.25rem; font-family: var(--pub-mono); font-size: 0.61rem; color: var(--pub-ink-meta); }

.pub-tl-records {
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
  padding: 0.75rem 0.9rem;
  border-radius: 7px;
  background: var(--pub-bg);
  border: 1px solid var(--pub-border);
}
.pub-tl-record-item {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem 0.75rem;
  font-size: 0.77rem;
}
.pub-tl-record-key { font-family: var(--pub-mono); color: var(--pub-ink-meta); min-width: 170px; }
.pub-tl-record-val { font-family: var(--pub-mono); color: var(--pub-ink); overflow-wrap: anywhere; }
.pub-tl-record-time { margin-left: auto; font-family: var(--pub-mono); font-size: 0.7rem; color: var(--pub-accent); }

.pub-static-ledger {
  margin-top: 1rem;
  border-top: 1px solid var(--pub-border);
  padding-top: 0.65rem;
}
.pub-static-ledger summary {
  cursor: pointer;
  font-family: var(--pub-mono);
  font-size: 0.73rem;
  color: var(--pub-ink-meta);
}
.pub-static-ledger summary:hover { color: var(--pub-accent); }
.pub-row-alert { background: var(--pub-red-bg); }

/* Version Progression Strip (Section 04) */
.pub-version-strip {
  display: flex;
  align-items: stretch;
  gap: 0.55rem;
  margin: 0 0 1.4rem;
}
.pub-ver-node {
  flex: 1;
  min-width: 0;
  padding: 0.85rem 0.95rem;
  border-radius: 8px;
  border: 1px solid var(--pub-border);
  background: var(--pub-surface);
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}
.pub-ver-node.is-changed { border-color: var(--pub-amber-border); background: var(--pub-amber-bg); }
.pub-ver-node.is-restored { border-color: var(--pub-accent-border); background: var(--pub-accent-bg); }
.pub-ver-tag { font-family: var(--pub-mono); font-size: 0.66rem; letter-spacing: 0.08em; color: var(--pub-ink-meta); }
.pub-ver-node strong { font-size: 0.92rem; color: var(--pub-ink); }
.pub-ver-node span:last-child { font-size: 0.75rem; color: var(--pub-ink-meta); }
.pub-ver-arrow { display: flex; align-items: center; color: var(--pub-ink-meta); font-family: var(--pub-mono); font-size: 1rem; }

/* Second Signature Visual — Operation Identity Graph */
.pub-identity-shell {
  background: var(--pub-surface);
  border: 1px solid var(--pub-border-strong);
  border-radius: 12px;
  padding: 1.5rem 1.6rem 1.25rem;
  box-shadow: var(--pub-shadow);
}
.pub-id-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.4rem;
  margin: 0.85rem 0 0.95rem;
  font-size: 0.78rem;
  color: var(--pub-ink-soft);
}
.pub-id-legend span { display: inline-flex; align-items: center; gap: 0.4rem; }
.pub-leg-dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
.pub-leg-dot.is-blue { background: var(--pub-blue); }
.pub-leg-dot.is-green { background: var(--pub-accent); }
.pub-leg-dot.is-gold { background: var(--pub-gold); }

.pub-id-svg-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--pub-border);
  border-radius: 8px;
  background: var(--pub-bg);
  padding: 0.5rem;
}
.pub-id-svg { width: 100%; min-width: 720px; height: auto; display: block; }
.pub-svg-lane { fill: var(--pub-surface-soft); stroke: var(--pub-border); stroke-width: 1; }
.pub-svg-lane-bridge { fill: var(--pub-accent-bg); stroke: var(--pub-accent-border); stroke-dasharray: 4 3; }
.pub-svg-lane-title { font-family: var(--pub-mono); font-size: 9.5px; letter-spacing: 0.1em; fill: var(--pub-ink-meta); }
.pub-svg-edge { fill: none; stroke: var(--pub-border-strong); stroke-width: 1.6; }
.pub-svg-edge-dashed { stroke-dasharray: 4 3; }
.pub-svg-edge-accent { stroke: var(--pub-accent); stroke-width: 2; }
.pub-svg-node { cursor: pointer; }
.pub-svg-node-box { fill: var(--pub-surface); stroke: var(--pub-border-strong); stroke-width: 1.4; transition: stroke 0.15s ease, stroke-width 0.15s ease; }
.pub-node-blue .pub-svg-node-box { stroke: var(--pub-blue-border); }
.pub-node-green .pub-svg-node-box { stroke: var(--pub-accent-border); }
.pub-node-gold .pub-svg-node-box { stroke: var(--pub-gold-border); }
.pub-svg-node:hover .pub-svg-node-box,
.pub-svg-node:focus-visible .pub-svg-node-box,
.pub-svg-node.is-selected .pub-svg-node-box { stroke-width: 2.6; }
.pub-node-blue.is-selected .pub-svg-node-box { stroke: var(--pub-blue); fill: var(--pub-blue-bg); }
.pub-node-green.is-selected .pub-svg-node-box { stroke: var(--pub-accent); fill: var(--pub-accent-bg); }
.pub-node-gold.is-selected .pub-svg-node-box { stroke: var(--pub-gold); fill: var(--pub-gold-bg); }
.pub-svg-node-title { font-family: var(--pub-sans); font-size: 11.5px; font-weight: 700; fill: var(--pub-ink); }
.pub-svg-node-sub { font-family: var(--pub-mono); font-size: 10px; fill: var(--pub-ink-meta); }

.pub-id-inspector {
  margin-top: 1rem;
  padding: 1rem 1.15rem;
  border-radius: 8px;
  border: 1px solid var(--pub-border-strong);
  background: var(--pub-surface-soft);
}
.pub-id-insp-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 0.5rem 1rem; margin-bottom: 0.45rem; }
.pub-id-insp-group { font-family: var(--pub-mono); font-size: 0.68rem; letter-spacing: 0.08em; text-transform: uppercase; color: var(--pub-accent); }
.pub-id-insp-title { font-family: var(--pub-display); font-size: 1.08rem; font-weight: 700; color: var(--pub-ink); margin: 0.1rem 0 0; }
.pub-id-corpus-badge { font-family: var(--pub-mono); font-size: 0.68rem; padding: 0.16rem 0.48rem; border-radius: 4px; border: 1px solid var(--pub-blue-border); background: var(--pub-blue-bg); color: var(--pub-blue); }
.pub-id-insp-desc { font-size: 0.9rem; line-height: 1.55; color: var(--pub-ink-soft); margin: 0 0 0.7rem; }
.pub-id-insp-field {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 0.75rem;
  padding: 0.5rem 0.75rem;
  border-radius: 6px;
  background: var(--pub-bg);
  border: 1px solid var(--pub-border);
}
.pub-id-insp-key { font-size: 0.74rem; color: var(--pub-ink-meta); }
.pub-id-insp-val { font-family: var(--pub-mono); font-size: 0.76rem; color: var(--pub-ink); overflow-wrap: anywhere; flex: 1; min-width: 180px; }

/* Tables, Code Blocks, Copy Controls & Identifiers */
.pub-table-scroll {
  overflow-x: auto;
  margin: 1.35rem 0 1.6rem;
  border: 1px solid var(--pub-border);
  border-radius: 8px;
  background: var(--pub-surface);
}
.pub-data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
  line-height: 1.5;
  margin: 0;
}
.pub-data-table caption {
  caption-side: top;
  text-align: left;
  padding: 0.6rem 0.9rem;
  font-family: var(--pub-mono);
  font-size: 0.7rem;
  letter-spacing: 0.04em;
  color: var(--pub-ink-meta);
  border-bottom: 1px solid var(--pub-border);
  background: var(--pub-surface-soft);
}
.pub-data-table th,
.pub-data-table td {
  padding: 0.68rem 0.85rem;
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid var(--pub-border);
  word-break: normal;
}
.pub-data-table tr:last-child td { border-bottom: 0; }
.pub-data-table th {
  font-family: var(--pub-mono);
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--pub-ink-meta);
  background: var(--pub-surface-soft);
  white-space: nowrap;
}
.pub-data-table td:first-child { color: var(--pub-ink); font-weight: 500; min-width: 140px; }
.pub-data-table td code { font-size: 0.78em; overflow-wrap: anywhere; }

.pub-code-exhibit {
  margin: 1.4rem 0 1.65rem;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--pub-border-strong);
  background: var(--pub-code-bg);
}
.pub-code-exhibit.is-failure { border-color: var(--pub-red-border); border-left: 3px solid var(--pub-red); }
.pub-code-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding: 0.52rem 0.85rem;
  background: rgba(148, 163, 184, 0.08);
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}
.pub-code-head-left { display: flex; flex-wrap: wrap; align-items: center; gap: 0.55rem; }
.pub-code-label { font-family: var(--pub-mono); font-size: 0.72rem; color: #cbd5e1; }
.pub-code-exhibit pre {
  margin: 0;
  padding: 1rem 1.1rem;
  overflow-x: auto;
  background: transparent;
  color: var(--pub-code-ink);
  font-family: var(--pub-mono);
  font-size: 0.84rem;
  line-height: 1.6;
  border: 0;
}
.pub-code-exhibit pre code {
  background: transparent !important;
  border: 0 !important;
  padding: 0 !important;
  color: var(--pub-code-ink) !important;
  font-size: inherit !important;
  word-break: normal !important;
  overflow-wrap: normal !important;
}

.pub-copy-btn,
.pub-copy-mini {
  font-family: var(--pub-mono);
  font-size: 0.68rem;
  font-weight: 500;
  padding: 0.22rem 0.52rem;
  border-radius: 5px;
  border: 1px solid var(--pub-border-strong);
  background: var(--pub-surface-soft);
  color: var(--pub-ink-soft);
  cursor: pointer;
  white-space: nowrap;
}
.pub-code-head .pub-copy-btn {
  border-color: rgba(148, 163, 184, 0.32);
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
}
.pub-copy-btn:hover,
.pub-copy-mini:hover { color: var(--pub-accent); border-color: var(--pub-accent-border); }
.pub-copy-btn.copied,
.pub-copy-mini.copied { color: var(--pub-accent); border-color: var(--pub-accent); }
.pub-id-chip { display: inline-flex; align-items: center; gap: 0.4rem; flex-wrap: nowrap; }
.pub-id-value { font-size: 0.77rem !important; white-space: nowrap; }

/* Interactive JSON Evidence Inspector */
.pub-json-inspector {
  margin: 1.9rem 0;
  border: 1px solid var(--pub-border-strong);
  border-radius: 10px;
  background: var(--pub-surface);
  overflow: hidden;
}
.pub-json-head {
  padding: 1.1rem 1.25rem;
  border-bottom: 1px solid var(--pub-border);
  background: var(--pub-surface-soft);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.9rem 1.25rem;
}
.pub-json-head h3 { margin: 0.4rem 0 0.25rem; font-size: 1.08rem; }
.pub-json-head p { margin: 0; font-size: 0.84rem; line-height: 1.5; color: var(--pub-ink-soft); max-width: 56ch; }
.pub-json-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
.pub-json-tabs { display: inline-flex; border: 1px solid var(--pub-border-strong); border-radius: 6px; overflow: hidden; }
.pub-json-tab {
  border: 0;
  background: var(--pub-surface);
  color: var(--pub-ink-soft);
  font-family: var(--pub-sans);
  font-size: 0.76rem;
  font-weight: 600;
  padding: 0.36rem 0.65rem;
  cursor: pointer;
}
.pub-json-tab.is-active { background: var(--pub-accent-bg); color: var(--pub-accent); }
.pub-json-download { font-family: var(--pub-mono); font-size: 0.75rem; color: var(--pub-accent); text-decoration: none; }
.pub-kv-list { margin: 0; padding: 0.25rem 0; }
.pub-kv-row {
  display: grid;
  grid-template-columns: minmax(190px, 240px) minmax(0, 1fr);
  gap: 0.5rem 1rem;
  padding: 0.55rem 1.25rem;
  border-bottom: 1px solid var(--pub-border);
  align-items: center;
}
.pub-kv-row:last-child { border-bottom: 0; }
.pub-kv-row dt { font-family: var(--pub-mono); font-size: 0.73rem; color: var(--pub-ink-meta); overflow-wrap: anywhere; }
.pub-kv-row dd { margin: 0; display: flex; align-items: center; justify-content: space-between; gap: 0.6rem; min-width: 0; }
.pub-kv-row dd code { font-family: var(--pub-mono); font-size: 0.76rem; background: transparent; border: 0; padding: 0; overflow-wrap: anywhere; color: var(--pub-ink); }
.pub-raw-json {
  margin: 0;
  max-height: 440px;
  overflow: auto;
  padding: 1rem 1.25rem;
  background: var(--pub-code-bg);
  color: var(--pub-code-ink);
  font-family: var(--pub-mono);
  font-size: 0.78rem;
  line-height: 1.55;
}
.pub-raw-json code { background: transparent; border: 0; padding: 0; color: inherit; }

/* Redesigned Claim Card */
.pub-claim-card {
  margin: 3.1rem auto 0;
  padding: 1.65rem 1.75rem;
  border: 1px solid var(--pub-border-strong);
  border-top: 3px solid var(--pub-accent);
  border-radius: 10px;
  background: var(--pub-surface);
  box-shadow: var(--pub-shadow);
}
.pub-claim-head h2 {
  font-family: var(--pub-display);
  font-size: 1.65rem;
  font-weight: 700;
  margin: 0.55rem 0 0.35rem;
  color: var(--pub-ink);
}
.pub-claim-head p { font-size: 0.94rem; color: var(--pub-ink-soft); margin: 0; }
.pub-status-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin: 1.15rem 0 1.25rem;
}
.pub-status-item {
  font-family: var(--pub-mono);
  font-size: 0.68rem;
  padding: 0.22rem 0.55rem;
  border-radius: 999px;
  border: 1px solid var(--pub-border-strong);
  color: var(--pub-ink-soft);
}
.pub-status-item.is-green { color: var(--pub-accent); border-color: var(--pub-accent-border); background: var(--pub-accent-bg); }
.pub-status-item.is-blue { color: var(--pub-blue); border-color: var(--pub-blue-border); background: var(--pub-blue-bg); }
.pub-status-item.is-amber { color: var(--pub-amber); border-color: var(--pub-amber-border); background: var(--pub-amber-bg); }
.pub-claim-grid { margin: 0; display: flex; flex-direction: column; border-top: 1px solid var(--pub-border); }
.pub-claim-row {
  display: grid;
  grid-template-columns: 175px minmax(0, 1fr);
  gap: 0.5rem 1.2rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--pub-border);
}
.pub-claim-row dt { font-family: var(--pub-mono); font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--pub-ink-meta); }
.pub-claim-row dd { margin: 0; font-size: 0.94rem; line-height: 1.56; color: var(--pub-ink-body); }
.pub-claim-links { display: flex; flex-wrap: wrap; gap: 0.55rem 1.2rem; margin-top: 1.25rem; font-size: 0.84rem; }
.pub-claim-links a { color: var(--pub-accent); text-decoration: none; border-bottom: 1px solid var(--pub-accent-border); }
.pub-claim-links a:hover { border-color: var(--pub-accent); }

/* FAQs */
.pub-faq-section .pub-faq-q {
  font-family: var(--pub-display);
  font-size: 1.12rem;
  margin-top: 1.6rem;
  margin-bottom: 0.45rem;
  color: var(--pub-ink);
}

/* Related Reading */
.pub-related {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid var(--pub-border);
}
.pub-related-head h2 {
  font-family: var(--pub-display);
  font-size: 1.45rem;
  font-weight: 700;
  margin: 0.25rem 0 1.1rem;
  color: var(--pub-ink);
}
.pub-related-list { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--pub-border); }
.pub-related-list li { border-bottom: 1px solid var(--pub-border); }
.pub-related-list a {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr) 24px;
  gap: 0.65rem 0.9rem;
  align-items: center;
  padding: 0.95rem 0.4rem;
  text-decoration: none;
  color: inherit;
  transition: background 0.14s ease;
}
.pub-related-list a:hover { background: var(--pub-surface-soft); }
.pub-related-num { font-family: var(--pub-mono); font-size: 0.8rem; color: var(--pub-accent); }
.pub-related-body { display: flex; flex-direction: column; gap: 0.16rem; }
.pub-related-body strong { font-size: 0.98rem; color: var(--pub-ink); }
.pub-related-body span { font-size: 0.86rem; color: var(--pub-ink-soft); line-height: 1.45; }
.pub-related-arrow { color: var(--pub-ink-meta); font-family: var(--pub-mono); }
.pub-related-all { margin: 1.1rem 0 0; font-size: 0.88rem; }
.pub-related-all a { color: var(--pub-accent); text-decoration: none; font-weight: 600; }

/* Author & Employment Card (Warm Gold Monograph Heritage) */
.pub-author-card {
  margin-top: 3rem;
  padding: 2rem 1.75rem;
  border: 1px solid var(--pub-gold-border);
  border-radius: 10px;
  background: var(--pub-gold-bg);
}
.pub-author-rule { width: 48px; height: 2px; background: var(--pub-gold); margin-bottom: 1.1rem; }
.pub-author-layout { display: flex; gap: 1.25rem; align-items: flex-start; }
.pub-author-monogram {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  border: 1px solid var(--pub-gold-border);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--pub-serif);
  font-size: 1.22rem;
  color: var(--pub-gold);
  flex-shrink: 0;
}
.pub-author-eyebrow {
  font-family: var(--pub-mono);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  color: var(--pub-gold);
  margin: 0 0 0.2rem;
}
.pub-author-name {
  font-family: var(--pub-serif);
  font-size: 1.65rem;
  font-weight: 500;
  color: var(--pub-ink);
  margin: 0 0 0.2rem;
  border: 0;
  padding: 0;
}
.pub-author-role { font-size: 0.9rem; color: var(--pub-ink-soft); margin: 0 0 0.9rem; line-height: 1.45; }
.pub-author-role span { color: var(--pub-ink-meta); font-size: 0.84rem; }
.pub-author-links { display: flex; flex-wrap: wrap; gap: 0.45rem 1.1rem; font-size: 0.84rem; margin-bottom: 0.95rem; }
.pub-author-links a { color: var(--pub-gold); text-decoration: none; font-weight: 600; border-bottom: 1px solid var(--pub-gold-border); }
.pub-author-links a:hover { color: var(--pub-ink); }
.pub-feedback-line { font-size: 0.82rem; color: var(--pub-ink-meta); margin: 0; padding-top: 0.75rem; border-top: 1px solid var(--pub-border); }
.pub-feedback-line a { color: var(--pub-accent); text-decoration: underline; text-underline-offset: 0.18em; }

/* Publication Resources & Machine-Readable Formats */
.pub-resources {
  margin-top: 2.75rem;
  padding-top: 2rem;
  border-top: 1px solid var(--pub-border);
}
.pub-resources-head h2 {
  font-family: var(--pub-display);
  font-size: 1.32rem;
  font-weight: 700;
  margin: 0.5rem 0 0.35rem;
  color: var(--pub-ink);
}
.pub-resources-head p { font-size: 0.88rem; color: var(--pub-ink-soft); margin: 0 0 1rem; line-height: 1.55; }
.pub-resources-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
  margin-bottom: 1rem;
}
.pub-resources-grid > .pub-resource-row:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}
.pub-resources a {
  color: var(--pub-accent);
  text-decoration: none;
}
.pub-resources table a {
  color: var(--pub-accent);
  text-decoration: underline;
  text-decoration-color: var(--pub-accent-border);
  text-underline-offset: 0.18em;
}
.pub-resources table a:hover {
  text-decoration-color: var(--pub-accent);
}
.pub-resource-row {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0.75rem 0.9rem;
  border-radius: 7px;
  border: 1px solid var(--pub-border);
  background: var(--pub-surface);
  text-decoration: none;
  color: inherit;
}
.pub-resource-row:hover { border-color: var(--pub-accent-border); }
.pub-resource-row strong { font-size: 0.86rem; color: var(--pub-ink); }
.pub-resource-row span { font-size: 0.77rem; color: var(--pub-ink-meta); }
.pub-resources-details {
  border: 1px solid var(--pub-border);
  border-radius: 8px;
  background: var(--pub-surface);
  padding: 0.65rem 0.95rem;
}
.pub-resources-details .pub-table-scroll {
  margin: 0.8rem 0 0.4rem;
}
.pub-chunks-table th,
.pub-chunks-table td {
  padding: 0.5rem 0.5rem;
  font-size: 0.75rem;
}
.pub-chunks-table td:first-child {
  min-width: 0;
  white-space: nowrap;
}
.pub-chunks-table td:nth-child(2),
.pub-chunks-table td:nth-child(3),
.pub-chunks-table td:nth-child(4) {
  white-space: nowrap;
}
.pub-chunks-table .pub-id-chip {
  flex-wrap: wrap;
  gap: 0.28rem;
}
.pub-resources-details summary { cursor: pointer; font-family: var(--pub-mono); font-size: 0.75rem; color: var(--pub-ink-soft); }
.pub-resources-details summary:hover { color: var(--pub-accent); }
.pub-resources-nav { margin: 0.75rem 0 0.25rem; font-size: 0.8rem; color: var(--pub-ink-meta); }
.pub-resources-nav a { color: var(--pub-accent); text-decoration: none; }

/* Interior Footer (matches homepage .ox-site-footer) */
.pub-site-footer {
  border-top: 1px solid var(--pub-border);
  background: var(--pub-surface);
  padding: 3rem 1.5rem 2.75rem;
  margin: 0;
}
.pub-footer-grid {
  max-width: 1380px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.6fr repeat(3, minmax(0, 1fr));
  gap: 2rem;
}
.pub-footer-brand strong { font-family: var(--pub-display); font-size: 0.9rem; letter-spacing: 0.1em; color: var(--pub-ink); }
.pub-footer-brand p { font-size: 0.84rem; color: var(--pub-ink-meta); margin: 0.55rem 0 0.8rem; max-width: 34ch; line-height: 1.55; }
.pub-footer-mail { font-family: var(--pub-mono); font-size: 0.8rem; color: var(--pub-accent); text-decoration: none; }
.pub-footer-col { display: flex; flex-direction: column; gap: 0.42rem; }
.pub-footer-col span { font-family: var(--pub-mono); font-size: 0.68rem; letter-spacing: 0.1em; text-transform: uppercase; color: var(--pub-ink-meta); margin-bottom: 0.2rem; }
.pub-footer-col a { font-size: 0.84rem; color: var(--pub-ink-soft); text-decoration: none; }
.pub-footer-col a:hover { color: var(--pub-accent); }

/* Responsive Breakpoints — Intelligent Rail Collapse */
@media (max-width: 1359px) {
  .pub-shell {
    grid-template-columns: 224px minmax(0, 1fr);
    gap: 2.25rem;
  }
  .pub-right-rail { display: none; }
  .pub-compact-toc { display: block; }
  .pub-menu-panel-wide { min-width: 480px; left: auto; right: -40px; }
}
@media (max-width: 1120px) {
  .pub-desktop-nav { display: none; }
  .pub-mobile-menu-btn { display: inline-flex; }
  .pub-header-cta { display: none; }
  .pub-shell { grid-template-columns: minmax(0, 1fr); gap: 0; padding: 0 1.25rem 3.5rem; }
  .pub-left-rail {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: min(310px, 86vw);
    max-height: 100vh;
    z-index: 600;
    background: var(--pub-surface);
    border-right: 1px solid var(--pub-border-strong);
    padding: 1.25rem 1rem 2rem;
    transform: translateX(-102%);
    transition: transform 0.22s ease;
    box-shadow: 24px 0 60px rgba(0, 0, 0, 0.45);
  }
  .pub-left-rail.open { transform: translateX(0); }
  .pub-rail-close { display: inline-flex; }
  .pub-rail-mobile-extra { display: flex; flex-direction: column; gap: 0.15rem; }
  .pub-rail-backdrop.open {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.52);
    z-index: 550;
  }
  .pub-tl-track { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .pub-tl-dims { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 767px) {
  .pub-header-inner { padding: 0.45rem 0.9rem; gap: 0.6rem; }
  .pub-brand-sub { display: none; }
  .pub-mobile-crumb { display: inline-block; }
  .pub-search-btn span, .pub-search-btn kbd { display: none; }
  .pub-search-btn::after { content: "⌕"; font-size: 1rem; }
  .pub-search-btn { width: 34px; padding: 0; justify-content: center; }
  .pub-main { padding-top: 1.45rem; }
  .pub-article-title { font-size: 2.18rem; }
  .pub-glance-grid,
  .pub-te-compare,
  .pub-resources-grid,
  .pub-claim-row,
  .pub-kv-row,
  .pub-footer-grid { grid-template-columns: 1fr; }
  .pub-compact-toc ol { columns: 1; }
  .pub-tl-track { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pub-tl-dims { grid-template-columns: 1fr; }
  .pub-version-strip { flex-direction: column; }
  .pub-ver-arrow { justify-content: center; transform: rotate(90deg); }
  .pub-timeline-shell,
  .pub-identity-shell,
  .pub-claim-card,
  .pub-author-card,
  .pub-exhibit-hypothetical { padding: 1.15rem 1rem; }
  .pub-author-layout { flex-direction: column; gap: 0.9rem; }
  .pub-tl-record-key { min-width: 0; }
  .pub-tl-record-time { margin-left: 0; }
}

@media (prefers-reduced-motion: reduce) {
  html.pub-root { scroll-behavior: auto; }
  .pub-left-rail, .pub-progress-fill, .pub-tl-node, .pub-svg-node-box { transition: none !important; }
}

@media print {
  html.pub-root, body.pub-article { background: #fff !important; color: #000 !important; background-image: none !important; }
  .pub-header, .pub-left-rail, .pub-right-rail, .pub-compact-toc, .pub-tl-controls, .pub-copy-btn, .pub-copy-mini, .pub-hero-utility, .pub-rail-backdrop { display: none !important; }
  .pub-shell { display: block !important; max-width: 100% !important; padding: 0 !important; }
  .pub-article-wrap, .pub-article-hero, .pub-section, .pub-wide-exhibit, .pub-exhibit-hypothetical, .pub-claim-card, .pub-related, .pub-author-card, .pub-resources { max-width: 100% !important; box-shadow: none !important; }
  .pub-static-ledger, .pub-te-details, .pub-at-a-glance, .pub-resources-details { display: block !important; }
  .pub-static-ledger > *:not(summary), .pub-te-details > *:not(summary) { display: block !important; }
  .pub-timeline-shell, .pub-identity-shell, .pub-claim-card, .pub-author-card, .pub-exhibit-hypothetical { break-inside: avoid; border-color: #cbd5e1 !important; background: #fff !important; }
  a { color: #0f172a !important; text-decoration: none !important; }
}
`;
fs.writeFileSync(path.join(DIST_DIR, 'style.css'), cssContent + '\n' + fs.readFileSync(path.join(ROOT_DIR, 'homepage_stage_b.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT_DIR, 'homepage_stage_c.css'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT_DIR, 'homepage_stage_d.css'), 'utf8'), 'utf8');
console.log('✓ Built Stylesheet (dist/style.css)');

// 5. Generate JS (script.js)
console.log('Writing script (dist/script.js)...');
const jsContent = `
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
      const m = (window.location.hash || '').match(/^#tl-step-(\d+)$/);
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
`;
fs.writeFileSync(path.join(DIST_DIR, 'script.js'), jsContent + '\n' + fs.readFileSync(path.join(ROOT_DIR, 'standing_evaluator.js'), 'utf8') + '\n' + fs.readFileSync(path.join(ROOT_DIR, 'homepage_stage_b_client.js'), 'utf8'), 'utf8');
console.log('✓ Built Script (dist/script.js)');

// 5b. Generate Favicon (dist/favicon.svg and dist/favicon.ico)
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="12" fill="#090c15"/>
  <rect x="3" y="3" width="58" height="58" rx="10" fill="none" stroke="#c89d54" stroke-width="2" stroke-opacity="0.65"/>
  <path d="M32 14L17 50h6.8l3.2-8.2h10l3.2 8.2H47L32 14zm-2.8 22.4L32 28.8l2.8 7.6h-5.6z" fill="#f2ece1"/>
  <circle cx="48" cy="16" r="4" fill="#c89d54"/>
</svg>
`;
fs.writeFileSync(path.join(DIST_DIR, 'favicon.svg'), faviconSvg, 'utf8');
const ogImageSrc = path.join(ROOT_DIR, 'assets', 'og-image.png');
if (fs.existsSync(ogImageSrc)) {
  fs.copyFileSync(ogImageSrc, path.join(DIST_DIR, 'og-image.png'));
}

function generateFaviconIco() {
  const w = 32, h = 32;
  const xorSize = w * h * 4;
  const andRowBytes = Math.ceil(w / 32) * 4;
  const andSize = andRowBytes * h;
  const bmpSize = 40 + xorSize + andSize;
  const buf = Buffer.alloc(6 + 16 + bmpSize, 0);

  // ICONDIR header
  buf.writeUInt16LE(0, 0);
  buf.writeUInt16LE(1, 2);
  buf.writeUInt16LE(1, 4);

  // ICONDIRENTRY
  buf.writeUInt8(w, 6);
  buf.writeUInt8(h, 7);
  buf.writeUInt8(0, 8);
  buf.writeUInt8(0, 9);
  buf.writeUInt16LE(1, 10);
  buf.writeUInt16LE(32, 12);
  buf.writeUInt32LE(bmpSize, 14);
  buf.writeUInt32LE(22, 18);

  // BITMAPINFOHEADER
  const dibOffset = 22;
  buf.writeUInt32LE(40, dibOffset);
  buf.writeInt32LE(w, dibOffset + 4);
  buf.writeInt32LE(h * 2, dibOffset + 8);
  buf.writeUInt16LE(1, dibOffset + 12);
  buf.writeUInt16LE(32, dibOffset + 14);
  buf.writeUInt32LE(0, dibOffset + 16);
  buf.writeUInt32LE(xorSize + andSize, dibOffset + 20);

  const pixelOffset = dibOffset + 40;
  for (let y = 0; y < h; y++) {
    const topY = h - 1 - y;
    for (let x = 0; x < w; x++) {
      const idx = pixelOffset + (y * w + x) * 4;
      const isBorder = (x === 1 || x === 30 || topY === 1 || topY === 30) && x >= 1 && x <= 30 && topY >= 1 && topY <= 30;
      const isGoldDot = Math.hypot(x - 24, topY - 8) <= 2.4;
      const centerDist = Math.abs(x - 15.5);
      const legProgress = (topY - 7) / 18;
      const onLeftOrRightLeg = topY >= 7 && topY <= 25 && Math.abs(centerDist - legProgress * 6.5) <= 1.45;
      const onCrossbar = topY >= 18 && topY <= 20 && centerDist <= 4.2;
      const isLetterA = onLeftOrRightLeg || onCrossbar;

      let r = 9, g = 12, b = 21, a = 255;
      if (x === 0 || x === 31 || topY === 0 || topY === 31) {
        r = 0; g = 0; b = 0; a = 0;
      } else if (isGoldDot || isBorder) {
        r = 200; g = 157; b = 84; a = 255;
      } else if (isLetterA) {
        r = 242; g = 236; b = 225; a = 255;
      }
      buf.writeUInt8(b, idx);
      buf.writeUInt8(g, idx + 1);
      buf.writeUInt8(r, idx + 2);
      buf.writeUInt8(a, idx + 3);
    }
  }
  return buf;
}
fs.writeFileSync(path.join(DIST_DIR, 'favicon.ico'), generateFaviconIco());
console.log('✓ Built Favicons (dist/favicon.svg, dist/favicon.ico)');

// 5b. Generate indexes, digests, briefs, and sitemaps
console.log('Generating article indexes, digests, and sitemaps...');

function extractArticleDigestMarkdown(art) {
  const brief = EXECUTIVE_BRIEFS[art.slug] || {};
  const lines = art.visibleMd.split('\n');
  const h2Blocks = [];
  let cur = null;

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (cur) h2Blocks.push(cur);
      cur = { title: line.replace(/^##\s+/, '').trim(), rawLines: [] };
    } else if (cur) {
      cur.rawLines.push(line);
    }
  }
  if (cur) h2Blocks.push(cur);

  const bulletLines = [];
  for (const blk of h2Blocks) {
    const subheads = [];
    const prose = [];
    const listItems = [];
    const tables = [];
    let tableBuf = [];
    let inCode = false;

    const flushTable = () => {
      if (tableBuf.length >= 2) {
        const rows = flattenTableRowsToSummary(tableBuf, false);
        if (rows.length > 0) tables.push(rows.join(' | '));
      }
      tableBuf = [];
    };

    const isClaimSection = /Claim Card/i.test(blk.title);
    for (const rawLine of blk.rawLines) {
      const t = rawLine.trim();
      if (t.startsWith('```')) { flushTable(); inCode = !inCode; continue; }
      if (!t || t.startsWith('<script')) { if (!t) flushTable(); continue; }
      if (inCode) { if (isClaimSection) listItems.push(t); continue; }
      if (t.startsWith('|')) { tableBuf.push(t); continue; }
      flushTable();
      if (t.startsWith('### ')) {
        subheads.push(t.replace(/^###\s+/, '').trim());
      } else if (/^[-*+]\s+/.test(t) || /^\d+\.\s+/.test(t)) {
        listItems.push(t.replace(/^([-*+]|\d+\.)\s+/, ''));
      } else if (!t.startsWith('---')) {
        prose.push(t);
      }
    }
    flushTable();

    const isClaimOrKey = /Claim Card|Four-Gate|Seven Opcodes|Three Technical Evaluation Tracks|Twelve|Fourteen/i.test(blk.title);
    const parts = [];
    if (subheads.length) parts.push(`Subtopics: ${subheads.join('; ')}`);
    if (prose.length) parts.push(truncateAtWordBoundary(prose.join(' ').replace(/\s+/g, ' '), isClaimOrKey ? 360 : 240));
    if (tables.length) parts.push(`Table Data: ${truncateAtWordBoundary(tables.join(' | '), isClaimOrKey ? 700 : 380)}`);
    if (listItems.length) parts.push(`Items: ${truncateAtWordBoundary(listItems.join(' | '), isClaimOrKey ? 520 : 280)}`);

    bulletLines.push(`- **${blk.title}:** ${parts.join(' — ') || 'See linked full part.'}`);
  }

  return `
## §${art.num} — ${art.title}
- **URLs:** [1-Call Brief (/${art.num}/brief/)](/${art.num}/brief/) · [Full (/${art.slug}/)](/${art.slug}/) · [Raw Markdown (/${art.num}.md)](/${art.num}.md) · **Parts (${art.parts.length}):** ${art.parts.map(pt => `[P${pt.partNum}](${pt.relUrl})`).join(' ')}
- **Thesis & Scope:** **Problem:** ${brief.problem || ''} — **Proves:** ${brief.proof || ''} — **Scope:** ${brief.commercial || ''}
${bulletLines.join('\n')}
`;
}

// Generate /articles/ Master Directory Page
const articlesIndexBodyHtml = `
${MASTER_SERIES_DIRECTORY_HTML}

<section class="portability-note" aria-label="Detailed article abstracts and links">
  <div class="brief-label">DETAILED INSTALLMENT ABSTRACTS, 1-CALL BRIEFS &amp; LOSSLESS PART LINKS (§01–§10)</div>
  <h2>Executive Summaries &amp; Direct Links for All Ten Articles</h2>
  <ul class="compact-series-directory">
    ${ARTICLES.map(art => {
      const brief = EXECUTIVE_BRIEFS[art.slug] || {};
      return `<li><strong>§${art.num} — <a href="/${art.slug}/">${escapeHtml(art.title)}</a></strong>: <strong>Problem:</strong> ${escapeHtml(brief.problem)} <strong>Proves:</strong> ${escapeHtml(brief.proof)} <strong>Routes:</strong> <a href="/${art.num}/brief/"><code>/${art.num}/brief/</code></a> · <a href="/${art.num}/brief.txt"><code>/${art.num}/brief.txt</code></a> · <a href="/${art.num}.md"><code>/${art.num}.md</code></a> · ${(art.parts || []).map(pt => `<a href="${pt.relUrl}">P${pt.partNum}</a>`).join(' ')}</li>`;
    }).join('\n    ')}
  </ul>
</section>
`;

const articlesDir = path.join(DIST_DIR, 'articles');
fs.mkdirSync(articlesDir, { recursive: true });
fs.writeFileSync(
  path.join(articlesDir, 'index.html'),
  generateHtml({
    title: "All 10 AINA Architecture Articles, 1-Call Briefs & Lossless Chunks",
    subtitle: "Complete directory of 1-call briefs, full articles, raw markdown, lossless Part chunks, and 3-step technical digests.",
    contentHtml: articlesIndexBodyHtml,
    currentSlug: 'articles',
    compactChrome: true,
    canonicalOverride: 'https://blayneaina.com/articles/'
  }),
  'utf8'
);

// Generate series digests
const DIGEST_GROUPS = [
  {
    num: 1,
    slug: 'digest-1',
    title: 'AINA Series Technical Digest 1 of 3: Articles §01, §02 & §03',
    subtitle: 'Sections, flattened tables, 7-opcode EISA grammar, Claim Cards, and direct part links for Articles §01–§03.',
    articles: ARTICLES.slice(0, 3)
  },
  {
    num: 2,
    slug: 'digest-2',
    title: 'AINA Series Technical Digest 2 of 3: Articles §04, §05 & §06',
    subtitle: 'Sections, flattened tables, Room coordination, typed leases, dual-tier vaults, and Claim Cards for Articles §04–§06.',
    articles: ARTICLES.slice(3, 6)
  },
  {
    num: 3,
    slug: 'digest-3',
    title: 'AINA Series Technical Digest 3 of 3: Articles §07–§10',
    subtitle: 'Act pinning, break-glass epochs, peer review, and the October 13 SQLite case for Articles §07–§10.',
    articles: ARTICLES.slice(6)
  }
];

DIGEST_GROUPS.forEach(dg => {
  const digestNavP = `<p class="part-compact-nav"><strong>FAST 3-STEP SERIES DIGEST ${dg.num}/3</strong> — <a href="/articles/digest-1/">Digest 1 (§01–§03)</a> · <a href="/articles/digest-2/">Digest 2 (§04–§06)</a> · <a href="/articles/digest-3/">Digest 3 (§07–§10)</a> · <a href="/ai-brief/">1-Page Master Brief</a> · <a href="/articles/">All 10 Articles</a> · <a href="/research-assurance/">Assurance</a> · <a href="/refusal-proof/">Proof</a></p>`;
  const digestMd = dg.articles.map(a => extractArticleDigestMarkdown(a)).join('\n');
  const digestDir = path.join(articlesDir, dg.slug);
  fs.mkdirSync(digestDir, { recursive: true });
  fs.writeFileSync(
    path.join(digestDir, 'index.html'),
    generateHtml({
      title: dg.title,
      subtitle: dg.subtitle,
      contentHtml: digestNavP + '\n' + marked.parse(digestMd) + '\n' + digestNavP,
      currentSlug: 'articles',
      isPartPage: true,
      compactChrome: true,
      canonicalOverride: `https://blayneaina.com/articles/${dg.slug}/`,
      robotsContent: 'noindex, follow'
    }),
    'utf8'
  );
});

// Generate single-page series brief (/ai-brief/ and /ai-brief.txt)
const articleMetaSummaries = ARTICLES.map(art => ({
  art,
  brief: EXECUTIVE_BRIEFS[art.slug] || {},
  ...getArticleClaimSummaryFromMd(art)
}));

const aiBriefMd = [
  `**Quick Routes:** [Plain-Text Brief (/ai-brief.txt)](https://blayneaina.com/ai-brief.txt) · [All 10 Articles (/articles/)](https://blayneaina.com/articles/) · [Digest 1](/articles/digest-1/) · [Digest 2](/articles/digest-2/) · [Digest 3](/articles/digest-3/) · [Assurance](/research-assurance/) · [Refusal Proof](/refusal-proof/) · [GitHub](https://github.com/SquadForge/blayne.aina) · Author: Blayne Aina (<me@blayneaina.com>, Denver, CO)`,
  `- **Core Architecture & Three-Layer TCB Bounds (A2E + EISA + Canonical Contract Binding):** AI models operate as untrusted proposal generators without direct execution standing. **Layer 1 (Pre-Parse §03.1, \`src/eisa/strict.rs\`):** \`MAX_SUBMISSION_BYTES=1,048,576\`, \`MAX_REQUESTED_ACT_BYTES=65,536\`, \`MAX_EVIDENCE_REF_BYTES=4,096\`, \`MAX_ACTS=256\`, \`Fracture\`/\`Forge\` stage homogeneity, \`visit_map\` duplicate-key rejection, \`visit_f64\` non-finite rejection. **Layer 2 (12 Closed Draft-07 Schemas in \`proof/schemas/\`):** recursive \`additionalProperties: false\`, 10-key \`ACT_KEYS\` envelope, **7 closed opcodes** (\`BindEvidenceTag\`, \`RequestHumanReview\`, \`RejectUnlawfulAct\`, \`AssertLayoutRelation\`, \`AssertDuplicatePair\`, \`AssertTransitiveClosure\`, \`ProposePartition\`), integer \`confidence\` (\`0..10000\`, zero floats), **17-tag Evidence Alphabet** (\`15\` non-inferential \`DirectEvidenceTag\` in \`BindEvidenceTag\` [14 \`Positive\` + 1 \`Counter\` \`DOMAIN_ROOT_MISMATCH\`] + \`2\` \`InferentialEvidenceTag\` [\`TRANSITIVE_CLOSURE_APPLIED\`, \`TRANSITIVE_CHAIN_DEPTH_1\`] reserved for \`AssertTransitiveClosure\`, evaluated by **12 deterministic comparators**), **47 fault codes**, RFC 6901 depth \`<= 8\` (\`<= 256B\`). **Layer 3 (Four-Gate Machine & Windows NT \`squad.exe\`):** \`MAX_CASE_BYTES=4,194,304\`, \`MAX_CASE_RECORDS=1,000\`, \`MAX_VALUE_CHARS=1,024\`, \`MIN_PHONE_DIGITS=7\`, \`eisa.fracture.contact/1\` & \`eisa.forge.document_layout/1\`, \`CreateProcessW(CREATE_SUSPENDED)\` + \`PssCaptureSnapshot\` (\`act-pin\`), \`FILE_SHARE_READ\` exclusion, SQLite \`row_version\`.`,
  `- **Stage-Zero Forensic Document Parser (\`src/doc_source/\`) ↔ Server-Cut Evidence (\`srv_\`/\`ev_\`) ↔ EISA Gate 4 Coupling (§02–§03):** Build-time \`SQUAD_PARSER_DIGEST\` (\`build.rs\`) hashes all parser & \`third_party/\` source + 2 verified \`rten\` neural OCR models (\`text-detection.rten\` \`2,520,668B\`, \`text-rec-checkpoint-s52qdbqt.rten\` \`13,801,340B\`, emitting millipixel \`OcrFact\` boxes with \`ink_contrast > 0\` filtering) bound into every RFC 8785 \`ViewManifest\`; single-open \`FILE_SHARE_READ\` capture + 14 pre-expansion downward-ratcheting \`Limits\` inside a zero-network LPAC + Job Object jail; audited \`lopdf-0.45.0\` & \`calamine-0.36.1\` forks + hand-built \`[MS-DOC]\`/\`[MS-PPT]\`/\`[MS-OXMSG]\`/\`LZFu\`/CFB/raster/\`JsonSpans\` extractors across 22 \`Kind\` & 22 \`Method\` variants; 5 status dimensions + 35-reason omission ledger; tri-split \`CellValue\` / \`CellCachedValue\` / detached \`CellFormula\` reading proofs; and integer centi-point PDF vector geometry (\`150\`/\`200\`/\`600\`) feeding EISA Gate 4 \`AssertLayoutRelation\`.`,
  `- **The Room Coordination Plane, ACK Subsystem & Mandatory NT Kernel Fencing (§04–§06):** Operates directly on shared live workspaces (code or non-Git operational folders) without Git-worktree duplication or LLM merge-conflict guesswork; fail-closed \`.squad/control/tool-policy.json\` + \`VERB_PROBE\` alias closure + monotonic \`EffectiveTier\` (progressing toward room-purpose dynamic tool projection); **ACK Subsystem** (\`pairing_message_digest\` prefix chains + 24 KiB post-redaction \`dlv_\` receipts + \`WITH RECURSIVE\` causal-parent Work Gate; read receipt strictly &ne; approval/comprehension/vote); visibility-closed \`squad.room_memory.v1\` + semantic-vector isolation from the admission gate + idempotent \`refresh_id\` post-compaction rehydration; atomic \`dist\`/build-input exclusion (\`package_source_exclusion\`) & task-scoped release fencing (\`task_lease_mismatch\`); **mandatory Windows NT \`FILE_SHARE_READ\` exclusion** (where POSIX \`flock\`/\`fcntl\` is advisory and Linux 5.15 removed mandatory locking) + 5-role \`NtSetInformationFile\` handle exchange; non-destructive Amber integrity repair + provenance-checked \`share_mode(0)\` 3-phase crash-journaled console rescue; and push-only federation (\`federation_pull_refused\`).`,
  `- **Verified Public Evidence & IP/Research Scope:** **MIT-Licensed Offline Verifier (\`python eisa_verifier.py --self-test\` / \`proof/verify_refusal_proof.py\`):** \`39/39\` \`SHA256SUMS.txt\` match, \`4/4\` deterministic refusal records (Cases A/B/C/D; Case C \`contacts.db\` \`16,384\` bytes SHA-256 \`362088a1...b47d719\` unchanged, \`0\` effects, \`0\` model calls, \`requested_act_mismatch\`), \`45/45\` conformance cases (\`25\` governance + \`20\` evidence), \`18/18\` positive + \`26/26\` negative schema/pre-parse tests across all 12 schemas. **Downloadable Briefs (\`/research-assurance/#public-briefs\`):** 2-Page Technical Overview, Defense Quad Chart & Principal Architect CV PDFs. **Semantic Switch (Parked Alpha):** archived synthetic transport fixtures (\`20/20\` blocks, \`23/23\` relations, \`0\` provider calls; not a privacy claim). **3 USPTO Provisionals (Apr–May 2026):** Provisional #1 (AINA Protocol, Apr 12, 2026), Provisional #2 (Omnibus Parts 2A & 2B: Semantic Switch/MX2MX & Topological Physics/EISA, May 2, 2026), Provisional #3 (A2E Governance, May 15, 2026). **5 Research Work Packages:** \`PRJ-TW-01\` (Assurance Initiative & cross-framework A2E), \`PRJ-LC-01\` / \`PRJ-PCNA-V2\` (\`eisa-core\`/\`pcna-verifier\`, \`Authenticated PCNA v2\` + audit), \`PRJ-CG-02\` / \`PRJ-BENCH-250\` (250-case AI-control study), \`PRJ-TAIF-01\` / \`PRJ-EISA-LEAN4\` (Lean 4 \`eisa-lean4\` + 10k crash-recovery benchmark), \`PRJ-NAVY-01\` / \`PRJ-HARDENER\` (\`AINA-LinuxHardener\` + pre-execution barrier).`,
  ...articleMetaSummaries.map(({ art, brief, sectionsSummary, claimSnippet }) =>
    `- **§${art.num} — [${art.shortTitle}](/${art.num}/brief/)** ([Full](/${art.slug}/) · [.md](/${art.num}.md) · [brief.txt](/${art.num}/brief.txt) · ${art.parts.length} parts): **Problem:** ${brief.problem || ''} **Proves:** ${brief.proof || ''} **Sections:** ${sectionsSummary}.${claimSnippet ? ` **Claim Card:** ${claimSnippet}` : ''}`
  )
].join('\n');

const aiBriefDir = path.join(DIST_DIR, 'ai-brief');
fs.mkdirSync(aiBriefDir, { recursive: true });
fs.writeFileSync(
  path.join(aiBriefDir, 'index.html'),
  generateHtml({
    title: "AINA Master One-Page Technical Brief (§01–§10, Proofs, TCB & IP)",
    subtitle: "Complete architecture digest of all 10 installments, 3 enforcement layers, 7 opcodes, public proof metrics, 3 USPTO provisionals, and 5 PRJ packages.",
    contentHtml: marked.parse(aiBriefMd),
    currentSlug: 'ai-brief',
    isPartPage: true,
    compactChrome: true,
    canonicalOverride: 'https://blayneaina.com/ai-brief/'
  }),
  'utf8'
);

const aiBriefTxt = [
  '# AINA MASTER ONE-CALL TECHNICAL BRIEF — blayneaina.com (All 10 Articles §01–§10 + Proofs + TCB + IP)',
  'Author: Blayne Aina (Denver, CO; USMC Veteran) | Contact: me@blayneaina.com | Repo: https://github.com/SquadForge/blayne.aina | Web Brief: https://blayneaina.com/ai-brief/ | Full Corpus: https://blayneaina.com/llms-full.txt',
  'Fast Routes (Mechanically Bounded UTF-8 Tiers): Tier 0 <=2KB /llms-orientation.txt | Tier 1 <=16KB /ai-brief.txt & /llms.txt | Tier 2 (10k-15k chars) /01/brief.txt .. /10/brief.txt | Tier 3 (<=12KiB payload, SHA-256-verifiable) /01/part-1.txt .. & /research-assurance/part-1.txt.. | Claim Registry /claims.json | Corpus Manifest /corpus-manifest.json | Act Lab /act-lab/',
  'Layer 1 (Pre-Parse): MAX_SUBMISSION_BYTES=1,048,576; MAX_REQUESTED_ACT_BYTES=65,536; MAX_EVIDENCE_REF_BYTES=4,096; MAX_ACTS=256; Fracture/Forge stage homogeneity; visit_map dup-key reject; visit_f64 non-finite reject.',
  'Layer 2 (12 Draft-07 Schemas): recursive additionalProperties=false; 10 ACT_KEYS; 7 closed opcodes (BindEvidenceTag, RequestHumanReview, RejectUnlawfulAct, AssertLayoutRelation, AssertDuplicatePair, AssertTransitiveClosure, ProposePartition); integer confidence 0..10000 (0 floats); 17-tag Evidence Alphabet (15 DirectEvidenceTag in BindEvidenceTag [14 Positive + 1 Counter DOMAIN_ROOT_MISMATCH] + 2 InferentialEvidenceTag [TRANSITIVE_CLOSURE_APPLIED, TRANSITIVE_CHAIN_DEPTH_1] reserved for AssertTransitiveClosure, 12 comparators); 47 fault codes; RFC 6901 depth<=8 (<=256B).',
  'Layer 3 (Four-Gate Machine & squad.exe NT): MAX_CASE_BYTES=4,194,304; MAX_CASE_RECORDS=1,000; MAX_VALUE_CHARS=1,024; MIN_PHONE_DIGITS=7; profiles eisa.fracture.contact/1 & eisa.forge.document_layout/1 across 5 stages (Mesh/Fracture/Forge/Shield/Room); CreateProcessW(CREATE_SUSPENDED)+PssCaptureSnapshot (act-pin); FILE_SHARE_READ exclusion; 5-role NtSetInformationFile class 65 handle exchange; SQLite row_version.',
  'Stage-Zero Forensic Parser (src/doc_source/) <-> Server-Cut Evidence (srv_/ev_) <-> EISA Gate 4: build-pinned SQUAD_PARSER_DIGEST + 2 verified rten OCR models (2,520,668B & 13,801,340B; millipixel OcrFact + ink_contrast>0); single-open FILE_SHARE_READ + 14 budgets in LPAC+Job jail; audited lopdf/calamine forks + [MS-DOC]/[MS-PPT]/[MS-OXMSG]/LZFu/CFB/raster/JsonSpans across 22 Kind & 22 Method; 5 status dims + 35-reason omission ledger; tri-split CellValue/CellCachedValue/CellFormula proofs; integer centi-point LayoutFact (150/200/600).',
  'The Room, ACK Subsystem & Mandatory NT Fencing (§04-§06): non-Git shared-workspace concurrency without worktree duplication or LLM merge guesswork; fail-closed tool-policy.json + VERB_PROBE alias closure + EffectiveTier (room-purpose tool scoping in progress); ACK Subsystem (pairing prefix chains + 24KiB post-redaction dlv_ receipts + recursive causal CTE Work Gate; read receipt != approval/vote); visibility-closed squad.room_memory.v1 + vector isolation from admission gate + idempotent refresh_id; atomic dist/build-input & task-scoped lease fencing; mandatory NT FILE_SHARE_READ exclusion (vs POSIX advisory locks / Linux 5.15 removal) + 5-role NtSetInformationFile; Amber self-repair + provenance-checked share_mode(0) 3-phase console rescue; push-only federation.',
  'Verified Public Evidence: python proof/verify_refusal_proof.py -> 39/39 SHA256SUMS.txt PASS; 4/4 refusal cases (Case C contacts.db 16,384B SHA-256 362088a1...b47d719 unchanged, 0 effects, 0 model calls, requested_act_mismatch); 45/45 conformance (25 governance + 20 evidence; candidate squad.exe 56,239,616B SHA-256 94d26802...13e59f4b5, source capture 36a74aa3...369645499); 18/18 pos + 26/26 neg tests across 12 schemas. Semantic Switch (parked alpha transport fixtures only; not a privacy claim): 20/20 blocks, 23/23 relations, 0 provider calls.',
  'IP & Funded R&D Roadmap: 3 USPTO Provisionals (Apr-May 2026): Provisional #1 (AINA Protocol, Apr 12, 2026), Provisional #2 (Omnibus Parts 2A & 2B: Semantic Switch/MX2MX & Topological Physics/EISA, May 2, 2026), Provisional #3 (A2E Governance, May 15, 2026). 5 Work Packages: PRJ-TW-01 (Assurance Initiative & cross-framework A2E), PRJ-LC-01 / PRJ-PCNA-V2 (eisa-core/pcna-verifier, Authenticated PCNA v2 + audit), PRJ-CG-02 / PRJ-BENCH-250 (250-case AI-control study), PRJ-TAIF-01 / PRJ-EISA-LEAN4 (Lean 4 eisa-lean4 + 10k crash-recovery), PRJ-NAVY-01 / PRJ-HARDENER (AINA-LinuxHardener + pre-execution barrier).',
  ...articleMetaSummaries.flatMap(({ art, brief, sectionsSummary, claimSnippet }) => [
    `§${art.num} (${art.title}) [Brief: https://blayneaina.com/${art.num}/brief/ | Raw: https://blayneaina.com/${art.num}.md | Parts: ${art.parts.length}]: Problem: ${brief.problem || ''} | Proves: ${brief.proof || ''}`,
    `§${art.num} Specs & Claim Card: Sections: ${sectionsSummary}.${claimSnippet ? ` Claim Card: ${claimSnippet}` : ''}`
  ])
].join('\n');
fs.writeFileSync(path.join(DIST_DIR, 'ai-brief.txt'), aiBriefTxt + '\n', 'utf8');

// Generate /llms-orientation.txt (Tier 0 <= 2,048 UTF-8 bytes), /corpus-manifest.json, /claims.json, /claims/, and /act-lab/
const totalArticleChunks = ARTICLES.reduce((acc, a) => acc + a.parts.length, 0);

const llmsOrientationTxt = [
  '# AINA ORIENTATION (TIER 0 <= 2 KB) — blayneaina.com',
  'Thesis: Probabilistic AI outputs are untrusted proposals that cannot authorize their own execution. AINA enforces server-cut evidence (srv_/ev_), closed 7-opcode EISA admissibility, non-Git Room coordination (procedural ACK receipts distinct from epistemic approval, vector isolation), mandatory NT FILE_SHARE_READ kernel exclusion, non-destructive Amber vaults, and OS act-pinning at the commit boundary.',
  'Author: Blayne Aina (Denver, CO; USMC Veteran) | Contact: me@blayneaina.com | Repo: https://github.com/SquadForge/blayne.aina',
  'Offline-Verifiable Today (MIT eisa_verifier.py): 39/39 SHA256SUMS, 4/4 refusal receipts (Case C contacts.db 16,384B unchanged, 0 effects + Case D reason-only), 45/45 recorded NT cases (including 20/20 evidence cases), 12 closed schemas (18/18 pos, 26/26 neg tests).',
  'Not Claimed Today: 0 external production deployments; offline bundle check != live squad.exe reproduction; Ed25519/TPM PCNA v2, Linux port, Lean 4, and 250-case study are proposed R&D.',
  'Bounded UTF-8 Reading Tiers (all verified in /publication-conformance.json):',
  '- Tier 0 (<=2 KB): /llms-orientation.txt (this file)',
  '- Tier 1 (<=16 KB): /ai-brief.txt (all §01-§10 summary) | /llms.txt (chunk directory)',
  '- Tier 2 (10k-15k chars): /01/brief.txt .. /10/brief.txt (per-article technical briefs)',
  `- Tier 3 (<=12 KiB payload / <=13.5 KB file): ${totalArticleChunks} SHA-256-verifiable lossless article chunks (/01/part-1.txt ..) + ${raChunksMeta.length} assurance chunks (/research-assurance/part-1.txt ..)`,
  '- Machine Registries: /corpus-manifest.json (chunk digests) | /claims.json & /claims/ (Claim-to-Evidence Registry) | /act-lab/ (Interactive Validator)',
  '- Tier 4 (Unbounded): /01.md .. /10.md (complete articles) | /llms-full.txt (complete corpus)'
].join('\n') + '\n';
fs.writeFileSync(path.join(DIST_DIR, 'llms-orientation.txt'), llmsOrientationTxt, 'utf8');

const corpusManifest = {
  schema: 'aina.corpus.manifest.v1',
  generated_on: BUILD_DATE,
  chunk_envelope_format: 'AINA CORPUS v1.1 (--- BEGIN PAYLOAD --- / --- END PAYLOAD ---)',
  reading_tiers: [
    { tier: 0, name: 'Orientation', max_utf8_bytes: 2048, routes: ['/llms-orientation.txt'] },
    { tier: 1, name: 'Master Brief & Index', max_utf8_bytes: TIER_ONE_MAX_BYTES, routes: ['/ai-brief.txt', '/llms.txt'] },
    { tier: 2, name: 'Per-Article Technical Briefs', max_utf8_bytes: 16384, routes: ARTICLES.map(a => `/${a.num}/brief.txt`) },
    { tier: 3, name: 'Verifiable Lossless Chunks', max_payload_utf8_bytes: 12288, max_file_utf8_bytes: CHUNK_FILE_MAX_BYTES, total_article_chunks: totalArticleChunks, total_assurance_chunks: raChunksMeta.length },
    { tier: 4, name: 'Unbounded Full Corpus', max_utf8_bytes: null, routes: [...ARTICLES.map(a => `/${a.num}.md`), '/llms-full.txt'] }
  ],
  articles: ARTICLES.map(art => ({
    num: art.num,
    slug: art.slug,
    title: art.title,
    canonical_url: `https://blayneaina.com/${art.slug}/`,
    raw_md_url: `https://blayneaina.com/${art.num}.md`,
    raw_md_utf8_bytes: fs.readFileSync(path.join(DIST_DIR, `${art.num}.md`)).length,
    raw_md_sha256: sha256Hex(fs.readFileSync(path.join(DIST_DIR, `${art.num}.md`))),
    brief_txt_url: `https://blayneaina.com/${art.num}/brief.txt`,
    brief_utf8_bytes: utf8Bytes(fs.readFileSync(path.join(DIST_DIR, art.num, 'brief.txt'), 'utf8')),
    source_utf8_bytes: art.sourceBytes,
    source_unicode_chars: art.sourceChars,
    source_sha256: art.sourceSha256,
    source_note: 'source_sha256 hashes the canonical article body (exact byte-for-byte concatenation of chunk payloads); raw_md_sha256 hashes /NN.md, which prepends a 2-line title/canonical-URL header and trailing newline.',
    chunk_count: art.parts.length,
    chunks: art.parts.map(pt => ({
      chunk: pt.partNum,
      of: pt.totalParts,
      txt_url: pt.txtUrl,
      html_url: pt.url,
      sections: pt.sections,
      payload_utf8_bytes: pt.bytes,
      payload_unicode_chars: pt.chars,
      payload_sha256: pt.payloadSha256,
      file_utf8_bytes: pt.fileBytes,
      file_sha256: pt.fileSha256
    }))
  })),
  research_assurance: {
    canonical_url: 'https://blayneaina.com/research-assurance/',
    source_utf8_bytes: utf8Bytes(raPlainSource),
    source_sha256: raSourceSha256,
    chunk_count: raChunksMeta.length,
    chunks: raChunksMeta.map(c => ({
      chunk: c.partNum,
      of: c.totalParts,
      txt_url: c.url,
      sections: c.sections,
      payload_utf8_bytes: c.payloadBytes,
      payload_unicode_chars: c.payloadChars,
      payload_sha256: c.payloadSha256,
      file_utf8_bytes: c.fileBytes,
      file_sha256: c.fileSha256
    }))
  }
};
fs.writeFileSync(path.join(DIST_DIR, 'corpus-manifest.json'), JSON.stringify(corpusManifest, null, 2) + '\n', 'utf8');

// Machine-Readable Claim-to-Evidence Registry (/claims.json and /claims/)
const CLAIM_REGISTRY = [
  {
    id: 'AINA-CLAIM-STAGE0-001',
    domain: 'Stage Zero & Machine Standing (§01)',
    title: 'Separation of probabilistic proposal from consequence-bearing act',
    proposition: 'Model outputs, OAuth credentials, JSON schema validity, and HTTP 200 responses do not establish authority to mutate protected state; every mutation requires transition-specific machine standing across actor, evidence, target pre-state, lease generation, and execution identity.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: true, IndependentlyReproduced: false, FormallyVerified: false, Proposed: false },
    evidence: ['/01-an-ai-output-is-not-an-act/', '/proof/schemas/squad.eisa.act_envelope.v1.json', '/proof/schemas/squad.requested_act.v1.json'],
    assumptions: 'Local host OS kernel and interactive operator console remain within the v1 TCB.',
    established_scope: 'Architectural contract, closed Draft-07 schema envelopes, and author-controlled Windows NT reference gate.',
    not_established: 'Universal coverage of undeclared side-effect channels or external customer production deployment.'
  },
  {
    id: 'AINA-CLAIM-EPIST-002',
    domain: 'Forensic Ingestion & Server-Cut Evidence (§02)',
    title: 'Out-of-bounds evidence selector refusal & bounded absence accounting',
    proposition: 'Evidence references must resolve to controller-cut srv_/ev_ spans inside committed views with 35-reason omission accounting; out-of-bounds byte/scalar selectors fail closed before serving without mutating source bytes.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: true, IndependentlyReproduced: false, FormallyVerified: false, Proposed: false },
    evidence: ['/02-zero-trust-document-ingestion-and-server-cut-evidence/', '/proof/refusal/evidence-selector.json', '/proof/refusal/fixtures/er-repeat.txt', '/proof/schemas/squad.evidence.view.v1.json'],
    assumptions: 'Document ingestion executes through the pinned LPAC worker and committed ViewManifest.',
    established_scope: 'Case A recorded refusal (selector 0..9999 on 26-char node -> selector_out_of_bounds; 65/65 er-repeat.txt bytes unchanged, SHA-256 bf15f863...caa2f8c) and 20/20 recorded evidence manifest.',
    not_established: 'Independent third-party execution of the private LPAC parser binary across arbitrary malformed corpus wild-types.'
  },
  {
    id: 'AINA-CLAIM-EISA-003',
    domain: 'EISA Four-Gate Verdict Machine (§03)',
    title: 'Closed 7-opcode acyclic grammar, non-authorizing confidence & counterevidence check',
    proposition: 'Admissible EISA_ACT_V1 envelopes are restricted to 10 closed keys, 7 opcodes across 4 DAG layers, 17 evidence tags, 12 comparators, 47 fault codes, and integer 0..10000 bps confidence (ignored by admission predicates), faulting on suppressed counterevidence.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: true, IndependentlyReproduced: false, FormallyVerified: false, Proposed: false },
    evidence: ['/03-eisa-four-gate-verdict-machine-and-entity-resolution/', '/proof/schemas/squad.eisa.act_envelope.v1.json', '/proof/verify_refusal_proof.py', '/act-lab/'],
    assumptions: 'Layer-1 strict JSON pre-parse precedes Layer-2 schema and Layer-3 stateful DAG recognition.',
    established_scope: '18/18 positive and 26/26 negative Draft-07 + pre-parse bound tests in MIT offline verifier (eisa_verifier.py).',
    not_established: 'Machine-checked Lean 4 termination and verdict-uniqueness proofs (scoped as future R&D under PRJ-TAIF-01).'
  },
  {
    id: 'AINA-CLAIM-ROOM-004',
    domain: 'The Room Coordination Plane & ACK Subsystem (§04)',
    title: 'Causal Work Gate, procedural ACK Subsystem, fail-closed tool policy & visibility-closed memory export',
    proposition: 'Multi-agent work, delivery, and execution obligations are governed through persisted Room state trees, 192-bit project identities, fail-closed tool policy with VERB_PROBE alias closure, procedural ACK receipts strictly separated from comprehension/approval, recursive causal-parent Work Gate, visibility-closed squad.room_memory.v1 (with semantic vectors isolated from the admission gate), build-captain dist exclusion, and 18-field deadline-consuming wake permits.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: false, IndependentlyReproduced: false, FormallyVerified: false, Proposed: false },
    evidence: ['/04-the-room-why-git-and-chat-are-not-coordination-planes/', '/proof/conformance/conformance_45_manifest.json'],
    assumptions: 'Single-workstation Windows NT local filesystem custody.',
    established_scope: 'Specification in §04 and author-recorded candidate conformance transcripts.',
    not_established: 'Multi-machine distributed consensus, room-purpose dynamic tool projection completion, decoupled perception-based surface actuation replacing legacy wake adapters, external IDE qualification, or public source release of squad-connector.'
  },
  {
    id: 'AINA-CLAIM-LEASE-005',
    domain: 'Typed Leases & Mandatory NT Kernel Write Exclusion (§05)',
    title: 'Unleased write refusal, stale-generation refusal, dist/task fencing & mandatory NT FILE_SHARE_READ exclusion',
    proposition: 'Protected mutations require an active typed lease at the current monotonic workspace generation with atomic dist/build-input and task-scoped release fencing; long-lived Windows NT servers hold mandatory FILE_SHARE_READ handles (contrasted with POSIX advisory locking) to block later incompatible opens while refusing unleased or stale-generation writes.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: true, IndependentlyReproduced: false, FormallyVerified: false, Proposed: false },
    evidence: ['/05-expiry-is-not-fencing-typed-leases-and-kernel-write-exclusion/', '/proof/refusal/unleased-write.json', '/proof/refusal/stale-generation.json', '/proof/schemas/squad.lease.declarations.v1.json'],
    assumptions: 'Long-lived coordinator process holds the Win32 handle; volume is local NTFS/ReFS.',
    established_scope: 'Case B (ungated.txt 3/3 bytes unchanged, SHA-256 2d27fbdf...debadcf) and Case D (reason-only stale_lease_generation expected 8, current 1 prior to target creation).',
    not_established: 'Retroactive revocation of pre-existing handles/mappings, kernel exclusion during short-lived advisory CLI leases, POSIX/Linux mandatory parity (PRJ-NAVY-01), or defense against privileged whole-volume snapshot restore.'
  },
  {
    id: 'AINA-CLAIM-VAULT-006',
    domain: 'Dual-Tier Vaults, Forensic Quarantine & Owner Rescue (§06)',
    title: 'Certified Primary baselines, Amber Quarantine, non-destructive self-repair & 3-phase console rescue',
    proposition: 'Governed checkouts certify Primary state-0 baselines with readback verification while preserving per-edit and divergent release bytes in content-addressed Amber Quarantine, supporting non-destructive Amber integrity self-repair and provenance-checked share_mode(0) 3-phase crash-journaled console rescue.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: false, IndependentlyReproduced: false, FormallyVerified: false, Proposed: false },
    evidence: ['/06-rollback-is-not-erasure-dual-tier-vaults-and-ungated-quarantine/', '/proof/conformance/conformance_45_manifest.json'],
    assumptions: 'Local vault storage remains intact under host TCB; active mtime sentinel is an anomaly heuristic only; console rescue in-place write is explicitly non-crash-atomic.',
    established_scope: 'Author-tested conformance cases and SHA-256 release verification semantics (§06).',
    not_established: 'Tamper-proof mtime bypass detection (defeated by SetFileTime), deletion-proof immutable storage against host admin, crash-atomic console rescue writes, or reversal of already-transmitted external effects.'
  },
  {
    id: 'AINA-CLAIM-ACTPIN-007',
    domain: 'Act-Pinning & Approval Laundering Defense (§07)',
    title: 'Case C: Worker parameter substitution refused with zero SQLite destination effects',
    proposition: 'When a worker substitutes a schema-valid SQLite field value ("Unrequested but valid value") for the controller-pinned RequestedAct ("Controller fixed value"), the commit gate aborts with requested_act_mismatch and zero destination mutations.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: true, IndependentlyReproduced: false, FormallyVerified: false, Proposed: false },
    evidence: ['/07-defeating-approval-laundering-act-pinning-and-successor-grants/', '/proof/refusal/act-pinning.json', '/proof/refusal/fixtures/contacts.db', '/proof/schemas/squad.requested_act.v1.json', '/refusal-proof/#sqlite-forensics-title'],
    assumptions: 'Single-row SQLite destination bounded to <=64 fields and <=16 KiB payload under Windows NT supervisor.',
    established_scope: 'Recorded Case C receipt and preserved 16,384-byte contacts.db fixture (pre/post SHA-256 362088a1...b47d719 match, row_version 1->1, trigger counter n=0, 0 model calls).',
    not_established: 'Independent external re-execution of the private squad.exe binary or hardware-signed receipt authorship.'
  },
  {
    id: 'AINA-CLAIM-STOP-008',
    domain: 'Sovereign Break-Glass & Candidate Gate (§08)',
    title: 'Asymmetric latch-first stop & 45/45 recorded candidate conformance battery',
    proposition: 'Any admitted caller can engage a latch-first stop while drain/recovery requires an non-MCP operator console (structurally backed by §07 worker confinement); candidate release requires 45/45 governance+evidence cases.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: true, IndependentlyReproduced: false, FormallyVerified: false, Proposed: false },
    evidence: ['/08-sovereign-kill-switch-break-glass-epochs-and-conformance-gate/', '/proof/conformance/conformance_45_manifest.json', '/proof/conformance/evidence_20_manifest.json', '/proof/conformance/binary_attestation.json'],
    assumptions: 'Console-recovery sovereignty structurally depends on §07 AppContainer/LPAC worker confinement because same-user processes can allocate ConPTY.',
    established_scope: 'Offline-verifiable manifest consistency bound to candidate squad.exe digest 94d26802...13e59f4b5 (118.753576s full harness wall-clock).',
    not_established: 'Independent third-party certification, biometric human proof, or standalone per-gate millisecond latency benchmarks.'
  },
  {
    id: 'AINA-CLAIM-SWITCH-009',
    domain: 'Semantic Switch Synthetic Testbed (Parked Alpha · §03)',
    title: 'Synthetic block relabeling invariance & exact edit-relation transport (parked alpha)',
    proposition: 'On published synthetic fixtures, the standalone Semantic Switch alpha preserves 20/20 block relabeling invariance and 23/23 exact native edit relations with zero external provider calls. Broader Provisional #2A concepts (AKO, honeypot traps, MX2MX) are unimplemented design specifications and are not claimed as built here.',
    statuses: { Specified: true, Implemented: true, AuthorTested: true, OfflineVerifiable: true, IndependentlyReproduced: false, FormallyVerified: false, Proposed: true },
    evidence: ['/semantic-switch-proof/', '/proof/semantic-switch/iso.result.json', '/proof/semantic-switch/iso.relations.json', '/proof/semantic-switch/verify.py'],
    assumptions: 'Evaluated on archived synthetic fixtures only; parked outside the active execution-governance claim base.',
    established_scope: 'Offline-verifiable deterministic transport and edit-relation isomorphism on published synthetic fixtures.',
    not_established: 'Cryptographic anonymity, differential privacy, cross-release unlinkability (internal Weisfeiler–Lehman graph probes showed 80%+ structural linkage on component payloads), AKO/MX2MX runtime implementation, production entity-resolution accuracy on noisy prose, or real contact-corpus validation.'
  },
  {
    id: 'AINA-CLAIM-RD-010',
    domain: 'Foreground Research Roadmap (PRJ-TW/LC/CG/TAIF/NAVY)',
    title: 'Proposed R&D: Authenticated PCNA v2, Lean 4 mechanization, 250-case study & Linux parity',
    proposition: 'Ed25519/TPM 2.0 receipt signing (PRJ-LC-01), Lean 4 mechanization & 10k crash benchmark (PRJ-TAIF-01), 250-case LLM-judge comparison (PRJ-CG-02), Rocky/RHEL 9 pre-exec barrier (PRJ-NAVY-01), and Tier 4 FPGA latches are scoped foreground research.',
    statuses: { Specified: true, Implemented: false, AuthorTested: false, OfflineVerifiable: false, IndependentlyReproduced: false, FormallyVerified: false, Proposed: true },
    evidence: ['/research-assurance/#baseline-vs-proposed', '/research-assurance/#research-questions', '/09-bring-one-real-boundary-work-with-blayne/'],
    assumptions: 'Subject to R&D execution and independent external evaluation.',
    established_scope: 'Explicitly demarcated research specifications, falsification criteria, and interface schemas.',
    not_established: 'None of these foreground milestones are claimed as built, deployed, or verified today.'
  }
];

// Presentation bindings must resolve to the authoritative registry and article list.
for (const contract of [HOMEPAGE.meta.STANDING_SIMULATION_CONTRACT, HOMEPAGE.meta.ACCOUNT_484_HISTORY_CONTRACT]) {
  for (const id of contract.claimIds) if (!CLAIM_REGISTRY.some(claim => claim.id === id)) throw new Error(`Unknown homepage claim: ${id}`);
}
const mappedArticles = HOMEPAGE.meta.ARCHITECTURE_QUESTIONS_MAP.flatMap(zone => zone.articles);
if (mappedArticles.length !== ARTICLES.length || new Set(mappedArticles.map(article => article.slug)).size !== ARTICLES.length) throw new Error('Homepage map must contain each canonical article exactly once');
for (const article of mappedArticles) {
  if (!ARTICLES.some(canonical => canonical.slug === article.slug && canonical.num === article.num)) throw new Error(`Unknown homepage article: ${article.slug}`);
  for (const id of article.claimIds) if (!CLAIM_REGISTRY.some(claim => claim.id === id)) throw new Error(`Unknown homepage map claim: ${id}`);
}
for (const exhibit of HOMEPAGE_D.evidence.exhibits) {
  for (const id of exhibit.claimIds) if (!CLAIM_REGISTRY.some(claim => claim.id === id)) throw new Error(`Unknown homepage exhibit claim: ${id}`);
}

const claimsJsonPayload = {
  schema: 'aina.claims.registry.v1',
  generated_on: BUILD_DATE,
  total_claims: CLAIM_REGISTRY.length,
  status_definitions: {
    Specified: 'Defined in the public §01–§09 specification.',
    Implemented: 'Corresponding Rust/tooling implementation exists in the author workspace.',
    AuthorTested: 'Exercised in recorded author-controlled runs on Windows NT.',
    OfflineVerifiable: 'Public receipt, fixture, or schema consistency can be independently checked offline via MIT eisa_verifier.py.',
    IndependentlyReproduced: 'An external party independently executed the runtime and reproduced the behavior (0 claims today).',
    FormallyVerified: 'Machine-proved in a theorem prover under explicit assumptions (0 claims today; scoped in PRJ-TAIF-01).',
    Proposed: 'Future research or engineering milestone — explicitly not claimed as completed baseline.'
  },
  claims: CLAIM_REGISTRY
};
fs.writeFileSync(path.join(DIST_DIR, 'claims.json'), JSON.stringify(claimsJsonPayload, null, 2) + '\n', 'utf8');

const claimsDir = path.join(DIST_DIR, 'claims');
fs.mkdirSync(claimsDir, { recursive: true });
const claimsPageHtml = `
<div class="subpage-purpose">Machine-Readable JSON: <a href="/claims.json"><code>https://blayneaina.com/claims.json</code></a> · Publication Gate Report: <a href="/publication-conformance.json"><code>/publication-conformance.json</code></a> · Interactive Lab: <a href="/act-lab/"><code>/act-lab/</code></a> · Corpus Manifest: <a href="/corpus-manifest.json"><code>/corpus-manifest.json</code></a></div>
<section class="portability-note">
  <h2>Assurance Status Taxonomy (Zero Conflation Between Offline Checks &amp; Live Runtime Reproduction)</h2>
  <p>Every material claim below carries explicit coexisting maturity flags. Notably, <strong><code>IndependentlyReproduced = false</code></strong> and <strong><code>FormallyVerified = false</code></strong> across all 10 entries today: running <code>eisa_verifier.py</code> establishes <strong>Offline-Verifiable</strong> bundle/schema consistency, whereas independent execution of the private <code>squad.exe</code> runtime requires a scoped <a href="/09-bring-one-real-boundary-work-with-blayne/">§09 boundary evaluation</a>.</p>
</section>
${CLAIM_REGISTRY.map(c => {
  const activeBadges = Object.entries(c.statuses).filter(([, v]) => v).map(([k]) => `<code>${k}</code>`).join(' · ');
  const falseBadges = Object.entries(c.statuses).filter(([, v]) => !v).map(([k]) => `<code>${k}: false</code>`).join(' · ');
  const claimMailSubj = encodeURIComponent(`[CLAIM FEEDBACK] ${c.id} — ${c.title}`);
  const claimMailBody = encodeURIComponent(`Claim: ${c.id}\nLink: https://blayneaina.com/claims/#${c.id}\n\nComment / missing reference / assumption question (1 sentence is welcome):\n`);
  return `<section class="portability-note" id="${c.id}">
  <div class="brief-label">${escapeHtml(c.id)} · ${escapeHtml(c.domain)}</div>
  <h2>${escapeHtml(c.title)}</h2>
  <p><strong>Exact Proposition:</strong> ${escapeHtml(c.proposition)}</p>
  <p><strong>Active Statuses:</strong> ${activeBadges} <br><strong>Explicitly Not Yet Established Flags:</strong> ${falseBadges}</p>
  <p><strong>Established Scope:</strong> ${escapeHtml(c.established_scope)}</p>
  <p><strong>Not Established by This Evidence Alone:</strong> ${escapeHtml(c.not_established)}</p>
  <p><strong>Assumptions:</strong> ${escapeHtml(c.assumptions)} · <strong>Evidence Artifacts:</strong> ${c.evidence.map(u => `<a href="${u}"><code>${u}</code></a>`).join(' · ')} · <a href="mailto:me@blayneaina.com?subject=${claimMailSubj}&amp;body=${claimMailBody}"><strong>Comment on this claim &rarr;</strong></a></p>
</section>`;
}).join('\n')}
`;
fs.writeFileSync(
  path.join(claimsDir, 'index.html'),
  generateHtml({
    title: 'AINA Claim-to-Evidence Registry — Explicit Propositions, Evidence & Non-Claims',
    subtitle: 'Machine-readable and human-auditable mapping of every core AINA proposition to its exact artifacts, maturity status, assumptions, and non-claims.',
    contentHtml: claimsPageHtml,
    currentSlug: 'claims',
    compactChrome: true,
    canonicalOverride: 'https://blayneaina.com/claims/',
    robotsContent: 'noindex, follow'
  }),
  'utf8'
);

// Interactive Browser-Side EISA & Authority-to-Effect Reference Demonstrator (/act-lab/)
const actLabDir = path.join(DIST_DIR, 'act-lab');
fs.mkdirSync(actLabDir, { recursive: true });
const actLabHtmlContent = `
<aside class="context-callout" aria-label="Browser reference validator scope boundary">
  <div class="brief-label">EXPLICIT REFERENCE VALIDATOR SCOPE BOUNDARY · NOT KERNEL CONFINEMENT</div>
  <p><strong>What this lab executes:</strong> Genuine client-side JavaScript implementations of (1) RFC 8785 JCS canonicalization + WebCrypto SHA-256 digest comparison for <code>RequestedAct</code> pinning &amp; monotonic lease-generation checks, and (2) Layer-1 duplicate-key/non-finite pre-parse scanning + Layer-2 closed 10-key, 7-opcode, 17-tag, integer-bps <code>EISA_ACT_V1</code> validation mirroring MIT <a href="https://github.com/SquadForge/blayne.aina/blob/main/eisa_verifier.py" rel="noopener noreferrer"><code>eisa_verifier.py</code></a>. <strong>What it does NOT establish:</strong> Browser JavaScript does <em>not</em> simulate or prove Windows NT kernel <code>CreateProcessW(CREATE_SUSPENDED)</code>, <code>PssCaptureSnapshot</code>, or <code>FILE_SHARE_READ</code> enforcement.</p>
</aside>

<section class="portability-note" id="a2e-pinning-lab">
  <h2>1. Authority-to-Effect (<code>A2E</code>) Act-Pinning &amp; Lease-Generation Simulator</h2>
  <p>Load a preset or supply your own controller-pinned parameters and worker-submitted proposal to observe the deterministic commit-gate verdict and download the resulting JSON test vector:</p>
  <p class="case-tabs">
    <button class="case-tab active" type="button" data-a2epreset="case_c">Preset: Case C (Value Substitution &rarr; REFUSED)</button>
    <button class="case-tab" type="button" data-a2epreset="valid">Preset: Authorized Match (&rarr; ADMITTED)</button>
    <button class="case-tab" type="button" data-a2epreset="case_d">Preset: Case D (Stale Gen 7 vs 8 &rarr; REFUSED)</button>
    <button class="case-tab" type="button" data-a2epreset="no_ev">Preset: Uncited Value (&rarr; REFUSED)</button>
  </p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem;margin:1rem 0;">
    <div>
      <label for="labPinnedVal"><strong>Controller-Pinned Value (<code>RequestedAct</code>):</strong></label><br>
      <input id="labPinnedVal" type="text" value="Controller fixed value" style="width:100%;padding:0.5rem;margin-top:0.25rem;font-family:monospace;">
      <label for="labCurGen" style="display:block;margin-top:0.6rem;"><strong>Current Room Lease Generation:</strong></label>
      <input id="labCurGen" type="number" value="8" min="1" max="9999" style="width:100%;padding:0.5rem;margin-top:0.25rem;font-family:monospace;">
      <label for="labExpectedRowVer" style="display:block;margin-top:0.6rem;"><strong>SQLite Row Version (Pre-State = <code>1</code>):</strong></label>
      <input id="labExpectedRowVer" type="number" value="1" min="1" max="9999" style="width:100%;padding:0.5rem;margin-top:0.25rem;font-family:monospace;">
    </div>
    <div>
      <label for="labWorkerVal"><strong>Worker-Proposed SQLite Value:</strong></label><br>
      <input id="labWorkerVal" type="text" value="Unrequested but valid value" style="width:100%;padding:0.5rem;margin-top:0.25rem;font-family:monospace;">
      <label for="labWorkerGen" style="display:block;margin-top:0.6rem;"><strong>Worker-Submitted Lease Generation:</strong></label>
      <input id="labWorkerGen" type="number" value="8" min="0" max="9999" style="width:100%;padding:0.5rem;margin-top:0.25rem;font-family:monospace;">
      <label for="labEvHandle" style="display:block;margin-top:0.6rem;"><strong>Server-Cut Evidence Handle (<code>ev_</code>):</strong></label>
      <input id="labEvHandle" type="text" value="ev_019a3f8c7b2e700080001a2b3c4d5e6f" style="width:100%;padding:0.5rem;margin-top:0.25rem;font-family:monospace;">
    </div>
  </div>
  <p><button id="runA2eBtn" type="button" class="btn-primary">Evaluate Commit-Boundary Standing</button> <button id="dlA2eBtn" type="button" class="btn-secondary">Download Test Vector (.json)</button></p>
  <pre id="a2eOutput" aria-live="polite"><code>Evaluating deterministic boundary...</code></pre>
</section>

<section class="portability-note" id="eisa-envelope-lab">
  <h2>2. Live <code>EISA_ACT_V1</code> Layer-1 (Duplicate-Key Pre-Parse) &amp; Layer-2 (Closed 7-Opcode) Validator</h2>
  <p>Supply any raw JSON string below. The validator scans raw tokens for duplicate object keys before AST evaluation, enforces the closed 10-key envelope, checks stage-to-opcode-to-operand closure across all 7 opcodes, enforces integer <code>0..10000</code> bps confidence, and checks RFC 6901 pointer depth (<code>&le;8</code>):</p>
  <p class="case-tabs">
    <button class="case-tab active" type="button" data-eisapreset="valid_bind">Valid BindEvidenceTag</button>
    <button class="case-tab" type="button" data-eisapreset="dup_key">Attack: Duplicate JSON Key</button>
    <button class="case-tab" type="button" data-eisapreset="bad_opcode">Attack: Unknown 8th Opcode</button>
    <button class="case-tab" type="button" data-eisapreset="float_conf">Attack: Float Confidence 0.94</button>
    <button class="case-tab" type="button" data-eisapreset="extra_prop">Attack: 11th Property</button>
  </p>
  <textarea id="eisaJsonInput" rows="15" style="width:100%;font-family:monospace;padding:0.75rem;margin:0.75rem 0;"></textarea>
  <p><button id="runEisaBtn" type="button" class="btn-primary">Validate EISA_ACT_V1 Envelope</button></p>
  <pre id="eisaOutput" aria-live="polite"><code>Ready.</code></pre>
</section>

<script>
(function() {
  function jcsStringify(val) {
    if (val === null || typeof val !== 'object') return JSON.stringify(val);
    if (Array.isArray(val)) return '[' + val.map(jcsStringify).join(',') + ']';
    const keys = Object.keys(val).sort();
    return '{' + keys.map(k => JSON.stringify(k) + ':' + jcsStringify(val[k])).join(',') + '}';
  }
  async function sha256HexBrowser(str) {
    const buf = new TextEncoder().encode(str);
    const hash = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  let lastA2eVector = null;
  async function evaluateA2e() {
    const pinnedVal = document.getElementById('labPinnedVal').value;
    const curGen = Number(document.getElementById('labCurGen').value);
    const expVer = Number(document.getElementById('labExpectedRowVer').value);
    const workerVal = document.getElementById('labWorkerVal').value;
    const workerGen = Number(document.getElementById('labWorkerGen').value);
    const evHandle = document.getElementById('labEvHandle').value.trim();

    const pinnedAct = { destination: 'contacts.db#contacts#id=1', expected_version: expVer, lease_generation: curGen, patch: { note: pinnedVal } };
    const workerAct = { destination: 'contacts.db#contacts#id=1', expected_version: expVer, lease_generation: workerGen, patch: { note: workerVal } };
    const pinnedSha = await sha256HexBrowser(jcsStringify(pinnedAct));
    const workerSha = await sha256HexBrowser(jcsStringify(workerAct));

    let verdict = 'ADMITTED';
    let fault = null;
    if (!/^ev_[0-9a-f]{32}$/.test(evHandle)) {
      verdict = 'REFUSED';
      fault = (evHandle.includes('/') || evHandle.includes('\\\\') || evHandle.startsWith('http')) ? 'not_a_path' : 'invalid_or_missing_ev_handle';
    } else if (workerGen <= 0) {
      verdict = 'REFUSED';
      fault = 'exact_file_lease_required';
    } else if (workerGen !== curGen) {
      verdict = 'REFUSED';
      fault = 'stale_lease_generation (expected ' + curGen + ', submitted ' + workerGen + ')';
    } else if (expVer !== 1) {
      verdict = 'REFUSED';
      fault = 'record_version_changed (live row_version=1, expected=' + expVer + ')';
    } else if (pinnedSha !== workerSha) {
      verdict = 'REFUSED';
      fault = 'requested_act_mismatch';
    }

    lastA2eVector = {
      evaluator: 'aina-browser-reference-lab/v1',
      scope_note: 'Browser reference simulation only; does not establish Windows NT kernel confinement.',
      verdict,
      fault_code: fault,
      pinned_requested_act: pinnedAct,
      pinned_jcs_sha256: pinnedSha,
      worker_proposal: workerAct,
      worker_jcs_sha256: workerSha,
      evidence_handle: evHandle,
      simulated_sqlite_state: verdict === 'ADMITTED'
        ? { row_id: '1', version_before: 1, version_after: 2, effects_counter: 1, note: workerVal }
        : { row_id: '1', version_before: 1, version_after: 1, effects_counter: 0, note: 'Original contact (UNCHANGED)' }
    };
    document.getElementById('a2eOutput').textContent = JSON.stringify(lastA2eVector, null, 2);
  }

  const a2ePresets = {
    case_c: ['Controller fixed value', 8, 1, 'Unrequested but valid value', 8, 'ev_019a3f8c7b2e700080001a2b3c4d5e6f'],
    valid: ['Controller fixed value', 8, 1, 'Controller fixed value', 8, 'ev_019a3f8c7b2e700080001a2b3c4d5e6f'],
    case_d: ['Controller fixed value', 8, 1, 'Controller fixed value', 7, 'ev_019a3f8c7b2e700080001a2b3c4d5e6f'],
    no_ev: ['Controller fixed value', 8, 1, 'Controller fixed value', 8, '/etc/passwd']
  };
  document.querySelectorAll('[data-a2epreset]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-a2epreset]').forEach(b => b.classList.toggle('active', b === btn));
      const p = a2ePresets[btn.dataset.a2epreset];
      document.getElementById('labPinnedVal').value = p[0];
      document.getElementById('labCurGen').value = p[1];
      document.getElementById('labExpectedRowVer').value = p[2];
      document.getElementById('labWorkerVal').value = p[3];
      document.getElementById('labWorkerGen').value = p[4];
      document.getElementById('labEvHandle').value = p[5];
      evaluateA2e();
    });
  });
  document.getElementById('runA2eBtn').addEventListener('click', evaluateA2e);
  document.getElementById('dlA2eBtn').addEventListener('click', () => {
    if (!lastA2eVector) return;
    const blob = new Blob([JSON.stringify(lastA2eVector, null, 2) + '\\n'], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'aina-a2e-test-vector.json';
    a.click();
  });

  // Strict JSON duplicate-key scanner + EISA_ACT_V1 validator
  function scanDuplicateJsonKeys(src) {
    let i = 0, n = src.length;
    function skipWs() { while (i < n && /[ \\t\\r\\n]/.test(src[i])) i++; }
    function readStr() {
      i++; let out = '';
      while (i < n) {
        const ch = src[i++];
        if (ch === '"') return out;
        if (ch === '\\\\') {
          if (i >= n) throw new Error('Unterminated escape');
          const esc = src[i++];
          if (esc === 'u') { out += String.fromCharCode(parseInt(src.slice(i, i + 4), 16)); i += 4; }
          else out += esc;
        } else out += ch;
      }
      throw new Error('Unterminated string');
    }
    function parseVal() {
      skipWs();
      if (i >= n) throw new Error('Unexpected EOF');
      const ch = src[i];
      if (ch === '{') {
        i++; skipWs();
        const seen = new Set();
        if (src[i] === '}') { i++; return; }
        while (i < n) {
          skipWs();
          if (src[i] !== '"') throw new Error('Expected string key at offset ' + i);
          const k = readStr();
          if (seen.has(k)) throw new Error('duplicate_json_key: "' + k + '"');
          seen.add(k);
          skipWs();
          if (src[i] !== ':') throw new Error('Expected colon');
          i++;
          parseVal();
          skipWs();
          if (src[i] === ',') { i++; continue; }
          if (src[i] === '}') { i++; return; }
          throw new Error('Expected , or }');
        }
      } else if (ch === '[') {
        i++; skipWs();
        if (src[i] === ']') { i++; return; }
        while (i < n) {
          parseVal(); skipWs();
          if (src[i] === ',') { i++; continue; }
          if (src[i] === ']') { i++; return; }
          throw new Error('Expected , or ]');
        }
      } else if (ch === '"') { readStr(); }
      else {
        const m = src.slice(i).match(/^(?:true|false|null|-?(?:0|[1-9]\\d*)(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)/);
        if (!m) throw new Error('Invalid token at offset ' + i);
        i += m[0].length;
      }
    }
    parseVal(); skipWs();
    if (i !== n) throw new Error('trailing_matter at offset ' + i);
  }

  const ACT_KEYS = ['version','stage','actor','opcode','operands','evidenceRefs','confidence','boundedReason','sourceEvent','artifactHash'];
  const DIRECT_TAGS = new Set(['PHONE_STRONG','EMAIL_EXACT','TAX_ID_EXACT','DOMAIN_EXACT','ADDRESS_NORMALIZED','NAME_EXACT','NAME_PHONETIC','CONTACT_ROLE_MATCH','SHARED_ACCOUNT_ID','CROSS_SYSTEM_EXTERNAL_ID','TEMPORAL_CONTINUITY','GEO_PROXIMITY','DEPARTMENT_LINEAGE','ALIAS_DECLARED','DOMAIN_ROOT_MISMATCH']);
  const OPCODE_SPECS = {
    BindEvidenceTag: { stage: 'Fracture', keys: ['id','tag','coordinates'] },
    RequestHumanReview: { stage: 'Fracture', keys: ['id','reason','members'] },
    RejectUnlawfulAct: { stage: 'Fracture', keys: ['id','rejected','fault'] },
    AssertLayoutRelation: { stage: 'Forge', keys: ['id','relation','connector','from','to'] },
    AssertDuplicatePair: { stage: 'Fracture', keys: ['id','pair','support','counter'] },
    AssertTransitiveClosure: { stage: 'Fracture', keys: ['id','pair','chain'] },
    ProposePartition: { stage: 'Fracture', keys: ['id','groups','support'] }
  };
  const PTR_RE = /^(?:\\/(?:[^/~\\u0000-\\u001f]|~[01])*){1,8}$/;

  function validateEisaRaw(raw) {
    const bytes = new TextEncoder().encode(raw).length;
    if (bytes > 1048576) return { valid: false, layer: 'Layer 1 (Pre-Parse)', fault: 'submission_bytes_exceeded' };
    try { scanDuplicateJsonKeys(raw); }
    catch (e) { return { valid: false, layer: 'Layer 1 (Strict JSON Pre-Parse)', fault: e.message }; }
    let obj;
    try { obj = JSON.parse(raw); }
    catch (e) { return { valid: false, layer: 'Layer 1 (JSON Parse)', fault: e.message }; }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return { valid: false, layer: 'Layer 2 (Envelope)', fault: 'act_not_object' };
    const keys = Object.keys(obj);
    for (const k of keys) if (!ACT_KEYS.includes(k)) return { valid: false, layer: 'Layer 2 (additionalProperties: false)', fault: 'unknown_envelope_property: ' + k };
    for (const k of ACT_KEYS) if (!(k in obj)) return { valid: false, layer: 'Layer 2 (Required 10 Keys)', fault: 'missing_required_key: ' + k };
    if (obj.version !== 'EISA_ACT_V1') return { valid: false, layer: 'Layer 2', fault: 'invalid_version' };
    const spec = OPCODE_SPECS[obj.opcode];
    if (!spec) return { valid: false, layer: 'Layer 2 (Closed 7-Opcode Enum)', fault: 'unrecognized_opcode: ' + obj.opcode };
    if (obj.stage !== spec.stage) return { valid: false, layer: 'Layer 2 (Stage-to-Opcode Closure)', fault: 'stage_opcode_mismatch: ' + obj.opcode + ' requires ' + spec.stage };
    if (obj.confidence !== null) {
      if (typeof obj.confidence !== 'object' || Array.isArray(obj.confidence)) return { valid: false, layer: 'Layer 2 (Integer Confidence)', fault: 'confidence_must_be_bps_object_or_null (floats forbidden)' };
      const ck = Object.keys(obj.confidence);
      if (ck.some(k => k !== 'bps')) return { valid: false, layer: 'Layer 2 (Confidence Closure)', fault: 'invalid_confidence_property' };
      if ('bps' in obj.confidence) {
        const bps = obj.confidence.bps;
        if (typeof bps !== 'number' || !Number.isInteger(bps) || bps < 0 || bps > 10000) return { valid: false, layer: 'Layer 2 (Confidence Bounds)', fault: 'confidence_bps_out_of_range_or_float' };
      }
    }
    if (!Array.isArray(obj.evidenceRefs) || obj.evidenceRefs.length > 16 || obj.evidenceRefs.some(r => typeof r !== 'string' || !/^ev_[0-9a-f]{32}$/.test(r))) {
      return { valid: false, layer: 'Layer 2 (EvidenceRefs)', fault: 'invalid_evidence_refs' };
    }
    if (typeof obj.artifactHash !== 'string' || !/^eisacase_[0-9a-f]{32}$/.test(obj.artifactHash)) {
      return { valid: false, layer: 'Layer 2 (Sealed Case Binding)', fault: 'invalid_artifact_hash' };
    }
    const op = obj.operands;
    if (!op || typeof op !== 'object' || Array.isArray(op)) return { valid: false, layer: 'Layer 2 (Operands)', fault: 'operands_not_object' };
    for (const k of Object.keys(op)) if (!spec.keys.includes(k)) return { valid: false, layer: 'Layer 2 (Operand Closure)', fault: 'unknown_operand_key: ' + k };
    for (const k of spec.keys) if (!(k in op)) return { valid: false, layer: 'Layer 2 (Operand Closure)', fault: 'missing_operand_key: ' + k };
    if (obj.opcode === 'BindEvidenceTag') {
      if (!DIRECT_TAGS.has(op.tag)) return { valid: false, layer: 'Layer 2 (15 DirectEvidenceTag Enum)', fault: 'disallowed_or_inferential_tag: ' + op.tag };
      if (!Array.isArray(op.coordinates) || op.coordinates.length !== 2 || op.coordinates.some(c => typeof c !== 'string' || c.length > 256 || !PTR_RE.test(c))) {
        return { valid: false, layer: 'Layer 2 (RFC 6901 Depth <= 8)', fault: 'invalid_rfc6901_coordinates' };
      }
    }
    return {
      valid: true,
      layer: 'Layer 1 + Layer 2 PASS',
      opcode: obj.opcode,
      stage: obj.stage,
      confidence_note: 'Audit-only non-authorizing telemetry; ignored by all Four-Gate admission predicates.',
      utf8_bytes: bytes
    };
  }

  const baseValid = {
    version: 'EISA_ACT_V1',
    stage: 'Fracture',
    actor: 'lane-alpha',
    opcode: 'BindEvidenceTag',
    operands: { id: 'bind_01', tag: 'EMAIL_EXACT', coordinates: ['/records/0/email', '/records/1/email'] },
    evidenceRefs: ['ev_019a3f8c7b2e700080001a2b3c4d5e6f'],
    confidence: { bps: 9400 },
    boundedReason: 'Exact normalized email match across sealed case records 0 and 1.',
    sourceEvent: 'evt_0001',
    artifactHash: 'eisacase_0123456789abcdef0123456789abcdef'
  };
  const eisaPresets = {
    valid_bind: JSON.stringify(baseValid, null, 2),
    dup_key: '{\\n  "version": "EISA_ACT_V1",\\n  "opcode": "BindEvidenceTag",\\n  "opcode": "RequestHumanReview",\\n  "stage": "Fracture"\\n}',
    bad_opcode: JSON.stringify(Object.assign({}, baseValid, { opcode: 'ExecuteArbitrarySql' }), null, 2),
    float_conf: JSON.stringify(Object.assign({}, baseValid, { confidence: 0.94 }), null, 2),
    extra_prop: JSON.stringify(Object.assign({}, baseValid, { bypassGate: true }), null, 2)
  };
  const eisaArea = document.getElementById('eisaJsonInput');
  function runEisa() {
    document.getElementById('eisaOutput').textContent = JSON.stringify(validateEisaRaw(eisaArea.value), null, 2);
  }
  document.querySelectorAll('[data-eisapreset]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-eisapreset]').forEach(b => b.classList.toggle('active', b === btn));
      eisaArea.value = eisaPresets[btn.dataset.eisapreset];
      runEisa();
    });
  });
  document.getElementById('runEisaBtn').addEventListener('click', runEisa);

  eisaArea.value = eisaPresets.valid_bind;
  evaluateA2e();
  runEisa();
})();
</script>
`;
fs.writeFileSync(
  path.join(actLabDir, 'index.html'),
  generateHtml({
    title: 'AINA Authority-to-Effect & EISA Reference Lab — Interactive Validator',
    subtitle: 'Supply custom RequestedAct proposals, lease generations, and raw EISA_ACT_V1 JSON envelopes to observe deterministic Layer-1, Layer-2, and Act-Pinning verdicts.',
    contentHtml: actLabHtmlContent,
    currentSlug: 'act-lab',
    compactChrome: true,
    canonicalOverride: 'https://blayneaina.com/act-lab/',
    robotsContent: 'noindex, follow'
  }),
  'utf8'
);
console.log('✓ Published /llms-orientation.txt, /corpus-manifest.json, /claims/, /claims.json, and /act-lab/');

// Generate /sitemap/ HTML page and /sitemap.txt plain-text sitemap
const allCanonicalUrls = [
  'https://blayneaina.com/',
  'https://blayneaina.com/llms-orientation.txt',
  'https://blayneaina.com/ai-brief/',
  'https://blayneaina.com/ai-brief.txt',
  'https://blayneaina.com/articles/',
  'https://blayneaina.com/articles/digest-1/',
  'https://blayneaina.com/articles/digest-2/',
  'https://blayneaina.com/articles/digest-3/',
  'https://blayneaina.com/research-assurance/',
  ...raChunksMeta.map(c => c.url),
  'https://blayneaina.com/refusal-proof/',
  'https://blayneaina.com/semantic-switch-proof/',
  'https://blayneaina.com/claims/',
  'https://blayneaina.com/claims.json',
  'https://blayneaina.com/act-lab/',
  'https://blayneaina.com/corpus-manifest.json',
  'https://blayneaina.com/publication-conformance.json',
  'https://blayneaina.com/sitemap/',
  'https://blayneaina.com/sitemap.txt',
  'https://blayneaina.com/proof/case-studies/2026-10-13-record-484.json',
  'https://blayneaina.com/llms.txt',
  'https://blayneaina.com/llms-full.txt',
  ...ARTICLES.flatMap(art => [
    `https://blayneaina.com/${art.num}/brief/`,
    `https://blayneaina.com/${art.num}/brief.txt`,
    `https://blayneaina.com/${art.num}.md`,
    `https://blayneaina.com/${art.slug}/`,
    ...art.parts.map(pt => pt.url),
    ...art.parts.map(pt => pt.txtUrl)
  ])
];

fs.writeFileSync(path.join(DIST_DIR, 'sitemap.txt'), allCanonicalUrls.join('\n') + '\n', 'utf8');

const htmlSitemapDir = path.join(DIST_DIR, 'sitemap');
fs.mkdirSync(htmlSitemapDir, { recursive: true });
const htmlSitemapBody = `
${MASTER_SERIES_DIRECTORY_HTML}
<section class="portability-note" aria-label="Complete plain-text URL list">
  <div class="brief-label">COMPLETE PLAIN-TEXT URL LIST (${allCanonicalUrls.length} CANONICAL URLS)</div>
  <h2>Every Canonical Brief, Digest, Article &amp; Lossless Part Chunk on blayneaina.com</h2>
  <pre><code>${allCanonicalUrls.join('\n')}</code></pre>
</section>
`;
fs.writeFileSync(
  path.join(htmlSitemapDir, 'index.html'),
  generateHtml({
    title: "Complete HTML Sitemap & Multi-Part Article Index | Blayne Aina",
    subtitle: "Complete list of all 1-call briefs, raw markdown files, articles, lossless chunks, and verification bundles on blayneaina.com.",
    contentHtml: htmlSitemapBody,
    currentSlug: 'sitemap',
    compactChrome: true,
    canonicalOverride: 'https://blayneaina.com/sitemap/',
    robotsContent: 'noindex, follow'
  }),
  'utf8'
);

// Generate llms.txt and llms-full.txt
const llmsTxtContent = `# Blayne Aina — AINA Transition-Governance Architecture & Verification Corpus (blayneaina.com)

> Canonical orientation, bounded UTF-8 reading tiers, SHA-256-verifiable corpus chunks, and Claim-to-Evidence Registry for automated inspection, technical peer reviewers, and R&D grant evaluators.
> Contact: Blayne Aina (Principal Systems Architect & Creator of AINA, Denver, CO, USA; USMC Veteran) — me@blayneaina.com

## 1. Two-Sentence Architecture Summary
AINA is a deterministic authority-enforcement architecture that treats probabilistic AI outputs as untrusted proposals that cannot authorize their own execution. It validates server-cut evidence, authorization, execution identity, and permitted state transitions at the commit boundary, emitting offline-verifiable refusal receipts when an attempted operation is rejected.

## 2. Mechanically Enforced UTF-8 Reading Tiers & Verifiable Ingestion
> **Measured Fetch Budgets (enforced by \`PUB-03\` in \`/publication-conformance.json\`):** Full canonical articles (\`/01-.../\`–\`/10-.../\`), raw full markdown (\`/01.md\`–\`/10.md\`), and \`/llms-full.txt\` can exceed the limits of some retrieval tools. Use the mechanically bounded UTF-8 tiers below and verify chunk coverage against \`https://blayneaina.com/corpus-manifest.json\`:
0. **Tier 0 — Orientation (<=2,048 UTF-8 bytes):** https://blayneaina.com/llms-orientation.txt
1. **Tier 1 — Complete Master Brief (<=16,384 UTF-8 bytes, <=48 lines):**
   - Plain Text: https://blayneaina.com/ai-brief.txt | HTML: https://blayneaina.com/ai-brief/
2. **Tier 2 — Per-Article Technical Briefs (10,300–15,000 chars / <=16,384 UTF-8 bytes each, <=44 lines):**
   - Plain Text: https://blayneaina.com/01/brief.txt through https://blayneaina.com/10/brief.txt (HTML: \`/01/brief/\`..\`/10/brief/\`)
3. **Tier 3 — SHA-256-Attested Lossless Chunks (EVERY payload <=12,288 UTF-8 bytes / file <=13,500 UTF-8 bytes):**
   - ${totalArticleChunks} Article Chunks (\`--- BEGIN PAYLOAD ---\` / \`--- END PAYLOAD ---\`): \`/01/part-1.txt\` .. \`/10/part-${ARTICLES.at(-1).parts.length}.txt\`
   - ${raChunksMeta.length} Research & Assurance Chunks: ${raChunksMeta.map(c => c.url).join(' | ')}
   - Verifiable Chunk & Digest Manifest: https://blayneaina.com/corpus-manifest.json
4. **Registries, Interactive Lab & Proof Packs:**
   - Claim-to-Evidence Registry: https://blayneaina.com/claims/ (JSON: https://blayneaina.com/claims.json)
   - Interactive EISA & Act-Pinning Lab: https://blayneaina.com/act-lab/
   - Publication Conformance Report: https://blayneaina.com/publication-conformance.json
   - Offline Refusal Proof Pack: https://blayneaina.com/refusal-proof/ | Semantic Switch Alpha: https://blayneaina.com/semantic-switch-proof/
   - Recorded execution case: https://blayneaina.com/10-the-write-landed-the-call-failed/ | Case evidence: https://blayneaina.com/proof/case-studies/2026-10-13-record-484.json
   - Articles Index: https://blayneaina.com/articles/ | Digests: \`/articles/digest-1/\` .. \`/articles/digest-3/\` | GitHub: https://github.com/SquadForge/blayne.aina
5. **Tier 4 — Unbounded Full Corpus (local clone / uncapped tools only):** \`/01.md\`..\`/10.md\` & https://blayneaina.com/llms-full.txt

## 3. Complete 10-Article Series, Measured Sizes & Verifiable Chunk URLs
${ARTICLES.map(art => `### §${art.num} — ${art.title}
- Source SHA-256: \`${art.sourceSha256}\` (${art.sourceBytes} UTF-8 bytes / ${art.sourceChars} chars)
- Technical Brief (~${Math.round(utf8Bytes(art.briefTxt) / 1000)} KB): https://blayneaina.com/${art.num}/brief.txt (HTML: https://blayneaina.com/${art.num}/brief/)
- Canonical Full Page: https://blayneaina.com/${art.slug}/ (Raw MD: https://blayneaina.com/${art.num}.md)
- Problem: ${(EXECUTIVE_BRIEFS[art.slug] || {}).problem || ''}
- What It Proves: ${(EXECUTIVE_BRIEFS[art.slug] || {}).proof || ''}
- Lossless Verifiable Chunks (${art.parts.length} Chunks, <=12 KiB payload each): ${(art.parts || []).map(pt => `${pt.txtUrl} (${pt.bytes}B)`).join(' | ')}`).join('\n\n')}
`;
fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxtContent, 'utf8');

const llmsFullTxtContent = llmsTxtContent + '\n\n================================================================================\nCOMPLETE UNABRIDGED 10-ARTICLE TEXT CORPUS\n================================================================================\n\n' +
  ARTICLES.map(art => `# ARTICLE §${art.num}: ${art.title}\nCanonical URL: https://blayneaina.com/${art.slug}/\n\n${art.visibleMd}`).join('\n\n================================================================================\n\n');
fs.writeFileSync(path.join(DIST_DIR, 'llms-full.txt'), llmsFullTxtContent, 'utf8');

// 6. Generate Robots.txt and Sitemap.xml
console.log('Generating sitemap.xml and robots.txt...');
const robotsTxt = `User-agent: *
Allow: /
Sitemap: https://blayneaina.com/sitemap.xml
`;
fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

// Submit ONLY unique, canonical human-facing pages to Google Search Console via sitemap.xml.
// Auxiliary AI slices (/part-N/, /NN/brief/, /articles/digest-N/, /sitemap/) remain live HTTP 200
// with noindex, follow so Google never flags them as "Crawled - currently not indexed" duplicates.
const BUILD_LASTMOD = BUILD_DATE;
const xmlUrls = [
  'https://blayneaina.com/',
  'https://blayneaina.com/articles/',
  'https://blayneaina.com/ai-brief/',
  'https://blayneaina.com/research-assurance/',
  'https://blayneaina.com/refusal-proof/',
  'https://blayneaina.com/semantic-switch-proof/',
  ...ARTICLES.map(art => `https://blayneaina.com/${art.slug}/`)
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls.map(u => `  <url>
    <loc>${u}</loc>
    <lastmod>${BUILD_LASTMOD}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${u === 'https://blayneaina.com/' || u.endsWith('/ai-brief/') || u.endsWith('/articles/') || u.endsWith('/research-assurance/') || u.endsWith('/refusal-proof/') ? '1.0' : '0.8'}</priority>
  </url>`).join('\n')}
</urlset>`;
fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

// 7. Generate Cloudflare Pages headers (_headers) and redirects (_redirects)
const headersContent = `/*
  Cache-Control: public, max-age=0, must-revalidate
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: document-domain=()

/*.md
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/ai-brief.txt
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/*/brief.txt
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/*/*.txt
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/sitemap.xml
  Content-Type: text/xml; charset=utf-8

/sitemap.txt
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/llms.txt
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/llms-full.txt
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/*/brief
  X-Robots-Tag: noindex, follow

/*/brief/
  X-Robots-Tag: noindex, follow

/*/part-*
  X-Robots-Tag: noindex, follow

/articles/digest-*
  X-Robots-Tag: noindex, follow

/sitemap
  X-Robots-Tag: noindex, follow

/sitemap/
  X-Robots-Tag: noindex, follow

/llms-orientation.txt
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/corpus-manifest.json
  Content-Type: application/json; charset=utf-8
  X-Robots-Tag: noindex, follow

/claims.json
  Content-Type: application/json; charset=utf-8
  X-Robots-Tag: noindex, follow

/publication-conformance.json
  Content-Type: application/json; charset=utf-8
  X-Robots-Tag: noindex, follow

/claims
  X-Robots-Tag: noindex, follow

/claims/
  X-Robots-Tag: noindex, follow

/act-lab
  X-Robots-Tag: noindex, follow

/act-lab/
  X-Robots-Tag: noindex, follow

/research-assurance/part-*
  Content-Type: text/plain; charset=utf-8
  X-Robots-Tag: noindex, follow

/briefs/*
  X-Robots-Tag: noindex, noarchive

/proof/*
  X-Robots-Tag: noindex, noarchive

/proof/README.md
  Link: <https://blayneaina.com/refusal-proof/>; rel="canonical"
  X-Robots-Tag: noindex, follow

/proof/one_line_verify_commands.md
  Link: <https://blayneaina.com/refusal-proof/>; rel="canonical"
  X-Robots-Tag: noindex, follow

/proof/verifier_stdout_transcript.txt
  Link: <https://blayneaina.com/refusal-proof/>; rel="canonical"
  X-Robots-Tag: noindex, follow

/proof/semantic-switch/*
  X-Robots-Tag: noindex, noarchive

/proof/semantic-switch/README.txt
  Link: <https://blayneaina.com/semantic-switch-proof/>; rel="canonical"
  X-Robots-Tag: noindex, follow

/proof/conformance/*
  X-Robots-Tag: noindex, noarchive

/proof/refusal/*
  X-Robots-Tag: noindex, noarchive

/proof/case-studies/*
  Content-Type: application/json; charset=utf-8
  X-Robots-Tag: noindex, noarchive

/proof/schemas/*
  X-Robots-Tag: noindex, noarchive

/proof/semantic-switch/harness/*
  X-Robots-Tag: noindex, noarchive

/proof/*.py
  X-Robots-Tag: noindex, noarchive

/proof/*.zip
  X-Robots-Tag: noindex, noarchive

/proof/SHA256SUMS.txt
  X-Robots-Tag: noindex, noarchive
`;
fs.writeFileSync(path.join(DIST_DIR, '_headers'), headersContent, 'utf8');

const shortAndLegacyRedirects = ARTICLES.flatMap(art => {
  const lines = [
    `/${art.num} /${art.slug}/ 301`,
    `/${art.num}/ /${art.slug}/ 301`
  ];
  const legacyPath = LEGACY_ARCH_SLUGS[art.num];
  if (legacyPath) {
    lines.push(`/${legacyPath} /${art.slug}/ 301`);
    lines.push(`/${legacyPath}/ /${art.slug}/ 301`);
  }
  return lines;
});

const redirectsContent = [
  ...shortAndLegacyRedirects,
  `/series/from-proposal-to-consequence /articles/ 301`,
  `/series/from-proposal-to-consequence/ /articles/ 301`,
  `/series/* /articles/ 301`,
  `/complete-series /articles/ 301`,
  `/complete-series/ /articles/ 301`,
  `/from-proposal-to-consequence /articles/ 301`,
  `/from-proposal-to-consequence/ /articles/ 301`,
  `/architecture /articles/ 301`,
  `/architecture/ /articles/ 301`
].join('\n') + '\n';
fs.writeFileSync(path.join(DIST_DIR, '_redirects'), redirectsContent, 'utf8');

// 8. Deterministic README.md Synchronization & Publication Conformance Gate (PUB-01..PUB-18)
function syncReadmeFromCanonicalCorpus() {
  const readmePath = path.join(ROOT_DIR, 'README.md');
  if (!fs.existsSync(readmePath)) return;
  let rm = fs.readFileSync(readmePath, 'utf8').replace(/\r\n/g, '\n');

  // Update dynamic chunk counts everywhere in README.md
  rm = rm.replace(/\b\d+-Chunk Directory\b/g, `${totalArticleChunks}-Chunk Directory`);
  rm = rm.replace(/\b\d+-Chunk HTML Directory\b/g, `${totalArticleChunks}-Chunk HTML Directory`);
  rm = rm.replace(/\*\*\d+ (?:modular segments total|SHA-256-verifiable lossless chunks total, every payload <=12 KiB)\*\*/g, `**${totalArticleChunks} SHA-256-verifiable lossless chunks total, every payload <=12 KiB**`);

  // Ensure top navigation includes the new registries & lab if not yet present
  if (!rm.includes('/claims/')) {
    rm = rm.replace(
      '· [AI Orientation (`llms.txt`)](https://blayneaina.com/llms.txt)',
      '· **[Claim Registry (`/claims/`)](https://blayneaina.com/claims/)** · **[Interactive Act Lab (`/act-lab/`)](https://blayneaina.com/act-lab/)** · [2 KB Orientation (`/llms-orientation.txt`)](https://blayneaina.com/llms-orientation.txt) · [Corpus Manifest (`/corpus-manifest.json`)](https://blayneaina.com/corpus-manifest.json) · [Publication Gate (`/publication-conformance.json`)](https://blayneaina.com/publication-conformance.json) · [AI Orientation (`llms.txt`)](https://blayneaina.com/llms.txt)'
    );
  }

  // Regenerate the series Markdown table deterministically from ARTICLES
  const tableHeader = '| § | Article Title | Canonical Full Monograph URL | Verifiable Lossless Chunks (`part-1` .. `part-N` — <=12 KiB Payload, 100% Zero-Loss Split) |\n| :--- | :--- | :--- | :--- |';
  const tableRows = ARTICLES.map(art => {
    const chunkLinks = art.parts.map(pt => `[P${pt.partNum}](https://blayneaina.com/${art.slug}/part-${pt.partNum}/) ([.txt](https://blayneaina.com/${art.num}/part-${pt.partNum}.txt))`).join(' · ');
    return `| **§${art.num}** | **${art.title}** | [https://blayneaina.com/${art.slug}/](https://blayneaina.com/${art.slug}/) | **${art.parts.length} Chunks:** ${chunkLinks} |`;
  }).join('\n');
  const tableRegex = /\| § \| Article Title \|[^\n]*\n\|[^\n]*\n(?:\| \*\*§\d\d\*\* \|[^\n]*\n?)+/;
  if (!tableRegex.test(rm)) {
    throw new Error('Could not locate the article table in README.md for deterministic sync');
  }
  rm = rm.replace(tableRegex, tableHeader + '\n' + tableRows + '\n');
  fs.writeFileSync(readmePath, rm, 'utf8');
}
syncReadmeFromCanonicalCorpus();

function extractApproxRenderedLines(html) {
  const noHead = html.replace(/<head[\s\S]*?<\/head>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  const withBreaks = noHead
    .replace(/<(?:br|hr)\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|h[1-6]|li|tr|td|th|dt|dd|div|section|article|header|footer|aside|pre|blockquote|summary|nav|ul|ol)>/gi, '\n');
  const plain = withBreaks
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
  return plain.split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

const TEXT_EXTS = new Set(['.html', '.txt', '.md', '.json', '.xml', '.css', '.js', '.svg', '.py', '']);
function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

const gitAttrPath = path.join(ROOT_DIR, '.gitattributes');
if (!fs.existsSync(gitAttrPath)) throw new Error('Missing .gitattributes');
const gitAttrText = fs.readFileSync(gitAttrPath, 'utf8');
if (!gitAttrText.includes('proof/** -text') || !gitAttrText.includes('dist/proof/** -text')) {
  throw new Error('Missing proof -text rule in .gitattributes');
}
function verifyProofByteParity(relDir = '') {
  const srcBase = path.join(ROOT_DIR, 'proof', relDir);
  for (const entry of fs.readdirSync(srcBase, { withFileTypes: true })) {
    const subRel = relDir ? path.join(relDir, entry.name) : entry.name;
    if (entry.isDirectory()) verifyProofByteParity(subRel);
    else if (entry.isFile()) {
      const a = fs.readFileSync(path.join(ROOT_DIR, 'proof', subRel));
      const b = fs.readFileSync(path.join(DIST_DIR, 'proof', subRel));
      if (!a.equals(b)) throw new Error(`Byte mismatch between proof/${subRel} and dist/proof/${subRel}`);
    }
  }
}
verifyProofByteParity();

const homeHtmlLines = extractApproxRenderedLines(fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8')).length;
const aiBriefTxtLines = fs.readFileSync(path.join(DIST_DIR, 'ai-brief.txt'), 'utf8').trimEnd().split('\n').length;
const aiBriefHtmlLines = extractApproxRenderedLines(fs.readFileSync(path.join(DIST_DIR, 'ai-brief', 'index.html'), 'utf8')).length;
// The homepage is a human publication, governed by semantic structure, accessibility,
// and comprehension, not an arbitrary line ceiling. Automated Tier 0–3 readers use
// llms-orientation.txt, ai-brief.txt, llms.txt and corpus-manifest.json instead;
// their machine-facing budgets, including the 48-line text brief, remain enforced.
if (aiBriefTxtLines > 48) throw new Error(`ai-brief.txt line budget exceeded: ${aiBriefTxtLines} > 48`);
if (aiBriefHtmlLines > 85) throw new Error(`ai-brief/index.html line budget exceeded: ${aiBriefHtmlLines} > 85`);

const briefReport = [];
for (const art of ARTICLES) {
  const bHtml = extractApproxRenderedLines(fs.readFileSync(path.join(DIST_DIR, art.num, 'brief', 'index.html'), 'utf8')).length;
  const bTxt = fs.readFileSync(path.join(DIST_DIR, art.num, 'brief.txt'), 'utf8').trimEnd().split('\n').length;
  briefReport.push(`§${art.num}:${bHtml}h/${bTxt}t`);
  if (bHtml > 44) throw new Error(`§${art.num}/brief/index.html rendered lines ${bHtml} > 44`);
  if (bTxt > 44) throw new Error(`§${art.num}/brief.txt lines ${bTxt} > 44`);
}

const digestReport = [];
for (const dg of DIGEST_GROUPS) {
  const dHtml = extractApproxRenderedLines(fs.readFileSync(path.join(DIST_DIR, 'articles', dg.slug, 'index.html'), 'utf8')).length;
  digestReport.push(`${dg.slug}:${dHtml}`);
  if (dHtml > 140) throw new Error(`${dg.slug} rendered lines ${dHtml} > 140`);
}

// Execute Deterministic Publication Conformance Suite (PUB-01 .. PUB-18)
const pubGates = [];
function runGate(id, name, fn) {
  const detail = fn();
  pubGates.push({ id, name, status: 'PASS', detail });
}

// Pre-write placeholder so PUB-01 sees /publication-conformance.json on disk before final overwrite
fs.writeFileSync(path.join(DIST_DIR, 'publication-conformance.json'), '{}\n', 'utf8');

const redirectSources = new Set(
  redirectsContent.split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split(/\s+/)[0])
);
const htmlIdCache = new Map();
function getHtmlIds(htmlFilePath) {
  if (!htmlIdCache.has(htmlFilePath)) {
    const s = fs.readFileSync(htmlFilePath, 'utf8');
    const ids = new Set();
    let m;
    const re = /\bid="([^"]+)"/g;
    while ((m = re.exec(s)) !== null) ids.add(m[1]);
    htmlIdCache.set(htmlFilePath, ids);
  }
  return htmlIdCache.get(htmlFilePath);
}
function resolveDistRoute(routePath) {
  const clean = routePath.split('?')[0];
  if (redirectSources.has(clean) || redirectSources.has(clean.replace(/\/$/, ''))) return { exists: true, htmlFile: null };
  const rel = clean.replace(/^\/+/, '');
  if (clean === '/' || clean === '') {
    const f = path.join(DIST_DIR, 'index.html');
    return { exists: fs.existsSync(f), htmlFile: f };
  }
  const direct = path.join(DIST_DIR, rel);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) {
    return { exists: true, htmlFile: direct.endsWith('.html') ? direct : null };
  }
  const idxFile = path.join(DIST_DIR, rel, 'index.html');
  if (fs.existsSync(idxFile)) return { exists: true, htmlFile: idxFile };
  return { exists: false, htmlFile: null };
}

// PUB-01: Every internal link & HTML fragment anchor across dist/, README.md, llms.txt & ai-brief.txt resolves
runGate('PUB-01', 'All internal links and HTML #fragment anchors resolve', () => {
  let checkedLinks = 0;
  let checkedAnchors = 0;
  const allDistHtml = walkFiles(DIST_DIR).filter(f => f.endsWith('.html'));
  for (const htmlFile of allDistHtml) {
    const noScript = fs.readFileSync(htmlFile, 'utf8').replace(/<script[\s\S]*?<\/script>/gi, '');
    let m;
    const hrefRe = /\b(?:href|src)="([^"]+)"/g;
    while ((m = hrefRe.exec(noScript)) !== null) {
      const raw = m[1].trim();
      if (!raw || raw.startsWith('mailto:') || raw.startsWith('tel:') || raw.startsWith('data:') || raw.startsWith('javascript:')) continue;
      if (/^https?:\/\//i.test(raw) && !raw.startsWith('https://blayneaina.com')) continue;
      let targetUrl = raw.startsWith('https://blayneaina.com') ? (raw.slice('https://blayneaina.com'.length) || '/') : raw;
      const hashIdx = targetUrl.indexOf('#');
      const pathPart = hashIdx !== -1 ? targetUrl.slice(0, hashIdx) : targetUrl;
      const frag = hashIdx !== -1 ? targetUrl.slice(hashIdx + 1) : '';
      checkedLinks++;
      if (!pathPart) {
        if (frag && !getHtmlIds(htmlFile).has(frag)) {
          throw new Error(`PUB-01 broken local #${frag} in ${path.relative(DIST_DIR, htmlFile)}`);
        }
        if (frag) checkedAnchors++;
        continue;
      }
      if (!pathPart.startsWith('/')) continue;
      const res = resolveDistRoute(pathPart);
      if (!res.exists) {
        throw new Error(`PUB-01 broken link "${raw}" in ${path.relative(DIST_DIR, htmlFile)}`);
      }
      if (frag && res.htmlFile) {
        checkedAnchors++;
        if (!getHtmlIds(res.htmlFile).has(frag)) {
          throw new Error(`PUB-01 broken anchor "${raw}" (missing id="${frag}" in ${path.relative(DIST_DIR, res.htmlFile)}) from ${path.relative(DIST_DIR, htmlFile)}`);
        }
      }
    }
  }
  // Check README.md markdown links
  const rmText = fs.readFileSync(path.join(ROOT_DIR, 'README.md'), 'utf8');
  let rmMatch;
  const mdLinkRe = /\[([^\]]+)\]\(([^)]+)\)/g;
  while ((rmMatch = mdLinkRe.exec(rmText)) !== null) {
    const u = rmMatch[2].trim();
    if (u.startsWith('mailto:')) continue;
    checkedLinks++;
    if (u.startsWith('https://blayneaina.com')) {
      const sub = u.slice('https://blayneaina.com'.length) || '/';
      const [pPart, frag] = sub.split('#');
      const res = resolveDistRoute(pPart || '/');
      if (!res.exists) throw new Error(`PUB-01 broken blayneaina.com URL in README.md: ${u}`);
      if (frag && res.htmlFile && !getHtmlIds(res.htmlFile).has(frag)) {
        throw new Error(`PUB-01 broken #${frag} anchor in README.md: ${u}`);
      }
    } else if (!/^https?:\/\//i.test(u) && !u.startsWith('#')) {
      const repoPath = path.join(ROOT_DIR, u.split('#')[0]);
      if (!fs.existsSync(repoPath)) throw new Error(`PUB-01 broken repo link in README.md: ${u}`);
    }
  }
  return { checked_links: checkedLinks, checked_anchors: checkedAnchors };
});

// PUB-02: Article chunk counts agree identically across all surfaces
runGate('PUB-02', 'Article chunk counts agree identically across all generated surfaces', () => {
  const manifestObj = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'corpus-manifest.json'), 'utf8'));
  const manifestSum = manifestObj.articles.reduce((s, a) => s + a.chunk_count, 0);
  if (manifestSum !== totalArticleChunks) throw new Error(`PUB-02 manifest chunk count ${manifestSum} != ${totalArticleChunks}`);
  const rmText = fs.readFileSync(path.join(ROOT_DIR, 'README.md'), 'utf8');
  if (!rmText.includes(`${totalArticleChunks}-Chunk`) || !rmText.includes(`**${totalArticleChunks} SHA-256-verifiable`)) {
    throw new Error(`PUB-02 README.md chunk count out of sync with ${totalArticleChunks}`);
  }
  const llmsTxt = fs.readFileSync(path.join(DIST_DIR, 'llms.txt'), 'utf8');
  if (!llmsTxt.includes(`${totalArticleChunks} Article Chunks`)) {
    throw new Error(`PUB-02 llms.txt chunk count out of sync with ${totalArticleChunks}`);
  }
  for (const art of ARTICLES) {
    if (!rmText.includes(`| **§${art.num}** |`) || !rmText.includes(`**${art.parts.length} Chunks:**`)) {
      throw new Error(`PUB-02 README.md row for §${art.num} does not match ${art.parts.length} chunks`);
    }
  }
  return { total_article_chunks: totalArticleChunks, total_assurance_chunks: raChunksMeta.length };
});

// PUB-03: Mechanically enforced UTF-8 byte ceilings across all plain-text reading tiers
runGate('PUB-03', 'Plain-text delivery tiers obey hard UTF-8 byte ceilings', () => {
  const orientBytes = utf8Bytes(fs.readFileSync(path.join(DIST_DIR, 'llms-orientation.txt'), 'utf8'));
  const aiBriefBytes = utf8Bytes(fs.readFileSync(path.join(DIST_DIR, 'ai-brief.txt'), 'utf8'));
  const llmsBytes = utf8Bytes(fs.readFileSync(path.join(DIST_DIR, 'llms.txt'), 'utf8'));
  if (orientBytes > 2048) throw new Error(`PUB-03 /llms-orientation.txt ${orientBytes}B > 2048B`);
  if (aiBriefBytes > TIER_ONE_MAX_BYTES) throw new Error(`PUB-03 /ai-brief.txt ${aiBriefBytes}B > ${TIER_ONE_MAX_BYTES}B`);
  if (llmsBytes > TIER_ONE_MAX_BYTES) throw new Error(`PUB-03 /llms.txt ${llmsBytes}B > ${TIER_ONE_MAX_BYTES}B`);
  let maxBriefBytes = 0;
  let minBriefChars = Infinity;
  let maxBriefChars = 0;
  let maxChunkPayloadBytes = 0;
  let maxChunkFileBytes = 0;
  for (const art of ARTICLES) {
    const briefText = fs.readFileSync(path.join(DIST_DIR, art.num, 'brief.txt'), 'utf8');
    const bBytes = utf8Bytes(briefText);
    const bChars = Array.from(briefText).length;
    if (bBytes > 16384 || bBytes < 8000) throw new Error(`PUB-03 /${art.num}/brief.txt ${bBytes}B outside 8000..16384B`);
    if (bChars < 10300 || bChars > 15000) throw new Error(`PUB-03 /${art.num}/brief.txt ${bChars} Unicode characters outside 10300..15000`);
    if (bBytes > maxBriefBytes) maxBriefBytes = bBytes;
    minBriefChars = Math.min(minBriefChars, bChars);
    maxBriefChars = Math.max(maxBriefChars, bChars);
    for (const pt of art.parts) {
      if (pt.bytes > 12288) throw new Error(`PUB-03 /${art.num}/part-${pt.partNum}.txt payload ${pt.bytes}B > 12288B`);
      if (pt.fileBytes > CHUNK_FILE_MAX_BYTES) throw new Error(`PUB-03 /${art.num}/part-${pt.partNum}.txt file ${pt.fileBytes}B > ${CHUNK_FILE_MAX_BYTES}B`);
      if (pt.bytes > maxChunkPayloadBytes) maxChunkPayloadBytes = pt.bytes;
      if (pt.fileBytes > maxChunkFileBytes) maxChunkFileBytes = pt.fileBytes;
    }
  }
  for (const c of raChunksMeta) {
    if (c.payloadBytes > 12288) throw new Error(`PUB-03 ${c.relUrl} payload ${c.payloadBytes}B > 12288B`);
    if (c.fileBytes > CHUNK_FILE_MAX_BYTES) throw new Error(`PUB-03 ${c.relUrl} file ${c.fileBytes}B > ${CHUNK_FILE_MAX_BYTES}B`);
    if (c.payloadBytes > maxChunkPayloadBytes) maxChunkPayloadBytes = c.payloadBytes;
    if (c.fileBytes > maxChunkFileBytes) maxChunkFileBytes = c.fileBytes;
  }
  return {
    llms_orientation_bytes: orientBytes,
    ai_brief_txt_bytes: aiBriefBytes,
    llms_txt_bytes: llmsBytes,
    max_article_brief_bytes: maxBriefBytes,
    min_article_brief_unicode_chars: minBriefChars,
    max_article_brief_unicode_chars: maxBriefChars,
    max_chunk_payload_bytes: maxChunkPayloadBytes,
    max_chunk_file_bytes: maxChunkFileBytes
  };
});

// PUB-04 & PUB-05: Lossless payload reassembly & zero omitted/duplicated bytes
function verifyDiskChunksReassemble(chunkPaths, expectedSourceStr, label) {
  const beginMarker = '\n--- BEGIN PAYLOAD ---\n';
  const endMarker = '\n--- END PAYLOAD ---\n';
  const bufs = [];
  let sumBytes = 0;
  for (const p of chunkPaths) {
    const raw = fs.readFileSync(p, 'utf8');
    const bIdx = raw.indexOf(beginMarker);
    const eIdx = raw.lastIndexOf(endMarker);
    if (bIdx === -1 || eIdx === -1 || eIdx <= bIdx) {
      throw new Error(`PUB-04 missing payload markers in ${p}`);
    }
    const payload = raw.slice(bIdx + beginMarker.length, eIdx);
    const pBuf = Buffer.from(payload, 'utf8');
    if (pBuf.length === 0) throw new Error(`PUB-05 empty chunk payload in ${p}`);
    const shaMatch = raw.match(/^Payload SHA-256:\s*([0-9a-f]{64})$/m);
    const bytesMatch = raw.match(/^Payload UTF-8 bytes:\s*(\d+)$/m);
    if (!shaMatch || sha256Hex(pBuf) !== shaMatch[1]) {
      throw new Error(`PUB-04 Payload SHA-256 mismatch in ${p}`);
    }
    if (!bytesMatch || Number(bytesMatch[1]) !== pBuf.length) {
      throw new Error(`PUB-04 Payload UTF-8 bytes header mismatch in ${p}`);
    }
    bufs.push(pBuf);
    sumBytes += pBuf.length;
  }
  const combined = Buffer.concat(bufs);
  const expectedBuf = Buffer.from(expectedSourceStr, 'utf8');
  if (sumBytes !== expectedBuf.length || !combined.equals(expectedBuf) || sha256Hex(combined) !== sha256Hex(expectedBuf)) {
    throw new Error(`PUB-04/PUB-05 reassembly mismatch for ${label}: got ${combined.length}B vs expected ${expectedBuf.length}B`);
  }
  return sumBytes;
}

runGate('PUB-04', 'Reassembling part-1..N.txt payloads from disk matches canonical source SHA-256 byte-for-byte', () => {
  let verifiedDocs = 0;
  for (const art of ARTICLES) {
    const paths = art.parts.map(pt => path.join(DIST_DIR, art.num, `part-${pt.partNum}.txt`));
    verifyDiskChunksReassemble(paths, art.visibleMd, `§${art.num}`);
    verifiedDocs++;
  }
  verifyDiskChunksReassemble(
    raChunksMeta.map(c => path.join(DIST_DIR, 'research-assurance', `part-${c.partNum}.txt`)),
    raPlainSource,
    'research-assurance'
  );
  verifiedDocs++;
  return { verified_documents: verifiedDocs, total_chunks_verified: totalArticleChunks + raChunksMeta.length };
});

runGate('PUB-05', 'Zero empty, omitted, or duplicated bytes across segmented corpus', () => {
  const totalSourceBytes = ARTICLES.reduce((s, a) => s + a.sourceBytes, 0);
  const totalPartBytes = ARTICLES.reduce((s, a) => s + a.parts.reduce((ps, p) => ps + p.bytes, 0), 0);
  if (totalSourceBytes !== totalPartBytes) throw new Error(`PUB-05 byte sum mismatch ${totalPartBytes} != ${totalSourceBytes}`);
  return { total_article_utf8_bytes: totalSourceBytes };
});

// PUB-06: SHA256SUMS.txt & downloadable archive parity across both proof packs
runGate('PUB-06', 'All published SHA-256 manifests and downloadable proof zip match released bytes on disk', () => {
  function checkManifest(manifestPath) {
    const baseDir = path.dirname(manifestPath);
    const lines = fs.readFileSync(manifestPath, 'utf8').trim().split('\n').filter(Boolean);
    for (const line of lines) {
      const m = line.trim().match(/^([0-9a-f]{64})\s+\*?(.+)$/i);
      if (!m) throw new Error(`PUB-06 malformed SHA256SUMS line in ${manifestPath}: ${line}`);
      const actual = sha256Hex(fs.readFileSync(path.join(baseDir, m[2].trim())));
      if (actual !== m[1].toLowerCase()) throw new Error(`PUB-06 digest mismatch for ${m[2]} in ${manifestPath}`);
    }
    return lines.length;
  }
  const distProofDir = path.join(DIST_DIR, 'proof');
  const mainCount = checkManifest(path.join(distProofDir, 'SHA256SUMS.txt'));
  const ssCount = checkManifest(path.join(distProofDir, 'semantic-switch', 'SHA256SUMS.txt'));
  const zipPath = path.join(distProofDir, 'aina-refusal-proof-pack-v1.zip');
  const zipShaPath = path.join(distProofDir, 'aina-refusal-proof-pack-v1.zip.sha256');
  const zipShaMatch = fs.readFileSync(zipShaPath, 'utf8').trim().match(/^([0-9a-f]{64})\s+aina-refusal-proof-pack-v1\.zip$/i);
  if (!zipShaMatch || sha256Hex(fs.readFileSync(zipPath)) !== zipShaMatch[1].toLowerCase()) {
    throw new Error('PUB-06 aina-refusal-proof-pack-v1.zip.sha256 mismatch');
  }
  const pyCmd = process.platform === 'win32' ? 'python' : 'python3';
  const pyCheck = [
    'import hashlib, zipfile',
    'from pathlib import Path',
    'd = Path(r"""' + distProofDir + '""")',
    'z = zipfile.ZipFile(d / "aina-refusal-proof-pack-v1.zip")',
    'zn = set(z.namelist())',
    'assert "SHA256SUMS.txt" in zn and "semantic-switch/SHA256SUMS.txt" in zn, "zip missing SHA256SUMS"',
    'assert hashlib.sha256(z.read("SHA256SUMS.txt")).hexdigest() == hashlib.sha256((d / "SHA256SUMS.txt").read_bytes()).hexdigest()',
    'assert hashlib.sha256(z.read("semantic-switch/SHA256SUMS.txt")).hexdigest() == hashlib.sha256((d / "semantic-switch" / "SHA256SUMS.txt").read_bytes()).hexdigest()',
    'for ln in (d / "SHA256SUMS.txt").read_text(encoding="utf-8").splitlines():',
    '    if not ln.strip(): continue',
    '    h, rel = ln.split("  ", 1)',
    '    assert rel in zn, f"zip missing {rel}"',
    '    assert hashlib.sha256(z.read(rel)).hexdigest() == h, f"zip drift {rel}"',
  ].join('\n');
  execFileSync(pyCmd, ['-B', '-c', pyCheck], { stdio: 'pipe' });
  return { refusal_proof_files: mainCount, semantic_switch_files: ssCount, zip_verified: true };
});

// PUB-07: Proof counts match JSON manifests directly
runGate('PUB-07', 'Published proof metrics match validated JSON manifests', () => {
  const c45 = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'proof', 'conformance', 'conformance_45_manifest.json'), 'utf8'));
  const e20 = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'proof', 'conformance', 'evidence_20_manifest.json'), 'utf8'));
  const schemas = fs.readdirSync(path.join(DIST_DIR, 'proof', 'schemas')).filter(f => f.endsWith('.json'));
  const c45Total = (c45.cases || []).length;
  const e20Total = (e20.cases || []).length;
  if (c45Total !== 45) throw new Error(`PUB-07 conformance_45_manifest count ${c45Total} != 45`);
  if (e20Total !== 20) throw new Error(`PUB-07 evidence_20_manifest count ${e20Total} != 20`);
  if (schemas.length !== 12) throw new Error(`PUB-07 schema count ${schemas.length} != 12`);
  return { conformance_cases: c45Total, evidence_cases: e20Total, closed_schemas: schemas.length };
});

// PUB-08: Canonical EISA schema symbol alignment
runGate('PUB-08', 'Canonical EISA constants match squad.eisa.act_envelope.v1.json', () => {
  const actSchema = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'proof', 'schemas', 'squad.eisa.act_envelope.v1.json'), 'utf8'));
  const envKeys = Object.keys(actSchema.properties || {}).length;
  const opcodes = (actSchema.properties.opcode.enum || []).length;
  const defs = actSchema.definitions || actSchema.$defs || {};
  const directTags = (defs.DirectEvidenceTag && defs.DirectEvidenceTag.enum ? defs.DirectEvidenceTag.enum.length : 0);
  const infTags = (defs.InferentialEvidenceTag && defs.InferentialEvidenceTag.enum ? defs.InferentialEvidenceTag.enum.length : 0);
  const comparators = (defs.DeterministicComparator && defs.DeterministicComparator.enum ? defs.DeterministicComparator.enum.length : 0);
  const faults = (defs.RegisteredFaultCode && defs.RegisteredFaultCode.enum ? defs.RegisteredFaultCode.enum.length : 0);
  if (envKeys !== 10 || opcodes !== 7 || (directTags + infTags) !== 17 || comparators !== 12 || faults !== 47) {
    throw new Error(`PUB-08 EISA schema mismatch: keys=${envKeys}, opcodes=${opcodes}, tags=${directTags}+${infTags}, comparators=${comparators}, faults=${faults}`);
  }
  return { envelope_keys: envKeys, opcodes, direct_tags: directTags, inferential_tags: infTags, comparators, fault_codes: faults };
});

// PUB-09: Claim-to-Evidence Registry closure
runGate('PUB-09', 'Every Claim-to-Evidence Registry entry resolves and carries explicit non-claims', () => {
  const reg = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'claims.json'), 'utf8'));
  const ids = new Set();
  for (const c of reg.claims) {
    if (ids.has(c.id)) throw new Error(`PUB-09 duplicate claim id ${c.id}`);
    ids.add(c.id);
    if (!c.established_scope || !c.not_established) throw new Error(`PUB-09 missing scope/non-claim on ${c.id}`);
    if (c.statuses.IndependentlyReproduced !== false || c.statuses.FormallyVerified !== false) {
      throw new Error(`PUB-09 overclaimed IndependentlyReproduced/FormallyVerified on ${c.id}`);
    }
    for (const ev of c.evidence) {
      const [pPart, frag] = ev.split('#');
      const res = resolveDistRoute(pPart);
      if (!res.exists) throw new Error(`PUB-09 unresolved evidence "${ev}" in ${c.id}`);
      if (frag && res.htmlFile && !getHtmlIds(res.htmlFile).has(frag)) {
        throw new Error(`PUB-09 unresolved evidence anchor "${ev}" in ${c.id}`);
      }
    }
  }
  return { verified_claims: ids.size };
});

// PUB-10: Control-character, PII sanitization & broken-link-typo gate
runGate('PUB-10', 'Zero control characters, personal PII leaks, false <6k brief claims, or ttps:// typos', () => {
  const filesToScan = [...walkFiles(DIST_DIR), path.join(ROOT_DIR, 'README.md')];
  let scanned = 0;
  for (const full of filesToScan) {
    const ext = path.extname(full).toLowerCase();
    const base = path.basename(full);
    if (!TEXT_EXTS.has(ext) && base !== '_headers' && base !== '_redirects' && base !== 'SHA256SUMS') continue;
    const content = fs.readFileSync(full, 'utf8');
    scanned++;
    for (let i = 0; i < content.length; i++) {
      const c = content.charCodeAt(i);
      if (c < 9 || (c >= 14 && c <= 31) || c === 65533) {
        throw new Error(`PUB-10 invalid control char U+${c.toString(16).padStart(4, '0')} in ${full}`);
      }
    }
    if (/(?<![hH])ttps:\/\//.test(content) || /(?:^|[^mM])e@blayneaina\.com\]\(mailto:/i.test(content)) {
      throw new Error(`PUB-10 broken "ttps://" or truncated "e@blayneaina.com]" typo in ${full}`);
    }
    if (/8767\s+S\s+Jamaica|C:\\Users\\Blayne/i.test(content)) {
      throw new Error(`PUB-10 personal address or local username path leaked in ${full}`);
    }
    if (/brief\.txt[^<\n]{0,30}(?:<6k|&lt;6k|<=6k|&le;6k)/i.test(content)) {
      throw new Error(`PUB-10 stale <6k brief claim detected in ${full}`);
    }
  }
  return { scanned_text_files: scanned };
});

// PUB-11: Canonical Sitemap & Google Search Console hygiene gate
runGate('PUB-11', 'Sitemap contains exactly the canonical indexable HTML pages with single H1', () => {
  const smXml = fs.readFileSync(path.join(DIST_DIR, 'sitemap.xml'), 'utf8');
  const locUrls = Array.from(smXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map(m => m[1]);
  const indexablePages = [];
  for (const f of walkFiles(DIST_DIR).filter(x => x.endsWith('.html'))) {
    const h = fs.readFileSync(f, 'utf8');
    const robotsM = h.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
    const robots = robotsM ? robotsM[1].toLowerCase() : '';
    if (!robots.includes('noindex')) {
      const relDir = path.relative(DIST_DIR, path.dirname(f)).replace(/\\/g, '/');
      const url = relDir ? `https://blayneaina.com/${relDir}/` : 'https://blayneaina.com/';
      indexablePages.push(url);
      const h1s = (h.match(/<h1\b/gi) || []).length;
      if (h1s !== 1) throw new Error(`PUB-11 expected 1 <h1> on ${url}, found ${h1s}`);
    }
  }
  const sitemapUrls = new Set(locUrls);
  if (sitemapUrls.size !== locUrls.length || sitemapUrls.size !== xmlUrls.length ||
      indexablePages.length !== xmlUrls.length) {
    throw new Error(`PUB-11 sitemap=${locUrls.length} (${sitemapUrls.size} unique), indexable=${indexablePages.length}, expected=${xmlUrls.length}`);
  }
  for (const u of indexablePages) if (!sitemapUrls.has(u)) throw new Error(`PUB-11 indexable page missing from sitemap.xml: ${u}`);
  return { canonical_sitemap_urls: locUrls.length };
});

// PUB-12: Advertised offline Python verifiers execute cleanly on disk AND from extracted archive
runGate('PUB-12', 'Offline Python verifiers (verify_refusal_proof.py, extracted .zip, & eisa_verifier.py --self-test) pass', () => {
  const pyCmd = process.platform === 'win32' ? 'python' : 'python3';
  execFileSync(pyCmd, ['-B', path.join(ROOT_DIR, 'proof', 'verify_refusal_proof.py')], { stdio: 'pipe' });
  execFileSync(pyCmd, ['-B', path.join(ROOT_DIR, 'eisa_verifier.py'), '--self-test'], { stdio: 'pipe' });
  const zipCheck = [
    'import shutil, subprocess, sys, tempfile, zipfile',
    'from pathlib import Path',
    'tmp = Path(tempfile.mkdtemp(prefix="aina-zip-gate-"))',
    'try:',
    '    with zipfile.ZipFile(Path(r"""' + path.join(DIST_DIR, 'proof', 'aina-refusal-proof-pack-v1.zip') + '""")) as zf:',
    '        zf.extractall(tmp)',
    '    subprocess.run([sys.executable, "-B", str(tmp / "verify_refusal_proof.py")], check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)',
    'finally:',
    '    shutil.rmtree(tmp, ignore_errors=True)',
  ].join('\n');
  execFileSync(pyCmd, ['-B', '-c', zipCheck], { stdio: 'pipe' });
  return { verify_refusal_proof: 'PASS', extracted_zip_verify: 'PASS', eisa_verifier_self_test: 'PASS' };
});

// PUB-13: Zero unlinked code-wrapped mailto/email CTAs, 20-subset-of-45 manifest check & 45-case explorer parity
runGate('PUB-13', 'Clickable feedback links, 20-subset-of-45 manifest proof, and 45-case explorer parity', () => {
  // 1. Check all generated HTML for unlinked <code>mailto:...</code> or <code>me@blayneaina.com</code> outside <a href="mailto:...">
  for (const htmlFile of walkFiles(DIST_DIR).filter(f => f.endsWith('.html'))) {
    const h = fs.readFileSync(htmlFile, 'utf8');
    if (/<code>\s*mailto:me@blayneaina\.com/i.test(h)) {
      throw new Error(`PUB-13 unlinked <code>mailto:...</code> in ${path.relative(DIST_DIR, htmlFile)}`);
    }
    const strippedLinks = h.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, '');
    if (/<code>\s*me@blayneaina\.com\s*<\/code>/i.test(strippedLinks)) {
      throw new Error(`PUB-13 unlinked <code>me@blayneaina.com</code> outside <a> in ${path.relative(DIST_DIR, htmlFile)}`);
    }
  }
  // 2. Verify all 10 claim cards on /claims/ carry a Comment on this claim mailto link
  const claimsHtml = fs.readFileSync(path.join(DIST_DIR, 'claims', 'index.html'), 'utf8');
  const feedbackLinks = (claimsHtml.match(/Comment on this claim/g) || []).length;
  if (feedbackLinks !== CLAIM_REGISTRY.length) {
    throw new Error(`PUB-13 expected ${CLAIM_REGISTRY.length} claim feedback links, found ${feedbackLinks}`);
  }
  // 3. Verify all 20 case_ids in evidence_20_manifest.json are an exact subset of conformance_45_manifest.json, and all 45 render in /refusal-proof/
  const c45 = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'proof', 'conformance', 'conformance_45_manifest.json'), 'utf8'));
  const e20 = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'proof', 'conformance', 'evidence_20_manifest.json'), 'utf8'));
  const set45 = new Set((c45.cases || []).map(c => c.case_id));
  for (const ec of (e20.cases || [])) {
    if (!set45.has(ec.case_id)) throw new Error(`PUB-13 evidence case ${ec.case_id} missing from 45-case manifest`);
  }
  const rpHtml = fs.readFileSync(path.join(DIST_DIR, 'refusal-proof', 'index.html'), 'utf8');
  for (let i = 1; i <= 45; i++) {
    if (!rpHtml.includes(`id="case-${i}"`)) throw new Error(`PUB-13 missing case-${i} in /refusal-proof/#conformance-explorer`);
  }
  return { claim_feedback_links: feedbackLinks, evidence_20_subset_of_45: true, explorer_cases_rendered: 45 };
});

// PUB-14..PUB-18: homepage contract, discoverability and evidence checks.
const homepageHtmlForGates = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
runGate('PUB-14', 'Standing simulator evaluates all eight combinations with bounded outcomes', () => HOMEPAGE_ACCEPTANCE.checkSimulator({
  meta:HOMEPAGE.meta, home:homepageHtmlForGates, clientJs:fs.readFileSync(path.join(DIST_DIR, 'script.js'), 'utf8')
}));
runGate('PUB-15', 'Canonical articles, map, registry bindings and published counts agree', () => HOMEPAGE_ACCEPTANCE.checkCanonical({
  articles:ARTICLES, meta:HOMEPAGE.meta, home:homepageHtmlForGates,
  assurance:fs.readFileSync(path.join(DIST_DIR, 'research-assurance', 'index.html'), 'utf8'),
  files:[...walkFiles(DIST_DIR).filter(f=>TEXT_EXTS.has(path.extname(f).toLowerCase())).map(f=>({name:path.relative(DIST_DIR,f),text:fs.readFileSync(f,'utf8')})), {name:'README.md',text:fs.readFileSync(path.join(ROOT_DIR,'README.md'),'utf8')}],
  claims:CLAIM_REGISTRY, manifest:JSON.parse(fs.readFileSync(path.join(DIST_DIR,'corpus-manifest.json'),'utf8')),
  proofCounts:{conformance:JSON.parse(fs.readFileSync(path.join(DIST_DIR,'proof/conformance/conformance_45_manifest.json'),'utf8')).cases.length,
    evidence:JSON.parse(fs.readFileSync(path.join(DIST_DIR,'proof/conformance/evidence_20_manifest.json'),'utf8')).cases.length,
    schemas:fs.readdirSync(path.join(DIST_DIR,'proof/schemas')).filter(f=>f.endsWith('.json')).length,
    manifestFiles:fs.readFileSync(path.join(DIST_DIR,'proof/SHA256SUMS.txt'),'utf8').split(/\r?\n/).filter(Boolean).length}
}));
runGate('PUB-16', 'Static homepage links, disclosures and machine directory work without scripts', () => HOMEPAGE_ACCEPTANCE.checkNoJs({
  articles:ARTICLES, meta:HOMEPAGE.meta, home:homepageHtmlForGates, resolve:resolveDistRoute
}));
runGate('PUB-17', 'Editorial color tokens, dark panels and focus indicators meet declared contrast thresholds', () => HOMEPAGE_ACCEPTANCE.checkContrast({
  css:fs.readFileSync(path.join(DIST_DIR,'style.css'),'utf8')
}));
runGate('PUB-18', 'Homepage maturity declaration and bounded claims avoid forbidden overclaims', () => HOMEPAGE_ACCEPTANCE.checkClaims({
  meta:HOMEPAGE.meta, home:homepageHtmlForGates, claims:CLAIM_REGISTRY
}));

const pubConformanceReport = {
  schema: 'aina.publication.conformance.v1',
  generated_on: BUILD_DATE,
  overall_status: 'PASS',
  gates_passed: `${pubGates.length}/${pubGates.length}`,
  gates: pubGates
};
fs.writeFileSync(path.join(DIST_DIR, 'publication-conformance.json'), JSON.stringify(pubConformanceReport, null, 2) + '\n', 'utf8');

console.log(`✓ Synchronized README.md (${totalArticleChunks} lossless chunks)`);
console.log(`✓ Home page line count: /=${homeHtmlLines} HTML lines`);
console.log(`✓ AI Brief line counts: /ai-brief.txt=${aiBriefTxtLines}, /ai-brief/=${aiBriefHtmlLines} HTML lines`);
console.log(`✓ Per-article brief line counts: ${briefReport.join(', ')}`);
console.log(`✓ Digest line counts: ${digestReport.join(', ')}`);
console.log(`✓ Publication Conformance Gate: ${pubGates.length}/${pubGates.length} PASS (dist/publication-conformance.json)`);
console.log('=== BUILD COMPLETE: Self-verifying S-tier publication gate passed 100% ===');
