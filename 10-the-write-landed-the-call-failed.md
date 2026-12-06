---
title: "The Write Landed. The Call Failed."
subtitle: "One confined AI worker, one protected SQLite change, and the evidence that kept a failed response from becoming a second write."
author: "Blayne Aina"
datePublished: "2026-12-10"
dateModified: "2026-12-10"
canonicalUrl: "https://blayneaina.com/10-the-write-landed-the-call-failed/"
series: "From Proposal to Consequence: The AINA Transition-Governance Series"
position: 10
description: "Trace a recorded AINA run in which a post-commit error was reconciled using the original worker's receipt, a correlated Room reply, strict acceptance, and a governed restore."
keywords:
  - AI execution governance
  - post-commit reconciliation
  - confined coding agent
  - SQLite row version
  - original-session receipt
  - autonomous execution case study
isAccessibleForFree: true
inLanguage: en-US
---

# The Write Landed. The Call Failed.

*One confined AI worker, one protected SQLite change, and the evidence that kept a failed response from becoming a second write.*

**By Blayne Aina · Principal Systems Architect and creator of AINA · December 10, 2026**

---

At **17:56:01 on October 13, 2026**, the destination ledger recorded an applied change to one SQLite row. Account `484` now held the approved billing address at version `15`.

The worker got an error back from the submit call.

It had been asked to make one proposal. Now it had to decide whether the error meant it should send another. It checked the submissions already recorded for its task and found one. Then it read the durable result on the original broker session.

> A submission exists despite the error. I'll read its result.

The worker made a judgment call when it chose to check. By then, AINA had already given the proposal a durable identity. The worker could use that identity to ask the service for the recorded disposition on its original session. The error text alone could never answer that question.

**Judgment stays probabilistic. Recovery stays deterministic.** The lookup can report a pending, applied, held, or refused result. The worker gets the state the service can substantiate and can preserve any uncertainty that remains.

By **17:57:19**, the worker had returned a correlated reply to the Room. The controller then restored the original address through a separate governed operation. The row ended at version `16`. The task passed strict acceptance.

That is the first case in this article. It begins where a dashboard usually stops being informative: the client reports a failure, the destination has changed, and the next action could create a second effect. The records below show exactly what was known at each point. <a href="/proof/case-studies/2026-10-13-record-484.json" download>Download the sanitized evidence extract</a>

<span id="case-2026-10-13"></span>

## Case 01 · October 13, 2026 · Account 484

The target was a disposable CRM fixture on one Windows workstation. AINA ran a real Claude Code session inside a confined `os_denied` worker environment and gave the worker a projected copy of the row. The protected database was reached through the controller's SQLite destination service. The recorded change is deliberately small enough to inspect in full.

| Binding | Value |
| --- | --- |
| Table and key | `accounts.id = "484"` |
| Field | `billing_address` |
| Starting state | `9 Canal Walk, Testville` at row version `14` |
| Approved effect | `42 Aspen Row, Testville` at row version `15` |
| Governing source | Six-page *Room Workflow Governance* PDF under `complete_text_v1` |
| Worker lane | `claude-bh` · Claude Code 2.1.296 · confined broker session |
| Completion condition | Strict `worker_receipt` with the exact actor, target, field and version delta, plus the original session's result read and correlated Room reply |

The controller prepared the `RequestedAct` before the successful wake. That pinned the exact destination, key, field, value and expected version. The worker received enough data to read the assignment and submit the bounded proposal. The controller held destination authority, applied the project-assignment policy, and recorded the result separately from the conversation.

The worker task and the controller's destination tenancy had different IDs. That distinction matters when reading the case. The worker's task identifies who owed the proposal and reply. The destination task identifies the controller's authority over account `484`. The proposal and its outcome link them. An operator reading the ledger can therefore attribute the write and the reply to the parties that actually produced them.

## 1. Give the worker a task it can prove it read

The Room opened a task-bound turn at **17:52:17**, recorded one mention and one obligation for the intended worker, and queued a sealed wake. The completed wake is sequence `135`, with native run `run_20261013_175237_claude-bh_da63`. The ledger retains earlier wake attempts under the same worker task. This case follows the completed wake and its single accepted submission.

The successful worker read the governing PDF in two calls on the broker session later credited by strict acceptance.

| Served interval | Characters | Receipt |
| --- | ---: | --- |
| `[0, 16000)` | 16,000 | `srv_1b971531…` |
| `[16000, 21700)` | 5,700 | `srv_fa066c04…` |

The intervals cover all **21,700 characters** of the registered text view. Each receipt identifies what was served through the broker. The task can therefore distinguish this worker's complete reading from a copy of the same PDF in another session, a briefing sent by an operator, or a model's statement that it read the source. Receipt coverage establishes delivery for the declared extraction profile. The worker's judgment about the text remains a separate question. [Server-cut evidence and bounded reading, §02](/02-zero-trust-document-ingestion-and-server-cut-evidence/)

A scoped assignment provides the room, worker and source. The controller-fixed act provides the exact write. Keeping those two bindings separate made it possible to inspect what the worker knew and what the executor had authority to do.

## 2. The destination ledger and the RPC tell different parts of the story

The protected executor had one mutation to consider. Its automatic project-assignment decision was recorded for the exact row and payload under the controller's current authority. The worker supplied the proposal. The approval record attributes the decision to the service. The record path checked the approved act and the row version inside the SQLite write transaction.

At **17:55:49**, the destination ledger recorded the operation as unresolved, with a version `14` recovery capture for the affected field. At **17:56:01**, it recorded `resolved`, with a readback of version `15` and the requested value present. That is the destination's evidence of the change.

The worker saw this from the submit call.

```text
view_unavailable: evidence_index_unreadable:
lease_transition_busy: lock acquisition failed
```

The post-run source trace attributed the error to a response-side revalidation. After the executor applied the change, the broker rechecked the worker grant and governing-source access before returning the response. That check needed to read the evidence index through a transition guard and hit lock contention. The worker-facing response failed after the destination outcome was durable.

This was a real defect. The client should have received a result that preserved the known disposition of the write and identified the response-side problem separately. In this run the durable outcome survived the response failure. That made it possible to recover the truth of the operation under the original identity while preserving the error in the record.

### Exhibit 10.1 · One operation, two observations

| Recorded evidence | What it establishes |
| --- | --- |
| Destination operation begun | The executor recorded the intent for one exact write. |
| Pre-effect recovery capture | The old field value and version were preserved while the effect was still unresolved. |
| Destination operation resolved | Readback observed version `15` and the approved address. |
| Submit response error | The caller's response path could not finish its revalidation. |
| Result read on the original session | The worker recovered the recorded applied outcome for the same proposal. |

The operation ID stayed fixed throughout. A new submission would have asked the executor to decide another request. The worker used its existing proposal identity to answer the question it actually had: **what did the destination already do?**

## 3. Recover the result, then close the obligation

The worker queried `squad_current_work` and found one submission associated with its task. It passed that submission’s durable proposal ID to `squad_proposal_result`. The service returned the existing applied outcome and recorded its delivery to the original broker session. The worker reported that it had issued no second proposal or retry. The Room then correlated the reply from the native run with the original turn.

### Exhibit 10.2 · The events that survive the failed response

All times are Mountain Daylight Time on October 13, 2026. The table shows whole seconds.

| Time | Record | Join |
| --- | --- | --- |
| 17:52:17 | Room turn started | `evt_000000006acec431_3753ecd8` |
| 17:56:01 | Applied outcome recorded | `evt_000000006acec511_24e9b564` |
| 17:56:22 | Original worker received the applied result | `evt_000000006acec526_0d7d7dc0` |
| 17:57:19 | Correlated worker reply | `evt_000000006acec55f_058c3f34` |
| 17:57:23 | Addressed obligation resolved | `evt_000000006acec563_03524e84` |
| 18:02:01 | Strict task acceptance passed | Task `task_20261013_160720_dd9e2adf` |

The applied event and the worker receipt point back to the same Room turn. The receipt also identifies the applied event it returned. The wake proof binds the reply to that turn and to the native run. The engine checks both the mention and the obligation resolution before it credits the reply.

Strict acceptance evaluated `worker_receipt` against the retained submission and outcome. It required one applied proposal with the declared worker, exact row and field, and a version delta of `+1`. It also required the original broker session to receive that result and return a correlated Room reply with all items addressed to it resolved. The passing predicate is the part that would have caught a successful write followed by the wrong session claiming completion. [Original-session and successor return contracts, §07](/07-defeating-approval-laundering-act-pinning-and-successor-grants/)

## 4. Restore the value and advance the version

The controller independently checked the committed row, then issued a separate `field_restore` against version `15`. The restore referenced the original change and required the intervening billing address still to be present. This protected the recovery from overwriting a newer change. The destination ledger then read back the original billing address at version `16`.

```text
v14  9 Canal Walk, Testville   baseline field value
v15 42 Aspen Row, Testville   authorized field change
v16  9 Canal Walk, Testville   separately authorized field restore
```

The restored field matches its initial value. The advanced version preserves the fact that two authorized operations occurred. Anyone holding the old version must obtain current authority before proposing a new change.

- **Application at generation 3384.** The executor checked the exact row at version 14 using the controller's original destination tenancy. The readback confirmed the pinned billing address at version 15.
- **Restore at generation 3388.** The controller held a fresh destination generation and submitted a separate operation with its own expected version and required current value. That operation read back version 16.
- **Acceptance after those observations.** The worker's strict completion was evaluated against the first applied operation and the original return path. The restore carries its own decision record.

The pre-effect recovery digest covers the captured row values. The following digest identifies the **whole retained SQLite file after restoration**. A fresh, read-only inspection of the retained fixture reproduced the recorded digest and found row `484` at version `16`.

```text
037857ef70dd4ff82ccbe99f0cd3ef3b1b513d6f80d89a11ece303c3d403384e
```

The public extract records both digests in their own fields. It carries selected values and event joins from the historical records. The underlying database, governing document, and raw worker transport remain in the controlled review corpus.

## 5. The orchestration decision that made the run legible

On a shared fleet, it is easy to let one model carry the task, the authority and the verdict in the same conversation. That makes it hard to find out what happened when the conversation, tool response and destination disagree. In this run, the owner set a task with one allowed effect. The worker read the source and proposed it. The controller executed and restored under bounded authority. A separate review lane inspected the launcher and Room evidence. Each role had an artifact the next role could check.

The review lane challenged an awkward field in the result, `current_authority_consulted: false`. The source trace resolved the ambiguity. That field described the staged `RequestedAct` metadata. The executor had its own fresh authorization call inside the active SQLite transaction before the update. The same review surfaced the submit-response failure and kept it in the record alongside the successful effect. A reviewer could credit the outcome and still hold the response design to a higher bar.

The working ledger credited **R04d**, the specific criterion for a typed proposal through the same confined environment with a bound result and reply. The internal checklist then stood at **55 of 62**, across work performed in multiple runs. The October 15 attempt to exercise the broader acceptance contract stopped in preflight. Case 01 establishes the specific October 13 chain on one fixture and one worker path. Its evidence is author-controlled and available for scoped technical review. [How to review a live boundary, §09](/09-bring-one-real-boundary-work-with-blayne/)

## 6. Reconstruct the run by identity

A useful audit starts with the joins, then uses timestamps to order the observations. Several attempts shared the same worker task that afternoon. A matching task ID is therefore the first check in a reconstruction. The sealed wake, its source event and the native run select the successful attempt. The proposal, destination operation and result receipt then locate the effect.

| Follow this link | Inspect this record |
| --- | --- |
| Worker task to native run | The completed wake binds sequence `135`, the task, the Room source event and the intended worker. |
| Native run to accepted proposal | The retained proposal identifies the worker and task. Strict acceptance identifies that proposal as the single applied submission for the successful run. |
| Proposal to destination | The destination operation uses the worker proposal ID and records a controller decision for the exact row, field, expected version and content. |
| Destination to worker | The worker result receipt names the applied event and binds the receipt to the original broker session. |
| Worker to task closure | The verified Room reply resolves the original addressed items. Engine acceptance records the test that passed. |

A review that starts with an exit code risks crediting a launch that never owed the right reply. A review that starts with an address value risks attributing another operation's effect to this one. The effective result in Case 01 depends on a continuous identity across the records. The timeline lets a reviewer see where each identity was bound and how it was used.

A final detail matters for reproducibility. The published JSON projects separate fields from several retained sources. The proposal digest names the retained proposal. The recovery digest covers the captured row values. The fixture digest covers the retained database file. Each digest has a different subject, and the evidence names the subject explicitly. A reader can compare the published extract to the article today and ask to follow any one of those joins during a scoped review.

## 7. The response contract this run exposed

A better response design follows from an ordinary requirement. After the service knows a destination outcome, a response-side check may still decide what the current caller may receive. The execution outcome needs to remain durable through that decision. A withheld, partial or failed response should leave the operation in a state an authorized reader can look up by identity.

| Condition at return | What a coordinator can safely conclude |
| --- | --- |
| Durable outcome says applied | The service recorded the effect. A permitted caller can reconcile it against readback. |
| Durable outcome says refused | The service recorded a refusal for the exact proposal. The caller can inspect the refusal evidence before deciding what to do next. |
| Effect is still unresolved | Preserve the operation identity and inspect the destination under current authority before issuing another mutation. |
| Result exists and delivery failed | Preserve the effect disposition and the delivery failure as separate facts. An eligible session can recover the result. |
| Result received and Room reply observed | The task evaluator can test the original-session obligation and any remaining acceptance criteria. |

This is a response-design lesson from the incident. The case records a failed response, a successful original-session lookup and one accepted proposal. A future fault test can hold the same response-side guard and evaluate the proposed contract directly by measuring the destination, recorded outcome, response disposition and number of admitted writes.

The standard I want the operator to inherit is simple. An error may require investigation. The decision to repeat an effect requires evidence about the effect.

## 8. Which evidence closes which part of the workflow

The three panels of the governing document describe scoped work, intended-session delivery, and controlled change. Case 01 gives the positive path of each panel a concrete observation. This matters whenever an independent reviewer wants to tell a successful destination call from a successfully governed assignment.

| Panel | Evidence carried by this case |
| --- | --- |
| Scoped work | A named task and acceptance rule, a confined worker, a projected row and two source-read receipts under the worker's credited session. |
| Intended-session delivery | A sealed wake tied to one source event, a verified native run and a correlated reply that resolved the addressed items. |
| Controlled change | A pinned act, a recovery capture, an automatic project-policy decision, a version-fenced effect and readback, plus a separate governed restore. |

Those observations cover the selected positive workflow. A platform-level evaluation also exercises refusals on each declared route, including stale authority, an altered approved payload, an out-of-scope read, an ungated write and a cancelled task. Each has its own expected destination evidence and should be credited to the occurrence that actually exercised it. [See the recorded refusal exhibits](/refusal-proof/)

## The Article 10 Claim Card

| Field | Claim |
| --- | --- |
| Mechanism | Controller-fixed `RequestedAct`, SQLite recovery capture and version fence, durable proposal outcome, original-session receipt and strict Room acceptance |
| Failure observed | The submit response returned a revalidation error after the approved mutation was durably recorded. |
| Accepted chain | Full source served in the worker session, one admitted proposal, one observed effect, result recovered in that session, correlated reply, and strict task acceptance |
| Recovery observation | A separately governed restore returned the address at version `16`, with a matching retained database digest. |
| Scope | One author-controlled Windows and SQLite fixture run with a named worker lane and exact claim boundary |

## Frequently Asked Questions

### Why did the worker look up the result before doing anything else?

The response could no longer answer whether the destination committed. The worker had a durable proposal already associated with the task. Its read-only result lookup resolved the uncertainty under the same broker session before the worker took another action.

### How can the task pass when a tool call failed?

The acceptance contract measured the applied proposal, destination version, original-session receipt, correlated reply and obligation resolution. Those observations satisfied the configured predicate. The failed response remains a defect in its own right, preserved in the run's audit record.

### Why does the restored row have a newer version?

The service executed a new transition authorized against version `15`. Restoring the address at version `16` preserves mutation history and gives future writes a current version to test.

## Continue the Series

- [Read the architectural contract, §01](/01-an-ai-output-is-not-an-act/)
- [Inspect live coordination and task acceptance, §04](/04-the-room-why-git-and-chat-are-not-coordination-planes/)
- [Read act pinning and original-session continuity, §07](/07-defeating-approval-laundering-act-pinning-and-successor-grants/)
- [Bring a boundary for technical review, §09](/09-bring-one-real-boundary-work-with-blayne/)
- [Browse the complete series](/articles/)

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "headline": "The Write Landed. The Call Failed.",
  "description": "A recorded AINA execution case tracing an exact SQLite change, a failed submit response, original-session reconciliation, strict acceptance, and a governed restore.",
  "url": "https://blayneaina.com/10-the-write-landed-the-call-failed/",
  "mainEntityOfPage": "https://blayneaina.com/10-the-write-landed-the-call-failed/",
  "author": { "@type": "Person", "name": "Blayne Aina", "url": "https://blayneaina.com/#about-blayne" },
  "datePublished": "2026-12-10",
  "dateModified": "2026-12-10",
  "inLanguage": "en-US",
  "isAccessibleForFree": true,
  "position": 10,
  "isPartOf": { "@type": "CreativeWorkSeries", "name": "From Proposal to Consequence: The AINA Transition-Governance Series", "url": "https://blayneaina.com/articles/" }
}
</script>
