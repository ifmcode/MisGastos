#!/usr/bin/env python3
"""Extract the legal HTML drafts into typed JSON blocks for the in-app reader.

Run from the repository root. The output is checked in; this script is a
maintenance helper, not part of the app bundle.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path("docs/legal")
OUT = Path("features/legal/content")
PAGES = {
    "privacy": "privacy-policy",
    "terms": "terms",
    "legal-notice": "legal-notice",
    "account-deletion": "account-deletion",
}
LANGUAGES = ("es", "en")
SKIP_PARAGRAPHS = {
    "documento legal · borrador",
    "legal document · draft",
    "android v1 · borrador",
    "android v1 · draft",
}
BLOCK_RE = re.compile(
    r"<(h1|h2|h3|p|ul|ol|table|dl)\b[^>]*>(.*?)</\1>",
    re.IGNORECASE | re.DOTALL,
)


def text(value: str) -> str:
    value = re.sub(r"<br\s*/?>", " ", value, flags=re.IGNORECASE)
    value = re.sub(r"<[^>]+>", "", value)
    return re.sub(r"\s+", " ", html.unescape(value)).strip()


def cells(row: str) -> list[str]:
    return [
        text(cell)
        for cell in re.findall(
            r"<t[hd]\b[^>]*>(.*?)</t[hd]>", row, re.IGNORECASE | re.DOTALL
        )
    ]


def table_block(body: str) -> dict:
    rows = re.findall(r"<tr\b[^>]*>(.*?)</tr>", body, re.IGNORECASE | re.DOTALL)
    parsed = [cells(row) for row in rows]
    parsed = [row for row in parsed if any(row)]
    if not parsed:
        return {"kind": "paragraph", "text": ""}

    first_raw = rows[0] if rows else ""
    has_header = bool(re.search(r"<th\b", first_raw, re.IGNORECASE))
    if has_header:
        return {"kind": "table", "headers": parsed[0], "rows": parsed[1:]}
    return {"kind": "table", "headers": [], "rows": parsed}


def list_block(body: str) -> dict:
    items = [
        text(item)
        for item in re.findall(
            r"<li\b[^>]*>(.*?)</li>", body, re.IGNORECASE | re.DOTALL
        )
    ]
    return {"kind": "list", "items": [item for item in items if item]}


def definition_block(body: str) -> dict:
    labels = re.findall(
        r"<dt\b[^>]*>(.*?)</dt>", body, re.IGNORECASE | re.DOTALL
    )
    values = re.findall(
        r"<dd\b[^>]*>(.*?)</dd>", body, re.IGNORECASE | re.DOTALL
    )
    rows = [
        {"label": text(label), "value": text(value)}
        for label, value in zip(labels, values)
        if text(label) or text(value)
    ]
    return {"kind": "identity", "rows": rows}


def parse(page: str) -> dict:
    source = (ROOT / f"{page}.html").read_text()
    article = re.search(
        r"<article\b[^>]*>(.*?)</article>", source, re.IGNORECASE | re.DOTALL
    )
    if not article:
        raise SystemExit(f"no article in {page}")

    body = article.group(1)
    title_match = re.search(
        r"<h1\b[^>]*>(.*?)</h1>", body, re.IGNORECASE | re.DOTALL
    )
    title = text(title_match.group(1)) if title_match else page
    blocks: list[dict] = []

    for tag, inner in BLOCK_RE.findall(body):
        tag = tag.lower()
        if tag == "h1":
            continue
        if tag in ("h2", "h3"):
            value = text(inner)
            if value:
                blocks.append(
                    {"kind": "heading", "level": 2 if tag == "h2" else 3, "text": value}
                )
        elif tag == "p":
            value = text(inner)
            if value and value.lower() not in SKIP_PARAGRAPHS:
                blocks.append({"kind": "paragraph", "text": value})
        elif tag in ("ul", "ol"):
            block = list_block(inner)
            if block["items"]:
                blocks.append(block)
        elif tag == "table":
            blocks.append(table_block(inner))
        elif tag == "dl":
            block = definition_block(inner)
            if block["rows"]:
                blocks.append(block)

    return {"title": title, "blocks": blocks}


OUT.mkdir(parents=True, exist_ok=True)
for document_id, page in PAGES.items():
    for language in LANGUAGES:
        data = parse(f"{page}.{language}")
        target = OUT / f"{document_id}.{language}.json"
        target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
        print(f"{target}: {len(data['blocks'])} blocks")
