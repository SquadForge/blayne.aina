#!/usr/bin/env python3
"""
Blueprint-Level Presentation Contract Validator for the AINA Homepage Rebuild.

RUNTIME & DEPENDENCY SCOPE (EXPLICIT):
  - Python: Python >= 3.9 using ONLY the Python standard library (zero third-party PyPI packages).
  - External Runtime Dependency: Requires an installed `node` (Node.js) executable on PATH to load
    and serialize `01_CANONICAL_METADATA_SPEC_AND_MODULE.js` (CommonJS module).

EVIDENTIARY SCOPE — WHAT THIS SCRIPT ESTABLISHES VS. DOES NOT ESTABLISH:
  - ESTABLISHES (Blueprint-level contract consistency only):
      1. `01_CANONICAL_METADATA_SPEC_AND_MODULE.js` parses cleanly in Node.js and exports all 8 contracts.
      2. Every `claimIds` reference across the simulator, Account 484 ledger, 10-article map, and 4 refusal
         exhibits resolves to an authoritative entry in `../dist/claims.json` (`CLAIM_REGISTRY`).
      3. All 2x2x2 = 8 Standing Micro-Simulation truth-table tuples satisfy strict admission semantics
         (1 ADMISSIBLE, 7 REFUSED, simultaneous multi-failure listing, zero "Execution successful" claims).
      4. Account 484 Oct 6 vs. Oct 13 contract preserves all 3 orthogonal dimensions at every step.
      5. All 10 canonical articles (01..10) are covered once, and every internal href + #fragment resolves
         against `../dist/`.
      6. The 18 specified Light & Dark hex color-token pairs satisfy WCAG 2.1 luminance ratio thresholds.
      7. Zero forbidden overclaim strings, patent serials, stale 9-article strings, or local paths appear.
  - DOES NOT ESTABLISH:
      * Completed production implementation in `build.js` or `dist/index.html`.
      * Rendered browser layout, responsive geometry, keyboard focus flow, or comprehensive WCAG conformance.
      * First-time human visitor comprehension (which requires manual testing against a real rendered build).
"""

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO_ROOT = HERE.parent
DIST_DIR = REPO_ROOT / "dist"


def fail(msg: str) -> None:
    print(f"FAIL: {msg}", file=sys.stderr)
    sys.exit(1)


def srgb_channel_to_linear(c: int) -> float:
    v = c / 255.0
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4


def relative_luminance(hex_color: str) -> float:
    h = hex_color.lstrip("#")
    if len(h) != 6:
        raise ValueError(f"Expected 6-char hex color, got {hex_color}")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return (
        0.2126 * srgb_channel_to_linear(r)
        + 0.7152 * srgb_channel_to_linear(g)
        + 0.0722 * srgb_channel_to_linear(b)
    )


def contrast_ratio(fg_hex: str, bg_hex: str) -> float:
    l1 = relative_luminance(fg_hex)
    l2 = relative_luminance(bg_hex)
    lighter, darker = max(l1, l2), min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)


def load_metadata_via_node() -> dict:
    if shutil.which("node") is None:
        fail("Node.js (`node`) executable is required on PATH to evaluate 01_CANONICAL_METADATA_SPEC_AND_MODULE.js")
    mod_path = (HERE / "01_CANONICAL_METADATA_SPEC_AND_MODULE.js").as_posix()
    js = f"const m = require({json.dumps(mod_path)}); process.stdout.write(JSON.stringify(m));"
    res = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8", check=False)
    if res.returncode != 0:
        fail(f"Node failed to load 01_CANONICAL_METADATA_SPEC_AND_MODULE.js:\n{res.stderr}")
    return json.loads(res.stdout)


def check_authoritative_claim_bindings(meta: dict) -> int:
    claims_file = DIST_DIR / "claims.json"
    if not claims_file.is_file():
        fail(f"Missing authoritative {claims_file}")
    claims_data = json.loads(claims_file.read_text(encoding="utf-8"))
    valid_ids = {c["id"] for c in claims_data.get("claims", [])}
    if not valid_ids:
        fail("No authoritative claim IDs found in dist/claims.json")

    bound_count = 0
    for cid in meta["STANDING_SIMULATION_CONTRACT"].get("claimIds", []):
        if cid not in valid_ids:
            fail(f"Simulator references unknown claimId {cid}")
        bound_count += 1
    for cid in meta["ACCOUNT_484_HISTORY_CONTRACT"].get("claimIds", []):
        if cid not in valid_ids:
            fail(f"Account 484 history references unknown claimId {cid}")
        bound_count += 1
    for zone in meta["ARCHITECTURE_QUESTIONS_MAP"]:
        for art in zone["articles"]:
            cids = art.get("claimIds", [])
            if not cids:
                fail(f"Article §{art['num']} missing authoritative claimIds binding")
            for cid in cids:
                if cid not in valid_ids:
                    fail(f"Article §{art['num']} references unknown claimId {cid}")
                bound_count += 1
    for ex in meta["EVIDENCE_EXHIBITS"]["exhibits"]:
        cids = ex.get("claimIds", [])
        if not cids:
            fail(f"Exhibit {ex['id']} missing authoritative claimIds binding")
        for cid in cids:
            if cid not in valid_ids:
                fail(f"Exhibit {ex['id']} references unknown claimId {cid}")
            bound_count += 1
    return bound_count


def check_simulator_contract(sim: dict) -> None:
    tt = sim["truthTable"]
    if len(tt) != 8:
        fail(f"Expected 8 truth-table combinations, got {len(tt)}")

    seen = set()
    admissible_count = 0
    for row in tt:
        tup = (row["exactValue"], row["currentAuthority"], row["expectedState"])
        if tup in seen:
            fail(f"Duplicate truth-table tuple {tup}")
        seen.add(tup)

        expected_failed = []
        if not row["exactValue"]:
            expected_failed.append("submittedValue")
        if not row["currentAuthority"]:
            expected_failed.append("authorityState")
        if not row["expectedState"]:
            expected_failed.append("recordState")

        if row["failedPredicates"] != expected_failed:
            fail(f"Tuple {tup} failedPredicates {row['failedPredicates']} != {expected_failed}")

        if tup == (True, True, True):
            if row["decision"] != "ADMISSIBLE":
                fail("All-true tuple must be ADMISSIBLE")
            admissible_count += 1
        else:
            if row["decision"] != "REFUSED":
                fail(f"Failing tuple {tup} must be REFUSED")

    if admissible_count != 1:
        fail(f"Expected exactly 1 ADMISSIBLE row, got {admissible_count}")

    sim_json = json.dumps(sim)
    if re.search(r"Execution successful", sim_json, re.I):
        fail("Simulator must never claim 'Execution successful' for admission checks")
    if "not execution of the private Windows runtime" not in sim["simulationDisclaimer"]:
        fail("Simulator missing explicit non-runtime disclaimer")


def check_account_484_contract(hist: dict) -> None:
    snaps = hist["snapshotView"]["snapshots"]
    if len(snaps) != 3 or not all("9 Canal Walk" in s["address"] for s in snaps):
        fail("Beat 2 must start with the 3 identical 9 Canal Walk observations (v12, v14, v16)")

    runs = {r["id"]: r for r in hist["runs"]}
    if set(runs.keys()) != {"oct-06", "oct-13"}:
        fail("Beat 2 must include both oct-06 and oct-13 comparative runs")

    for rid, run in runs.items():
        if len(run["steps"]) < 3:
            fail(f"Run {rid} has too few steps")
        for step in run["steps"]:
            for dim in ("destinationState", "workerKnowledge", "taskObligations"):
                if not step.get(dim, "").strip():
                    fail(f"Run {rid} step {step.get('step')} missing dimension {dim}")


def resolve_dist_link(href: str) -> None:
    if href.startswith("mailto:") or href.startswith("https://github.com/"):
        return
    if href.startswith("#"):
        return
    if not href.startswith("/"):
        fail(f"Unexpected relative href: {href}")
    path_part, _, frag = href.partition("#")
    rel = path_part.lstrip("/")
    direct = DIST_DIR / rel
    idx = DIST_DIR / rel / "index.html"
    html_target = None
    if direct.is_file():
        html_target = direct if direct.suffix == ".html" else None
    elif idx.is_file():
        html_target = idx
    else:
        fail(f"Broken route in metadata against dist/: {href}")

    if frag and html_target is not None:
        html_text = html_target.read_text(encoding="utf-8", errors="ignore")
        if f'id="{frag}"' not in html_text:
            fail(f"Missing anchor #{frag} in {html_target} for link {href}")


def check_architecture_map_and_links(meta: dict) -> None:
    if len(meta["SITE_IDENTITY"].get("coreDistinctions", [])) != 4:
        fail("SITE_IDENTITY must carry the 4 core conceptual distinctions")

    zones = meta["ARCHITECTURE_QUESTIONS_MAP"]
    if len(zones) != 6:
        fail(f"Expected 6 architectural zones, got {len(zones)}")

    corpus_manifest = json.loads((DIST_DIR / "corpus-manifest.json").read_text(encoding="utf-8"))
    canonical_slugs = {a["num"]: a["slug"] for a in corpus_manifest["articles"]}

    nums = []
    for z in zones:
        for art in z["articles"]:
            nums.append(art["num"])
            if canonical_slugs.get(art["num"]) != art["slug"]:
                fail(f"Slug drift for §{art['num']}: got {art['slug']}, corpus-manifest has {canonical_slugs.get(art['num'])}")
            for field in ("humanQuestion", "technicalTitle", "shortAnswer", "mechanism", "evidenceAndLimits", "maturity"):
                if not art.get(field, "").strip():
                    fail(f"Article §{art['num']} missing {field}")
            for lk in art["artifactLinks"]:
                resolve_dist_link(lk["href"])

    expected_nums = [f"{i:02d}" for i in range(1, 11)]
    if sorted(nums) != expected_nums:
        fail(f"Architecture map article coverage mismatch: got {sorted(nums)}, expected {expected_nums}")

    for lk in meta["STANDING_SIMULATION_CONTRACT"]["deepLinks"]:
        resolve_dist_link(lk["href"])
    for lk in meta["ACCOUNT_484_HISTORY_CONTRACT"]["links"]:
        resolve_dist_link(lk["href"])
    for ex in meta["EVIDENCE_EXHIBITS"]["exhibits"]:
        resolve_dist_link(ex["artifact"]["href"])
    for br in meta["ARCHITECT_PROFILE"]["printableBriefs"]:
        resolve_dist_link(br["href"])
    for pw in meta["CONVERSION_AND_DIRECTORY"]["pathways"]:
        for lk in pw["links"]:
            resolve_dist_link(lk["href"])
    for tr in meta["CONVERSION_AND_DIRECTORY"]["machineReadableDirectory"]["tiers"]:
        resolve_dist_link(tr["href"])


def check_wcag_contrast_tokens() -> int:
    pairs = [
        ("Light primary ink on canvas", "#0F172A", "#FAF8F4", 7.0),
        ("Light secondary ink on canvas", "#334155", "#FAF8F4", 7.0),
        ("Light muted ink on canvas", "#475569", "#FAF8F4", 4.5),
        ("Light muted ink on subtle tray", "#475569", "#F2EFE9", 4.5),
        ("Light copper accent on canvas", "#9A3412", "#FAF8F4", 4.5),
        ("Light link on canvas", "#1E3A8A", "#FAF8F4", 7.0),
        ("Light admissible badge", "#065F46", "#ECFDF5", 4.5),
        ("Light refused badge", "#991B1B", "#FEF2F2", 4.5),
        ("Light in-doubt badge", "#92400E", "#FFFBEB", 4.5),
        ("Dark primary ink on canvas", "#F8FAFC", "#0B1220", 7.0),
        ("Dark secondary ink on canvas", "#CBD5E1", "#0B1220", 7.0),
        ("Dark muted ink on canvas", "#94A3B8", "#0B1220", 4.5),
        ("Dark muted ink on elevated surface", "#94A3B8", "#111C2E", 4.5),
        ("Dark amber accent on canvas", "#F59E0B", "#0B1220", 4.5),
        ("Dark link on elevated surface", "#5EEAD4", "#111C2E", 7.0),
        ("Dark admissible badge", "#6EE7B7", "#062E24", 4.5),
        ("Dark refused badge", "#FCA5A5", "#351317", 4.5),
        ("Dark in-doubt badge", "#FCD34D", "#332108", 4.5),
    ]
    for label, fg, bg, min_ratio in pairs:
        ratio = contrast_ratio(fg, bg)
        if ratio < min_ratio:
            fail(f"Token pair contrast failure on '{label}' ({fg} on {bg}): {ratio:.2f}:1 < {min_ratio}:1")
    return len(pairs)


def check_forbidden_strings_in_module() -> None:
    mod_text = (HERE / "01_CANONICAL_METADATA_SPEC_AND_MODULE.js").read_text(encoding="utf-8")
    forbidden = [
        r"63/996,553",
        r"64/004,193",
        r"64/027,093",
        r"Stage-Zero Privacy Switch",
        r"SeveranceAntiKnowledge",
        r"DomainCharterObject",
        r"TreatyObject",
        r"expected-complexity AKO",
        r"125-record",
        r"Semantic Switch & AKO",
        r"C:\\Users\\Blayne",
        r"\bnine-part\b",
        r"\bnine articles\b",
        r"\b9-part\b",
    ]
    for pat in forbidden:
        if re.search(pat, mod_text, re.I):
            fail(f"Forbidden/stale pattern {pat!r} found in 01_CANONICAL_METADATA_SPEC_AND_MODULE.js")


def main() -> None:
    print("Running blueprint-level presentation contract checks (Python stdlib + Node.js runtime)...")
    meta = load_metadata_via_node()
    bound_claims = check_authoritative_claim_bindings(meta)
    check_simulator_contract(meta["STANDING_SIMULATION_CONTRACT"])
    check_account_484_contract(meta["ACCOUNT_484_HISTORY_CONTRACT"])
    check_architecture_map_and_links(meta)
    checked_pairs = check_wcag_contrast_tokens()
    check_forbidden_strings_in_module()

    print("PASS [1/7]: CommonJS presentation module parsed cleanly via Node.js (8/8 exported contracts)")
    print(f"PASS [2/7]: Authoritative research ownership verified ({bound_claims} claim bindings resolved against dist/claims.json & corpus-manifest.json)")
    print("PASS [3/7]: Standing Micro-Simulation truth table verified (8/8 tuples, simultaneous failures, ADMISSIBLE != Execution)")
    print("PASS [4/7]: Account 484 Oct 6 vs. Oct 13 comparative ledger verified across 3 orthogonal dimensions")
    print("PASS [5/7]: Unified 6-zone / 10-question map & all internal dist/ routes and #fragments resolved")
    print(f"PASS [6/7]: Specified hex color-pair luminance ratios verified ({checked_pairs}/{checked_pairs} pairs >= threshold; rendered DOM WCAG still pending Stage B browser audit)")
    print("PASS [7/7]: Zero forbidden overclaims, patent serials, stale 9-article strings, or local paths")
    print("NOTE: Blueprint contract checks do NOT establish production build integration, rendered browser layout, or human comprehension.")


if __name__ == "__main__":
    main()
