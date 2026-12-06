#!/usr/bin/env python3
"""Independently verify the published corpus in a checkout, without rebuilding it."""

import hashlib
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
BEGIN = b"\n--- BEGIN PAYLOAD ---\n"
END = b"\n--- END PAYLOAD ---\n"


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def route_file(url):
    parsed = urlsplit(url)
    if parsed.scheme != "https" or parsed.netloc != "blayneaina.com":
        raise ValueError(f"unexpected corpus URL: {url}")
    target = (DIST / parsed.path.lstrip("/")).resolve()
    if not target.is_relative_to(DIST.resolve()):
        raise ValueError(f"corpus URL escapes dist: {url}")
    return target


def verify():
    manifest = json.loads((DIST / "corpus-manifest.json").read_bytes())
    tiers = {tier["tier"]: tier for tier in manifest["reading_tiers"]}
    documents = manifest["articles"] + [manifest["research_assurance"]]
    article_chunks = sum(document["chunk_count"] for document in manifest["articles"])
    if article_chunks != tiers[3]["total_article_chunks"]:
        raise ValueError("article chunk inventory disagrees with reading tiers")
    if manifest["research_assurance"]["chunk_count"] != tiers[3]["total_assurance_chunks"]:
        raise ValueError("assurance chunk inventory disagrees with reading tiers")

    checked = 0
    for document in documents:
        chunks = document["chunks"]
        if len(chunks) != document["chunk_count"]:
            raise ValueError(f"chunk count mismatch: {document['canonical_url']}")
        payloads = []
        for number, chunk in enumerate(chunks, 1):
            path = route_file(chunk["txt_url"])
            data = path.read_bytes()
            if chunk["chunk"] != number or chunk["of"] != len(chunks):
                raise ValueError(f"chunk order mismatch: {path}")
            if len(data) != chunk["file_utf8_bytes"] or sha256(data) != chunk["file_sha256"]:
                raise ValueError(f"file bytes or digest mismatch: {path}")
            start, end = data.find(BEGIN), data.rfind(END)
            if start < 0 or end <= start:
                raise ValueError(f"invalid payload delimiters: {path}")
            payload = data[start + len(BEGIN):end]
            if len(payload) != chunk["payload_utf8_bytes"] or sha256(payload) != chunk["payload_sha256"]:
                raise ValueError(f"payload bytes or digest mismatch: {path}")
            if len(payload) > tiers[3]["max_payload_utf8_bytes"] or len(data) > tiers[3]["max_file_utf8_bytes"]:
                raise ValueError(f"published chunk exceeds its budget: {path}")
            if re.search(rb"(?<![mM])e@blayneaina\.com\]\(mailto:", data):
                raise ValueError(f"truncated email Markdown: {path}")
            if "slug" in document:
                mirror = DIST / document["slug"] / f"part-{number}.txt"
                if mirror.read_bytes() != data:
                    raise ValueError(f"canonical chunk differs from its short route: {mirror}")
            payloads.append(payload)
            checked += 1
        assembled = b"".join(payloads)
        if len(assembled) != document["source_utf8_bytes"] or sha256(assembled) != document["source_sha256"]:
            raise ValueError(f"reassembled source mismatch: {document['canonical_url']}")
        if "raw_md_url" in document:
            path = route_file(document["raw_md_url"])
            raw = path.read_bytes()
            if len(raw) != document["raw_md_utf8_bytes"] or sha256(raw) != document["raw_md_sha256"]:
                raise ValueError(f"raw Markdown bytes or digest mismatch: {path}")
            header, separator, body = raw.partition(b"\n\n")
            if not separator or not header.startswith(b"# ") or body != assembled + b"\n":
                raise ValueError(f"raw Markdown body differs from reassembled chunks: {path}")
            if (DIST / f"{document['slug']}.md").read_bytes() != raw:
                raise ValueError(f"canonical Markdown alias differs: {document['slug']}")

    for tier in (0, 1, 2):
        for route in tiers[tier]["routes"]:
            if (DIST / route.lstrip("/")).stat().st_size > tiers[tier]["max_utf8_bytes"]:
                raise ValueError(f"tier {tier} exceeds published byte limit: {route}")

    for path in (ROOT / "README.md", ROOT / "09-bring-one-real-boundary-work-with-blayne.md"):
        if re.search(r"(?<![mM])e@blayneaina\.com\]\(mailto:", path.read_text(encoding="utf-8")):
            raise ValueError(f"truncated email Markdown: {path.name}")
    print(f"PASS: {checked} chunks, {len(documents)} reassembled documents, "
          f"{len(manifest['articles'])} raw Markdown files, and reading-tier byte limits")


if __name__ == "__main__":
    try:
        verify()
    except (OSError, ValueError, KeyError, json.JSONDecodeError) as error:
        print(f"FAIL: {error}", file=sys.stderr)
        sys.exit(1)
