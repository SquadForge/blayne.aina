# Public refusal proof pack

## What this is
This directory contains recorded refusal fixtures, declaration schemas, conformance manifests, and an offline verifier. It is a file-verification pack and does not exercise the private Rust runtime.

## Run it
`python verify_refusal_proof.py`

## What it checks
The verifier checks that fixture digests match their receipts; schemas are well-formed with 12 closed declarations; recorded manifests report 45/45 and 20/20; file hashes match `SHA256SUMS.txt`; and scanned files contain no local paths or private key material.

## What it does NOT check
It does not re-run the 45 cases or any refusal; it does not call a model; it does not test the Rust runtime; `stale-generation.json` is reason-only because its preimage was absent.
