# Governance & Non-Partisan Civic Charter

VoteTrace Nigeria exists to give citizens, civil society observers, journalists, researchers, and political parties transparent, cryptographically verifiable electoral documentation infrastructure. Trust in electoral data depends on transparent engineering and strict neutrality.

---

## 1. Non-Partisan Civic Charter (Immutable Principles)

1. **Never Declares or Projects Winners:** VoteTrace Nigeria never declares, predicts, or calls election winners from citizen submissions or partial tally coverage.
2. **Preserves Original Citizen Numbers:** Blind reviewer transcriptions are stored separately and never overwrite the vote figures originally reported by a citizen at the polling unit.
3. **Never Deletes Conflicting or Minority Reports:** Differing witness counts at the same polling unit are preserved in distinct evidence clusters for public and legal inspection.
4. **Strict Equal Access Across All 22 Parties:** Partner portals, API feeds, and polling-unit reports operate identically for every officially registered INEC political party without preferential access or visibility throttling.
5. **Independent of Electoral Management Bodies & Campaigns:** VoteTrace Nigeria is independent of INEC, all political parties, and all campaign organizations.

---

## 2. Strictly Zero-AI & Deterministic Verification

* VoteTrace Nigeria uses **zero generative AI** in result extraction, citizen verification, discrepancy detection, or public chat responses.
* Every cryptographic digest (`SHA-256`), perceptual duplicate hash (`DCT pHash`), Merkle inclusion proof (`RFC 6962`), trusted timestamp (`RFC 3161`), and INEC reconciliation comparison (`reconciliation-engine.ts`) runs deterministically so any external auditor can reproduce exact outputs offline.

---

## 3. Conflict-of-Interest Separation Rules

* **Database-Enforced Role Boundaries:** Accredited partner organizations tagged `POLITICAL_PARTY` are blocked by PostgreSQL triggers and RBAC checks (`0009_governance_and_partners.sql`) from holding platform moderation, audit-approval, or privileged reviewer permissions.
* **Four-Eyes Governance Controls:** Sensitive administrative and compliance actions (role promotions, legal holds, and circuit-breaker changes) enforce multi-actor review and Last-Admin lockout safeguards (`0010_super_admin_suite.sql`).
* **Financial & Code Transparency:** Contributors and maintainers must disclose any financial or formal advisory relationship with political campaigns or candidates when contributing to verification or governance logic.

---

## 4. Maintainer Roles & Technical Decision-Making

1. **Lead Maintainer & Architect:** Responsible for release stewardship, infrastructure security, non-partisan charter enforcement, and final merge sign-off on critical security or database migrations.
2. **Core Technical Maintainers (Earned via Sustained Contributions):** Contributors with demonstrated engineering stewardship across TypeScript verification libraries, PostgreSQL migrations, accessibility, or 5-language localization may be invited to maintainer status by consensus of active maintainers.
3. **Security & Privacy Auditors:** Independent external reviewers evaluating cryptographic proofs, RLS access isolation, and NDPA compliance (`docs/SECURITY_NDPA_AUDIT_CHECKLIST.md`).
4. **Decision Consensus:** Architectural changes, public schema changes, and verification rule updates require open Pull Request review, passing `pnpm typecheck` and `pnpm test`, and explicit non-partisan compliance check.

---

## 5. Nigeria Data Protection Act (NDPA 2023) Privacy & Retention Policy

* **Zero-PII Public Exports:** Public dashboards, `/api/v1` feeds, and Evidence Act Section 84 bundles never publish citizen emails, phone numbers, or identity fields.
* **Metadata Stripping:** Uploaded Form EC8A images strip EXIF camera/device metadata before public derivative generation.
* **90-Day Encrypted GPS Retention Cap:** Encrypted geolocation signals auto-purge on schedule after 90 days unless placed under an explicit Admin/Auditor **Legal Hold** for electoral tribunal preservation.
* **30-Day Account Deletion & Anonymization SLA:** Account deletion and anonymization workflows preserve ledger integrity while severing user-identifying credentials (`docs/SECURITY_NDPA_AUDIT_CHECKLIST.md`).

---

## 6. Charter Amendments

Changes to this Governance Charter must be proposed via a public Pull Request with clear rationale, reviewed against VoteTrace Nigeria's non-partisan and zero-AI commitments, and recorded cleanly in git history.
