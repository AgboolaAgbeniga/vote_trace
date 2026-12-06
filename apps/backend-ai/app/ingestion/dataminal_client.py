#!/usr/bin/env python3
"""
VoteTrace Nigeria | Authorized Dataminal JSON API Cross-Verification Client

Strict Terms of Service & Licensing Guardrails (per IMPLEMENTATION_PLAN.md Section 15):
  1. Official HTTPS JSON API Only (Zero HTML Scraping):
     - Requires HTTPS base URL pointing to an API path (`/api`).
     - Requires explicit `DATAMINAL_API_KEY`.
     - Sends `Accept: application/json` and rejects any `text/html` response.
     - Enforces minimum inter-request pacing and honors `HTTP 429` `Retry-After`.
  2. Written Redistribution Agreement Gate (`DATAMINAL_PUBLIC_SYNC_ENABLED`):
     - Defaults strictly to `False`.
     - Before written redistribution agreement, operates exclusively in internal QA
       cross-verification mode, generating local audit reports (`dataminal_qa_report.json`)
       without writing Dataminal records into public tables.
     - Never overwrites primary INEC `educational_qualifications` or `source_document_url`.
  3. 4-Factor Cross-Cycle Candidate Identity Linking Rule:
     - Links two records across election cycles ONLY when normalized name tokens match,
       gender matches, published age delta matches elapsed years within +/- 1 year,
       and state scope matches.
"""
from __future__ import annotations

import argparse
import csv
import json
import os
import re
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import requests


class DataminalTermsViolationError(RuntimeError):
    """Raised when a URL, header, or response violates Dataminal API-only ToS rules."""


class DataminalLicensingGateError(RuntimeError):
    """Raised when public redistribution is attempted without DATAMINAL_PUBLIC_SYNC_ENABLED=true."""


@dataclass(frozen=True)
class DataminalConfig:
    base_url: str
    api_key: str
    public_sync_enabled: bool = False
    min_interval_seconds: float = 0.5
    timeout_seconds: int = 30
    max_pages: int = 100

    @classmethod
    def from_env(cls, env: dict[str, str] | None = None) -> "DataminalConfig":
        src = env if env is not None else os.environ
        base_url = (src.get("DATAMINAL_API_BASE_URL") or "https://dataminal.com/api").strip().rstrip("/")
        api_key = (src.get("DATAMINAL_API_KEY") or "").strip()
        public_sync = (src.get("DATAMINAL_PUBLIC_SYNC_ENABLED") or "false").strip().lower() == "true"
        return cls(
            base_url=base_url,
            api_key=api_key,
            public_sync_enabled=public_sync,
        )

    def validate(self) -> None:
        parsed = urlparse(self.base_url)
        if parsed.scheme.lower() != "https":
            raise DataminalTermsViolationError(
                f"Dataminal API base URL must use HTTPS (got '{self.base_url}')."
            )
        if "/api" not in (parsed.path or "").lower():
            raise DataminalTermsViolationError(
                "Dataminal client is restricted strictly to official JSON API endpoints (/api); HTML page URLs are forbidden."
            )
        if not self.api_key:
            raise DataminalTermsViolationError(
                "DATAMINAL_API_KEY is required; unauthenticated access or scraping is forbidden."
            )


def normalize_name_tokens(name: str | None) -> frozenset[str]:
    cleaned = re.sub(r"[^A-Z0-9\s]", " ", (name or "").upper())
    tokens = [t for t in cleaned.split() if len(t) >= 2]
    return frozenset(tokens)


def normalize_gender(raw: str | None) -> str | None:
    s = (raw or "").strip().upper()
    if s in {"M", "MALE"}:
        return "MALE"
    if s in {"F", "FEMALE"}:
        return "FEMALE"
    return None


def normalize_state(raw: str | None) -> str:
    s = re.sub(r"\s+", " ", (raw or "").strip().upper())
    if s in {"FCT ABUJA", "FEDERAL CAPITAL TERRITORY", "ABUJA"}:
        return "FCT"
    if s in {"FEDERAL", "NATIONAL"}:
        return "NIGERIA"
    return s


def should_link_candidate_across_cycles(
    earlier: dict[str, Any],
    later: dict[str, Any],
) -> bool:
    """
    Strict 4-factor evidence-based entity linker across election cycles (e.g. 2023 <-> 2027).
    All 4 factors must agree:
      1. Order-independent normalized name tokens match (>= 2 tokens).
      2. Published gender is present on both records and matches.
      3. Published age is present on both records and agrees with elapsed cycle years (+/- 1).
      4. State scope matches.
    """
    tokens_a = normalize_name_tokens(earlier.get("full_name") or earlier.get("candidate_name"))
    tokens_b = normalize_name_tokens(later.get("full_name") or later.get("candidate_name"))
    if len(tokens_a) < 2 or tokens_a != tokens_b:
        return False

    gender_a = normalize_gender(earlier.get("gender"))
    gender_b = normalize_gender(later.get("gender"))
    if not gender_a or gender_a != gender_b:
        return False

    try:
        year_a = int(earlier["election_year"])
        year_b = int(later["election_year"])
        age_a = int(earlier["age"])
        age_b = int(later["age"])
    except (KeyError, TypeError, ValueError):
        return False

    expected_age_delta = year_b - year_a
    actual_age_delta = age_b - age_a
    if abs(actual_age_delta - expected_age_delta) > 1:
        return False

    state_a = normalize_state(earlier.get("state"))
    state_b = normalize_state(later.get("state"))
    if not state_a or state_a != state_b:
        return False

    return True


class DataminalClient:
    """Authorized HTTPS JSON-only Dataminal API client with strict ToS and licensing guards."""

    def __init__(
        self,
        config: DataminalConfig,
        session: requests.Session | None = None,
    ) -> None:
        config.validate()
        self.config = config
        self.session = session or requests.Session()
        self._last_request_ts = 0.0

    def _headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self.config.api_key}",
            "Accept": "application/json",
            "User-Agent": "VoteTraceNigeria-AuthorizedQA/1.0 (contact: admin@votetrace.ng)",
        }

    def _pace(self) -> None:
        elapsed = time.monotonic() - self._last_request_ts
        if elapsed < self.config.min_interval_seconds:
            time.sleep(self.config.min_interval_seconds - elapsed)
        self._last_request_ts = time.monotonic()

    def get_json(self, endpoint_path: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
        clean_path = "/" + endpoint_path.lstrip("/")
        if clean_path.lower().endswith(".html") or "/nigeria/elections/" in clean_path.lower():
            raise DataminalTermsViolationError(
                f"Refusing non-API webpage path '{endpoint_path}'."
            )

        url = f"{self.config.base_url}{clean_path}"
        self._pace()
        resp = self.session.get(
            url,
            headers=self._headers(),
            params=params or {},
            timeout=self.config.timeout_seconds,
        )

        if resp.status_code == 429:
            retry_after = float(resp.headers.get("Retry-After", "2"))
            time.sleep(min(retry_after, 10.0))
            resp = self.session.get(
                url,
                headers=self._headers(),
                params=params or {},
                timeout=self.config.timeout_seconds,
            )

        resp.raise_for_status()
        ctype = (resp.headers.get("Content-Type") or "").lower()
        if "application/json" not in ctype:
            raise DataminalTermsViolationError(
                f"Expected application/json from Dataminal API, received '{ctype}'. HTML responses are strictly rejected."
            )
        return resp.json()

    def fetch_candidates(
        self,
        election_year: int,
        category: str | None = None,
        max_pages: int | None = None,
    ) -> list[dict[str, Any]]:
        results: list[dict[str, Any]] = []
        limit_pages = max_pages or self.config.max_pages
        for page in range(1, limit_pages + 1):
            params: dict[str, Any] = {"year": election_year, "page": page}
            if category:
                params["category"] = category
            payload = self.get_json("/candidates", params=params)
            items = payload.get("data") or payload.get("results") or []
            if not isinstance(items, list) or not items:
                break
            results.extend(items)
            if not payload.get("next_page") and not payload.get("has_more"):
                break
        return results

    def export_for_public_sync(self, records: list[dict[str, Any]]) -> list[dict[str, Any]]:
        """
        Gated strictly behind DATAMINAL_PUBLIC_SYNC_ENABLED=true (written redistribution agreement).
        Never includes educational_qualifications (must come from primary INEC Form EC9 / final lists).
        """
        if not self.config.public_sync_enabled:
            raise DataminalLicensingGateError(
                "DATAMINAL_PUBLIC_SYNC_ENABLED is false. Public redistribution requires a written licensing agreement with Dataminal. Use reconcile_against_inec_csv() for internal QA only."
            )
        return [
            {
                "candidate_name": r.get("full_name") or r.get("candidate_name"),
                "party_acronym": (r.get("party_acronym") or "").upper(),
                "election_year": r.get("election_year"),
                "state": normalize_state(r.get("state")),
                "gender": normalize_gender(r.get("gender")),
                "age": r.get("age"),
                "source_authority": "Dataminal API (Licensed Secondary Reference)",
            }
            for r in records
        ]


def reconcile_against_inec_csv(
    dataminal_records: list[dict[str, Any]],
    inec_csv_path: Path,
) -> dict[str, Any]:
    """
    Internal QA cross-verification comparing Dataminal JSON API records against
    VoteTrace's primary INEC candidate_records.csv without mutating primary data.
    """
    primary_rows: list[dict[str, str]] = []
    with inec_csv_path.open("r", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            primary_rows.append(row)

    primary_index: dict[tuple[str, str, frozenset[str]], dict[str, str]] = {}
    primary_by_name_state: dict[tuple[str, frozenset[str]], list[dict[str, str]]] = {}

    for r in primary_rows:
        st = normalize_state(r.get("state"))
        party = (r.get("party_acronym") or "").strip().upper()
        tokens = normalize_name_tokens(r.get("candidate_name_as_published"))
        if not tokens:
            continue
        primary_index[(st, party, tokens)] = r
        primary_by_name_state.setdefault((st, tokens), []).append(r)

    matched_count = 0
    missing_in_primary_inec: list[dict[str, Any]] = []
    party_acronym_mismatches: list[dict[str, Any]] = []
    particulars_divergences: list[dict[str, Any]] = []

    for dm in dataminal_records:
        st = normalize_state(dm.get("state"))
        party = (dm.get("party_acronym") or "").strip().upper()
        tokens = normalize_name_tokens(dm.get("full_name") or dm.get("candidate_name"))
        if not tokens:
            continue

        exact = primary_index.get((st, party, tokens))
        if exact:
            matched_count += 1
            dm_gender = normalize_gender(dm.get("gender"))
            pr_gender = normalize_gender(exact.get("gender_as_published"))
            if dm_gender and pr_gender and dm_gender != pr_gender:
                particulars_divergences.append(
                    {
                        "candidate": dm.get("full_name") or dm.get("candidate_name"),
                        "state": st,
                        "party": party,
                        "field": "gender",
                        "dataminal": dm_gender,
                        "primary_inec": pr_gender,
                    }
                )
            continue

        same_person = primary_by_name_state.get((st, tokens))
        if same_person:
            party_acronym_mismatches.append(
                {
                    "candidate": dm.get("full_name") or dm.get("candidate_name"),
                    "state": st,
                    "dataminal_party": party,
                    "primary_inec_parties": sorted(
                        {(x.get("party_acronym") or "").upper() for x in same_person}
                    ),
                }
            )
        else:
            missing_in_primary_inec.append(
                {
                    "candidate": dm.get("full_name") or dm.get("candidate_name"),
                    "state": st,
                    "party": party,
                    "election_year": dm.get("election_year"),
                }
            )

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "mode": "INTERNAL_QA_RECONCILIATION_ONLY",
        "primary_inec_rows": len(primary_rows),
        "dataminal_rows_checked": len(dataminal_records),
        "matched_count": matched_count,
        "missing_in_primary_inec": missing_in_primary_inec,
        "party_acronym_mismatches": party_acronym_mismatches,
        "particulars_divergences": particulars_divergences,
    }


def main() -> None:
    parser = argparse.ArgumentParser(
        description="VoteTrace Nigeria Authorized Dataminal JSON API QA Client"
    )
    parser.add_argument("--year", type=int, default=2027)
    parser.add_argument(
        "--inec-csv",
        type=Path,
        default=Path("data/inec_output/candidate_records.csv"),
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=Path("data/dataminal_qa_report.json"),
    )
    args = parser.parse_args()

    cfg = DataminalConfig.from_env()
    client = DataminalClient(cfg)
    dm_records = client.fetch_candidates(election_year=args.year)
    report = reconcile_against_inec_csv(dm_records, args.inec_csv)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps({k: v for k, v in report.items() if not isinstance(v, list)}, indent=2))


if __name__ == "__main__":
    main()
