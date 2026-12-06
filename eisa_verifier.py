#!/usr/bin/env python3
"""
Standalone zero-dependency CLI and library for AINA Layer-1 / Layer-2 EISA
act-envelope validation, RequestedAct validation, and Proof-Carrying Non-Action
(PCNA) receipt verification.

License: MIT (see LICENSE)
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent
PROOF_DIR = REPO_ROOT / "proof"
SCHEMAS_DIR = PROOF_DIR / "schemas"


def _load_bundle_verifier():
    spec = importlib.util.spec_from_file_location(
        "verify_refusal_proof", PROOF_DIR / "verify_refusal_proof.py"
    )
    if spec is None or spec.loader is None:
        raise RuntimeError("Unable to load proof/verify_refusal_proof.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def load_schema(schema_name: str) -> dict[str, Any]:
    mod = _load_bundle_verifier()
    path = SCHEMAS_DIR / schema_name
    if not path.is_file():
        raise FileNotFoundError(f"Schema not found: {path}")
    return mod.strict_json_loads(path.read_text(encoding="utf-8"))


def validate_eisa_act(raw_json: str | bytes, max_bytes: int = 1048576) -> list[str]:
    """Validate a single EISA act JSON payload against Layer-1 pre-parse and Layer-2 Draft-07 bounds."""
    mod = _load_bundle_verifier()
    instance = mod.strict_json_loads(raw_json, max_bytes=max_bytes)
    schema = load_schema("squad.eisa.act_envelope.v1.json")
    return mod.validate_draft07(instance, schema)


def validate_eisa_submission(raw_json: str | bytes) -> list[str]:
    """Validate a 1..256 homogeneous-stage EISA submission array across Layer-1 and Layer-2."""
    mod = _load_bundle_verifier()
    acts = mod.enforce_eisa_submission_preparse(raw_json)
    schema = load_schema("squad.eisa.act_envelope.v1.json")
    errors: list[str] = []
    for idx, act in enumerate(acts):
        act_errs = mod.validate_draft07(act, schema, path=f"$[{idx}]")
        errors.extend(act_errs)
    return errors


def validate_requested_act(raw_json: str | bytes) -> list[str]:
    """Validate a controller-pinned RequestedAct JSON envelope (<= 65,536 bytes)."""
    mod = _load_bundle_verifier()
    instance = mod.strict_json_loads(raw_json, max_bytes=65536)
    schema = load_schema("squad.requested_act.v1.json")
    return mod.validate_draft07(instance, schema)


def verify_pcna_receipt(receipt_path: Path, fixture_root: Path | None = None) -> dict[str, Any]:
    """Verify a Proof-Carrying Non-Action (PCNA) refusal receipt and unchanged destination SHA-256."""
    mod = _load_bundle_verifier()
    base = fixture_root or (PROOF_DIR / "refusal")
    case = mod.strict_json_loads(receipt_path.read_text(encoding="utf-8"))
    label = case.get("case_id", receipt_path.name)
    strength = case.get("evidence_strength")
    receipt = case.get("refusal_receipt", {})

    if strength == "reason_only_absent_preimage":
        if receipt.get("reason_code") != "stale_lease_generation":
            raise ValueError(f"{label}: wrong reason-only refusal code")
        if (
            case.get("pre_attempt", {}).get("file_presence") != "absent"
            or case.get("post_refusal", {}).get("file_presence") != "absent"
        ):
            raise ValueError(f"{label}: absent-preimage state is inconsistent")
        return {
            "status": "PASS",
            "case_id": label,
            "evidence_strength": strength,
            "reason_code": receipt.get("reason_code"),
        }

    if strength != "complete_digest_chain":
        raise ValueError(f"{label}: unknown evidence_strength {strength!r}")
    if receipt.get("disposition") != "REFUSED":
        raise ValueError(f"{label}: expected disposition 'REFUSED', got {receipt.get('disposition')!r}")
    if case.get("destination_unchanged") is not True:
        raise ValueError(f"{label}: destination_unchanged is not True")

    pre = case.get("pre_attempt", {})
    post = case.get("post_refusal", {})
    if pre.get("sha256") != post.get("sha256"):
        raise ValueError(f"{label}: pre/post SHA-256 mismatch")

    target = case.get("protected_target", {})
    fixture_name = target.get("fixture")
    if not fixture_name:
        raise ValueError(f"{label}: missing protected_target.fixture")
    fpath = base / fixture_name
    if not fpath.is_file():
        raise FileNotFoundError(f"Referenced fixture missing: {fpath}")
    actual_sha = hashlib.sha256(fpath.read_bytes()).hexdigest()
    actual_len = fpath.stat().st_size
    if actual_sha != pre.get("sha256") or actual_len != target.get("bytes"):
        raise ValueError(f"{label}: actual fixture bytes/SHA-256 do not match receipt")

    return {
        "status": "PASS",
        "case_id": label,
        "evidence_strength": strength,
        "disposition": receipt.get("disposition"),
        "reason_code": receipt.get("reason_code"),
        "sha256": actual_sha,
        "bytes": actual_len,
        "destination_unchanged": True,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="eisa-verifier",
        description="Zero-dependency AINA EISA Layer-1/Layer-2 & PCNA Refusal Proof Verifier",
    )
    parser.add_argument(
        "--self-test",
        action="store_true",
        help="Run the full 39-file SHA-256, 12-schema (18 pos / 26 neg), 45-case conformance, and 4-case PCNA suite",
    )
    parser.add_argument("--validate-act", type=Path, help="Validate a single EISA act JSON file")
    parser.add_argument("--validate-submission", type=Path, help="Validate a 1..256 EISA act submission JSON file")
    parser.add_argument("--validate-requested-act", type=Path, help="Validate a RequestedAct JSON file")
    parser.add_argument("--verify-pcna", type=Path, help="Verify a PCNA refusal receipt JSON file")
    args = parser.parse_args(argv)

    if args.self_test or not any(
        [args.validate_act, args.validate_submission, args.validate_requested_act, args.verify_pcna]
    ):
        mod = _load_bundle_verifier()
        return mod.main()

    try:
        if args.validate_act:
            errs = validate_eisa_act(args.validate_act.read_bytes())
            if errs:
                for e in errs:
                    print(f"FAIL: {e}")
                return 1
            print(f"PASS: valid EISA act envelope ({args.validate_act})")

        if args.validate_submission:
            errs = validate_eisa_submission(args.validate_submission.read_bytes())
            if errs:
                for e in errs:
                    print(f"FAIL: {e}")
                return 1
            print(f"PASS: valid homogeneous EISA submission ({args.validate_submission})")

        if args.validate_requested_act:
            errs = validate_requested_act(args.validate_requested_act.read_bytes())
            if errs:
                for e in errs:
                    print(f"FAIL: {e}")
                return 1
            print(f"PASS: valid RequestedAct envelope ({args.validate_requested_act})")

        if args.verify_pcna:
            res = verify_pcna_receipt(args.verify_pcna)
            print(json.dumps(res, indent=2))
    except Exception as exc:
        print(f"FAIL: {exc}")
        return 1

    return 0


if __name__ == "__main__":
    sys.exit(main())
