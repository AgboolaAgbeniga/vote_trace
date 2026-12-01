from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.ingestion.inec_ingester import (
    OFFICIAL_NIGERIA_STATES,
    OFFICIAL_POLITICAL_PARTIES,
    CandidacyRecord,
    apply_candidacy_substitution,
    build_seed_dataset,
    normalize_pu_code,
    validate_national_totals,
)


def test_normalize_pu_code():
    assert normalize_pu_code("24/08/05/012") == "24-08-05-012"
    assert normalize_pu_code(" 37.06.02.014 ") == "37-06-02-014"
    assert normalize_pu_code("19_21_03_008") == "19-21-03-008"


def test_official_inec_national_totals():
    totals = validate_national_totals(OFFICIAL_NIGERIA_STATES)
    assert totals["totalStatesAndFct"] == 37
    assert totals["totalLocalGovernments"] == 774
    assert totals["totalWards"] == 8809
    assert totals["totalPollingUnits"] == 176846
    assert len(OFFICIAL_POLITICAL_PARTIES) == 18


def test_non_destructive_candidacy_versioning():
    v1 = CandidacyRecord(
        id="cy-1",
        electionId="elec-1",
        politicalPartyId=11,
        candidateId="cand-old",
        positionTitle="Governor",
        versionNumber=1,
        isCurrent=True,
        candidacyStatus="PUBLISHED",
        sourceDocumentUrl="https://inecnigeria.org/list-v1",
        publicationDate="2026-09-01",
    )
    records = apply_candidacy_substitution(
        [v1],
        new_candidacy_id="cy-2",
        election_id="elec-1",
        political_party_id=11,
        new_candidate_id="cand-new",
        new_running_mate_id=None,
        new_status="SUBSTITUTED",
        source_document_url="https://inecnigeria.org/list-v2",
        publication_date="2026-10-01",
        change_reason="Voluntary withdrawal under Electoral Act s.31",
    )
    assert len(records) == 2
    old_rec = next(r for r in records if r.id == "cy-1")
    new_rec = next(r for r in records if r.id == "cy-2")
    assert old_rec.isCurrent is False
    assert old_rec.supersededById == "cy-2"
    assert old_rec.candidateId == "cand-old"
    assert new_rec.isCurrent is True
    assert new_rec.versionNumber == 2
    assert new_rec.candidacyStatus == "SUBSTITUTED"


def test_seed_dataset_integrity():
    data = build_seed_dataset()
    state_ids = {s["id"] for s in data["states"]}
    lga_ids = {l["id"] for l in data["localGovernments"]}
    ward_ids = {w["id"] for w in data["wards"]}
    for pu in data["pollingUnits"]:
        assert pu["stateId"] in state_ids
        assert pu["localGovernmentId"] in lga_ids
        assert pu["wardId"] in ward_ids
