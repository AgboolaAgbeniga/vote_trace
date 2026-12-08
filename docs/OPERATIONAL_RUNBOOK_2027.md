# VoteTrace Nigeria: 2027 Election-Day Operational Runbook & CSO Reviewer Manual

> **Audience:** Independent CSO Reviewers, Auditors, System Administrators, and Election-Day Command Centre Operators.
> **Core Mandate:** Preserve every citizen Form EC8A record immutably, keep citizen reports strictly separate from official INEC results, and never project or declare election winners.

---

## 1. Independent CSO Reviewer Training & Blind Transcription Protocol

1. **Role Assignment:** Grant reviewer/auditor access only via `pnpm.cmd db:grant-role --email <user@org.ng> --role INDEPENDENT_REVIEWER` (or `AUDITOR` / `ADMIN`).
2. **Strict Blindness on `TRANSCRIBE` Tasks (`/review`):**
   - Transcribers see only the EXIF-stripped WebP derivative of the uploaded Form EC8A sheet. Citizen manual figures and prior transcriptions are withheld by the API.
   - Enter exact figures visible on the sheet. If handwritten words disagree with numeric figures on the sheet, check the `wordsFiguresAgree = false` flag without altering either figure.
   - If the sheet is illegible or not a result sheet, select `ILLEGIBLE` or `NOT_A_RESULT_SHEET`.
3. **Anti-Self-Review Enforcement:** Both API logic and PostgreSQL triggers (`guard_no_self_review`, `guard_no_self_transcription`) block any user from transcribing or adjudicating their own submission.
4. **Adjudication Ethics (`ADJUDICATE` Tab):**
   - Review deterministic flags (`R1`-`R10`), competing citizen clusters, and blind transcriptions.
   - Never delete minority or conflicting submissions; every decision requires a strictly neutral, factual rationale of at least 20 characters.

---

## 2. Discrepancy Investigation & Legal Hold Escalation SOP

1. **Discrepancy Lifecycle (`/discrepancies/[id]`):**
   - `OPEN_FOR_REVIEW`: Automatically created when corroborated citizen evidence or verified double-entry figures differ from official INEC `EC8A` or when `EC8B`-`EC8E` collation arithmetic fails.
   - `UNDER_INVESTIGATION`: Assigned reviewer/auditor is inspecting source documents, SHA-256 digests, and any amended official INEC `document_version`.
   - `EXPLAINED`: Numerical difference is factually accounted for (e.g., official amended `v2` publication or documented sheet transcription correction).
   - `ESCALATED`: Material unresolved discrepancy flagged for election observers, legal teams, and Evidence Package download (`?format=evidence_bundle`).
   - `CLOSED`: Investigation formally concluded; all numerical snapshots and `investigation_history` entries remain permanently immutable.
2. **Placing & Releasing Legal Holds (`/integrity` or `/api/v1/admin/legal-holds`):**
   - When a tribunal petition or formal investigation covers a `SUBMISSION`, `POLLING_UNIT`, or `ELECTION`, place a Legal Hold citing the court/petition reference. Active holds automatically block the 90-day `purge_expired_private_location()` job for covered records.
3. **WORM-Safe Takedowns (`PATCH /api/v1/admin/documents/[id]/access`):**
   - Never attempt to delete confirmed WORM documents. Set `public_access_state = 'TAKEN_DOWN'` (or `'RESTRICTED'`) with a >=20-character legal rationale; public preview URLs are immediately suppressed while SHA-256 provenance remains auditable.

---

## 3. Election-Day Command Centre (`/ops`) Incident Playbook

| Alert Code | Severity | SLA | Immediate Operator Action |
| :--- | :--- | :--- | :--- |
| `DB_UNREACHABLE` | CRITICAL | 5 min | Verify OVHcloud VPS-2 / Dokploy Supabase container health; citizens continue capturing in IndexedDB offline outbox. |
| `AUDIT_CHAIN_BROKEN` | CRITICAL | 5 min | Run `SELECT public.verify_audit_events_chain(10000);`, preserve off-account checkpoint backup, and escalate to Lead Security Auditor. |
| `STUCK_SUBMISSIONS` / `EXPIRED_REVIEWER_CLAIMS` | ELEVATED / CRITICAL | 15 min | Click **Run Sweeper & Maintenance** on `/ops` (`POST /api/v1/ops/sweep`) to release expired 15-minute claim locks and re-trigger post-confirm processing. |
| `PRIORITY1_ADJUDICATION_BACKLOG` | ELEVATED / CRITICAL | 15 min | Activate standby CSO reviewers (`INDEPENDENT_REVIEWER`) focused on the `Adjudicate` tab in `/review`. |
| `STALE_MERKLE_CHECKPOINT` | ELEVATED | 30 min | Trigger **Anchor Merkle Checkpoint Now** on `/integrity` or `/ops` and confirm `RFC 3161` status. |

---

## 4. Pre-2027 Statutory INEC Register & Section 32 Final List Sync

1. Run read-only readiness verification: `pnpm.cmd db:verify-readiness` (must verify `37` States, `774` LGAs, `8,809` Wards, `176,846` PUs, `22` Parties, and zero sample records).
2. Apply any pending schema migrations safely without re-seeding sample rows: `pnpm.cmd db:migrate`.
3. Extract updated INEC Section 32 candidate PDFs using `apps/backend-ai/app/ingestion/inec_pdf_ingester.py`, import non-destructively with `pnpm.cmd db:import-candidates`, and run lossless paired-ticket deduplication (`pnpm.cmd db:dedupe-tickets`).
4. Run the full pre-flight gate before opening Election-Day reporting:
   - `pnpm.cmd typecheck`
   - `pnpm.cmd test`
   - `pnpm.cmd test:chaos`
   - `pnpm.cmd test:pilot`
   - `pnpm.cmd build`


---

## 6. International Observer, CSO & Political Party Onboarding SOP (2027)

1. **Accreditation & Equal-Access Parity:**
   - Organizations submit requests via `/partners` or are accredited directly by a Platform `ADMIN` in `/admin` -> **Partner Orgs**.
   - Every accredited organization (International Observer Mission, Domestic CSO, Accredited Media, Academic Research, or Political Party) receives identical read-only zero-PII data feeds at identical timestamps.
   - Organizations remain private by default (`is_publicly_listed = false`) unless they explicitly opt in to public directory listing.
2. **Delegation Onboarding & Emergency Kill-Switch:**
   - Platform `ADMIN` issues a single-use 7-day `ORG_ADMIN` invite link (`/partners/invite/[token]`, stored as SHA-256 hash only).
   - `ORG_ADMIN` invites delegation analysts/coordinators and manages scoped read-only `vtn_live_*` API keys inside `/partners`.
   - In the event of key leakage or policy breach, either `ORG_ADMIN` (`/partners`) or Platform `ADMIN` (`/admin` -> **API Keys & Audit**) revokes the key or suspends the organization immediately; every action is appended to the hash-chained `audit_events` ledger.
3. **Verifiable Situation-Room Briefings:**
   - Accredited delegations generate immutable snapshots (`/reports/[code]`) sealed with canonical `SHA-256` digests and pinned to the latest RFC 3161 Merkle checkpoint. Recipients verify integrity client-side in-browser or export print-ready PDFs/JSON/CSV.
4. **Official Party Logo & Ballot Asset Sync:**
   - Run `pnpm db:import-party-logos --apply` whenever INEC updates the official registered political party directory at `https://www.inecnigeria.org/parties` to refresh local `apps/web/public/parties/*.webp` assets and `public.political_parties.logo_url`.
