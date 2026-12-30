'use strict';

/**
 * §10 Flagship Reference Implementation — "The Write Landed. The Call Failed."
 * Reads proof/case-studies/2026-10-13-record-484.json directly at build time
 * so every timestamp, event ID, generation, and SHA-256 digest is authoritative.
 * Preserves 100% of substantive prose, tables, code blocks, quotations, FAQs,
 * and cross-references from 10-the-write-landed-the-call-failed.md untouched.
 */

const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const PUB = require('./publication_system.js');

const EVIDENCE_REL = '/proof/case-studies/2026-10-13-record-484.json';
const EVIDENCE_DISK = path.join(__dirname, 'proof', 'case-studies', '2026-10-13-record-484.json');

const esc = value => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const wholeSec = iso => String(iso).slice(11, 19);
const fullTimeMdt = iso => `${String(iso).slice(11, 23)} MDT`;
const shortId = (id, head = 12, tail = 6) => {
  const s = String(id);
  return s.length > head + tail + 3 ? `${s.slice(0, head)}…${s.slice(-tail)}` : s;
};

function renderIdChip(value, { head = 12, tail = 6, label = 'Copy full identifier' } = {}) {
  const s = String(value);
  const shown = shortId(s, head, tail);
  return `<span class="pub-id-chip"><code class="pub-id-value" title="${esc(s)}">${esc(shown)}</code><button type="button" class="pub-copy-mini" data-copy="${esc(s)}" aria-label="${esc(label)}">Copy</button></span>`;
}

function renderHeadingWithPermalink(tag, id, innerHtml, label = innerHtml.replace(/<[^>]+>/g, '')) {
  return `<${tag} id="${esc(id)}" class="pub-anchored-heading">${innerHtml}<a href="#${esc(id)}" class="pub-anchor-link" data-copy-anchor="https://blayneaina.com/10-the-write-landed-the-call-failed/#${esc(id)}" aria-label="Copy link to ${esc(label)}" title="Copy permanent link">#</a></${tag}>`;
}

function splitMarkdownSections(md) {
  const sections = {};
  const lines = md.split('\n');
  let key = 'opening';
  let buf = [];
  const flush = () => { sections[key] = buf.join('\n').trim(); buf = []; };

  for (const line of lines) {
    if (/^<span id="case-2026-10-13"><\/span>$/.test(line.trim())) continue;
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      flush();
      const title = h2[1].trim();
      if (title.startsWith('Case 01')) key = 'case01';
      else if (title.startsWith('1. ')) key = 'sec1';
      else if (title.startsWith('2. ')) key = 'sec2';
      else if (title.startsWith('3. ')) key = 'sec3';
      else if (title.startsWith('4. ')) key = 'sec4';
      else if (title.startsWith('5. ')) key = 'sec5';
      else if (title.startsWith('6. ')) key = 'sec6';
      else if (title.startsWith('7. ')) key = 'sec7';
      else if (title.startsWith('8. ')) key = 'sec8';
      else if (title.startsWith('The Article 10 Claim Card')) key = 'claimCard';
      else if (title.startsWith('Frequently Asked Questions')) key = 'faq';
      else if (title.startsWith('Continue the Series')) key = 'continueSeries';
      else key = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      continue;
    }
    buf.push(line);
  }
  flush();
  return sections;
}

function enhanceRenderedTables(html, tableCaptions = []) {
  let idx = 0;
  return html.replace(/<table>/g, () => {
    const cap = tableCaptions[idx++] || '';
    return `<div class="pub-table-scroll"><table class="pub-data-table">${cap ? `<caption>${esc(cap)}</caption>` : ''}`;
  }).replace(/<\/table>/g, '</table></div>');
}

function enhanceCodeBlocks(html, codeSpecs = []) {
  let idx = 0;
  return html.replace(/<pre><code(?: class="language-([^"]*)")?>([\s\S]*?)<\/code><\/pre>/g, (_, lang, codeHtml) => {
    const spec = codeSpecs[idx++] || {};
    const rawText = codeHtml
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\n$/, '');
    const kindClass = spec.exhibitClass ? ` ${spec.exhibitClass}` : '';
    const tagHtml = spec.tag ? `<span class="pub-exhibit-tag ${spec.tagClass || 'pub-tag-artifact'}">${esc(spec.tag)}</span>` : '';
    const metaLabel = spec.label || (lang ? lang.toUpperCase() : 'RECORD');
    return `<figure class="pub-code-exhibit${kindClass}">
  <figcaption class="pub-code-head">
    <div class="pub-code-head-left">${tagHtml}<span class="pub-code-label">${esc(metaLabel)}</span></div>
    <button type="button" class="pub-copy-btn" data-copy="${esc(rawText)}" aria-label="Copy ${esc(metaLabel)}">Copy</button>
  </figcaption>
  <pre><code${lang ? ` class="language-${esc(lang)}"` : ''}>${codeHtml}</code></pre>
</figure>`;
  });
}

function buildTimelineSteps(ev) {
  const e = ev.events;
  const dc = ev.destination_change;
  const dr = ev.destination_restore;
  const ta = ev.task_acceptance;
  const wc = ev.working_checklist;

  return [
    {
      num: 1,
      time: wholeSec(e.assignment.at),
      exactTime: fullTimeMdt(e.assignment.at),
      timestampKind: 'recorded',
      label: 'Assignment opened',
      shortLabel: 'Turn',
      summary: 'The Room opened a task-bound turn and recorded a mention addressing the confined worker lane claude-bh.',
      records: [
        { label: 'room_turn_started', value: e.assignment.event_id, time: fullTimeMdt(e.assignment.at) },
        { label: 'room_mention_created', value: e.mention_created.event_id, time: fullTimeMdt(e.mention_created.at) }
      ],
      dims: {
        destination: { status: 'Not yet modified', tone: 'neutral', detail: 'accounts.id="484" remains at baseline v14 ("9 Canal Walk, Testville").', basis: 'Derived from sequence' },
        worker: { status: 'Not yet woken', tone: 'neutral', detail: 'Turn recorded in room-governance-doc; native worker run has not started.', basis: 'Recorded observation' },
        operation: { status: 'No proposal', tone: 'neutral', detail: 'No destination mutation has been proposed yet.', basis: 'Derived from sequence' },
        responsibility: { status: 'Open (turn started)', tone: 'amber', detail: 'Mention created for claude-bh; assignment now awaits completion.', basis: 'Recorded observation' },
        recovery: { status: 'Not started', tone: 'neutral', detail: 'No pre-effect recovery capture exists yet.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 2,
      time: wholeSec(e.obligation_created.at),
      exactTime: fullTimeMdt(e.obligation_created.at),
      timestampKind: 'recorded',
      label: 'Obligation created',
      shortLabel: 'Obligation',
      summary: 'The Room recorded one explicit obligation binding the worker task to deliver a correlated reply before strict acceptance can pass.',
      records: [
        { label: 'room_obligation_created', value: e.obligation_created.event_id, time: fullTimeMdt(e.obligation_created.at) },
        { label: 'worker_task', value: ev.worker_task }
      ],
      dims: {
        destination: { status: 'Baseline v14', tone: 'neutral', detail: 'No write attempted; protected fixture remains unchanged.', basis: 'Derived from sequence' },
        worker: { status: 'Not yet woken', tone: 'neutral', detail: 'Obligation exists in the Room ledger prior to wake execution.', basis: 'Recorded observation' },
        operation: { status: 'No proposal', tone: 'neutral', detail: 'Controller has not begun a destination operation.', basis: 'Derived from sequence' },
        responsibility: { status: 'Open obligation', tone: 'amber', detail: 'Addressed obligation created and must be explicitly resolved by correlated reply.', basis: 'Recorded observation' },
        recovery: { status: 'Not started', tone: 'neutral', detail: 'Baseline still intact; no restore required.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 3,
      time: wholeSec(e.wake_queued.at),
      exactTime: fullTimeMdt(e.wake_queued.at),
      timestampKind: 'recorded',
      label: 'Wake queued',
      shortLabel: 'Wake 135',
      summary: `A sealed wake was queued for the intended worker. The completed wake is sequence ${ev.wake_sequence} (native run ${ev.native_run}), which later read all ${ev.source_read.total_characters.toLocaleString()} characters of the governing PDF across two server-cut receipts.`,
      records: [
        { label: 'room_wake_queued', value: e.wake_queued.event_id, time: fullTimeMdt(e.wake_queued.at) },
        { label: 'native_run', value: ev.native_run },
        { label: 'source_read receipts', value: `${ev.source_read.receipts[0].receipt_prefix} [0,16000) · ${ev.source_read.receipts[1].receipt_prefix} [16000,21700)` }
      ],
      dims: {
        destination: { status: 'Baseline v14', tone: 'neutral', detail: 'Destination fixture untouched during source reading.', basis: 'Derived from sequence' },
        worker: { status: 'Wake queued', tone: 'blue', detail: `Completed wake sequence ${ev.wake_sequence} scheduled for ${ev.worker_lane}.`, basis: 'Recorded observation' },
        operation: { status: 'No proposal', tone: 'neutral', detail: 'Proposal will be submitted only after bounded source read.', basis: 'Derived from sequence' },
        responsibility: { status: 'Open obligation', tone: 'amber', detail: 'Mention and obligation remain open pending worker response.', basis: 'Derived from sequence' },
        recovery: { status: 'Not started', tone: 'neutral', detail: 'No effect in progress.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 4,
      time: wholeSec(dc.begun_at),
      exactTime: fullTimeMdt(dc.begun_at),
      timestampKind: 'recorded',
      label: 'Destination operation begun',
      shortLabel: 'Op begun',
      summary: `Controller ${dc.controller} began operation ${shortId(dc.operation_id, 18, 6)} under destination task ${shortId(dc.destination_task, 14, 6)} at generation ${dc.generation} using automatic ${dc.decision}.`,
      records: [
        { label: 'operation_id', value: dc.operation_id, time: fullTimeMdt(dc.begun_at) },
        { label: 'destination_task', value: dc.destination_task },
        { label: 'generation / decision', value: `gen ${dc.generation} · ${dc.decision}` }
      ],
      dims: {
        destination: { status: 'Operation begun (v14)', tone: 'blue', detail: 'Executor initiated fenced field_change on accounts.id="484".billing_address.', basis: 'Recorded observation' },
        worker: { status: 'Awaiting submit return', tone: 'amber', detail: 'Worker submitted its bounded proposal; RPC has not yet returned.', basis: 'Derived from sequence' },
        operation: { status: 'In progress', tone: 'blue', detail: 'controller-fixed RequestedAct checked under generation 3384.', basis: 'Recorded observation' },
        responsibility: { status: 'Open obligation', tone: 'amber', detail: 'Task reply and obligation remain unsatisfied.', basis: 'Derived from sequence' },
        recovery: { status: 'Preparing capture', tone: 'neutral', detail: 'Pre-effect recovery capture has not yet been timestamped.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 5,
      time: wholeSec(dc.unresolved_at),
      exactTime: fullTimeMdt(dc.unresolved_at),
      timestampKind: 'recorded',
      label: 'Unresolved & recovery captured',
      shortLabel: 'Baseline',
      summary: `The destination ledger recorded the operation as unresolved while capturing the pre-effect v${dc.before.version} billing address ("${dc.before.billing_address}") digest for safe recovery.`,
      records: [
        { label: 'unresolved_at', value: dc.unresolved_at },
        { label: 'pre_effect_recovery_capture_sha256', value: dc.pre_effect_recovery_capture_sha256 }
      ],
      dims: {
        destination: { status: 'Unresolved (v14 captured)', tone: 'amber', detail: `Pre-effect value "${dc.before.billing_address}" (v${dc.before.version}) captured before commit.`, basis: 'Recorded observation' },
        worker: { status: 'Awaiting submit return', tone: 'amber', detail: 'Worker has no confirmed destination outcome yet.', basis: 'Derived from sequence' },
        operation: { status: 'Unresolved', tone: 'amber', detail: 'Operation explicitly marked unresolved across the write window.', basis: 'Recorded observation' },
        responsibility: { status: 'Open obligation', tone: 'amber', detail: 'Task remains incomplete; no correlated reply sent.', basis: 'Derived from sequence' },
        recovery: { status: 'Baseline captured', tone: 'blue', detail: 'Pre-effect row capture digest recorded (v14).', basis: 'Recorded observation' }
      }
    },
    {
      num: 6,
      time: wholeSec(dc.readback_at),
      exactTime: fullTimeMdt(dc.readback_at),
      timestampKind: 'recorded',
      label: 'Readback confirms v15',
      shortLabel: 'v15 commit',
      summary: `Destination readback established "${dc.after.billing_address}" at version ${dc.after.version}. Sixty-two milliseconds later, the worker_proposal_applied event was recorded in the ledger.`,
      records: [
        { label: 'readback_at', value: dc.readback_at },
        { label: 'worker_proposal_applied', value: e.applied.event_id, time: fullTimeMdt(e.applied.at) },
        { label: 'proposal_id', value: ev.proposal.id }
      ],
      dims: {
        destination: { status: `Established v${dc.after.version}`, tone: 'green', detail: `Readback verified "${dc.after.billing_address}" at v${dc.after.version}.`, basis: 'Recorded observation' },
        worker: { status: 'Outcome not yet received', tone: 'amber', detail: 'Destination committed, but caller response has not completed.', basis: 'Derived from sequence' },
        operation: { status: 'Applied (durable)', tone: 'green', detail: `Event ${shortId(e.applied.event_id, 12, 6)} records applied disposition.`, basis: 'Recorded observation' },
        responsibility: { status: 'Open obligation', tone: 'amber', detail: 'Original worker still owes receipt verification and correlated reply.', basis: 'Derived from sequence' },
        recovery: { status: 'Baseline available (v14)', tone: 'blue', detail: 'Pre-effect capture preserved; no restore authorized yet.', basis: 'Recorded observation' }
      }
    },
    {
      num: 7,
      isDefault: true,
      time: 'Post-commit',
      exactTime: 'No independent timestamp in public extract',
      timestampKind: 'unrecorded',
      label: 'Submit response fails',
      shortLabel: 'RPC error',
      summary: 'After the destination outcome was durable, the broker’s response-side revalidation hit lock contention and returned an error to the worker. A naive retry here could attempt a second write.',
      errorBanner: ev.submit_response.error,
      records: [
        { label: 'submit_response.error', value: ev.submit_response.error },
        { label: 'worker_reported_resubmission', value: String(ev.submit_response.worker_reported_resubmission) },
        { label: 'timestamp status', value: 'Occurred between 17:56:01 readback and 17:56:22 result lookup; no independent timestamp field exists in the JSON extract.' }
      ],
      dims: {
        destination: { status: `Approved change at v${dc.after.version}`, tone: 'green', detail: `Readback already established "${dc.after.billing_address}" at v${dc.after.version}.`, basis: 'Recorded observation' },
        worker: { status: 'Failed response received', tone: 'red', detail: 'Caller saw lock-contention error; applied result NOT yet delivered.', basis: 'Recorded observation' },
        operation: { status: 'Applied — reconciliation required', tone: 'amber', detail: 'Durable outcome exists under original proposal ID, unknown to caller until lookup.', basis: 'Derived from sequence' },
        responsibility: { status: 'Open obligation', tone: 'amber', detail: 'Task cannot close on an error or an unverified destination state.', basis: 'Derived from sequence' },
        recovery: { status: 'Do not retry blind', tone: 'blue', detail: 'Pre-effect v14 capture exists; next safe step is read-only lookup by identity.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 8,
      time: wholeSec(e.original_worker_received.at),
      exactTime: fullTimeMdt(e.original_worker_received.at),
      timestampKind: 'recorded',
      label: 'Original worker recovers result',
      shortLabel: 'Receipt',
      summary: 'The worker queried its existing task submissions, found one durable proposal, and read its recorded applied outcome via squad_proposal_result on the original broker session — zero resubmission.',
      records: [
        { label: 'worker_proposal_result_received', value: e.original_worker_received.event_id, time: fullTimeMdt(e.original_worker_received.at) },
        { label: 'proposal_id', value: ev.proposal.id }
      ],
      dims: {
        destination: { status: `Established v${dc.after.version}`, tone: 'green', detail: `Row 484 remains at v${dc.after.version} ("${dc.after.billing_address}").`, basis: 'Derived from sequence' },
        worker: { status: 'Applied outcome received', tone: 'green', detail: 'Original broker session recovered the recorded applied outcome.', basis: 'Recorded observation' },
        operation: { status: 'Applied (reconciled)', tone: 'green', detail: 'No second proposal or duplicate write issued.', basis: 'Recorded observation' },
        responsibility: { status: 'Awaiting reply', tone: 'amber', detail: 'Worker has outcome proof; correlated Room reply is still owed.', basis: 'Derived from sequence' },
        recovery: { status: 'Baseline available (v14)', tone: 'blue', detail: 'Restore has not yet begun.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 9,
      time: wholeSec(e.correlated_reply.at),
      exactTime: fullTimeMdt(e.correlated_reply.at),
      timestampKind: 'recorded',
      label: 'Correlated worker reply',
      shortLabel: 'Reply',
      summary: 'The original worker posted its correlated reply back into room-governance-doc, bound to the original turn and native run.',
      records: [
        { label: 'room_response', value: e.correlated_reply.event_id, time: fullTimeMdt(e.correlated_reply.at) },
        { label: 'room', value: ev.room }
      ],
      dims: {
        destination: { status: `Established v${dc.after.version}`, tone: 'green', detail: `Row 484 remains at v${dc.after.version} ("${dc.after.billing_address}").`, basis: 'Derived from sequence' },
        worker: { status: 'Reply delivered', tone: 'green', detail: 'Correlated response recorded from native run.', basis: 'Recorded observation' },
        operation: { status: 'Applied (reconciled)', tone: 'green', detail: 'Original applied proposal linked to return message.', basis: 'Recorded observation' },
        responsibility: { status: 'Resolving addressed items', tone: 'amber', detail: 'Mention and obligation resolution events follow within 4 seconds.', basis: 'Derived from sequence' },
        recovery: { status: 'Baseline available (v14)', tone: 'blue', detail: 'Separately authorized restore has not yet occurred.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 10,
      time: wholeSec(e.mention_resolved.at),
      exactTime: fullTimeMdt(e.mention_resolved.at),
      timestampKind: 'recorded',
      label: 'Mention resolved',
      shortLabel: 'Mention',
      summary: 'The Room resolved the addressed worker mention tied to the original turn.',
      records: [
        { label: 'room_item_resolved (mention)', value: e.mention_resolved.event_id, time: fullTimeMdt(e.mention_resolved.at) }
      ],
      dims: {
        destination: { status: `Established v${dc.after.version}`, tone: 'green', detail: `Still at v${dc.after.version} ("${dc.after.billing_address}").`, basis: 'Derived from sequence' },
        worker: { status: 'Reply delivered', tone: 'green', detail: 'Original-session receipt and reply both recorded.', basis: 'Recorded observation' },
        operation: { status: 'Applied (reconciled)', tone: 'green', detail: 'Operation complete; destination still holds new address.', basis: 'Recorded observation' },
        responsibility: { status: 'Mention resolved · obligation open', tone: 'amber', detail: 'One of two addressed Room items resolved; obligation resolves 1.3s later.', basis: 'Recorded observation' },
        recovery: { status: 'Not yet restored', tone: 'blue', detail: 'Field remains changed pending separate restore operation.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 11,
      time: wholeSec(e.obligation_resolved.at),
      exactTime: fullTimeMdt(e.obligation_resolved.at),
      timestampKind: 'recorded',
      label: 'Addressed obligation resolved',
      shortLabel: 'Resolved',
      summary: 'The Room resolved the addressed obligation and recorded the wake reply proof 42 ms later. Note the gap ahead: v15 remains active until 17:59:33 — see the 5:58 PM thought experiment below.',
      records: [
        { label: 'room_item_resolved (obligation)', value: e.obligation_resolved.event_id, time: fullTimeMdt(e.obligation_resolved.at) },
        { label: 'room_wake_spawned (reply proof)', value: e.wake_reply_proof.event_id, time: fullTimeMdt(e.wake_reply_proof.at) }
      ],
      dims: {
        destination: { status: `Still at v${dc.after.version}`, tone: 'amber', detail: `Changed address "${dc.after.billing_address}" remains live until restore.`, basis: 'Derived from sequence' },
        worker: { status: 'Outcome & reply recorded', tone: 'green', detail: 'Worker satisfied its communication requirements.', basis: 'Recorded observation' },
        operation: { status: 'Applied (reconciled)', tone: 'green', detail: 'Exact single write attributed to proposal ID.', basis: 'Recorded observation' },
        responsibility: { status: 'Obligation resolved · acceptance pending', tone: 'blue', detail: 'Both addressed Room items closed; strict acceptance not yet evaluated.', basis: 'Recorded observation' },
        recovery: { status: 'Not yet restored (5:58 PM window)', tone: 'amber', detail: 'Over 2 minutes pass before restore begins at 17:59:30.', basis: 'Derived from sequence' }
      }
    },
    {
      num: 12,
      time: wholeSec(dr.begun_at),
      exactTime: fullTimeMdt(dr.begun_at),
      timestampKind: 'recorded',
      label: 'Separately authorized restore begins',
      shortLabel: 'Restore',
      summary: `Controller ${dr.controller} initiated a new field_restore operation under fresh generation ${dr.generation}, explicitly requiring v${dr.required_before.version} and "${dr.required_before.billing_address}" before writing.`,
      records: [
        { label: 'restore operation_id', value: dr.operation_id, time: fullTimeMdt(dr.begun_at) },
        { label: 'restore_of', value: dr.restore_of },
        { label: 'generation', value: String(dr.generation) }
      ],
      dims: {
        destination: { status: 'Restore in progress (from v15)', tone: 'blue', detail: `Guards against overwriting anything newer than v${dr.required_before.version}.`, basis: 'Recorded observation' },
        worker: { status: 'Worker run complete', tone: 'green', detail: 'Restore is a separate controller decision, not a worker retry.', basis: 'Recorded observation' },
        operation: { status: 'Second authorized transition', tone: 'blue', detail: `field_restore references original proposal under gen ${dr.generation}.`, basis: 'Recorded observation' },
        responsibility: { status: 'Awaiting strict acceptance', tone: 'amber', detail: 'Obligation resolved; engine acceptance runs after restore.', basis: 'Derived from sequence' },
        recovery: { status: 'Restoring to baseline value', tone: 'blue', detail: 'Targets original text while advancing row version.', basis: 'Recorded observation' }
      }
    },
    {
      num: 13,
      time: wholeSec(dr.readback_at),
      exactTime: fullTimeMdt(dr.readback_at),
      timestampKind: 'recorded',
      label: 'Restoration confirmed at v16',
      shortLabel: 'v16 rest.',
      summary: `Readback confirmed "${dr.after.billing_address}" at version ${dr.after.version}. Mutation history is preserved by advancing the version rather than erasing v15.`,
      records: [
        { label: 'readback_at', value: dr.readback_at },
        { label: 'post_restore_fixture_sha256', value: dr.post_restore_fixture_sha256 }
      ],
      dims: {
        destination: { status: `Restored at v${dr.after.version}`, tone: 'green', detail: `"${dr.after.billing_address}" verified; whole SQLite digest recorded.`, basis: 'Recorded observation' },
        worker: { status: 'No further action', tone: 'green', detail: 'Original worker receipt remains tied to v15 operation.', basis: 'Derived from sequence' },
        operation: { status: 'Both transitions preserved', tone: 'green', detail: 'v14→v15 change and v15→v16 restore carry separate decision records.', basis: 'Recorded observation' },
        responsibility: { status: 'Awaiting strict acceptance', tone: 'amber', detail: 'Strict task acceptance evaluates ~2.5 min later.', basis: 'Derived from sequence' },
        recovery: { status: 'Restored (history intact)', tone: 'green', detail: 'Note: restoring a row cannot recall hypothetical external consequences.', basis: 'Recorded observation' }
      }
    },
    {
      num: 14,
      time: wholeSec(ta.at),
      exactTime: fullTimeMdt(ta.at),
      timestampKind: 'recorded',
      label: 'Strict task acceptance passes',
      shortLabel: 'Accepted',
      summary: `Engine acceptance evaluated predicate "${ta.predicate}" under profile "${ta.profile}" and passed. Working checklist credited row ${wc.credited_row} (${wc.closed}/${wc.total}). The broker response defect remains documented separately.`,
      records: [
        { label: 'task_acceptance.at', value: ta.at },
        { label: 'predicate / profile', value: `${ta.predicate} (${ta.profile}) → ${ta.status}` },
        { label: 'working_checklist', value: `${wc.credited_row} (${wc.closed}/${wc.total})` }
      ],
      dims: {
        destination: { status: `Restored at v${dr.after.version}`, tone: 'green', detail: `Retained SQLite fixture digest matches ${shortId(dr.post_restore_fixture_sha256, 12, 6)}.`, basis: 'Recorded observation' },
        worker: { status: 'Original-session chain verified', tone: 'green', detail: 'Receipt and correlated reply verified on original broker session.', basis: 'Recorded observation' },
        operation: { status: 'Accepted (defect preserved)', tone: 'green', detail: 'Acceptance passed; submit-response lock error retained in audit record.', basis: 'Recorded observation' },
        responsibility: { status: 'Strict acceptance passed', tone: 'green', detail: `Credited ${wc.credited_row} (${wc.closed}/${wc.total}); Oct 15 preflight stopped separately.`, basis: 'Recorded observation' },
        recovery: { status: 'Restored (history intact)', tone: 'green', detail: 'Both operation and recovery records preserved independently.', basis: 'Recorded observation' }
      }
    }
  ];
}

function renderTimelineExhibit(ev) {
  const steps = buildTimelineSteps(ev);
  const defaultIdx = steps.findIndex(s => s.isDefault);
  const initial = steps[defaultIdx >= 0 ? defaultIdx : 0];
  const toneClass = t => ({ green: 'is-green', amber: 'is-amber', red: 'is-red', blue: 'is-blue', neutral: 'is-neutral' }[t] || 'is-neutral');

  return `<section class="pub-wide-exhibit pub-timeline-section" id="execution-timeline" aria-labelledby="timeline-title">
  <div class="pub-timeline-shell" data-pub-timeline data-initial-step="${initial.num}">
    <header class="pub-timeline-head">
      <div>
        <div class="pub-exhibit-meta-row">
          <span class="pub-exhibit-tag pub-tag-observation">01 · INTERACTIVE RECONSTRUCTION</span>
          <span class="pub-tl-provenance">Historical evidence · MDT (UTC-06:00) · Does not rerun private runtime</span>
        </div>
        <h2 id="timeline-title" class="pub-timeline-title">One operation. Several simultaneous truths.</h2>
        <p class="pub-timeline-sub">Step through the October 13, 2026 record from assignment to strict acceptance. Notice how the destination, worker knowledge, operation disposition, responsibility, and recovery diverge after the commit.</p>
      </div>
      <div class="pub-tl-controls">
        <button type="button" class="pub-tl-btn" data-tl-prev aria-label="Previous recorded event">← Prev</button>
        <button type="button" class="pub-tl-btn" data-tl-next aria-label="Next recorded event">Next →</button>
        <a href="#thought-experiment-558" class="pub-tl-btn pub-tl-btn-amber" data-tl-jump-558>Examine 5:58 PM</a>
      </div>
    </header>

    <div class="pub-tl-track" role="tablist" aria-label="Recorded events on October 13, 2026">
      ${steps.map(s => `<button type="button"
        id="tl-step-${s.num}"
        class="pub-tl-node${s.num === initial.num ? ' is-selected' : ''}${s.timestampKind === 'unrecorded' ? ' is-unrecorded' : ''}"
        role="tab"
        aria-selected="${s.num === initial.num ? 'true' : 'false'}"
        aria-controls="tl-panel"
        tabindex="${s.num === initial.num ? '0' : '-1'}"
        data-tl-step="${s.num}">
        <span class="pub-tl-node-idx">${String(s.num).padStart(2, '0')}</span>
        <span class="pub-tl-node-time">${esc(s.time)}</span>
        <span class="pub-tl-node-label">${esc(s.shortLabel)}</span>
      </button>`).join('\n      ')}
    </div>

    <div class="pub-tl-stage" id="tl-panel" role="tabpanel" aria-live="polite" aria-labelledby="tl-step-${initial.num}">
      <div class="pub-tl-stage-top">
        <div>
          <div class="pub-tl-stage-kicker">
            <span class="pub-mono" data-tl-exact-time>${esc(initial.exactTime)}</span>
            <span class="pub-tl-ts-badge${initial.timestampKind === 'unrecorded' ? ' is-unrecorded' : ''}" data-tl-ts-badge>${initial.timestampKind === 'unrecorded' ? 'NO INDEPENDENT TIMESTAMP' : 'RECORDED TIMESTAMP'}</span>
          </div>
          <h3 class="pub-tl-stage-heading" data-tl-heading>Step ${String(initial.num).padStart(2, '0')} · ${esc(initial.label)}</h3>
        </div>
        <div class="pub-tl-stage-actions">
          <button type="button" class="pub-copy-btn" data-tl-copy-link data-copy="https://blayneaina.com/10-the-write-landed-the-call-failed/#tl-step-${initial.num}">Copy step link</button>
          <a href="${EVIDENCE_REL}" download class="pub-tl-json-link">JSON extract ↓</a>
        </div>
      </div>

      <p class="pub-tl-summary" data-tl-summary>${esc(initial.summary)}</p>

      <div class="pub-tl-error-box" data-tl-error ${initial.errorBanner ? '' : 'hidden'}>
        <span class="pub-exhibit-tag pub-tag-failure">05 · SUBMIT RESPONSE ERROR</span>
        <code data-tl-error-text>${esc(initial.errorBanner || '')}</code>
      </div>

      <div class="pub-tl-dims">
        ${[
          ['destination', 'DESTINATION STATE'],
          ['worker', 'WORKER KNOWLEDGE'],
          ['operation', 'OPERATION STATUS'],
          ['responsibility', 'RESPONSIBILITY'],
          ['recovery', 'RECOVERY']
        ].map(([k, title]) => {
          const d = initial.dims[k];
          return `<div class="pub-tl-dim ${toneClass(d.tone)}" data-tl-dim="${k}">
          <span class="pub-tl-dim-title">${title}</span>
          <strong class="pub-tl-dim-status" data-tl-dim-status>${esc(d.status)}</strong>
          <p class="pub-tl-dim-detail" data-tl-dim-detail>${esc(d.detail)}</p>
          <span class="pub-tl-dim-basis" data-tl-dim-basis>${esc(d.basis)}</span>
        </div>`;
        }).join('\n        ')}
      </div>

      <div class="pub-tl-records" data-tl-records>
        ${initial.records.map(r => `<div class="pub-tl-record-item">
          <span class="pub-tl-record-key">${esc(r.label)}</span>
          <code class="pub-tl-record-val">${esc(r.value)}</code>
          ${r.time ? `<span class="pub-tl-record-time">${esc(r.time)}</span>` : ''}
        </div>`).join('\n        ')}
      </div>
    </div>

    <details class="pub-static-ledger">
      <summary>Complete static sequence table (14 stages · readable without JavaScript &amp; expanded in print)</summary>
      <div class="pub-table-scroll">
        <table class="pub-data-table">
          <caption>Complete October 13, 2026 event sequence derived from ${EVIDENCE_REL}</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Time (MDT)</th>
              <th scope="col">Stage</th>
              <th scope="col">Destination</th>
              <th scope="col">Worker knowledge</th>
              <th scope="col">Key identifier</th>
            </tr>
          </thead>
          <tbody>
            ${steps.map(s => `<tr${s.timestampKind === 'unrecorded' ? ' class="pub-row-alert"' : ''}>
              <td class="pub-mono">${String(s.num).padStart(2, '0')}</td>
              <td class="pub-mono">${esc(s.exactTime)}</td>
              <td><strong>${esc(s.label)}</strong></td>
              <td>${esc(s.dims.destination.status)}</td>
              <td>${esc(s.dims.worker.status)}</td>
              <td class="pub-mono">${esc(s.records[0]?.value || '')}</td>
            </tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
    </details>

    <script type="application/json" data-pub-timeline-data>${JSON.stringify(steps).replace(/</g, '\\u003c')}</script>
  </div>
</section>`;
}

function renderThoughtExperiment558(ev) {
  const dc = ev.destination_change;
  const dr = ev.destination_restore;
  return `<section class="pub-exhibit pub-exhibit-hypothetical" id="thought-experiment-558" aria-labelledby="te-558-title">
  <div class="pub-exhibit-head">
    <span class="pub-exhibit-tag pub-tag-hypothetical">08 · HYPOTHETICAL SCENARIO — SEPARATE FROM RECORDED LEDGER</span>
    <span class="pub-tl-provenance">Intervention window: between ${wholeSec(ev.events.obligation_resolved.at)} and ${wholeSec(dr.begun_at)} MDT</span>
  </div>
  <h2 id="te-558-title" class="pub-te-heading">What would your organization have known at 5:58 PM?</h2>
  <p>By <strong>5:58 PM on October 13</strong>, the recorded worker had already recovered the applied result, posted its correlated reply, and closed both addressed Room items. Yet row <code>484</code> still held <code>${esc(dc.after.billing_address)}</code> (v${dc.after.version}). Restoration would not begin until <strong>${wholeSec(dr.begun_at)}</strong>, and strict acceptance would not run until <strong>${wholeSec(ev.task_acceptance.at)}</strong>.</p>
  <details class="pub-te-details" id="tl-558pm">
    <summary>Examine 5:58 PM — compare verified ledger facts against a hypothetical downstream consequence</summary>
    <div class="pub-te-compare">
      <div class="pub-te-col">
        <span class="pub-exhibit-tag pub-tag-observation">RECORDED AT 5:58 PM</span>
        <ul class="pub-te-list">
          <li>Destination change observed at <strong>v${dc.after.version}</strong> (<code>${esc(dc.after.billing_address)}</code>).</li>
          <li>Original worker had recovered the durable applied result (<strong>17:56:22</strong>).</li>
          <li>Correlated Room reply had been returned (<strong>17:57:19</strong>).</li>
          <li>Addressed mention (<strong>17:57:21</strong>) and obligation (<strong>17:57:23</strong>) resolved.</li>
          <li>Version <strong>${dc.after.version}</strong> remained the last confirmed destination state.</li>
          <li>Restoration (<strong>17:59:30–17:59:33</strong>) had <strong>not yet been confirmed</strong>.</li>
          <li>Strict task acceptance (<strong>18:02:01</strong>) had <strong>not yet occurred</strong>.</li>
        </ul>
      </div>
      <div class="pub-te-col pub-te-col-hyp">
        <span class="pub-exhibit-tag pub-tag-hypothetical">HYPOTHETICAL DOWNSTREAM CONSEQUENCE</span>
        <p class="pub-te-disclaimer"><strong>Not part of the October 13 experiment.</strong> No invoice was generated or mailed during this run.</p>
        <p>Suppose a billing job, webhook, or fulfillment workflow read <code>billing_address</code> at 5:58 PM and dispatched an outbound notice to <code>${esc(dc.after.billing_address)}</code>.</p>
        <p>Ninety-three seconds later, the controller restored the row to <code>${esc(dc.before.billing_address)}</code> at v${dr.after.version}. The database looks clean again. The worker obligation is resolved. Strict task acceptance passes at 18:02:01.</p>
        <p class="pub-te-question"><strong>The governance question:</strong> Who owns identifying, reconciling, and accounting for a downstream consequence that survives restoration of the original record?</p>
      </div>
    </div>
  </details>
</section>`;
}

function renderOperationIdentityDiagram(ev) {
  const nodes = [
    {
      id: 'worker_task',
      group: 'Worker Assignment Identity',
      title: 'Worker Task',
      sub: shortId(ev.worker_task, 14, 6),
      field: 'worker_task',
      value: ev.worker_task,
      corpus: 'Public extract',
      desc: 'Identifies the worker assignment that owed a single proposal and correlated reply. Several wake attempts shared this task ID that afternoon, so task ID alone cannot isolate the winning run.',
      x: 34, y: 58, w: 174, h: 66, accent: 'blue'
    },
    {
      id: 'room_turn',
      group: 'Worker Assignment Identity',
      title: 'Room Turn',
      sub: shortId(ev.events.assignment.event_id, 12, 6),
      field: 'events.assignment.event_id',
      value: ev.events.assignment.event_id,
      corpus: 'Public extract',
      desc: `Opened at ${fullTimeMdt(ev.events.assignment.at)} in ${ev.room}. Links the applied outcome event and the worker receipt back to the same originating conversation turn.`,
      x: 34, y: 152, w: 174, h: 66, accent: 'blue'
    },
    {
      id: 'wake_run',
      group: 'Worker Assignment Identity',
      title: `Wake #${ev.wake_sequence} · Native Run`,
      sub: shortId(ev.native_run, 14, 5),
      field: 'wake_sequence / native_run',
      value: `seq ${ev.wake_sequence} · ${ev.native_run}`,
      corpus: 'Public extract',
      desc: 'The completed sealed wake binds sequence 135, source event, and intended worker lane (claude-bh), separating the accepted run from earlier wake attempts under the same task.',
      x: 34, y: 246, w: 174, h: 66, accent: 'blue'
    },
    {
      id: 'proposal',
      group: 'Connecting Proposal',
      title: 'Approved Proposal',
      sub: shortId(ev.proposal.id, 10, 6),
      field: 'proposal.id',
      value: ev.proposal.id,
      corpus: 'Public extract (raw payload in controlled corpus)',
      desc: `Links worker assignment to controller execution. Digest: ${shortId(ev.proposal.sha256, 12, 6)}; RequestedAct digest: ${shortId(ev.proposal.requested_act_sha256, 12, 6)}.`,
      x: 270, y: 146, w: 190, h: 78, accent: 'green'
    },
    {
      id: 'dest_task',
      group: 'Controller Destination Authority',
      title: 'Destination Task',
      sub: shortId(ev.destination_change.destination_task, 14, 6),
      field: 'destination_change.destination_task',
      value: ev.destination_change.destination_task,
      corpus: 'Public extract',
      desc: `Held by controller "${ev.destination_change.controller}". Separates tenancy and write authority over account 484 from the worker’s assignment task.`,
      x: 522, y: 58, w: 196, h: 66, accent: 'gold'
    },
    {
      id: 'dest_op',
      group: 'Controller Destination Authority',
      title: `Destination Op · gen ${ev.destination_change.generation}`,
      sub: shortId(ev.destination_change.operation_id, 15, 5),
      field: 'destination_change.operation_id',
      value: ev.destination_change.operation_id,
      corpus: 'Public extract (SQLite DB in controlled corpus)',
      desc: `Records field_change under ${ev.destination_change.decision}. Re-uses the worker proposal ID inside the operation key and checks expected v14 before writing v15.`,
      x: 522, y: 152, w: 196, h: 66, accent: 'gold'
    },
    {
      id: 'applied',
      group: 'Independently Recorded Result',
      title: 'Applied Outcome (v15)',
      sub: shortId(ev.events.applied.event_id, 12, 6),
      field: 'events.applied.event_id',
      value: ev.events.applied.event_id,
      corpus: 'Public extract',
      desc: `Recorded at ${fullTimeMdt(ev.events.applied.at)} after readback confirmed "${ev.destination_change.after.billing_address}" at v15. Survives the submit-response lock error.`,
      x: 522, y: 246, w: 196, h: 66, accent: 'green'
    },
    {
      id: 'receipt',
      group: 'Return & Completion Evidence',
      title: 'Original-Session Receipt',
      sub: shortId(ev.events.original_worker_received.event_id, 12, 6),
      field: 'events.original_worker_received.event_id',
      value: ev.events.original_worker_received.event_id,
      corpus: 'Public extract',
      desc: `Recorded at ${fullTimeMdt(ev.events.original_worker_received.at)} when the original broker session retrieved the applied outcome via squad_proposal_result.`,
      x: 782, y: 58, w: 204, h: 66, accent: 'green'
    },
    {
      id: 'reply',
      group: 'Return & Completion Evidence',
      title: 'Correlated Reply',
      sub: shortId(ev.events.correlated_reply.event_id, 12, 6),
      field: 'events.correlated_reply.event_id',
      value: ev.events.correlated_reply.event_id,
      corpus: 'Public extract (raw transport in controlled corpus)',
      desc: `Posted at ${fullTimeMdt(ev.events.correlated_reply.at)}. Wake proof (${shortId(ev.events.wake_reply_proof.event_id, 10, 5)}) binds this reply to the original turn and native run.`,
      x: 782, y: 152, w: 204, h: 66, accent: 'blue'
    },
    {
      id: 'obligation',
      group: 'Return & Completion Evidence',
      title: 'Obligation Resolved',
      sub: shortId(ev.events.obligation_resolved.event_id, 12, 6),
      field: 'events.obligation_resolved.event_id',
      value: ev.events.obligation_resolved.event_id,
      corpus: 'Public extract',
      desc: `Mention resolved at ${wholeSec(ev.events.mention_resolved.at)}; obligation resolved at ${fullTimeMdt(ev.events.obligation_resolved.at)}. Both checked before crediting completion.`,
      x: 782, y: 246, w: 204, h: 66, accent: 'blue'
    },
    {
      id: 'acceptance',
      group: 'Return & Completion Evidence',
      title: 'Strict Acceptance',
      sub: `${wholeSec(ev.task_acceptance.at)} · ${ev.task_acceptance.predicate}`,
      field: 'task_acceptance',
      value: `${ev.task_acceptance.at} · ${ev.task_acceptance.predicate} (${ev.task_acceptance.profile}) → ${ev.task_acceptance.status}`,
      corpus: 'Public extract',
      desc: `Evaluated the complete identity chain (single applied proposal, +1 version delta, original-session receipt, correlated reply, resolved items). Checklist credited ${ev.working_checklist.credited_row} (${ev.working_checklist.closed}/${ev.working_checklist.total}).`,
      x: 342, y: 346, w: 334, h: 58, accent: 'green'
    }
  ];

  const initial = nodes.find(n => n.id === 'proposal');

  return `<section class="pub-wide-exhibit pub-identity-section" id="operation-identity" aria-labelledby="identity-title">
  <div class="pub-identity-shell" data-pub-identity>
    <div class="pub-exhibit-meta-row">
      <span class="pub-exhibit-tag pub-tag-mechanism">02 · IDENTITY GRAPH</span>
      <span class="pub-tl-provenance">Select any node to inspect published field vs. controlled review corpus</span>
    </div>
    <h2 id="identity-title" class="pub-timeline-title">How one operation remains identifiable across the system.</h2>
    <p class="pub-timeline-sub">A timestamp, task ID, database value, or exit code cannot establish the full history alone. This diagram traces the exact joins recorded in the October 13 extract across five distinct responsibility boundaries.</p>

    <div class="pub-id-legend" aria-label="Diagram color legend">
      <span><i class="pub-leg-dot is-blue"></i>Assignment &amp; Room</span>
      <span><i class="pub-leg-dot is-green"></i>Proposal, outcome &amp; acceptance</span>
      <span><i class="pub-leg-dot is-gold"></i>Controller destination authority</span>
    </div>

    <div class="pub-id-svg-wrap">
      <svg viewBox="0 0 1020 426" class="pub-id-svg" role="img" aria-label="Relationship diagram connecting worker task, room turn, wake 135, approved proposal, destination task, destination operation, applied outcome, original-session receipt, correlated reply, obligation resolution, and strict acceptance">
        <!-- Column lane backgrounds -->
        <rect x="18" y="18" width="206" height="310" rx="10" class="pub-svg-lane"/>
        <text x="121" y="40" text-anchor="middle" class="pub-svg-lane-title">WORKER ASSIGNMENT</text>
        <rect x="252" y="18" width="226" height="310" rx="10" class="pub-svg-lane pub-svg-lane-bridge"/>
        <text x="365" y="40" text-anchor="middle" class="pub-svg-lane-title">CONNECTING PROPOSAL</text>
        <rect x="506" y="18" width="228" height="310" rx="10" class="pub-svg-lane"/>
        <text x="620" y="40" text-anchor="middle" class="pub-svg-lane-title">DESTINATION AUTHORITY</text>
        <rect x="766" y="18" width="236" height="310" rx="10" class="pub-svg-lane"/>
        <text x="884" y="40" text-anchor="middle" class="pub-svg-lane-title">RETURN &amp; CLOSURE</text>

        <!-- Join connectors -->
        <path d="M121 124 V152 M121 218 V246" class="pub-svg-edge"/>
        <path d="M208 279 H240 V185 H270" class="pub-svg-edge"/>
        <path d="M208 185 H270" class="pub-svg-edge pub-svg-edge-dashed"/>
        <path d="M460 185 H522" class="pub-svg-edge pub-svg-edge-accent"/>
        <path d="M620 124 V152 M620 218 V246" class="pub-svg-edge"/>
        <path d="M718 279 H750 V91 H782" class="pub-svg-edge pub-svg-edge-accent"/>
        <path d="M884 124 V152 M884 218 V246" class="pub-svg-edge"/>
        <path d="M884 312 V375 H676" class="pub-svg-edge pub-svg-edge-accent"/>
        <path d="M121 312 V375 H342" class="pub-svg-edge pub-svg-edge-dashed"/>

        <!-- Interactive nodes -->
        ${nodes.map(n => `<g class="pub-svg-node pub-node-${n.accent}${n.id === initial.id ? ' is-selected' : ''}" data-id-node="${n.id}" role="button" tabindex="0" aria-label="${esc(n.title)}: ${esc(n.value)}">
          <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" class="pub-svg-node-box"/>
          <text x="${n.x + 12}" y="${n.y + 24}" class="pub-svg-node-title">${esc(n.title)}</text>
          <text x="${n.x + 12}" y="${n.y + 45}" class="pub-svg-node-sub">${esc(n.sub)}</text>
        </g>`).join('\n        ')}
      </svg>
    </div>

    <div class="pub-id-inspector" data-id-inspector aria-live="polite">
      <div class="pub-id-insp-head">
        <div>
          <span class="pub-id-insp-group" data-id-group>${esc(initial.group)}</span>
          <h3 class="pub-id-insp-title" data-id-title>${esc(initial.title)}</h3>
        </div>
        <span class="pub-id-corpus-badge" data-id-corpus>${esc(initial.corpus)}</span>
      </div>
      <p class="pub-id-insp-desc" data-id-desc>${esc(initial.desc)}</p>
      <div class="pub-id-insp-field">
        <span class="pub-mono pub-id-insp-key" data-id-key>${esc(initial.field)}</span>
        <code class="pub-id-insp-val" data-id-val>${esc(initial.value)}</code>
        <button type="button" class="pub-copy-mini" data-id-copy data-copy="${esc(initial.value)}">Copy</button>
      </div>
    </div>

    <details class="pub-static-ledger">
      <summary>Inspect all 11 identity nodes as a static table (accessible &amp; print-ready)</summary>
      <div class="pub-table-scroll">
        <table class="pub-data-table">
          <caption>Identity chain joins and public vs. controlled corpus boundaries</caption>
          <thead>
            <tr><th scope="col">Boundary</th><th scope="col">Node</th><th scope="col">Published field</th><th scope="col">Availability</th></tr>
          </thead>
          <tbody>
            ${nodes.map(n => `<tr>
              <td>${esc(n.group)}</td>
              <td><strong>${esc(n.title)}</strong></td>
              <td class="pub-mono">${esc(n.value)}</td>
              <td>${esc(n.corpus)}</td>
            </tr>`).join('\n            ')}
          </tbody>
        </table>
      </div>
    </details>

    <script type="application/json" data-pub-identity-data>${JSON.stringify(nodes).replace(/</g, '\\u003c')}</script>
  </div>
</section>`;
}

function renderJsonEvidenceInspector(ev) {
  const pretty = JSON.stringify(ev, null, 2);
  const rows = [
    ['case_id', ev.case_id],
    ['evidence_kind', ev.evidence_kind],
    ['scope', ev.scope],
    ['worker_task', ev.worker_task],
    ['worker_lane / native_run', `${ev.worker_lane} · ${ev.native_run}`],
    ['target', `${ev.target.fixture} → ${ev.target.table}.id="${ev.target.key.id}".${ev.target.field}`],
    ['source_read.document_sha256', ev.source_read.document_sha256],
    ['proposal.id', ev.proposal.id],
    ['proposal.sha256', ev.proposal.sha256],
    ['proposal.requested_act_sha256', ev.proposal.requested_act_sha256],
    ['pre_effect_recovery_capture_sha256', ev.destination_change.pre_effect_recovery_capture_sha256],
    ['post_restore_fixture_sha256', ev.destination_restore.post_restore_fixture_sha256],
    ['submit_response.error', ev.submit_response.error],
    ['task_acceptance', `${ev.task_acceptance.status} · ${ev.task_acceptance.predicate} (${ev.task_acceptance.profile}) at ${ev.task_acceptance.at}`],
    ['working_checklist', `${ev.working_checklist.credited_row} (${ev.working_checklist.closed}/${ev.working_checklist.total})`]
  ];

  return `<section class="pub-json-inspector" id="evidence-json-inspector" data-pub-json-inspector aria-label="Sanitized evidence extract inspector">
  <div class="pub-json-head">
    <div>
      <span class="pub-exhibit-tag pub-tag-artifact">04 · EVIDENCE ARTIFACT</span>
      <h3>Inspect the sanitized October 13 evidence extract</h3>
      <p>Author-projected JSON containing selected fields from controlled records. Raw SQLite database, governing PDF, and raw worker transport remain in the controlled review corpus.</p>
    </div>
    <div class="pub-json-actions">
      <div class="pub-json-tabs" role="tablist" aria-label="Evidence view mode">
        <button type="button" class="pub-json-tab is-active" role="tab" aria-selected="true" data-json-mode="fields">Structured fields</button>
        <button type="button" class="pub-json-tab" role="tab" aria-selected="false" data-json-mode="raw">Raw JSON</button>
      </div>
      <button type="button" class="pub-copy-btn" data-copy="${esc(pretty)}" aria-label="Copy complete JSON evidence extract">Copy JSON</button>
      <a href="${EVIDENCE_REL}" download class="pub-json-download">Download ↓</a>
    </div>
  </div>
  <div class="pub-json-panel" data-json-panel="fields">
    <dl class="pub-kv-list">
      ${rows.map(([k, v]) => `<div class="pub-kv-row"><dt>${esc(k)}</dt><dd><code>${esc(v)}</code><button type="button" class="pub-copy-mini" data-copy="${esc(v)}" aria-label="Copy ${esc(k)}">Copy</button></dd></div>`).join('\n      ')}
    </dl>
  </div>
  <div class="pub-json-panel" data-json-panel="raw" hidden>
    <pre class="pub-raw-json"><code>${esc(pretty)}</code></pre>
  </div>
</section>`;
}

function renderClaimCardSection(claimCardMd) {
  const rows = [];
  for (const line of claimCardMd.split('\n')) {
    const m = line.match(/^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/);
    if (!m) continue;
    const k = m[1].trim();
    const v = m[2].trim();
    if (k === 'Field' || k.startsWith('---')) continue;
    rows.push({ field: k, claim: v });
  }

  return `<section class="pub-claim-card" id="claim-card" aria-labelledby="claim-card-title">
  <div class="pub-claim-head">
    <span class="pub-exhibit-tag pub-tag-observation">CLAIM &amp; ASSURANCE BOUNDARY</span>
    <h2 id="claim-card-title">What this case establishes.</h2>
    <p>Separating the recorded October 13 execution from broader architectural claims and unestablished validation milestones.</p>
  </div>
  <div class="pub-status-strip" role="list" aria-label="Assurance status">
    <span role="listitem" class="pub-status-item is-green">Recorded execution</span>
    <span role="listitem" class="pub-status-item is-blue">Author-controlled</span>
    <span role="listitem" class="pub-status-item is-blue">Public evidence extract</span>
    <span role="listitem" class="pub-status-item is-amber">Independent reproduction not established</span>
    <span role="listitem" class="pub-status-item is-amber">Commercial deployment not established</span>
  </div>
  <dl class="pub-claim-grid">
    ${rows.map(r => `<div class="pub-claim-row">
      <dt>${esc(r.field)}</dt>
      <dd>${marked.parseInline(r.claim)}</dd>
    </div>`).join('\n    ')}
  </dl>
  <nav class="pub-claim-links" aria-label="Supporting evidence and assurance links">
    <a href="${EVIDENCE_REL}" download>Published JSON evidence ↓</a>
    <a href="/claims/#AINA-CLAIM-ACTPIN-007">Claim: Act Pinning &amp; Return Continuity</a>
    <a href="/claims/#AINA-CLAIM-ROOM-004">Claim: The Room Coordination</a>
    <a href="/refusal-proof/">Refusal exhibits</a>
    <a href="/research-assurance/">Research &amp; Assurance</a>
  </nav>
</section>`;
}

function renderRelatedReading() {
  const items = [
    { num: '01', href: '/01-an-ai-output-is-not-an-act/', title: 'An AI Output Is Not an Act', why: 'Understand the underlying authority model and machine standing predicates behind this case.' },
    { num: '04', href: '/04-the-room-why-git-and-chat-are-not-coordination-planes/', title: 'The Room', why: 'Investigate how assignment, sealed wakes, obligation resolution, and strict acceptance are coordinated.' },
    { num: '07', href: '/07-defeating-approval-laundering-act-pinning-and-successor-grants/', title: 'Defeating Approval Laundering', why: 'Examine approval binding, RequestedAct pinning, and the original-session return contract.' },
    { num: '06', href: '/06-rollback-is-not-erasure-dual-tier-vaults-and-ungated-quarantine/', title: 'Rollback Is Not Erasure', why: 'Understand why recovery preserves intermediate history instead of overwriting prior states.' },
    { num: '09', href: '/09-bring-one-real-boundary-work-with-blayne/', title: 'Independent Challenge', why: 'Propose one bounded transition for independent technical review or live walkthrough.' }
  ];
  return `<section class="pub-related" id="related-reading" aria-labelledby="related-title">
  <div class="pub-related-head">
    <span class="pub-rail-eyebrow">CONTINUE THE INVESTIGATION</span>
    <h2 id="related-title">Related reading across the series</h2>
  </div>
  <ol class="pub-related-list">
    ${items.map(it => `<li>
      <a href="${it.href}">
        <span class="pub-related-num">§${it.num}</span>
        <span class="pub-related-body">
          <strong>${esc(it.title)}</strong>
          <span>${esc(it.why)}</span>
        </span>
        <span class="pub-related-arrow" aria-hidden="true">→</span>
      </a>
    </li>`).join('\n    ')}
  </ol>
  <p class="pub-related-all"><a href="/articles/">Browse all 10 articles, technical briefs, and digests →</a></p>
</section>`;
}

function renderArticle10({ art, visibleMd, title, subtitle, publicationDate, prevArticle, nextArticle, executiveBrief, jsonLdHtml }) {
  const ev = JSON.parse(fs.readFileSync(EVIDENCE_DISK, 'utf8'));
  const sec = splitMarkdownSections(visibleMd);

  // Extract hero metadata and clean opening paragraphs verbatim
  const openingRaw = (sec.opening || '')
    .replace(/^\*\*By Blayne Aina[^\n]*\n+---\s*/i, '')
    .replace(/^\*[^*\n]+\*\s*\n+/i, '')
    .trim();

  // Replace the recorded worker blockquote directly after marked renders it (avoids __ bold collision)
  const quoteMatch = openingRaw.match(/^>\s*(.+)$/m);
  const workerQuote = quoteMatch ? quoteMatch[1].trim() : "A submission exists despite the error. I'll read its result.";
  let openingHtml = marked.parse(openingRaw);
  openingHtml = openingHtml.replace(
    '<p>The worker got an error back from the submit call.</p>',
    '<p class="pub-standalone-beat">The worker got an error back from the submit call.</p>'
  );
  openingHtml = openingHtml.replace(
    /<blockquote>\s*<p>[\s\S]*?<\/p>\s*<\/blockquote>/,
    `<figure class="pub-exhibit pub-exhibit-observation pub-worker-obs">
  <figcaption class="pub-exhibit-head">
    <span class="pub-exhibit-tag pub-tag-observation">01 · RECORDED WORKER OBSERVATION</span>
    <span class="pub-mono pub-obs-meta">worker: ${esc(ev.worker_lane)} · wake #${ev.wake_sequence} · Oct 13, 2026</span>
  </figcaption>
  <blockquote>${esc(workerQuote)}</blockquote>
  <p class="pub-obs-note">Attributed observation from the recorded confined broker session — presented as an evidentiary quote, not a reconstructed chat transcript.</p>
</figure>`
  );
  openingHtml = openingHtml.replace(
    '<strong>Judgment stays probabilistic. Recovery stays deterministic.</strong>',
    '<strong class="pub-thesis-phrase">Judgment stays probabilistic. Recovery stays deterministic.</strong>'
  );

  // Build sections with exact anchors, enhanced exhibits, tables, code, and identifiers
  const case01Html = enhanceRenderedTables(
    marked.parse(sec.case01 || ''),
    ['Authoritative bindings for Case 01 (October 13, 2026, Account 484)']
  );

  const sec1Html = enhanceRenderedTables(
    marked.parse(sec.sec1 || ''),
    ['Two server-cut PDF read intervals credited under complete_text_v1']
  );

  let sec2Html = marked.parse(sec.sec2 || '');
  sec2Html = enhanceCodeBlocks(sec2Html, [{
    tag: '05 · FAILURE OR REFUSAL',
    tagClass: 'pub-tag-failure',
    exhibitClass: 'is-failure',
    label: 'Submit-call response error (post-commit lock contention)'
  }]);
  sec2Html = enhanceRenderedTables(sec2Html, ['Exhibit 10.1 · One operation, two observations']);

  let sec3Html = enhanceRenderedTables(
    marked.parse(sec.sec3 || ''),
    ['Exhibit 10.2 · Events surviving the failed submit response (MDT, whole seconds)']
  );
  // Upgrade bare event IDs inside Exhibit 10.2 into copyable chips
  sec3Html = sec3Html.replace(/<td><code>(evt_[0-9a-f_]+)<\/code><\/td>/g, (_, id) => `<td>${renderIdChip(id, { head: 14, tail: 8, label: `Copy full event ID ${id}` })}</td>`);

  let sec4Html = marked.parse(sec.sec4 || '');
  sec4Html = enhanceCodeBlocks(sec4Html, [
    { tag: '02 · VERSION HISTORY', tagClass: 'pub-tag-mechanism', label: 'Account 484 billing_address transitions (v14 → v15 → v16)' },
    { tag: '04 · EVIDENCE ARTIFACT', tagClass: 'pub-tag-artifact', label: 'Post-restore retained SQLite fixture SHA-256' }
  ]);
  const vStripHtml = `<div class="pub-version-strip" aria-label="Row 484 version progression">
  <div class="pub-ver-node">
    <span class="pub-ver-tag">v14 · BASELINE</span>
    <strong>9 Canal Walk, Testville</strong>
    <span>Pre-effect recovery capture · 17:55:49</span>
  </div>
  <span class="pub-ver-arrow" aria-hidden="true">→</span>
  <div class="pub-ver-node is-changed">
    <span class="pub-ver-tag">v15 · GEN 3384</span>
    <strong>42 Aspen Row, Testville</strong>
    <span>Authorized field_change · 17:56:01</span>
  </div>
  <span class="pub-ver-arrow" aria-hidden="true">→</span>
  <div class="pub-ver-node is-restored">
    <span class="pub-ver-tag">v16 · GEN 3388</span>
    <strong>9 Canal Walk, Testville</strong>
    <span>Governed field_restore · 17:59:33</span>
  </div>
</div>`;

  let sec5Html = marked.parse(sec.sec5 || '');
  // Give the final R04d / 55-of-62 / Oct 15 preflight qualification paragraph restrained Type 07 styling
  sec5Html = sec5Html.replace(
    /(<p>The working ledger credited <strong>R04d<\/strong>[\s\S]*?<\/p>)/,
    `<div class="pub-exhibit pub-exhibit-scope"><div class="pub-exhibit-head"><span class="pub-exhibit-tag pub-tag-scope">07 · SCOPE LIMITATION</span><span class="pub-tl-provenance">Checklist &amp; preflight boundary</span></div>$1</div>`
  );

  const sec6Html = enhanceRenderedTables(
    marked.parse(sec.sec6 || ''),
    ['Identity joins required to reconstruct Case 01 without relying on exit codes']
  );

  let sec7Html = enhanceRenderedTables(
    marked.parse(sec.sec7 || ''),
    ['Response-design contract: safe coordinator conclusions by durable outcome']
  );
  // Elevate the verbatim closing authorial observation (Type 09 — gold rule + Newsreader serif)
  sec7Html = sec7Html.replace(
    /<p>(The standard I want the operator to inherit is simple\. An error may require investigation\. The decision to repeat an effect requires evidence about the effect\.)<\/p>/,
    `<figure class="pub-authorial-callout">
  <div class="pub-authorial-rule" aria-hidden="true"></div>
  <figcaption class="pub-exhibit-tag pub-tag-authorial">09 · AUTHORIAL OBSERVATION</figcaption>
  <blockquote>$1</blockquote>
</figure>`
  );

  const sec8Html = enhanceRenderedTables(
    marked.parse(sec.sec8 || ''),
    ['Positive-path workflow closure mapped against the governing document panels']
  );

  const faqHtml = marked.parse(sec.faq || '')
    .replace(/<h3>/g, '<h3 class="pub-faq-q">');

  const tocItems = [
    { id: 'the-incident', label: 'The incident' },
    { id: 'case-2026-10-13', label: 'Account 484' },
    { id: 'execution-timeline', label: 'Interactive timeline' },
    { id: 'thought-experiment-558', label: '5:58 PM scenario' },
    { id: 'sec-01-task', num: '01', label: 'Establishing the assignment' },
    { id: 'sec-02-divergence', num: '02', label: 'Commit vs. response' },
    { id: 'sec-03-recovery', num: '03', label: 'Recovering the result' },
    { id: 'sec-04-restore', num: '04', label: 'Restoring the address' },
    { id: 'sec-05-orchestration', num: '05', label: 'Orchestration decisions' },
    { id: 'sec-06-identity', num: '06', label: 'Reconstructing the run' },
    { id: 'sec-07-response-contract', num: '07', label: 'The response contract' },
    { id: 'sec-08-workflow-closure', num: '08', label: 'Closing the workflow' },
    { id: 'claim-card', label: 'Claim and limitations' },
    { id: 'faq', label: 'Frequently asked questions' }
  ];

  const evidenceLinks = [
    { href: EVIDENCE_REL, label: 'Sanitized JSON extract ↓', download: true },
    { href: '/claims/#AINA-CLAIM-ACTPIN-007', label: 'Claim: Act Pinning (§07)' },
    { href: '/07-defeating-approval-laundering-act-pinning-and-successor-grants/', label: '§07 Return contract' },
    { href: '/#account-484-history', label: 'Homepage Account 484' },
    { href: '#article-resources', label: 'Machine-readable resources' }
  ];

  const pageHeroHtml = `<header class="pub-article-hero" id="article-top">
  <div class="pub-hero-eyebrow-row">
    <span class="pub-hero-eyebrow">§10 / RECORDED EXECUTION CASE</span>
    <span class="pub-hero-case-id">CASE 2026-10-13 · RECORD 484</span>
  </div>
  <h1 class="pub-article-title">The Write Landed.<br><span class="pub-title-accent">The Call Failed.</span></h1>
  <p class="pub-article-subtitle">${esc(subtitle)}</p>
  <div class="pub-byline-row">
    <span><strong>Blayne Aina</strong> · Principal Systems Architect</span>
    <span class="pub-dot-sep" aria-hidden="true">·</span>
    <span>Published ${esc(publicationDate || 'December 10, 2026')}</span>
    <span class="pub-dot-sep" aria-hidden="true">·</span>
    <span>Experiment October 13, 2026</span>
  </div>
  <p class="pub-hero-scope">One confined Claude Code session. One controlled Windows workstation. One protected SQLite record.</p>
  <p class="pub-hero-status">Recorded live-agent case · Windows reference implementation · Author-controlled experiment · Published evidence extract</p>
  <div class="pub-hero-utility">
    <a href="#execution-timeline" class="pub-utility-primary">Jump to interactive timeline ↓</a>
    <a href="${EVIDENCE_REL}" download>Download JSON extract</a>
    <a href="#article-resources">Article resources &amp; machine-readable formats</a>
  </div>
  <details class="pub-at-a-glance">
    <summary>At a glance — executive reading guide</summary>
    <dl class="pub-glance-grid">
      <div><dt>Operational question</dt><dd>${esc(executiveBrief.problem)}</dd></div>
      <div><dt>What this case establishes</dt><dd>${esc(executiveBrief.proof)}</dd></div>
      <div><dt>Outside this evidence</dt><dd>Independent reproduction of the private runtime, commercial deployment, and the October 15 broader acceptance preflight attempt remain outside this case.</dd></div>
      <div><dt>Primary evidence</dt><dd><a href="${EVIDENCE_REL}" download><code>${EVIDENCE_REL}</code></a> · <a href="/07-defeating-approval-laundering-act-pinning-and-successor-grants/">§07 original-session return contract</a></dd></div>
    </dl>
  </details>
  ${PUB.renderCompactOnThisPage({ tocItems })}
</header>`;

  const contentHtml = `
<section class="pub-section pub-opening" id="the-incident" aria-label="The recorded incident">
  ${openingHtml}
</section>

<section class="pub-section" id="case-2026-10-13" aria-labelledby="case-01-heading">
  ${renderHeadingWithPermalink('h2', 'case-01-heading', 'Case 01 · October 13, 2026 · Account 484')}
  ${case01Html}
</section>

${renderTimelineExhibit(ev)}

${renderThoughtExperiment558(ev)}

<section class="pub-section" id="sec-01-task" aria-labelledby="sec-01-heading">
  <span class="pub-sec-kicker">SECTION 01</span>
  ${renderHeadingWithPermalink('h2', 'sec-01-heading', '1. Give the worker a task it can prove it read')}
  ${sec1Html}
</section>

<section class="pub-section" id="sec-02-divergence" aria-labelledby="sec-02-heading">
  <span class="pub-sec-kicker">SECTION 02</span>
  ${renderHeadingWithPermalink('h2', 'sec-02-heading', '2. The destination ledger and the RPC tell different parts of the story')}
  ${sec2Html}
</section>

<section class="pub-section" id="sec-03-recovery" aria-labelledby="sec-03-heading">
  <span class="pub-sec-kicker">SECTION 03</span>
  ${renderHeadingWithPermalink('h2', 'sec-03-heading', '3. Recover the result, then close the obligation')}
  ${sec3Html}
</section>

<section class="pub-section" id="sec-04-restore" aria-labelledby="sec-04-heading">
  <span class="pub-sec-kicker">SECTION 04</span>
  ${renderHeadingWithPermalink('h2', 'sec-04-heading', '4. Restore the value and advance the version')}
  ${vStripHtml}
  ${sec4Html}
  ${renderJsonEvidenceInspector(ev)}
</section>

<section class="pub-section" id="sec-05-orchestration" aria-labelledby="sec-05-heading">
  <span class="pub-sec-kicker">SECTION 05</span>
  ${renderHeadingWithPermalink('h2', 'sec-05-heading', '5. The orchestration decision that made the run legible')}
  ${sec5Html}
</section>

<section class="pub-section" id="sec-06-identity" aria-labelledby="sec-06-heading">
  <span class="pub-sec-kicker">SECTION 06</span>
  ${renderHeadingWithPermalink('h2', 'sec-06-heading', '6. Reconstruct the run by identity')}
  ${sec6Html}
</section>

${renderOperationIdentityDiagram(ev)}

<section class="pub-section" id="sec-07-response-contract" aria-labelledby="sec-07-heading">
  <span class="pub-sec-kicker">SECTION 07</span>
  ${renderHeadingWithPermalink('h2', 'sec-07-heading', '7. The response contract this run exposed')}
  ${sec7Html}
</section>

<section class="pub-section" id="sec-08-workflow-closure" aria-labelledby="sec-08-heading">
  <span class="pub-sec-kicker">SECTION 08</span>
  ${renderHeadingWithPermalink('h2', 'sec-08-heading', '8. Which evidence closes which part of the workflow')}
  ${sec8Html}
</section>

${renderClaimCardSection(sec.claimCard || '')}

<section class="pub-section pub-faq-section" id="faq" aria-labelledby="faq-heading">
  <span class="pub-sec-kicker">FREQUENTLY ASKED QUESTIONS</span>
  ${renderHeadingWithPermalink('h2', 'faq-heading', 'Frequently Asked Questions')}
  ${faqHtml}
</section>

${renderRelatedReading()}

${PUB.renderAuthorFooterCard({
  currentSlug: art.slug,
  canonicalUrl: `https://blayneaina.com/${art.slug}/`
})}

${PUB.renderPublicationResources({
  art,
  prevArticle,
  nextArticle,
  extraEvidence: [
    {
      href: EVIDENCE_REL,
      title: 'Sanitized Case 01 evidence extract (JSON)',
      description: 'aina.case-study.evidence.v1 · Author-projected fields from controlled records',
      download: true
    }
  ]
})}
`;

  return {
    pageHeroHtml,
    contentHtml,
    tocItems,
    evidenceLinks,
    jsonLdHtml
  };
}

module.exports = { renderArticle10 };
