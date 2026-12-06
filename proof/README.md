# AINA Refusal & Conformance Proof Bundle

> **Start here:** [Public proof-pack checks and limits](README_START_HERE.md) — a short guide to what the offline verifier checks and what it does not.

This bundle provides public, offline-verifiable evidence for deterministic refusal behavior and unchanged protected destinations. It does not publish the proprietary `squad.exe` binary or `squad-connector` engine source.

## AI-native engineering method and independent peer review

AINA is a recursive proof-of-work: Blayne built a deterministic system to govern AI agents while directing a vendor-agnostic fleet of 9 concurrent AI IDE lanes under the runtime's own confinement and verification rules. The architect holds problem selection, invariants, bounded slice decomposition, and the 45-case gate; no lane is accepted merely because its code compiles or its explanation sounds plausible.

For independent technical peer review and R&D due diligence, evaluation follows five steps: threat-model and boundary discovery, bounded slice decomposition, dependency/lease coordination, adversarial review of plausible-but-wrong output, and deterministic verification with receipts and state hashes. A 15–45 minute live `squad.exe` walkthrough can demonstrate permitted execution, `requested_act_mismatch`, and `stale_lease_generation`.

The public layer contains this evidence bundle and bounded schema declarations. The proprietary binary and core Rust implementation remain private and are demonstrated live during technical peer review and R&D due diligence or provided in a sanitized evaluation build under mutual NDA. TypeScript is used only as minimal glue; this repository's JavaScript and Python files provide website-build and offline-verification tooling, not the runtime implementation.

## Public repository and complete bundle

Browse or clone the public verification repository at [github.com/SquadForge/blayne.aina](https://github.com/SquadForge/blayne.aina). The complete standalone archive is [aina-refusal-proof-pack-v1.zip](aina-refusal-proof-pack-v1.zip), and portable commands are in [one_line_verify_commands.md](one_line_verify_commands.md).

## Five-second verification

From this directory, with Python 3:

```bash
python verify_refusal_proof.py
```

The verifier uses only the Python standard library. It performs three distinct categories of offline verification:
1. **Checksum Manifest Integrity (`39/39` files):** Verifies that all 39 published files in `proof/` match their recorded SHA-256 digests in `SHA256SUMS.txt` and contain no local paths or private key material.
2. **Refusal Fixture & Manifest Consistency (`4/4` refusal records; `45/45` conformance & `20/20` evidence manifests):** Recomputes the SHA-256 digests and exact byte lengths of the 3 static fixtures (`er-repeat.txt`, `ungated.txt`, `contacts.db`) to verify `pre_attempt.sha256 == post_refusal.sha256 == actual_fixture_sha256`, checks the absent-preimage `stale-generation.json` receipt, and verifies the 45-case and 20-case manifests against candidate attestation.
3. **Recursive Draft-07 Schema & Pre-Parse Bound Validation Suite (`12/12` schemas; `18/18` positive & `26/26` negative tests):** Recursively checks every object declaration across all 12 schemas for explicit `additionalProperties` closure, validates `conformance_45_manifest.json` and `evidence_20_manifest.json` against `squad.conformance.manifest.v1.json`, and runs 18 positive and 26 negative test vectors exercising all 12 schemas, all 7 closed `EISA` opcodes (`BindEvidenceTag`, `RequestHumanReview`, `RejectUnlawfulAct`, `AssertLayoutRelation`, `AssertDuplicatePair`, `AssertTransitiveClosure`, `ProposePartition`), RFC 6901 pointer depth (`MAX_POINTER_DEPTH = 8`), integer basis-point bounds (`0..10000`), duplicate JSON key rejection, and pre-parse byte ceilings.

Hardware-rooted cryptographic signature attestation of receipt authorship (`Authenticated PCNA v2`) and third-party live runtime reproduction are separate assurance layers addressed in our R&D roadmap (`PRJ-LC-01`) and live evaluation sessions.

## Complete unchanged-destination chains

- `refusal/evidence-selector.json`: an out-of-bounds citation selector is refused with `selector_out_of_bounds`; `er-repeat.txt` retains the same 65 bytes and SHA-256 before and after.
- `refusal/unleased-write.json`: a write attempted after lease release is refused; `ungated.txt` retains the same 3 bytes and SHA-256. Its pre-attempt identity comes from the gated seed/release baseline; its post-refusal bytes were independently captured.
- `refusal/act-pinning.json`: a worker substitutes `Unrequested but valid value` for the controller-fixed `Controller fixed value`. The runtime emits `requested_act_mismatch`, records zero effects, and leaves `contacts.db` at the same 16,384 bytes and SHA-256.

`refusal/stale-generation.json` is intentionally reason-only: the stale request is refused before target creation. No nonexistent preimage or artificial digest is claimed.

Quarantine is not universal. These refusals occur before destination mutation, so the records explicitly show where no Amber destination-payload capture exists. The act-pinning divergence is preserved in its committed refusal receipt.

## Conformance evidence

- `conformance/conformance_45_manifest.json`: all 45 fresh candidate-binary cases with expected and observed results.
- `conformance/evidence_20_manifest.json`: the 20 evidence-acceptance cases.
- `conformance/conformance-output.json`: sanitized fresh execution transcript.
- `conformance/binary_attestation.json`: candidate identity and execution binding.

The fresh run passed 45/45 cases in 118.753576 seconds. Candidate `squad.exe` is 56,239,616 bytes with SHA-256 `94d26802c3744182a6cb93ac4e47250c6140b6ff92e0902a7c415ab13e59f4b5`. The binary is attested, not distributed.

**Note on Fault-Class Coverage:** The 45 conformance cases in `conformance_45_manifest.json` represent end-to-end execution boundary scenarios (several exercising compound EISA fault classes simultaneously), whereas the 47 individual EISA fault classes registered in §03 are covered across combine-level and crate-level unit suites.

## Public interface declarations and Three Enforcement Layers

`schemas/` contains bounded JSON Schema declarations for evidence references and serving receipts, the exact ten-key EISA act envelope (`squad.eisa.act_envelope.v1.json`: closed 7-opcode stage-and-operand bindings, the 17-tag Evidence Alphabet [15 non-inferential `DirectEvidenceTag` admitted in `BindEvidenceTag` + 2 `InferentialEvidenceTag` reserved for `AssertTransitiveClosure`, evaluated by 12 `DeterministicComparator` predicates], 47 registered fault codes, RFC 6901 8-token pointer depth, integer-only basis-point confidence bounds `0..10000`, and explicit string/array/byte ceilings), typed leases, `RequestedAct`, break-glass state, conformance reports, and package results. Bounds are enforced across three explicit layers:
1. **Layer 1 (Pre-Parse & Serialization Bounds):** Stream byte caps (`MAX_SUBMISSION_BYTES = 1,048,576`, `MAX_REQUESTED_ACT_BYTES = 65,536`, `MAX_EVIDENCE_REF_BYTES = 4,096`), `MAX_ACTS = 256`, single-stage submission homogeneity, duplicate JSON key rejection, and non-finite number rejection.
2. **Layer 2 (Draft-07 JSON Schema Validation):** Recursive `additionalProperties: false` closure, 7-opcode `allOf` stage/operand binding, 17-tag Evidence Alphabet (`15 DirectEvidenceTag` + `2 InferentialEvidenceTag`), 12-comparator and 47-fault enums, `MAX_POINTER_DEPTH = 8` regex, and integer/array/string bounds.
3. **Layer 3 (Runtime Four-Gate Recognizer & OS Kernel Confinement):** Sealed `eisacase_<32hex>` checks (`MAX_CASE_BYTES = 4,194,304`, `MAX_CASE_RECORDS = 1,000`), 12 deterministic comparators (`MAX_VALUE_CHARS = 1,024`, `MIN_PHONE_DIGITS = 7`), acyclic DAG & Disjoint-Set Union-Find partition verification, and Windows NT kernel process/handle confinement (`CreateProcessW(CREATE_SUSPENDED)` + `PssCaptureSnapshot`).

## Canonical Contract, Schema & Runtime Symbol Binding Matrix (`v1.0`)

| Public Schema / Artifact (`proof/`) | Rust Runtime Module (`squad-connector/src/`) | Article Spec (`§01–§09`) | Canonical Symbols, Counts & Bounds Verified |
| :--- | :--- | :--- | :--- |
| `schemas/squad.eisa.act_envelope.v1.json` | `src/eisa/{profile.rs, strict.rs, pointer.rs, case.rs, recognize.rs, ledger.rs}` | `§01`, `§03` | `EISA_ACT_V1`; 10 `ACT_KEYS`; 5 declared `STAGES` (`2` admitted act profiles: `eisa.fracture.contact/1` & `eisa.forge.document_layout/1`); 7 closed `Opcode` variants across Layers `0..3`; 17-tag `TAGS` alphabet (`15 DirectEvidenceTag` [14 `Positive` + 1 `Counter` `DOMAIN_ROOT_MISMATCH`] + `2 InferentialEvidenceTag` reserved for `AssertTransitiveClosure`); 12 `Comparator` variants (`MIN_PHONE_DIGITS = 7`); 47 `FAULTS`; integer centi-point layout bounds (`150` / `200` / `600`). |
| `schemas/squad.evidence.view.v1.json` | `src/doc_source/**` (15 extractors + audited `lopdf-0.45.0` & `calamine-0.36.1`), `src/evidence/view.rs` | `§02` | `squad.evidence.view/1` (`doc_source.report/2`, profile `text/v1`); build-pinned `SQUAD_PARSER_DIGEST` + 2 neural OCR models (`text-detection.rten` & `text-rec-checkpoint-s52qdbqt.rten`); 22 `Kind` variants, 22 `Method` variants, 20 `ElementKind` variants, 16 `StoryKind` variants; 14 pre-expansion downward-ratcheting `Limits` (`max_child_bytes=32 MiB`, `max_item_decompressed=64 MiB`, `max_total_decompressed=256 MiB`, `max_parts=20,000`, `max_nesting=3`, `max_xml_depth=256`, `max_pdf_objects=500,000`, `max_form_depth=8`, `max_cells=2,000,000`, `max_elements=250,000`, `max_output_chars=32 MiB`, `max_wall_ms=60,000 ms`, `max_image_pixels=16,000,000`, `max_total_pixels=64,000,000`); 5 orthogonal status dimensions (`Integrity`, `Inventory`, `Extraction`, `Admission`, `Delivery`); 35-reason omission ledger (`12` non-lossy + `23` lossy, including `log::Log` `LibraryWarning` & `catch_unwind` `ParserFault`); tri-split `CellValue` / `CellCachedValue` / detached `CellFormula`. |
| `schemas/squad.evidence.receipt.v1.json`, `squad.evidence.handle.v1.json`, `squad.evidence_ref.v1.json` | `src/evidence/{receipts.rs, handles.rs, envelope.rs, resolve.rs, findings.rs, lineage.rs, correspond.rs, reassess.rs, capture.rs}` | `§02` | `srv_` receipts (`CONTENT_TOOLS = ["read", "resolve", "wake_delivery"]`), interval-union full-source + formula reading proof; `ev_` opaque handles refusing paths (`not_a_path`) & raw digests (`agent_manufactured_ref`); v1 selectors `whole_node` & `bounded_subrange` (`unicode_scalar`), refusing reserved locator kinds (`table_cell`, `xml_xpath`, `pdf_bbox`, `json_pointer`, `ast_span`) & units (`utf8_byte`, `utf16_code_unit`, `grapheme_cluster`). |
| `schemas/squad.lease.declarations.v1.json` | `src/room/**`, `src/enforce/**`, `src/leases/**`, `src/invariants/**` | `§04`, `§05` | 6 typed lease namespaces (`File`, `Session`, `Window`, `Account`, `Focus`, `Browser`); 64-bit FNV-1a routing (`0xcbf29ce484222325`, `0x100000001b3`); two-phase `room.generation.v2` (`.generations-initialized`); `.lease-transition.mutex`; 5-role overlapping Win32 handle exchange (`G`, `W`, `P`, `T`, `H`, `G'`) via `NtSetInformationFile` class `65`. |
| `schemas/squad.requested_act.v1.json` | `src/vault/**`, `src/lock/**`, `src/confine/**`, `src/destinations/**` | `§06`, `§07` | Primary vault (`PRIMARY_KEEP = 100`, `.sha256` sidecars + streaming `vault.jsonl` `VersionBinding`) & Amber content-addressed vault (readback verification before receipt across 5 capture classes); fresh per-launch AppContainer + `S-1-9` host SID + raw `WIN://NOALLAPPPKG` token check + `PssCaptureSnapshot` handle audit; controller-fixed `RequestedAct` (`65,536B` cap) + fenced SQLite `BEGIN IMMEDIATE` row-version update; non-fabricating `ResultGrant` (`purpose: "result_read_only"`, `satisfies_original_return: false`). |
| `schemas/squad.breakglass.{latch,epoch_state,recovery}.v1.json`, `squad.conformance.manifest.v1.json`, `squad.package.result.v3.json` | `src/enforce/breakglass/**`, `src/package/{run_cmd/execute.rs, mcp/conformance.rs, mcp/evidence_conformance.rs}` | `§08`, `§09` | Asymmetric `engage` (atomic `hard_link` for scoped latches) vs. interactive-console `drain`/`recover` (`GetConsoleMode`); write-ahead `breakglass.wal.jsonl` before `epoch.json`; live derived phases (`KILLING` / `RECONCILING` / `FROZEN_SAFE`); attested candidate `squad.exe` (`56,239,616` bytes, SHA-256 `94d26802...13e59f4b5`, source capture `36a74aa3...369645499`, `45/45` = `25` governance + `20` evidence conformance cases). |
| `PRJ-TW-01`, `PRJ-LC-01`, `PRJ-CG-02`, `PRJ-TAIF-01`, `PRJ-NAVY-01` | Open R&D Roadmap Tracks (`§01`, `§09`, `/research-assurance/`) | `§01`, `§08`, `§09` | `PRJ-TW-01` = Assurance Initiative & cross-framework `A2E`; `PRJ-LC-01` = `eisa-core`/`pcna-verifier` + `Authenticated PCNA v2` (Ed25519/TPM 2.0 signing) & external audit; `PRJ-CG-02` = 250-Case Multi-Model AI-Control Benchmark (`PRJ-BENCH-250`); `PRJ-TAIF-01` = Lean 4 EISA Mechanization (`eisa-lean4`) & 10k crash-injection benchmark; `PRJ-NAVY-01` = `AINA-LinuxHardener` (`Landlock`/`seccomp-bpf`/`cgroup.kill` + Linux Pre-Execution Barrier). |

## What this establishes and what requires live diligence

This package provides real deterministic refusal receipts, fresh 45-case conformance vectors, public schema contracts, preserved fixtures, and offline cryptographic digest and Draft-07 schema verification. To protect core intellectual property developed over 14 months, the proprietary `squad.exe` / `squad-connector` source code and executable binaries are not published; they are demonstrated live during technical peer review and R&D due diligence or provided in a sanitized evaluation build under mutual NDA.

The 45-case gate is author-controlled release qualification against declared vectors in isolated fixtures. It is not independent third-party certification, formal proof of the whole system, evidence of customer production deployment, or a claim that every refusal produces a destination digest pair.
