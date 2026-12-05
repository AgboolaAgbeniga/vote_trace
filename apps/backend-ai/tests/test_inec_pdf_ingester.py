"""Unit tests for the hardened official INEC PDF & CSV candidate/party ingester."""
from pathlib import Path
from app.ingestion.inec_pdf_ingester import (
    extract_csv_template,
    extract_tables_from_pages,
    normalize_party_acronym,
    parse_party_cards_html,
)


def _sample_meta() -> dict:
    return {
        "source_url": "https://www.inecnigeria.org/press/sample.pdf",
        "file_name": "sample_2027_senatorial.pdf",
        "sha256": "a" * 64,
        "retrieved_at": "2026-12-05T12:00:00+00:00",
    }


def test_continuation_page_inherits_headers_without_dropping_rows():
    page1_table = [
        ["S/N", "STATE", "CONSTITUENCY", "PARTY", "NAME OF CANDIDATE", "GENDER", "AGE", "QUALIFICATIONS"],
        ["1", "LAGOS", "LAGOS CENTRAL", "APC", "ADEBAYO TUNDE", "M", "52", "B.SC"],
    ]
    # Page 2 has NO header row (common in multi-page INEC PDFs)
    page2_table = [
        ["2", "LAGOS", "LAGOS CENTRAL", "LP", "CHINEDU OKAFOR", "", "", ""],
    ]
    records, review = extract_tables_from_pages(
        pages_tables=[
            (1, "page 1 text", [page1_table]),
            (2, "page 2 text", [page2_table]),
        ],
        meta=_sample_meta(),
        election_year=2027,
        category="SENATORIAL",
    )

    assert len(records) == 2
    assert records[0]["candidate_name_as_published"] == "ADEBAYO TUNDE"
    assert records[0]["gender_as_published"] == "MALE"
    assert records[0]["age_as_published"] == 52
    # Page 2 row inherited headers and preserved NULL for missing fields (zero fabrication)
    assert records[1]["candidate_name_as_published"] == "CHINEDU OKAFOR"
    assert records[1]["party_acronym"] == "LP"
    assert records[1]["gender_as_published"] is None
    assert records[1]["age_as_published"] is None
    assert records[1]["qualifications_as_published"] is None
    assert len(review) == 0


def test_scanned_page_with_no_text_layer_is_flagged_for_manual_csv():
    records, review = extract_tables_from_pages(
        pages_tables=[(1, "", [])],
        meta=_sample_meta(),
        election_year=2027,
        category="PRESIDENTIAL",
    )
    assert records == []
    assert len(review) == 1
    assert review[0]["reason"] == "NO_TEXT_LAYER"


def test_uncertain_rows_are_flagged_not_guessed():
    table = [
        ["S/N", "PARTY", "NAME OF CANDIDATE", "GENDER", "AGE"],
        ["1", "", "AMINA BELLO", "UNKNOWN", "12"],
    ]
    records, review = extract_tables_from_pages(
        pages_tables=[(1, "text", [table])],
        meta=_sample_meta(),
        election_year=2027,
        category="PRESIDENTIAL",
    )
    assert len(records) == 1
    assert records[0]["review_status"] == "needs_review"
    assert "missing_party" in records[0]["review_flags"]
    assert "age_out_of_expected_range" in records[0]["review_flags"]
    assert "gender_unrecognised" in records[0]["review_flags"]
    assert len(review) == 1


def test_party_card_parser_handles_new_parties_without_hardcoded_whitelist():
    html = """
    <html><body>
      <a href="/parties/apc">APC All Progressives Congress</a>
      <a href="/parties/new-party-2027">NFP New Future Party</a>
      <a href="/parties/documents">Party Documents</a>
    </body></html>
    """
    parties, review = parse_party_cards_html(html, "https://www.inecnigeria.org/parties")
    assert len(review) == 0
    acronyms = {p["party_acronym"] for p in parties}
    assert "APC" in acronyms
    assert "NFP" in acronyms  # Would have been skipped by a hardcoded whitelist


def test_csv_template_loader_reads_manual_scanned_entries(tmp_path: Path):
    csv_file = tmp_path / "scanned_page_1.csv"
    csv_file.write_text(
        "S/N,STATE,CONSTITUENCY,PARTY,NAME OF CANDIDATE,GENDER,AGE\n"
        "1,OGUN,OGUN CENTRAL,P.D.P,OLUSEGUN ADEYEMI,F,45\n",
        encoding="utf-8",
    )
    records, review = extract_csv_template(csv_file, _sample_meta(), 2027, "SENATORIAL")
    assert len(records) == 1
    assert len(review) == 0
    assert records[0]["party_acronym"] == "PDP"
    assert records[0]["gender_as_published"] == "FEMALE"
    assert records[0]["extraction_method"] == "manual_csv_template"
    assert normalize_party_acronym("A.P.G.A") == "APGA"


def test_paired_ticket_strips_inec_watermark_and_preserves_multiword_state():
    table = [
        ["SN", "STATE", "POSITION", "NAME OF CANDIDATE", "PARTY", "AGE", "GENDER", "QUALIFICATION(S)"],
        [
            "1",
            "AKWA\nIBOM\nAKWA\nIBOM",
            "Governorship\nDeputy-\nGovernorship",
            "N\nABUBAKAR ATIKU\nAMAECHI CHIBUIKE ROTIMI",
            "ADC",
            "79\n60",
            "M\nM",
            "DIPLOMA\nB.A",
        ],
    ]
    records, review = extract_tables_from_pages(
        pages_tables=[(1, "text", [table])],
        meta=_sample_meta(),
        election_year=2027,
        category="GOVERNORSHIP",
    )
    assert len(records) == 1
    assert len(review) == 0
    assert records[0]["state"] == "AKWA IBOM"
    assert records[0]["candidate_name_as_published"] == "ABUBAKAR ATIKU"
    assert records[0]["running_mate_name_as_published"] == "AMAECHI CHIBUIKE ROTIMI"
    assert records[0]["age_as_published"] == 79
    assert records[0]["running_mate_age_as_published"] == 60

