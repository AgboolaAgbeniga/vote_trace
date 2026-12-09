# Security Policy

VoteTrace Nigeria treats cryptographic evidence integrity, citizen monitor safety, and Nigeria Data Protection Act (NDPA 2023) compliance as core system requirements.

---

## 1. Supported Scope

This policy covers security and privacy vulnerabilities affecting:

* Production web application and REST APIs (`https://votetrace.ng`, `https://api.votetrace.ng`)
* Cryptographic integrity, Merkle tree, RFC 3161 timestamp, and offline verification libraries (`packages/shared/src/merkle-integrity.ts`, `reconciliation-engine.ts`)
* PostgreSQL Row-Level Security (RLS) policies, immutability triggers, and audit chain integrity (`packages/db/migrations/`)
* EXIF stripping, zero-PII export guarantees, and Legal Hold access controls (`apps/web/src/lib/`)

---

## 2. How to Report a Vulnerability (Private Channel Only)

**Please DO NOT open a public GitHub Issue for any unpatched security or privacy vulnerability.**

Report vulnerabilities privately via email:

* **Security Contact:** `admin@votetrace.ng`
* **Recommended Subject Line:** `[SECURITY] Brief Summary (Component / Endpoint)`

Please include:
1. A clear description of the vulnerability and potential security or citizen-privacy impact.
2. Step-by-step reproduction instructions or a minimal proof of concept.
3. Affected routes, files, or commit SHA (if known).

---

## 3. Response Commitments & Disclosure Timeline

* **Initial Acknowledgement:** Within **48 hours** of report receipt.
* **Initial Triage & Severity Assessment:** Within **7 days**.
* **Remediation & Coordinated Disclosure:** Critical authentication, RLS bypass, PII leak, or evidence-integrity bugs are prioritized immediately; coordinated public disclosure is agreed with the reporter once fixes are deployed to production.

---

## 4. Good-Faith Safe Harbor

We support good-faith security research and will not pursue legal action against researchers who:

* Test strictly on publicly documented endpoints or local development clones without disrupting production availability for citizens.
* Avoid brute-force credential stuffing, volumetric DDoS testing against live `votetrace.ng` servers, or accessing/exfiltrating real citizen or partner data beyond minimal proof-of-concept verification.
* Report discovered vulnerabilities privately to `admin@votetrace.ng` and allow reasonable time for remediation before public disclosure.

---

## 5. Additional Security Documentation

* Pre-pilot Security, AppSec & NDPA Legal Audit Checklist: [docs/SECURITY_NDPA_AUDIT_CHECKLIST.md](docs/SECURITY_NDPA_AUDIT_CHECKLIST.md)
* Election-Day Operational & Incident Response Runbook: [docs/OPERATIONAL_RUNBOOK_2027.md](docs/OPERATIONAL_RUNBOOK_2027.md)
