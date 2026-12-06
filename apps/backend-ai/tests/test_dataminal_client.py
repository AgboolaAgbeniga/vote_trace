"""Automated unit tests for the authorized Dataminal JSON API QA client (Item #15)."""
from __future__ import annotations

import csv
from pathlib import Path
from unittest.mock import MagicMock

import pytest

from app.ingestion.dataminal_client import (
    DataminalClient,
    DataminalConfig,
    DataminalLicensingGateError,
    DataminalTermsViolationError,
    reconcile_against_inec_csv,
    should_link_candidate_across_cycles,
)


def test_config_rejects_non_https_missing_key_and_html_urls() -> None:
    with pytest.raises(DataminalTermsViolationError):
        DataminalConfig(base_url="http://dataminal.com/api", api_key="secret").validate()

    with pytest.raises(DataminalTermsViolationError):
        DataminalConfig(
            base_url="https://dataminal.com/nigeria/elections/candidates",
            api_key="secret",
        ).validate()

    with pytest.raises(DataminalTermsViolationError):
        DataminalConfig(base_url="https://dataminal.com/api", api_key="").validate()


def test_client_rejects_html_scraping_response_and_enforces_licensing_gate() -> None:
    fake_session = MagicMock()
    html_resp = MagicMock()
    html_resp.status_code = 200
    html_resp.headers = {"Content-Type": "text/html; charset=utf-8"}
    html_resp.raise_for_status.return_value = None
    fake_session.get.return_value = html_resp

    cfg = DataminalConfig(
        base_url="https://dataminal.com/api",
        api_key="test-key",
        public_sync_enabled=False,
        min_interval_seconds=0.0,
    )
    client = DataminalClient(cfg, session=fake_session)

    with pytest.raises(DataminalTermsViolationError):
        client.get_json("/candidates")

    with pytest.raises(DataminalTermsViolationError):
        client.get_json("/nigeria/elections/candidates")

    with pytest.raises(DataminalLicensingGateError):
        client.export_for_public_sync([{"full_name": "Tinubu Bola Ahmed"}])


def test_four_factor_cross_cycle_candidate_identity_linker() -> None:
    rec_2023 = {
        "full_name": "BOLA AHMED TINUBU",
        "gender": "M",
        "age": 70,
        "election_year": 2023,
        "state": "NIGERIA",
    }
    rec_2027_exact = {
        "full_name": "TINUBU BOLA AHMED",
        "gender": "MALE",
        "age": 74,
        "election_year": 2027,
        "state": "FEDERAL",
    }
    rec_2027_birthday_offset = {
        "full_name": "TINUBU BOLA AHMED",
        "gender": "MALE",
        "age": 73,
        "election_year": 2027,
        "state": "NIGERIA",
    }
    rec_2027_namesake_son = {
        "full_name": "TINUBU BOLA AHMED",
        "gender": "MALE",
        "age": 42,
        "election_year": 2027,
        "state": "NIGERIA",
    }
    rec_2027_wrong_state = {
        "full_name": "TINUBU BOLA AHMED",
        "gender": "MALE",
        "age": 74,
        "election_year": 2027,
        "state": "LAGOS",
    }
    rec_2027_missing_age = {
        "full_name": "TINUBU BOLA AHMED",
        "gender": "MALE",
        "age": None,
        "election_year": 2027,
        "state": "NIGERIA",
    }

    assert should_link_candidate_across_cycles(rec_2023, rec_2027_exact) is True
    assert should_link_candidate_across_cycles(rec_2023, rec_2027_birthday_offset) is True
    assert should_link_candidate_across_cycles(rec_2023, rec_2027_namesake_son) is False
    assert should_link_candidate_across_cycles(rec_2023, rec_2027_wrong_state) is False
    assert should_link_candidate_across_cycles(rec_2023, rec_2027_missing_age) is False


def test_reconcile_against_inec_csv_flags_missing_and_party_mismatches(tmp_path: Path) -> None:
    csv_path = tmp_path / "candidate_records.csv"
    with csv_path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(
            f,
            fieldnames=[
                "state",
                "party_acronym",
                "candidate_name_as_published",
                "gender_as_published",
            ],
        )
        writer.writeheader()
        writer.writerow(
            {
                "state": "NIGERIA",
                "party_acronym": "APC",
                "candidate_name_as_published": "TINUBU BOLA AHMED",
                "gender_as_published": "MALE",
            }
        )
        writer.writerow(
            {
                "state": "LAGOS",
                "party_acronym": "LP",
                "candidate_name_as_published": "ADEWALE JOHNSON",
                "gender_as_published": "MALE",
            }
        )

    dataminal_rows = [
        {
            "full_name": "BOLA AHMED TINUBU",
            "state": "NIGERIA",
            "party_acronym": "APC",
            "gender": "MALE",
            "election_year": 2027,
        },
        {
            "full_name": "ADEWALE JOHNSON",
            "state": "LAGOS",
            "party_acronym": "LABOUR",
            "gender": "MALE",
            "election_year": 2027,
        },
        {
            "full_name": "NEW SUBSTITUTED CANDIDATE",
            "state": "KANO",
            "party_acronym": "NNPP",
            "gender": "FEMALE",
            "election_year": 2027,
        },
    ]

    report = reconcile_against_inec_csv(dataminal_rows, csv_path)
    assert report["mode"] == "INTERNAL_QA_RECONCILIATION_ONLY"
    assert report["matched_count"] == 1
    assert len(report["party_acronym_mismatches"]) == 1
    assert len(report["missing_in_primary_inec"]) == 1
