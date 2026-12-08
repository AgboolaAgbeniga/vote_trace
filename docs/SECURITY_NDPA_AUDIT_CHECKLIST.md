# VoteTrace Nigeria: Security, NDPA 2023 & Evidence Act Section 84 Audit Readiness Dossier

> **Purpose:** Pre-pilot engineering and legal readiness checklist for independent AppSec penetration testers, civil-society auditors, and Nigerian legal counsel.

---

## 1. Cryptographic Integrity & Immutability Controls

| Control | Implementation | Verification |
| :--- | :--- | :--- |
| **Append-Only Hash-Chained Audit Ledger** | `public.audit_events` + `trg_audit_events_chain` + `trg_audit_events_immutable` (`0002_hardening.sql`) | `SELECT public.verify_audit_events_chain(10000);` |
| **RFC 6962 Merkle Checkpoints** | `public.integrity_checkpoints` (`0007_phase8_merkle_and_security.sql`) + `packages/shared/src/merkle-integrity.ts` (`0x00` leaf / `0x01` internal domain separation) | `/integrity` offline browser verifier + `phase8-security-integrity.test.mjs` |
| **RFC 3161 Trusted Timestamping** | ASN.1 DER `TimeStampReq` v1 (SHA-256 OID `2.16.840.1.101.3.4.2.1`, `certReq = TRUE`) posted to `RFC3161_TSA_URL` | `integrity_checkpoints.rfc3161_tst_base64` |
| **WORM Evidence Preservation** | `guard_result_documents` & `guard_result_submissions` block deletes and metadata edits; takedowns use `public_access_state` (`PUBLIC`, `RESTRICTED`, `TAKEN_DOWN`) | `PATCH /api/v1/admin/documents/[id]/access` + preview gating |
| **Official & Discrepancy Immutability** | `trg_official_inec_immutable`, `trg_collation_records_immutable`, `guard_discrepancy_reports()` (append-only `investigation_history`) | `0006_phase6_reconciliation.sql` |

---

## 2. Nigeria Data Protection Act (NDPA 2023) Privacy & Retention Matrix

- **Zero Public PII:** `public_submissions`, `/api/v1/results/*`, `/api/v1/discrepancies/*`, `/api/v1/assistant/query`, and `/integrity` never expose `user_id`, email, phone number, raw GPS coordinates, IP addresses, or device hashes.
- **Role-Locked Purge RPCs:** `purge_expired_private_location()` (90-day post-election purge of `private_security.submission_location` respecting active `legal_holds`) and `purge_stale_drafts()` (30-day draft purge) are locked to `service_role` with `SECURITY DEFINER SET search_path = public` (`0007`).
- **Legal Holds Governance:** `GET/POST /api/v1/admin/legal-holds` and `POST /api/v1/admin/legal-holds/[id]/release` require `AUDITOR` or `ADMIN` role, minimum 20-character rationale, and write hash-chained `audit_events`.
- **HTTP Transport & Browser Headers (`apps/web/next.config.ts`):** `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and scoped `Permissions-Policy`.

---

## 3. WCAG AA Accessibility & 5-Language Localization Checklist

- **Color Contrast:** `#131313` dark canvas with `#FFFFFF` primary text (`18.4:1`), `#2ED47A` / `#008751` Nigerian green accents, and icon + text status pills (`StatusPill`) ensuring no status relies solely on color.
- **Localization:** Full civic navigation, neutrality notices, and integrity headings translated across English (`en`), Hausa (`ha`), Yoruba (`yo`), Igbo (`ig`), and Nigerian Pidgin (`pcm`) in `packages/shared/src/i18n.ts` with keyboard-accessible switcher.
- **Numeric Readability:** All vote tallies, signed deltas, and coverage percentages enforce `tabular-nums`.

---

## 4. Evidence Act 2011 (Section 84) Certificate Template (For Legal Counsel Review)

```text
CERTIFICATE OF COMPLIANCE PURSUANT TO SECTION 84(4) OF THE EVIDENCE ACT, 2011 (AS AMENDED)

1. System Identification: VoteTrace Nigeria Civic Evidence Platform (PostgreSQL 16 + WORM Object Storage).
2. Document / Bundle Reference: [VTN-2027-XX-XXXXXXXX / PU Code XX-XX-XX-XXX]
3. Cryptographic Digest (SHA-256): [64-character hex digest]
4. Merkle Checkpoint Reference: [CHK-2027-XXXXXXXX] | Merkle Root: [64-character hex root]
5. RFC 3161 Timestamp Status: [ANCHORED / LOCAL_CHECKPOINT_ONLY]
6. Operational Integrity Statement:
   (a) The evidence bundle was produced by VoteTrace Nigeria during regular civic reporting operations;
   (b) Throughout the relevant period, the platform operated properly with append-only hash-chained
       audit logging (verify_audit_events_chain = VALID) and WORM immutability triggers enabled;
   (c) Independent offline verification of the bundle SHA-256 manifest and RFC 6962 Merkle inclusion
       proof confirms that the record has not been altered since receipt.

Signed: ___________________________   Role: Authorized Technical Custodian
Date:   ___________________________   Reviewed by Counsel: ___________________________
```


---

## 6. Institutional Partner API, Multi-Tenant RLS & Non-Partisan Threat Model (Migration `0009`)

Added for external AppSec pentest scope and NDPA 2023 / Evidence Act s.84 legal review:

- **Multi-Tenant Isolation (RLS Matrix):**
  - `partner_organizations`: Public read strictly limited to `status = 'ACCREDITED' AND is_publicly_listed = true` (opt-in default `false`). Active members read only their own organization; `ADMIN`/`AUDITOR` read all.
  - `partner_memberships`, `partner_invitations`, `partner_api_keys`: Tenant-scoped RLS so Organization A can never enumerate or access Organization B's delegates, invites, or API keys.
  - `partner_shared_reports`: Immutable `BEFORE UPDATE OR DELETE` trigger (`trg_partner_shared_reports_immutable`) prevents altering `report_code`, `snapshot_payload`, `snapshot_sha256`, or `checkpoint_code`.
- **Conflict-of-Interest Firewall:**
  - Dual PostgreSQL triggers (`trg_guard_reviewer_non_partisan_on_users` and `trg_guard_reviewer_non_partisan_on_membership`) hard-block any active `POLITICAL_PARTY` delegate from holding `INDEPENDENT_REVIEWER` or `AUDITOR` adjudication roles.
- **API Key & Export Security:**
  - `vtn_live_*` bearer keys are displayed once at creation and stored strictly as `SHA-256` digests (`key_hash`), with per-key scopes, sliding-window rate limits (`X-RateLimit-*`), instant organization/key kill-switch revocation in `/admin`, zero reporter PII in all JSON/JSONL/CSV feeds, and CSV formula-injection neutralization (`escapeCsvCell`).
- **Strictly Non-AI Verification Policy (Decision #16):**
  - Confirmed strictly non-AI (blind human double-entry + deterministic R1-R10 rules + SHA-256/Merkle/RFC 3161 proofs), eliminating black-box OCR or generative AI hallucination risks in Nigerian election tribunal proceedings.
