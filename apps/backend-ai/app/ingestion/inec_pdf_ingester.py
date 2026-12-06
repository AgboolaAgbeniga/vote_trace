#!/usr/bin/env python3
"""
VoteTrace Nigeria - Official INEC Candidate & Political-Party Ingestion CLI.

Integrated and hardened from votetrace_inec_extractor:
  1. Inherits table headers across continuation pages (fixes dropped multi-page rows).
  2. Supports local PDF (--pdf), hand-typed CSV (--csv), and live INEC discovery (--discover).
  3. Removes hardcoded party-name whitelist regex in favour of structural card parsing.
  4. Uses Python stdlib csv.DictWriter (no pandas dependency).
  5. Optional --apply mode writes idempotently to PostgreSQL:
     public.source_documents, public.political_parties, public.candidates,
     and versioned public.candidacies (non-destructive superseded_by_id linking).

Evidentiary rules:
  - Never fabricates missing fields (missing gender, age, qualifications stay NULL).
  - Never auto-merges candidates across different states, parties, or election cycles.
  - Scanned pages with no text layer are flagged NO_TEXT_LAYER for manual CSV entry.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import logging
import os
import re
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlparse

HEADERS = {
    "User-Agent": (
        "VoteTraceNigeriaResearchBot/1.0 "
        "(public-interest civic transparency; contact: admin@votetrace.ng)"
    )
}
TIMEOUT = 45

DEFAULT_SOURCES = [
    # 2023 official candidate publications (national + state elections)
    {
        "cycle": "2023",
        "category": "CANDIDATE_LIST",
        "url": "https://www.inecnigeria.org/elections/general-2023",
    },
    {
        "cycle": "2023",
        "category": "CANDIDATE_LIST",
        "url": "https://wp1.inecnigeria.org/list-of-candidates-for-2023-election/",
    },
    {
        "cycle": "2023",
        "category": "GOVERNORSHIP",
        "url": "https://www.inecnigeria.org/documents/resources/downloads/2023-GENERAL-ELECTION-FINAL-LIST-OF-CANDIDATES-FOR-STATE-ELECTIONS-GOVERNORSHIP-HOUSES-OF-ASSEMBLY.pdf",
    },
    {
        "cycle": "2023",
        "category": "PRESIDENTIAL",
        "url": "https://wp1.inecnigeria.org/wp-content/uploads/2022/09/Final-List-of-Candidates-for-National-Elections-1.pdf",
    },
    # 2027 official presidential, senatorial, and House of Representatives publications
    {
        "cycle": "2027",
        "category": "PRESIDENTIAL",
        "url": "https://www.inecnigeria.org/press/updated-list-of-candidates-for-2027-presidential-election",
    },
    {
        "cycle": "2027",
        "category": "SENATORIAL",
        "url": "https://www.inecnigeria.org/press/updated-list-of-candidates-for-2027-senatorial-district-elections",
    },
    {
        "cycle": "2027",
        "category": "HOUSE_OF_REPS",
        "url": "https://www.inecnigeria.org/press/updated-list-of-candidates-for-jan-2027-national-assembly-elections",
    },
    # 2027 official governorship and State Assembly publications
    {
        "cycle": "2027",
        "category": "GOVERNORSHIP",
        "url": "https://www.inecnigeria.org/press/updated-final-list-of-candidates-for-2027-governorship-election",
    },
    {
        "cycle": "2027",
        "category": "STATE_HOUSE_OF_ASSEMBLY",
        "url": "https://www.inecnigeria.org/press/final-list-of-candidates-for-2027-state-houses-of-assembly-elections",
    },
]

PARTY_URLS = [
    "https://www.inecnigeria.org/parties",
]

CATEGORY_MAP = {
    "presidential": "PRESIDENTIAL",
    "president": "PRESIDENTIAL",
    "senate": "SENATORIAL",
    "senatorial": "SENATORIAL",
    "house_of_representatives": "HOUSE_OF_REPS",
    "house_of_reps": "HOUSE_OF_REPS",
    "hor": "HOUSE_OF_REPS",
    "governorship": "GOVERNORSHIP",
    "governor": "GOVERNORSHIP",
    "state_house_of_assembly": "STATE_HOUSE_OF_ASSEMBLY",
    "house_of_assembly": "STATE_HOUSE_OF_ASSEMBLY",
    "sha": "STATE_HOUSE_OF_ASSEMBLY",
}

PARTY_ACRONYM_ALIASES = {
    "ACCORD": "A",
    "A.A": "AA",
    "A.A.C": "AAC",
    "A.D.C": "ADC",
    "A.D.P": "ADP",
    "A.P.C": "APC",
    "A.P.G.A": "APGA",
    "A.P.M": "APM",
    "A.P.P": "APP",
    "B.P": "BP",
    "BOOT": "BP",
    "L.P": "LP",
    "N.N.P.P": "NNPP",
    "N.R.M": "NRM",
    "P.D.P": "PDP",
    "P.R.P": "PRP",
    "S.D.P": "SDP",
    "Y.P.P": "YPP",
    "Z.L.P": "ZLP",
}


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def clean_cell(value: Any) -> str:
    if value is None:
        return ""
    return re.sub(r"\s+", " ", str(value).replace("\x00", " ")).strip(" \n\r\t|")


def clean_constituency_name(value: Any) -> str:
    """Normalizes INEC constituency names, stripping diagonal INEC watermark prefixes."""
    s = clean_cell(value).upper()
    if not s:
        return ""
    s = re.sub(r"^[INEC]\s+(?=[A-Z]{2,})", "", s)
    s = re.sub(r"\s*/\s*", "/", s)
    s = re.sub(r"-\s+", "-", s)
    return re.sub(r"\s+", " ", s).strip()


def build_wayback_fallback_url(source_url: str, year: str = "2023") -> str | None:
    """Builds an Internet Archive raw snapshot URL strictly for official inecnigeria.org URLs."""
    parsed = urlparse(source_url)
    host = (parsed.hostname or "").lower()
    if not (host == "inecnigeria.org" or host.endswith(".inecnigeria.org")):
        return None
    return f"https://web.archive.org/web/{year}id_/{source_url}"


def normalize_party_acronym(raw: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9]", "", (raw or "").upper())
    return PARTY_ACRONYM_ALIASES.get(cleaned, cleaned)


def normalize_category(text: str, fallback: str = "PRESIDENTIAL") -> str:
    s = (text or "").lower().strip()
    if s in CATEGORY_MAP:
        return CATEGORY_MAP[s]
    for needle, cat in [
        ("presidential", "PRESIDENTIAL"),
        ("senatorial", "SENATORIAL"),
        ("senate", "SENATORIAL"),
        ("house of representatives", "HOUSE_OF_REPS"),
        ("federal constituency", "HOUSE_OF_REPS"),
        ("governorship", "GOVERNORSHIP"),
        ("state house of assembly", "STATE_HOUSE_OF_ASSEMBLY"),
        ("house of assembly", "STATE_HOUSE_OF_ASSEMBLY"),
    ]:
        if needle in s:
            return cat
    return CATEGORY_MAP.get(fallback.lower(), fallback.upper())


def norm_header(cell: str) -> str:
    x = re.sub(r"[^a-z0-9]+", "_", (cell or "").strip().lower()).strip("_")
    aliases = {
        "sn": "serial_number",
        "s_n": "serial_number",
        "s_no": "serial_number",
        "party": "party_acronym",
        "political_party": "party_acronym",
        "name_of_candidate": "candidate_name",
        "candidate": "candidate_name",
        "position": "office",
        "office_contested": "office",
        "constituency_name": "constituency",
        "senatorial_district": "constituency",
        "pwd": "disability_status",
        "qualification_s": "qualifications",
        "qualification": "qualifications",
        "gender": "gender",
        "sex": "gender",
        "age": "age",
        "state": "state",
        "lga": "lga",
        "remarks": "remarks",
    }
    if x in aliases:
        return aliases[x]
    if "candidate" in x and "name" in x:
        return "candidate_name"
    if "constituency" in x or "district" in x:
        return "constituency"
    if "qualification" in x:
        return "qualifications"
    if "remark" in x:
        return "remarks"
    if "party" in x:
        return "party_acronym"
    if "position" in x or x == "office":
        return "office"
    if "state" in x:
        return "state"
    if "gender" in x or x == "sex":
        return "gender"
    if "age" in x:
        return "age"
    if "pwd" in x or "disability" in x:
        return "disability_status"
    return x or "unknown"


def is_header_row(row: list[str]) -> bool:
    joined = " ".join(row).lower()
    return "candidate" in joined and (
        "party" in joined or "position" in joined or "office" in joined
    )


def _split_paired_cell(raw_val: Any) -> tuple[str, str | None]:
    """
    Splits a newline-delimited INEC paired-ticket cell (Principal + Running Mate/Deputy)
    while stripping single-letter vertical 'INEC' watermark noise (I, N, E, C).
    """
    if raw_val is None:
        return "", None
    lines: list[str] = []
    for raw_ln in str(raw_val).splitlines():
        cleaned = re.sub(r"\s+", " ", raw_ln.replace("\x00", " ")).strip(" \r\t|")
        # Strip single-character vertical watermark artifacts (I, N, E, C)
        if not cleaned or len(cleaned) <= 1:
            continue
        # Strip leading single-letter watermark prefix like "N ABUBAKAR ATIKU"
        cleaned = re.sub(r"^[INEC]\s+(?=[A-Z]{2,})", "", cleaned)
        if cleaned:
            lines.append(cleaned)
    if not lines:
        return "", None
    if len(lines) == 1:
        return lines[0], None
    return lines[0], " ".join(lines[1:])


OFFICIAL_MULTIWORD_STATES = (
    "AKWA IBOM",
    "CROSS RIVER",
    "FCT ABUJA",
    "FCT",
)


def _clean_paired_state(raw_val: Any) -> str:
    """Normalizes repeated multi-word state cells like 'AKWA\\nIBOM\\nAKWA\\nIBOM' -> 'AKWA IBOM'."""
    flat = clean_cell(raw_val).upper()
    if not flat:
        return ""
    for multi in OFFICIAL_MULTIWORD_STATES:
        if multi in flat:
            return multi
    # Otherwise take the first non-watermark token/line
    first, _ = _split_paired_cell(raw_val)
    return first.upper()


def _parse_age(raw: str) -> tuple[int | None, list[str]]:
    if not raw:
        return None, []
    if re.fullmatch(r"\d{1,3}", raw):
        val = int(raw)
        return val, ([] if 18 <= val <= 100 else ["age_out_of_expected_range"])
    return None, ["age_not_numeric"]


def _parse_gender(raw: str) -> tuple[str | None, list[str]]:
    g = (raw or "").upper().strip()
    if not g:
        return None, []
    if g in ("M", "MALE"):
        return "MALE", []
    if g in ("F", "FEMALE"):
        return "FEMALE", []
    return g, ["gender_unrecognised"]


def candidate_row_from_table(
    row: list[Any],
    headers: list[str],
    meta: dict[str, Any],
    election_year: int,
    category: str,
) -> dict[str, Any] | None:
    vals = [clean_cell(x) for x in row]
    if not any(vals):
        return None

    mapped: dict[str, str] = {}
    raw_mapped: dict[str, Any] = {}
    for i, val in enumerate(vals):
        key = headers[i] if i < len(headers) else f"column_{i + 1}"
        mapped[key] = val
        raw_mapped[key] = row[i] if i < len(row) else None

    office_published = mapped.get("office", "")
    is_paired_ticket = bool(
        re.search(r"\b(vice|deputy)\b", office_published, re.IGNORECASE)
    )

    if is_paired_ticket:
        name, running_mate_name = _split_paired_cell(raw_mapped.get("candidate_name"))
        age_str, rm_age_str = _split_paired_cell(raw_mapped.get("age"))
        gender_raw, rm_gender_raw = _split_paired_cell(raw_mapped.get("gender"))
        qual_raw, rm_qual_raw = _split_paired_cell(raw_mapped.get("qualifications"))
        state_clean = _clean_paired_state(raw_mapped.get("state"))
    else:
        name, running_mate_name = mapped.get("candidate_name", ""), None
        age_str, rm_age_str = mapped.get("age", ""), None
        gender_raw, rm_gender_raw = mapped.get("gender", ""), None
        qual_raw, rm_qual_raw = mapped.get("qualifications", ""), None
        state_clean = mapped.get("state", "")

    party_raw = mapped.get("party_acronym", "")

    # Reject repeated headers, signature blocks, page banners, and blanks
    if not name or name.lower() in ("name of candidate", "candidate name", "signed"):
        return None
    if (
        len(name) < 3
        or "secretary" in name.lower()
        or name.lower().startswith("final list")
    ):
        return None

    raw = " | ".join(vals)
    flags: list[str] = []
    party = normalize_party_acronym(party_raw)
    if not party:
        flags.append("missing_party")
    if not re.search(r"[A-Za-z]{2,}", name):
        flags.append("name_not_readable")

    age_val, age_flags = _parse_age(age_str)
    flags.extend(age_flags)
    rm_age_val, _ = _parse_age(rm_age_str or "")

    gender_val, g_flags = _parse_gender(gender_raw)
    flags.extend(g_flags)
    rm_gender_val, _ = _parse_gender(rm_gender_raw or "")

    if len(vals) < 3:
        flags.append("too_few_columns")
    if not headers or "candidate_name" not in headers:
        flags.append("header_mapping_uncertain")

    confidence = max(0.05, round(0.98 - 0.17 * len(flags), 2))
    resolved_category = (
        normalize_category(office_published, category)
        if office_published
        else normalize_category(category, category)
    )

    qualifications = qual_raw or None
    rm_qualifications = rm_qual_raw or None
    state_name = state_clean or None
    constituency_name = mapped.get("constituency", "") or None
    remarks = mapped.get("remarks", "") or None

    return {
        "election_year": election_year,
        "election_category": resolved_category,
        "office_as_published": (
            "Presidential"
            if is_paired_ticket and resolved_category == "PRESIDENTIAL"
            else "Governorship"
            if is_paired_ticket and resolved_category == "GOVERNORSHIP"
            else (office_published or None)
        ),
        "state": state_name,
        "constituency": constituency_name,
        "candidate_name_as_published": name,
        "candidate_name_normalized": re.sub(r"\s+", " ", name).strip().title(),
        "running_mate_name_as_published": running_mate_name,
        "running_mate_age_as_published": rm_age_val,
        "running_mate_gender_as_published": rm_gender_val,
        "running_mate_qualifications_as_published": rm_qualifications,
        "party_acronym": party,
        "age_as_published": age_val,
        "gender_as_published": gender_val,
        "qualifications_as_published": qualifications,
        "remarks_as_published": remarks,
        "raw_extracted_row": raw,
        "extraction_method": "pdfplumber_table",
        "confidence_score": confidence,
        "review_status": "needs_review" if flags else "extracted_unverified",
        "review_flags": ";".join(flags),
        "source_url": meta["source_url"],
        "source_file": meta["file_name"],
        "source_sha256": meta["sha256"],
        "source_retrieved_at": meta["retrieved_at"],
    }


def extract_tables_from_pages(
    pages_tables: list[tuple[int, str, list[list[list[Any]]]]],
    meta: dict[str, Any],
    election_year: int,
    category: str,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """
    Core table extraction logic (separated from pdfplumber.open for easy unit testing).
    Carries `last_headers` across continuation pages so multi-page INEC PDFs do not drop
    pages that omit repeated table headers.
    """
    records: list[dict[str, Any]] = []
    review: list[dict[str, Any]] = []
    last_headers: list[str] = []

    for page_no, page_text, tables in pages_tables:
        if not (page_text or "").strip() and not tables:
            review.append(
                {
                    "review_type": "scanned_page",
                    "reason": "NO_TEXT_LAYER",
                    "candidate_name": "",
                    "party_acronym": "",
                    "source_url": meta["source_url"],
                    "source_file": meta["file_name"],
                    "source_page": page_no,
                    "raw_text": "Page has no selectable text layer; transcribe using CSV template.",
                    "review_status": "open",
                }
            )
            continue

        for table in tables:
            if not table:
                continue

            header_idx: int | None = None
            headers: list[str] = []
            for idx, row in enumerate(table[:5]):
                cleaned = [clean_cell(c) for c in row]
                if is_header_row(cleaned):
                    header_idx = idx
                    headers = [norm_header(c) for c in cleaned]
                    last_headers = headers
                    break

            if header_idx is None:
                if last_headers:
                    # Inherit header from previous page for continuation tables
                    headers = last_headers
                    data_rows = table
                else:
                    continue
            else:
                data_rows = table[header_idx + 1 :]

            for row in data_rows:
                rec = candidate_row_from_table(
                    row, headers, meta, election_year, category
                )
                if rec:
                    rec["source_page"] = page_no
                    records.append(rec)
                    if rec["review_status"] == "needs_review":
                        review.append(
                            {
                                "review_type": "candidate_record",
                                "reason": rec["review_flags"],
                                "candidate_name": rec["candidate_name_as_published"],
                                "party_acronym": rec["party_acronym"],
                                "source_url": rec["source_url"],
                                "source_file": rec["source_file"],
                                "source_page": page_no,
                                "raw_text": rec["raw_extracted_row"],
                                "review_status": "open",
                            }
                        )

    if not records and not review:
        review.append(
            {
                "review_type": "document",
                "reason": "NO_CANDIDATE_ROWS_EXTRACTED",
                "candidate_name": "",
                "party_acronym": "",
                "source_url": meta["source_url"],
                "source_file": meta["file_name"],
                "source_page": "",
                "raw_text": "",
                "review_status": "open",
            }
        )

    return records, review


def extract_pdf(
    path: Path,
    meta: dict[str, Any],
    election_year: int,
    category: str,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    import pdfplumber

    pages_tables: list[tuple[int, str, list[list[list[Any]]]]] = []
    try:
        with pdfplumber.open(path) as pdf:
            for page_no, page in enumerate(pdf.pages, start=1):
                text = page.extract_text() or ""
                tables = page.extract_tables() or []
                pages_tables.append((page_no, text, tables))
    except Exception as exc:
        logging.exception("PDF extraction failed for %s", path)
        return [], [
            {
                "review_type": "document",
                "reason": f"pdf_parse_error:{type(exc).__name__}",
                "candidate_name": "",
                "party_acronym": "",
                "source_url": meta["source_url"],
                "source_file": meta["file_name"],
                "source_page": "",
                "raw_text": str(exc),
                "review_status": "open",
            }
        ]

    return extract_tables_from_pages(pages_tables, meta, election_year, category)


def extract_csv_template(
    path: Path,
    meta: dict[str, Any],
    election_year: int,
    category: str,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Reads hand-typed CSV template for scanned INEC pages."""
    records: list[dict[str, Any]] = []
    review: list[dict[str, Any]] = []

    with path.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.reader(f)
        raw_headers = next(reader, None)
        if not raw_headers:
            return [], []
        headers = [norm_header(h) for h in raw_headers]
        for row_num, row in enumerate(reader, start=2):
            rec = candidate_row_from_table(row, headers, meta, election_year, category)
            if rec:
                rec["extraction_method"] = "manual_csv_template"
                rec["source_page"] = row_num
                records.append(rec)
                if rec["review_status"] == "needs_review":
                    review.append(
                        {
                            "review_type": "candidate_record",
                            "reason": rec["review_flags"],
                            "candidate_name": rec["candidate_name_as_published"],
                            "party_acronym": rec["party_acronym"],
                            "source_url": rec["source_url"],
                            "source_file": rec["source_file"],
                            "source_page": row_num,
                            "raw_text": rec["raw_extracted_row"],
                            "review_status": "open",
                        }
                    )

    return records, review


def parse_party_cards_html(html: str, source_url: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """
    Structural party-card parser (no hardcoded party-name whitelist).
    Extracts any registered party card matching an acronym + party name pattern.
    """
    from bs4 import BeautifulSoup

    soup = BeautifulSoup(html, "html.parser")
    records: list[dict[str, Any]] = []
    review: list[dict[str, Any]] = []
    seen: set[tuple[str, str]] = set()

    # Check links pointing to /parties/<slug> or structured party cards
    for a in soup.select("a[href]"):
        href = urljoin(source_url, a.get("href", "").strip())
        parsed = urlparse(href)
        text = " ".join(a.get_text(" ", strip=True).split())
        if not text:
            continue
        is_party_link = (
            "/parties/" in parsed.path.lower()
            and not parsed.path.lower().rstrip("/").endswith("/parties")
            and "/documents" not in parsed.path.lower()
        )
        if not is_party_link:
            continue

        m = re.match(r"^([A-Z]{1,6})\s+[-|:]?\s*(.+)$", text)
        if m:
            acronym = normalize_party_acronym(m.group(1))
            full_name = m.group(2).strip()
        else:
            acronym = ""
            full_name = text

        key = (acronym, full_name.lower())
        if key in seen:
            continue
        seen.add(key)

        records.append(
            {
                "party_acronym": acronym,
                "party_name_as_published": full_name,
                "source_page_url": source_url,
                "party_profile_url": href,
                "retrieved_at": now_iso(),
                "review_status": "needs_review" if not acronym else "extracted_unverified",
                "raw_source_text": text,
            }
        )

    if not records:
        review.append(
            {
                "review_type": "party_page",
                "reason": "NO_PARTY_CARDS_PARSED",
                "source_url": source_url,
                "raw_text": soup.get_text(" ", strip=True)[:1000],
                "review_status": "open",
            }
        )

    return records, review


def save_csv(rows: list[dict[str, Any]], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if not rows:
        path.write_text("", encoding="utf-8")
        return
    fieldnames = list(rows[0].keys())
    with path.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def apply_to_postgres(
    database_url: str,
    doc_meta: dict[str, Any],
    records: list[dict[str, Any]],
    review_items: list[dict[str, Any]],
    election_year: int,
    category: str,
    publication_date: str,
) -> dict[str, int]:
    """
    Idempotently writes extracted INEC source document + candidates + versioned candidacies
    into PostgreSQL. Never deletes historical candidacies and never auto-merges candidates
    across different states, parties, or election cycles.
    """
    import psycopg

    stats = {
        "source_documents_upserted": 0,
        "candidates_inserted": 0,
        "candidacies_inserted": 0,
        "candidacies_superseded": 0,
        "skipped_unresolved": 0,
    }

    doc_code = f"INEC-{election_year}-{category}-{doc_meta['sha256'][:10].upper()}"
    extraction_status = "FLAGGED_FOR_REVIEW" if review_items else "EXTRACTED"

    with psycopg.connect(database_url) as conn:
        with conn.cursor() as cur:
            # 1. Upsert source_documents (idempotent on sha256_hash)
            cur.execute(
                """
                INSERT INTO public.source_documents (
                  document_code, title, source_url, election_year, category,
                  document_type, publication_date, sha256_hash,
                  extraction_status, extracted_row_count, flagged_row_count
                )
                VALUES (%s, %s, %s, %s, %s::election_category, 'CANDIDATE_LIST', %s::date, %s, %s, %s, %s)
                ON CONFLICT (sha256_hash) DO UPDATE SET
                  extraction_status = EXCLUDED.extraction_status,
                  extracted_row_count = EXCLUDED.extracted_row_count,
                  flagged_row_count = EXCLUDED.flagged_row_count
                RETURNING id
                """,
                (
                    doc_code,
                    doc_meta.get("title") or doc_meta["file_name"],
                    doc_meta["source_url"],
                    election_year,
                    category,
                    publication_date,
                    doc_meta["sha256"],
                    extraction_status,
                    len(records),
                    len(review_items),
                ),
            )
            source_doc_id = cur.fetchone()[0]
            stats["source_documents_upserted"] = 1

            # Load party & election lookup maps
            cur.execute("SELECT id, acronym FROM public.political_parties")
            party_id_by_acronym = {row[1].upper(): row[0] for row in cur.fetchall()}

            cur.execute(
                """
                SELECT e.id, e.category::text, s.name, c.name
                FROM public.elections e
                LEFT JOIN public.states s ON s.id = e.state_id
                LEFT JOIN public.constituencies c ON c.id = e.constituency_id
                WHERE e.election_year = %s
                """,
                (election_year,),
            )
            elections = cur.fetchall()

            def match_election_id(rec_cat: str, st_name: str | None, con_name: str | None) -> str | None:
                for eid, ecat, sname, cname in elections:
                    if ecat != rec_cat:
                        continue
                    if rec_cat == "PRESIDENTIAL":
                        return str(eid)
                    if rec_cat == "GOVERNORSHIP" and st_name and sname:
                        if sname.lower() == st_name.lower():
                            return str(eid)
                    if con_name and cname and cname.lower() == con_name.lower():
                        return str(eid)
                return None

            for rec in records:
                if rec["review_status"] == "needs_review":
                    stats["skipped_unresolved"] += 1
                    continue

                party_id = party_id_by_acronym.get(rec["party_acronym"].upper())
                election_id = match_election_id(
                    rec["election_category"], rec.get("state"), rec.get("constituency")
                )
                if not party_id or not election_id:
                    stats["skipped_unresolved"] += 1
                    continue

                # Check if an identical current candidacy already exists for (election_id, party_id)
                cur.execute(
                    """
                    SELECT cy.id, cy.version_number, ca.id, ca.full_name
                    FROM public.candidacies cy
                    JOIN public.candidates ca ON ca.id = cy.candidate_id
                    WHERE cy.election_id = %s
                      AND cy.political_party_id = %s
                      AND cy.is_current = true
                    LIMIT 1
                    """,
                    (election_id, party_id),
                )
                existing = cur.fetchone()
                pub_name = rec["candidate_name_as_published"]

                if existing and existing[3].strip().lower() == pub_name.strip().lower():
                    # Already up-to-date
                    continue

                # Insert candidate record (never auto-merge across cycles/states)
                quals = (
                    [rec["qualifications_as_published"]]
                    if rec.get("qualifications_as_published")
                    else []
                )
                particulars: dict[str, Any] = {}
                if rec.get("age_as_published") is not None:
                    particulars["age_as_published"] = rec["age_as_published"]
                if rec.get("remarks_as_published"):
                    particulars["remarks_as_published"] = rec["remarks_as_published"]

                cur.execute(
                    """
                    INSERT INTO public.candidates (full_name, gender, educational_qualifications, public_particulars)
                    VALUES (%s, %s, %s::jsonb, %s::jsonb)
                    RETURNING id
                    """,
                    (
                        pub_name,
                        rec.get("gender_as_published"),
                        json.dumps(quals),
                        json.dumps(particulars),
                    ),
                )
                cand_id = cur.fetchone()[0]
                stats["candidates_inserted"] += 1

                next_version = (existing[1] + 1) if existing else 1
                position_title = rec.get("office_as_published") or rec["election_category"].replace("_", " ").title()

                cur.execute(
                    """
                    INSERT INTO public.candidacies (
                      election_id, political_party_id, candidate_id, position_title,
                      version_number, is_current, candidacy_status,
                      source_document_url, source_document_id, publication_date, change_reason
                    )
                    VALUES (%s, %s, %s, %s, %s, true, %s, %s, %s, %s::date, %s)
                    RETURNING id
                    """,
                    (
                        election_id,
                        party_id,
                        cand_id,
                        position_title[:100],
                        next_version,
                        "SUBSTITUTED" if existing else "PUBLISHED",
                        rec["source_url"],
                        source_doc_id,
                        publication_date,
                        "Superseded by newer official INEC publication" if existing else None,
                    ),
                )
                new_cy_id = cur.fetchone()[0]
                stats["candidacies_inserted"] += 1

                if existing:
                    cur.execute(
                        """
                        UPDATE public.candidacies
                        SET is_current = false, superseded_by_id = %s
                        WHERE id = %s
                        """,
                        (new_cy_id, existing[0]),
                    )
                    stats["candidacies_superseded"] += 1

        conn.commit()

    return stats


def discover_pdfs(page_url: str) -> list[tuple[str, str]]:
    """Discovers official INEC PDF links on an INEC landing or press page."""
    import requests
    from bs4 import BeautifulSoup

    parsed = urlparse(page_url)
    if parsed.path.lower().endswith(".pdf"):
        return [(page_url, Path(parsed.path).name)]
    try:
        r = requests.get(page_url, headers=HEADERS, timeout=TIMEOUT)
        r.raise_for_status()
        html = r.text
    except Exception as exc:
        logging.warning("Could not fetch INEC source page %s: %s", page_url, exc)
        return []

    soup = BeautifulSoup(html, "html.parser")
    found: dict[str, str] = {}
    for a in soup.select("a[href]"):
        href = urljoin(page_url, a.get("href", "").strip())
        label = " ".join(a.get_text(" ", strip=True).split()) or a.get("title", "")
        if urlparse(href).path.lower().endswith(".pdf") and "inec" in urlparse(href).netloc.lower():
            found[href] = label
    for node in soup.select("[data-href], [data-url]"):
        raw_href = node.get("data-href") or node.get("data-url")
        if not raw_href:
            continue
        href = urljoin(page_url, str(raw_href))
        if urlparse(href).path.lower().endswith(".pdf") and "inec" in urlparse(href).netloc.lower():
            found[href] = node.get_text(" ", strip=True)
    return list(found.items())


def download_pdf(url: str, raw_dir: Path) -> tuple[Path, dict[str, Any]] | None:
    import requests

    raw_dir.mkdir(parents=True, exist_ok=True)
    safe_name = re.sub(r"[^A-Za-z0-9._-]", "_", Path(urlparse(url).path).name or "inec.pdf")
    # Reuse already-downloaded non-empty local PDF copy (avoids re-downloading 100+ PDFs)
    existing = [p for p in raw_dir.glob(f"*_{safe_name}") if p.stat().st_size > 1000]
    if existing:
        dst = existing[0]
        return dst, {
            "source_url": url,
            "retrieved_at": now_iso(),
            "sha256": sha256_file(dst),
            "file_name": dst.name,
            "bytes": dst.stat().st_size,
            "content_type": "application/pdf",
        }

    try:
        r = requests.get(url, headers=HEADERS, timeout=TIMEOUT)
        r.raise_for_status()
        ct = r.headers.get("content-type", "").lower()
        if "pdf" not in ct and not r.content.startswith(b"%PDF"):
            logging.warning("Skipping non-PDF response: %s (%s)", url, ct)
            return None
        digest = sha256_bytes(r.content)
        dst = raw_dir / f"{digest[:12]}_{safe_name}"
        if not dst.exists() or dst.stat().st_size == 0:
            dst.write_bytes(r.content)
        return dst, {
            "source_url": url,
            "retrieved_at": now_iso(),
            "sha256": digest,
            "file_name": dst.name,
            "bytes": dst.stat().st_size,
            "content_type": ct,
        }
    except Exception as exc:
        logging.warning("PDF download failed for %s: %s", url, exc)
        return None


def fetch_live_parties() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    import requests

    all_parties: list[dict[str, Any]] = []
    all_review: list[dict[str, Any]] = []
    for url in PARTY_URLS:
        try:
            r = requests.get(url, headers=HEADERS, timeout=TIMEOUT)
            r.raise_for_status()
            p, rev = parse_party_cards_html(r.text, url)
            all_parties.extend(p)
            all_review.extend(rev)
        except Exception as exc:
            all_review.append(
                {
                    "review_type": "party_page",
                    "reason": f"fetch_error:{type(exc).__name__}",
                    "source_url": url,
                    "raw_text": str(exc),
                    "review_status": "open",
                }
            )
    return all_parties, all_review


def main() -> None:
    parser = argparse.ArgumentParser(
        description="VoteTrace Nigeria Official INEC PDF / CSV Candidate & Party Ingestion CLI"
    )
    parser.add_argument("--discover", action="store_true", help="Discover and extract official INEC PDFs & registered parties for --cycles")
    parser.add_argument("--cycles", nargs="+", choices=["2023", "2027"], default=["2023", "2027"], help="Election cycles for --discover")
    parser.add_argument("--delay", type=float, default=1.0, help="Polite delay between INEC HTTP requests (seconds)")
    parser.add_argument("--pdf", type=Path, help="Local official INEC candidate PDF to extract")
    parser.add_argument("--csv", type=Path, help="Hand-typed CSV template for scanned INEC pages")
    parser.add_argument("--source-url", default="local://operator-supplied", help="Official INEC URL for provenance")
    parser.add_argument("--category", default="PRESIDENTIAL", help="Election category (PRESIDENTIAL, GOVERNORSHIP, SENATORIAL, HOUSE_OF_REPS, STATE_HOUSE_OF_ASSEMBLY)")
    parser.add_argument("--year", type=int, default=2027, help="Election year (e.g. 2027)")
    parser.add_argument("--pub-date", default=datetime.now(timezone.utc).strftime("%Y-%m-%d"), help="Official INEC publication date (YYYY-MM-DD)")
    parser.add_argument("--out-dir", type=Path, default=Path("data/inec_output"), help="Output directory for CSV reports")
    parser.add_argument("--apply", action="store_true", help="Write verified rows to PostgreSQL using DATABASE_URL")
    parser.add_argument("--dry-run", action="store_true", help="Extract and write CSV reports only (default)")
    args = parser.parse_args()

    if args.discover:
        raw_dir = args.out_dir / "raw_pdfs"
        all_records: list[dict[str, Any]] = []
        all_review: list[dict[str, Any]] = []
        source_docs: list[dict[str, Any]] = []
        seen_urls: set[str] = set()

        for src in DEFAULT_SOURCES:
            if src["cycle"] not in args.cycles:
                continue
            urls = discover_pdfs(src["url"])
            if not urls:
                all_review.append(
                    {
                        "review_type": "source_discovery",
                        "reason": "NO_PDF_LINKS_DISCOVERED",
                        "candidate_name": "",
                        "party_acronym": "",
                        "source_url": src["url"],
                        "source_file": "",
                        "source_page": "",
                        "raw_text": src["category"],
                        "review_status": "open",
                    }
                )
            for pdf_url, label in urls:
                if pdf_url in seen_urls:
                    continue
                seen_urls.add(pdf_url)
                time.sleep(args.delay)
                dl = download_pdf(pdf_url, raw_dir)
                if not dl:
                    continue
                pdf_path, meta = dl
                cat = normalize_category(src["category"])
                meta.update(
                    {
                        "election_year": int(src["cycle"]),
                        "category": cat,
                        "source_page_url": src["url"],
                        "link_label": label,
                    }
                )
                source_docs.append(meta)
                recs, rev = extract_pdf(pdf_path, meta, int(src["cycle"]), cat)
                all_records.extend(recs)
                all_review.extend(rev)

        parties, party_rev = fetch_live_parties()
        all_review.extend(party_rev)

        args.out_dir.mkdir(parents=True, exist_ok=True)
        save_csv(all_records, args.out_dir / "candidate_records.csv")
        save_csv(parties, args.out_dir / "political_parties.csv")
        save_csv(source_docs, args.out_dir / "source_documents.csv")
        save_csv(all_review, args.out_dir / "review_queue.csv")

        summary = {
            "run_at": now_iso(),
            "mode": "DISCOVER",
            "cycles": args.cycles,
            "source_documents_downloaded": len(source_docs),
            "candidate_rows_extracted": len(all_records),
            "party_rows_extracted": len(parties),
            "review_items": len(all_review),
            "output_dir": str(args.out_dir.resolve()),
        }
        (args.out_dir / "extraction_summary.json").write_text(
            json.dumps(summary, indent=2), encoding="utf-8"
        )
        print(json.dumps(summary, indent=2))
        return

    if not args.pdf and not args.csv:
        parser.error("Provide --discover, --pdf <path>, or --csv <path>.")

    target = args.pdf or args.csv
    assert target is not None
    if not target.exists():
        raise FileNotFoundError(f"Input file not found: {target}")

    category = normalize_category(args.category)
    meta = {
        "source_url": args.source_url,
        "file_name": target.name,
        "sha256": sha256_file(target),
        "retrieved_at": now_iso(),
        "title": f"INEC {args.year} {category} Candidate List ({target.name})",
    }

    if args.pdf:
        records, review = extract_pdf(target, meta, args.year, category)
    else:
        records, review = extract_csv_template(target, meta, args.year, category)

    args.out_dir.mkdir(parents=True, exist_ok=True)
    save_csv(records, args.out_dir / "candidate_records.csv")
    save_csv(review, args.out_dir / "review_queue.csv")

    summary: dict[str, Any] = {
        "run_at": now_iso(),
        "file": target.name,
        "sha256": meta["sha256"],
        "election_year": args.year,
        "category": category,
        "extracted_rows": len(records),
        "review_items": len(review),
        "mode": "APPLY" if args.apply and not args.dry_run else "DRY_RUN",
    }

    if args.apply and not args.dry_run:
        db_url = os.environ.get("DATABASE_URL")
        if not db_url:
            raise RuntimeError("DATABASE_URL must be set to use --apply.")
        summary["db_stats"] = apply_to_postgres(
            db_url, meta, records, review, args.year, category, args.pub_date
        )

    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
