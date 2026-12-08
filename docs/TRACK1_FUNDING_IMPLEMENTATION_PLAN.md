# VoteTrace Nigeria: Track 1 Funding Implementation Plan (No NGO Required)

**Document Version:** 1.0
**Created:** December 8, 2026
**Scope:** Track 1 (Individual Founders, Independent Civic-Tech Builders, Unincorporated Teams, and Fiscal Hosting)
**Owner:** Agboola Agbeniga (`agboola@votetrace.ng`)
**Live Production Platform:** `https://votetrace.ng`

---

## 1. Executive Overview & Master Timeline Matrix

You do **not** need a Nigerian CAC Incorporated Trustees (NGO) registration or 2 years of audited financial statements to secure initial institutional funding, enterprise DDoS protection, or an international fiscal host. This plan sequences all **Track 1** opportunities by **deadline urgency** starting December 8, 2026.

> **URGENT DEADLINE ALERT (9 Days Remaining from December 8, 2026):**
> The **Mozilla Foundation 2027-2028 Fellowship (Track II: Independent Fellow, USD 125,000 total)** closes its mandatory Letter of Intent (LOI) window on **December 17, 2026 at 11:59 PM PT (December 18, 2026 at 8:59 AM WAT)**. It accepts individual applicants only (teams are not eligible) and explicitly prioritizes **Shared Security and Audit Infrastructure** and **Public Infrastructure**. Execute Phase 0 and Phase 1 immediately.

| Priority | Program / Workstream | Award / Benefit | Key Deadline | Eligibility & Core Requirement | Portal / Channel |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **P0** | **Repo & Production Prerequisites** | Unlocks Mozilla, OTF, OSC, and Project Galileo reviews | **Dec 9-10, 2026** | Run `pnpm db:migrate`, push `c474428` (UN SDG section), create GitHub Org, add OSI `LICENSE` + governance docs | Local workspace + GitHub + Dokploy |
| **P1** | **Mozilla Foundation Fellowship (Track II: Independent)** | **USD 125,000** (USD 100,000 stipend + USD 25,000 project budget, 12 months) | **Dec 17, 2026 (LOI)** (Submit Dec 16) | Individuals only; Full App invite Feb 16, 2027; Full App due Mar 12, 2027; Decision Apr 30, 2027; Start Jun 1, 2027 | `https://www.mozillafoundation.org/en/what-we-do/grantmaking/fellowship/2027-call-for-applications/` |
| **P2** | **Cloudflare Project Galileo** | **Free Enterprise WAF, DDoS Mitigation, Bot Defense & DNS** | **Rolling** (Submit Dec 11-12, 2026) | Independent public-interest and **election monitoring** domains facing heightened cyber risk on limited budgets | `https://www.cloudflare.com/galileo` |
| **P3** | **AfricTivistes / AHEAD Africa & CTIN Atlas** | **USD 15,000 to USD 50,000+** civic-tech cohorts + donor discovery | **Rolling** (Email Dec 11-13, 2026) | Youth/independent African civic-tech builders with live working platforms ahead of Nigeria 2027 | Brevo direct email (`info@africtivistes.org`, `info@ahead.africa`, `info@civictech.africa`) + portals |
| **P4** | **Open Technology Fund (OTF) Internet Freedom Fund** | **USD 50,000 to USD 200,000** (Target Ask: **USD 95,000** / 12 months) | **Rolling** (Submit Dec 14-20, 2026) | Individuals 18+ of any non-sanctioned nationality (Nigeria eligible); 6 to 8 week LOI/Concept Note review | `https://www.opentech.fund` |
| **P5** | **Open Source Collective (OSC)** | **US 501(c)(6) Fiscal Host** (10% host fee; receives global grants & sponsorships) | **Rolling** (Apply Dec 18-23, 2026) | Requires OSI-approved `LICENSE` + **GitHub Organization repo** (explicitly rejects personal GitHub accounts) | `https://opencollective.com/opensource` |
| **P6** | **Echoing Green Fellowship (2027 Cycle)** | **USD 100,000** unrestricted seed grant (18 months) + mentor network | **March 31, 2027** (First review intake) | Early-stage founders worldwide across nonprofit, for-profit, or hybrid models | `https://echoinggreen.org` (Talent Platform) |

### Strategic Fit Note: Acumen West Africa Excluded from Track 1
Verification of Acumen's current December 22, 2026 West Africa deadline shows the active cohort is **Acumen Green RISE**, which specifically funds green-economy and climate job-creation enterprises. To avoid wasting time on off-mandate applications ahead of the December 17 Mozilla deadline, Track 1 focuses your bandwidth strictly on high-fit programs (**Mozilla, Project Galileo, AfricTivistes/AHEAD Africa, CTIN, OTF, Open Source Collective, and Echoing Green**).

---

## 2. Verified Live Platform Assets & Proof Points (Use Across Every Application)

Use only these verified live facts from production (`https://votetrace.ng`) so every reviewer who checks your site sees exact consistency:

1. **Nationwide Official Electoral Coverage (Real INEC Data):**
   - **176,846** polling units across **8,809** Registration Areas/Wards, **774** Local Government Areas, and **36 States + FCT (37 total)**.
   - **22** officially registered INEC political parties (with verified official logos ingested from INEC).
   - **15,128** versioned 2027 election candidacies across all statutory categories.
2. **Cryptographic Integrity & Legal Readiness (Zero-AI Architecture):**
   - Strictly **zero-AI** deterministic verification (never uses generative AI to invent figures, transcribe results unverified, or project election winners).
   - Client-side **SHA-256** sealing before upload, hourly **RFC 6962 Merkle roots**, **FreeTSA RFC 3161** trusted timestamps, off-account **Cloudflare KV** public checkpoints, and downloadable offline verification bundles aligned with Nigeria's **Evidence Act Section 84** (`https://votetrace.ng/integrity`).
3. **NDPA 2023 Privacy-by-Design:**
   - Public exports contain **zero PII**, automatic image **EXIF metadata stripping**, **90-day encrypted GPS retention caps** (with formal Legal Hold preservation support), and strict non-partisan conflict-of-interest enforcement.
4. **True Linguistic Accessibility (5 Pure-Orthography Languages):**
   - Full UI and domain support in **English (`en`), Hausa (`ha`), Yorùbá (`yo`), Igbo (`ig`), and Nigerian Pidgin (`pcm`)**.
5. **UN Sustainable Development Goals (SDG) Alignment (`https://votetrace.ng/#sdg-alignment`):**
   - **SDG 16 (Primary Anchor):** Peace, Justice and Strong Institutions (Targets **16.1, 16.5, 16.6, 16.7, 16.10**).
   - **SDG 10:** Reduced Inequalities (Target **10.2**).
   - **SDG 17:** Partnerships for the Goals (Targets **17.16, 17.17**).
   - **SDG 9:** Industry, Innovation and Infrastructure (Target **9.c**).
   - **SDG 5:** Gender Equality (Target **5.5**).

---

## 3. Phase 0: Mandatory Repo & Production Prerequisites (December 9 to December 10, 2026)

Every reviewer at Mozilla, OTF, Cloudflare Project Galileo, and Open Source Collective will inspect `https://votetrace.ng` and your public GitHub repository before advancing your application. Complete every step in Phase 0 before submitting P1 through P5.

### Step 0.1: Deploy Pending Commits to Live Production
Your local `main` branch holds the live 5-language UN SDG Alignment section (`c474428`), Superpower `/admin` control suite (`e159431`), and multi-sender Brevo support (`7d7d6c9`).

1. Open your terminal in `c:\Users\emman\OneDrive\Documents\vote_trace`.
2. Apply pending database Migration `0010` on live OVHcloud Postgres:
   ```bash
   pnpm db:migrate
   ```
3. Push local `main` to trigger Dokploy automatic deployment:
   ```bash
   git push origin main
   ```
4. Verify live production pages return HTTP 200 and render cleanly with zero console errors:
   - `https://votetrace.ng` (Hero + live counts + Charter)
   - `https://votetrace.ng/#sdg-alignment` (All 5 UN SDGs rendered cleanly)
   - `https://votetrace.ng/partners` (Observer & Partner workspace + compact SDG block)
   - `https://votetrace.ng/integrity` (SHA-256 / Merkle offline verification panel)
   - `https://votetrace.ng/contact` (Intake portal connected to Brevo Inbox)

### Step 0.2: Create a GitHub Organization (Required by Open Source Collective)
Currently, your repository lives under a personal GitHub user account (`https://github.com/AgboolaAgbeniga/vote_trace`) and has **no `LICENSE` file**. **Open Source Collective explicitly rejects applications from personal repositories and repositories without an OSI-approved license.**

1. Sign in to GitHub and navigate to `Settings` -> `Organizations` -> `New organization` (Choose **Free**, `$0/month`).
2. Set the Organization name to `votetrace-ng` (or `votetrace-nigeria` if taken) and contact email to `admin@votetrace.ng`.
3. Select **My personal account** or **A business or institution** as appropriate; name the organization owner as yourself plus at least one trusted technical reviewer/advisor if available.
4. Decide your open-source scope before publishing to the new GitHub Organization:
   - **Option A (Full Platform Open Source, Recommended for Mozilla & OTF):** Mirror or transfer the complete `vote_trace` monorepo into `github.com/votetrace-ng/vote-trace` under **Apache-2.0**. Keeps all `.env*` secrets strictly excluded via `.gitignore` and Dokploy environment variables.
   - **Option B (Core Verifier Package Open Source):** Create a dedicated public repository `github.com/votetrace-ng/votetrace-verifier` under **Apache-2.0** containing the core cryptographic and electoral verification engine (`packages/shared`, offline bundle verifier spec, RFC 6962 Merkle proofs, FreeTSA RFC 3161 verifier, and NDPA schema docs), while keeping operational infrastructure configs private.

### Step 0.3: Add Mandatory Open-Source Governance Files & Audit Secrets
Before sending any Phase 1 to Phase 5 links, ensure your public repository root contains these 5 standard files (zero em-dashes):

1. **`LICENSE`:** OSI-approved **Apache License 2.0** (recommended over MIT for OTF and Mozilla because Apache-2.0 includes an explicit patent grant and contributor license terms) or **MIT**.
2. **`README.md`:** Architecture overview, live links (`https://votetrace.ng`), UN SDG 16/10/17/9/5 alignment, local setup instructions (`pnpm install`, `pnpm typecheck`, `pnpm test`), security disclosure contact (`admin@votetrace.ng`), and strict non-partisan charter.
3. **`GOVERNANCE.md`:** Non-partisan charter (never projects winners, preserves minority/conflicting reports, enforces `POLITICAL_PARTY` conflict-of-interest checks), maintainer consensus model, and NDPA 2023 privacy rules.
4. **`CONTRIBUTING.md`:** Pull request workflow, **Conventional Commits v1.0.0** standard, `pnpm hooks:install` setup, and test suite requirements (`pnpm typecheck && pnpm test`).
5. **`CODE_OF_CONDUCT.md`:** Contributor Covenant v2.1 adapted with civic-integrity reporting contact (`admin@votetrace.ng`).
6. **Pre-Publish Secret Hygiene Audit:**
   ```bash
   git ls-files | Select-String "\.env"
   git log --all --full-history -- "apps/web/.env.local" ".env"
   ```
   Confirm **zero** secret or `.env.local` files have ever been committed before making any repository public under the new GitHub Organization.

---

## 4. Phase 1: Mozilla Foundation 2027-2028 Fellowship (URGENT | Dec 10 to Dec 16, 2026)

* **Official Call Page:** `https://www.mozillafoundation.org/en/what-we-do/grantmaking/fellowship/2027-call-for-applications/`
* **Selected Track:** **Track II: Independent Fellow** (**USD 125,000 total**: USD 100,000 personal stipend + USD 25,000 project budget over 12 months).
* **Critical Deadlines:**
  - **Stage 1 LOI Deadline:** **December 17, 2026 at 11:59 PM PT (Dec 18, 8:59 AM WAT)** *(Internal target: submit by December 16, 2026)*.
  - **Shortlist Invitation Notice:** February 16, 2027.
  - **Full Application Deadline (By Invitation):** March 12, 2027.
  - **Selection Notification:** April 30, 2027.
  - **Fellowship Start Date:** June 1, 2027 (12-month duration through May 2028).
* **Mandatory Eligibility Rule:** Track II is strictly for **individuals** (you apply personally as Agboola Agbeniga, Founder and Architect of VoteTrace Nigeria; no organization or NGO registration is required).

### Day-by-Day Execution Schedule (Dec 10 to Dec 16, 2026)
* **Dec 10:** Verify `https://votetrace.ng/#sdg-alignment` and public GitHub Org repo (`github.com/votetrace-ng/...`) are live.
* **Dec 11:** Register an applicant profile on the Mozilla Foundation Grantmaking portal and inspect exact character/word limits on the Track II LOI form.
* **Dec 12-13:** Customize the LOI draft below to match exact portal prompt fields and verify every link (`https://votetrace.ng`, `/integrity`, `/partners`, GitHub repo).
* **Dec 14-15:** Self-review against Mozilla's 2027 priorities (focus on *Shared Security & Audit Infrastructure* and *Public Infrastructure*; ensure technical specificity rather than generic policy prose).
* **Dec 16:** Submit complete LOI **24 hours before the December 17 cutoff** and archive PDF/confirmation receipt.

### Ready-to-Adapt Mozilla Track II LOI Blueprint

#### 1. Theme Selection
* **Primary Theme:** **Shared Security and Audit Infrastructure**
* **Secondary Alignment:** **Public Infrastructure**

#### 2. Project Title
`VoteTrace Open Election Verifier: Shared Cryptographic Audit Infrastructure for Citizen-Documented Elections`

#### 3. Concise Summary (1-3 Sentences)
> Ahead of Nigeria's 2027 General Elections, generative AI and manipulated result sheets threaten democratic trust across 176,846 polling units. VoteTrace Nigeria provides deterministic, zero-AI cryptographic audit infrastructure combining client-side SHA-256 sealing, hourly RFC 6962 Merkle trees, RFC 3161 timestamps, and offline Evidence Act Section 84 verification bundles across five Nigerian languages. As a Mozilla Independent Fellow, I will standardize and open-source the VoteTrace Core Verifier and threat-hardened mobile pipeline as reusable shared audit infrastructure for citizen election monitors and newsrooms across West Africa.

#### 4. Problem Statement & Why Shared Security Infrastructure Matters
* **Threat of Synthetic Electoral Disinformation:** As generative AI lowers the cost of fabricating polling-unit tally sheets (Form EC8A) and coordinated social-media rumors, civil society monitors and journalists lack accessible cryptographic tools to prove what was actually captured at a polling unit at a specific time.
* **Fragility of Proprietary Election Portals:** Past civic monitoring tools rely on opaque central databases, trust-me dashboards, or English-only interfaces, leaving rural voters excluded and election-day logs vulnerable to tampering allegations or takedowns.
* **Safety Risk to Citizen Monitors:** Citizen photographers face harassment when EXIF device metadata or continuous GPS coordinates leak in public datasets.

#### 5. Technical Approach & 12-Month Fellowship Deliverables
Highlight that **Phase 1 production infrastructure is already live** (`https://votetrace.ng`) with **176,846 INEC polling units**, **22 political parties**, **15,128 2027 candidacies**, and **5 languages** (`en`, `ha`, `yo`, `ig`, `pcm`). Over the 12-month fellowship (June 2027 to May 2028), you will:
1. **Extract & Harden an Open-Source Election Audit Standard (`@votetrace/verifier`):** Publish standalone, audited libraries and JSON-LD schemas for client-side SHA-256 hashing, RFC 6962 Merkle inclusion proofs, DER RFC 3161 timestamp verification, and standalone browser/CLI verification tools.
2. **Audit Perceptual Deduplication vs. Tampering Detection:** Advance deterministic DCT pHash clustering (to group identical WhatsApp forwards as a single witness cluster without erasing minority/conflicting citizen counts) paired with non-partisan blind dual-transcription workflows.
3. **2G & Offline Resilience for Low-Connectivity Environments:** Stress-test and package IndexedDB offline queuing, compact binary proof sync, and zero-PII EXIF/GPS auto-purge guards so observers in rural constituencies can capture verifiable evidence on low-end Android phones.
4. **Independent Security Audit & Cross-Border Adoption:** Commission an external third-party AppSec and privacy audit, publish reproducible civic-deployment templates, and onboard Nigerian and West African CSO observers and investigative newsrooms via `/partners`.

#### 6. USD 25,000 Project Budget Breakdown (Paired with USD 100,000 Stipend)
| Budget Line Item | Allocation (USD) | Purpose |
| :--- | :---: | :--- |
| External Third-Party AppSec Penetration Test & Cryptography Review | USD 10,000 | Independent audit of hashing, Merkle checkpointing, RLS isolation, and NDPA privacy guards |
| Resilient Cloud, Immutable WORM Storage (AWS S3 Object Lock) & 2G Load Testing | USD 6,000 | Hardened hosting, off-account Merkle mirroring, and Election-Day stress simulation |
| Independent Field Testing, Device Compatibility & 5-Language Accessibility QA | USD 5,000 | Testing low-end Android phones under rural 2G/3G conditions across Nigerian geopolitical zones |
| Open-Source Spec Documentation, CSO Training Toolkits & Convening Materials | USD 4,000 | Bilingual/5-language verification manuals for partner journalists and election observers |
| **Total Fellowship Project Budget** | **USD 25,000** | *Total Award with Personal Stipend: USD 125,000* |

---

## 5. Phase 2: Cloudflare Project Galileo (December 11 to December 12, 2026)

* **Official Portal:** `https://www.cloudflare.com/galileo`
* **Benefit:** Free **Enterprise-grade Cloudflare WAF, unmetered DDoS mitigation, Rate Limiting, Bot Fight/Management, and DNS** for `votetrace.ng` and `api.votetrace.ng`.
* **Eligibility Verification:** Project Galileo explicitly serves independent **election monitoring**, democracy, and human rights websites at elevated cyber risk with constrained budgets. Participants remain strictly confidential.

### Step-by-Step Submission Procedure
1. Visit `https://www.cloudflare.com/galileo` and open the direct application form.
2. Enter your verified project identity and domain details using the prepared responses below:
   - **Project / Initiative Name:** `VoteTrace Nigeria`
   - **Primary Website URL:** `https://votetrace.ng` (note API subdomain: `https://api.votetrace.ng`)
   - **Primary Category:** `Election Monitoring / Civil Society / Democracy`
   - **Contact Email:** `agboola@votetrace.ng` (backup: `admin@votetrace.ng`)
3. **Copy-Paste Mission Statement:**
   > VoteTrace Nigeria (https://votetrace.ng) is an independent, strictly non-partisan civic-tech and election-transparency platform serving Nigeria's 2027 General Elections. Aligned with UN SDG 16, it enables citizens across all 176,846 INEC polling units and 5 Nigerian languages (English, Hausa, Yorùbá, Igbo, and Nigerian Pidgin) to preserve Form EC8A photographs and figures using client-side SHA-256 hashing, hourly RFC 6962 Merkle roots, and downloadable offline verification bundles without ever projecting winners or deleting conflicting reports.
4. **Copy-Paste Vulnerability & Threat Justification:**
   > Civic election-monitoring platforms in Nigeria face acute volumetric DDoS attacks, automated spam/upload flooding, and credential-stuffing spikes during electoral collation windows. Because VoteTrace Nigeria is self-funded and currently has zero external grant funding, we cannot afford commercial Cloudflare Enterprise WAF, custom rate limiting, and advanced DDoS protection ahead of Election Day surges across 176,846 polling units.
5. **Supporting Verification Links:**
   - Live platform: `https://votetrace.ng`
   - Cryptographic Integrity & Offline Verifier: `https://votetrace.ng/integrity`
   - Equal-Access Partner & Observer Portal: `https://votetrace.ng/partners`
   - Public GitHub Organization repository: `https://github.com/votetrace-ng/...` *(after Step 0.2)*
6. Submit form and log confirmation reference.
7. *(Post-Approval Cutover)* Point `votetrace.ng` nameservers to the assigned Cloudflare Enterprise zone, enable **Full (Strict)** SSL/TLS, configure strict rate-limiting rules on `POST /api/v1/submissions` and `POST /api/v1/auth/login`, and bypass caching cleanly on `/api/v1/auth/*` and admin endpoints.

---

## 6. Phase 3: Direct Email Outreach via Brevo (December 11 to December 13, 2026)

Your `.env.local` has a live `BREVO_API_KEY` with verified sender identity `agboola@votetrace.ng`. Never send unapproved emails: follow the **Test-First -> User-Review -> Dispatch** workflow below.

### Step 3.1: Mandatory Pre-Send Verification Workflow
1. Send a **test email** from `agboola@votetrace.ng` to `agboola@votetrace.ng` first to inspect layout, links, DKIM/SPF alignment, and plain-text rendering.
2. Confirm every live link in Section 6 works (`https://votetrace.ng`, `/#sdg-alignment`, `/partners`, `/integrity`).
3. Dispatch only after explicit user confirmation (`"send"`).

### Step 3.2: Outreach Email 1: AfricTivistes & AHEAD Africa (Election Civic Tech Fund)
* **To:** `info@africtivistes.org`, `info@ahead.africa`
* **From:** `Agboola Agbeniga <agboola@votetrace.ng>`
* **Reply-To:** `agboola@votetrace.ng`
* **Subject:** `Nigeria 2027 Election Civic Tech: VoteTrace Nigeria Live Infrastructure & Funding Inquiry`

```text
Dear AfricTivistes and AHEAD Africa Programs Team,

My name is Agboola Agbeniga, Founder and Lead Engineer of VoteTrace Nigeria (https://votetrace.ng), an independent, strictly non-partisan civic-tech platform built ahead of Nigeria's 2027 General Elections.

Recognizing your leadership through the Election Civic Tech Fund and AHEAD Africa in backing African youth-led electoral transparency tools, I am writing to introduce our live platform and inquire about upcoming 2026-2027 cohort or grant application windows for Nigeria.

What is already live in production today:
1. Nationwide Official Delimitation: Complete register of all 176,846 INEC polling units, 8,809 wards, 774 LGAs, 36 States + FCT, 22 registered political parties, and 15,128 versioned 2027 candidacies.
2. Cryptographic Integrity (Zero-AI): Client-side SHA-256 sealing, hourly RFC 6962 Merkle roots, FreeTSA RFC 3161 timestamps, perceptual pHash clustering, and downloadable offline verification bundles aligned with Nigeria's Evidence Act Section 84 (https://votetrace.ng/integrity).
3. Five-Language Inclusion & NDPA Privacy: Full UI localization in English, Hausa, Yorùbá, Igbo, and Nigerian Pidgin, EXIF metadata stripping, zero-PII public feeds, and equal-access Observer/CSO workspaces (https://votetrace.ng/partners).
4. UN SDG Alignment: Built to advance SDG 16 (Targets 16.1, 16.5, 16.6, 16.7, 16.10), SDG 10 (10.2), SDG 17 (17.17), SDG 9 (9.c), and SDG 5 (5.5).

We built and deployed this entire infrastructure independently without grant funding so far. We would welcome guidance on upcoming Election Civic Tech Fund / AHEAD Africa calls and how VoteTrace Nigeria can participate or collaborate with your Nigeria network ahead of 2027.

I would be glad to share a short 10-minute live walkthrough at your convenience.

Respectfully,

Agboola Agbeniga
Founder & Lead Engineer, VoteTrace Nigeria
https://votetrace.ng | agboola@votetrace.ng
```

### Step 3.3: Outreach Email 2: Civic Tech Innovation Network (CTIN) & African Civic Tech Atlas
* **Action A (Web Submission):** Visit `https://civictech.africa`, locate **African Civic Tech Atlas -> Add your initiative**, and submit VoteTrace Nigeria with live URL `https://votetrace.ng`, category `Elections & Democratic Governance`, country `Nigeria`, and SDG tags `SDG 16, SDG 10, SDG 17, SDG 9, SDG 5`.
* **Action B (Brevo Email):**
  * **To:** `info@civictech.africa`
  * **From:** `Agboola Agbeniga <agboola@votetrace.ng>`
  * **Subject:** `Adding VoteTrace Nigeria (2027 Election Transparency) to African Civic Tech Atlas & AUCTF Inquiry`

```text
Dear Civic Tech Innovation Network (CTIN) Team,

I hope this message finds you well.

I am Agboola Agbeniga, Founder and Lead Engineer of VoteTrace Nigeria (https://votetrace.ng), an open, strictly non-partisan civic-tech platform equipping Nigerian citizens to document polling-unit Form EC8A results across all 176,846 INEC polling units ahead of the 2027 General Elections.

I am reaching out to request inclusion of VoteTrace Nigeria in the African Civic Tech Atlas and to inquire about upcoming application timelines for the African Union Civic Tech Fund (AUCTF) or aligned regional civic-tech grants.

Platform Highlights:
- Live coverage of 176,846 polling units, 36 States + FCT, 22 registered INEC parties, and 15,128 2027 candidacies.
- Deterministic, zero-AI verification engine combining SHA-256 hashing, RFC 6962 Merkle roots, FreeTSA RFC 3161 timestamps, and offline verification bundles (https://votetrace.ng/integrity).
- Localized in 5 Nigerian languages (English, Hausa, Yorùbá, Igbo, Nigerian Pidgin) under NDPA privacy-by-design and UN SDG 16 / 10 / 17 / 9 / 5 alignment (https://votetrace.ng/#sdg-alignment).
- Built-in Observer, CSO, and Media Partner workspace (https://votetrace.ng/partners).

Please let me know if any additional documentation or technical brief is helpful for Atlas indexing or upcoming AUCTF/CTIN community briefings.

Warm regards,

Agboola Agbeniga
Founder & Lead Engineer, VoteTrace Nigeria
https://votetrace.ng | agboola@votetrace.ng
```

### Step 3.4: Follow-Up Protocol
* **Day +7:** If no response, send one concise 4-line reply noting Atlas submission / live deployment update (`#sdg-alignment` + GitHub Organization URL).
* **Day +14:** Subscribe to AfricTivistes and CTIN newsletters/open calls and pivot AfricTivistes relationship into Phase 6 recommendations or Track 2 consortium introductions.

---

## 7. Phase 4: Open Technology Fund (OTF) Internet Freedom Fund (December 14 to December 20, 2026)

* **Official Portal:** `https://www.opentech.fund/funds/internet-freedom-fund/`
* **Target Award:** **USD 95,000** (within OTF's standard USD 50,000 to USD 200,000 core IFF project band; 12-month milestone-based contract).
* **Individual Eligibility Confirmed:** OTF explicitly accepts applications from **individuals aged 18+** in non-OFAC-sanctioned countries (Nigeria is fully eligible). Review time from Concept Note to Full Proposal invitation is typically **6 to 8 weeks**.

### Critical OTF Positioning Rules (Avoid Auto-Rejection)
* **DO NOT** frame the proposal as "voter mobilization," "civic advocacy," "media campaigns," or "end-user outreach." OTF explicitly rejects policy advocacy and standalone end-user training grants.
* **DO** frame VoteTrace strictly as **open-source technology development, applied digital-security resilience, and cryptographic provenance engineering protecting at-risk citizen monitors against retaliation, evidence tampering accusations, and network throttling.**

### Ready-to-Adapt OTF Internet Freedom Fund Concept Note Blueprint

1. **Project Title:**
   `Open-Source Tamper-Evident Capture & Low-Bandwidth Resilience Infrastructure for Citizen Election Monitors in Nigeria`
2. **Short Summary (1-3 Sentences):**
   > Citizen election monitors in Nigeria face surveillance risks, internet throttling at polling units, and false accusations of fabricating tally sheets. VoteTrace Nigeria builds open-source, deterministic cryptographic evidence tooling combining client-side SHA-256 sealing, EXIF/GPS auto-purging, 2G-resilient offline queueing, and RFC 6962 / RFC 3161 verifiable bundles. This 12-month project hardens our core open-source verification libraries against throttling and adversarial spoofing and completes an independent third-party security and privacy audit ahead of Nigeria's 2027 General Elections.
3. **Problem Statement & Threat Model:**
   - **Physical & Legal Retaliation Threat:** Citizens documenting publicly announced polling-unit sheets risk targeted harassment if device metadata (EXIF headers, hardware fingerprints, continuous GPS) persists publicly.
   - **Network Throttling & Rural 2G Blackouts:** Standard multi-megabyte web uploads fail under congested election-day cellular towers, forcing citizens onto insecure messaging apps where image compression destroys provenance.
   - **Integrity & Disinformation Threat:** When identical WhatsApp forwards flood feeds, unverified portals amplify coordinated manipulation or fail courtroom/public scrutiny.
4. **Technical Approach & Open-Source Deliverables:**
   - **Existing Baseline (Live Today):** Client-side SHA-256 capture, EXIF removal, deterministic DCT pHash duplicate clustering, hourly RFC 6962 Merkle roots synced to off-account storage, and offline browser verifier (`https://votetrace.ng/integrity`).
   - **Open-Source Commitment:** Published under **Apache-2.0** under `github.com/votetrace-ng/...` (Phase 0).
5. **Four-Milestone Workplan & Budget (12 Months | USD 95,000 Total):**

| Milestone | Months | Technical Deliverable | Milestone Payment (USD) |
| :--- | :---: | :--- | :---: |
| **M1: Threat Model & Open Verifier Extraction** | Months 1-3 | Publish formal threat model for at-risk Nigerian citizen monitors + standalone `Apache-2.0` `@votetrace/verifier` JS/TS + CLI offline verification suite | USD 20,000 |
| **M2: Censorship & 2G Resilience Hardening** | Months 4-6 | Offline IndexedDB delta sync, adaptive image compression preserving perceptual pHash & readability, mirror/domain resilience, automated 90-day GPS/HMAC purge verification | USD 28,000 |
| **M3: Independent External Security & Privacy Audit** | Months 7-9 | Commission external AppSec penetration test & NDPA privacy audit of storage isolation, RLS rules, EXIF sanitization, and WORM lock guarantees; remediate all findings | USD 27,000 |
| **M4: Hardened Release & Cryptographic Documentation** | Months 10-12 | Production stress benchmarks at 176,846-PU scale, 5-language threat-awareness security guides inside app, reproducible open-source deployment kit | USD 20,000 |
| **Total Contract Request** | **12 Months** | *Disbursed upon verified milestone delivery* | **USD 95,000** |

---

## 8. Phase 5: Open Source Collective (OSC) Fiscal Host Application (December 18 to December 23, 2026)

* **Official URL:** `https://opencollective.com/opensource`
* **Purpose:** Provides a US **501(c)(6)** non-profit fiscal host (10% host fee) so VoteTrace can immediately invoice international tech sponsors, open-source foundations, and global individual donors legally with transparent public accounting and international payouts while your Nigerian CAC NGO progresses in parallel.
* **Important Tax Note:** Because OSC is a 501(c)(6) non-profit (not a 501(c)(3) charity), US charitable tax-deductibility does not apply, so keep OSC focused on **open-source sponsorships, corporate CSR/infra support, and milestone grants** that accept 501(c)(6) fiscal hosts.

### Step-by-Step Application Workflow
1. **Verify Phase 0 Gate First (Mandatory Before Applying):**
   - [ ] Repository is live under a **GitHub Organization** (`github.com/votetrace-ng/...`), **not** `AgboolaAgbeniga/...`.
   - [ ] Root `LICENSE` (`Apache-2.0` or `MIT`), `README.md`, `GOVERNANCE.md`, `CONTRIBUTING.md`, and `CODE_OF_CONDUCT.md` are merged on `main`.
   - [ ] Repository demonstrates active commit history and working production deployment (`https://votetrace.ng`).
   - [ ] *(Recommended)* Invite at least 1 trusted co-maintainer or governance advisor to the GitHub Org so governance reflects community sustainability.
2. Create an account on `https://opencollective.com` using `admin@votetrace.ng`.
3. Create Collective slug: `votetrace-nigeria` (`https://opencollective.com/votetrace-nigeria`), link the GitHub Organization repository (`votetrace-ng/...`), and click **Apply to Host -> Open Source Collective**.
4. **Copy-Paste Application Justification for OSC Review Team:**
   > VoteTrace Nigeria is an active open-source civic infrastructure project under the votetrace-ng GitHub Organization, licensed under Apache-2.0. Our codebase implements a zero-AI, cryptographically verifiable election documentation pipeline (client-side SHA-256 sealing, perceptual DCT pHash deduplication, hourly RFC 6962 Merkle proofs, FreeTSA RFC 3161 timestamps, and offline verification bundles) deployed live in production at https://votetrace.ng covering 176,846 polling units in 5 Nigerian languages. Fiscal hosting through Open Source Collective will allow us to transparently manage developer infrastructure costs, an independent third-party security audit, and open-source verifier maintenance from international sponsors and grants.
5. Configure Public Collective Funding Tiers once approved:
   - **Community Infrastructure Supporter (USD 10/month):** Keeps low-bandwidth servers and public `/api/v1` endpoints online for journalists and citizens.
   - **Security & Merkle Audit Backer (USD 100 one-time / monthly):** Funds immutable storage anchoring and independent security testing.
   - **Civic Open-Source Sponsor (USD 1,000+):** Underwrites 5-language localization maintenance and CSO open-data tooling (zero editorial influence; strict non-partisan charter enforced).
6. Complete Know-Your-Customer (KYC) / payout method setup on Open Collective (Wise or international bank transfer) to enable documented expense reimbursements.

---

## 9. Phase 6: Echoing Green Fellowship 2027 Cycle (January to March 2027)

* **Official URL:** `https://echoinggreen.org` (Echoing Green Talent Platform)
* **Submission Deadline:** **March 31, 2027** (First Intake Review Window).
* **Award:** **USD 100,000 unrestricted seed funding** distributed over 18 months + executive leadership development, legal/board coaching, and global donor introductions.
* **Eligibility:** Open to early-stage founders worldwide regardless of whether your venture is registered yet as a nonprofit, for-profit, or hybrid.

### Monthly Preparation Plan (January to March 2027)
* **January 2027 (Week 1-4):** Create founder profile on the Echoing Green Talent Platform immediately when Q1 prompts refresh; pull fresh live adoption metrics from VoteTrace `/admin` 37-state telemetry (zero mock numbers, actual live citizen adopters and verified polling units).
* **February 2027 (Week 1-4):** Draft core narrative essays grounded in concrete Nigerian citizen impact; conduct mock review with 2 peers or CSO advisors from Phase 3 outreach.
* **March 1-24, 2027:** Finalize numbers, verify consistency with Mozilla/OTF submissions, and complete peer proofreading.
* **March 25, 2027:** Submit complete application **6 days ahead of the March 31, 2027 deadline**.

### Core Narrative Architecture for Echoing Green Essays
1. **Systemic Inequity Addressed (Proximity & Urgency):** Electoral opacity and post-polling-unit manipulation in Nigeria disproportionately disenfranchise rural, low-income, youth, and non-English-speaking citizens. Distrust in electoral collation suppresses turnout and fuels post-election conflict (SDG 16.1, 10.2).
2. **Bold, Innovative Solution:** Instead of relying on expensive party agents or opaque AI scrapers, VoteTrace puts courtroom-grade cryptographic proof in the hands of everyday citizens in five Nigerian languages, preserving what Presiding Officers announce publicly at all 176,846 polling units.
3. **Founder-Problem Fit & Bias Toward Action:** Demonstrate grit by emphasizing that you did not wait for a USD 100,000 grant to build: you engineered, localized, verified, and launched nationwide live production infrastructure independently before applying.
4. **18-Month Scale Plan (2027 Election Horizon):** Use USD 100,000 unrestricted capital to sustain independent governance operations, hire key engineering/security audit capacity, expand Adoption coverage across underserved LGAs visible in `/admin`, and package the open standard for other West African democracies.

---

## 10. Master Execution Checklist & Submission Log

### Execution Checklist
* **Phase 0 (Dec 9-10, 2026):**
  * [ ] Run `pnpm db:migrate` to apply Migration `0010` cleanly on live Postgres.
  * [ ] Run `git push origin main` to publish `c474428` (`/#sdg-alignment`) and Superpower `/admin`.
  * [ ] Confirm `https://votetrace.ng/#sdg-alignment` and `/partners` load cleanly.
  * [ ] Create GitHub Organization (`github.com/votetrace-ng`) and run `.env` history audit.
  * [ ] Generate and commit `LICENSE` (Apache-2.0 / MIT), `README.md`, `GOVERNANCE.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`.
* **Phase 1 (Dec 10-16, 2026 - URGENT):**
  * [ ] Register on Mozilla Foundation Fellowship portal (`Track II: Independent`).
  * [ ] Adapt LOI text to exact portal character limits (Theme: `Shared Security & Audit Infrastructure`).
  * [ ] Submit LOI by **December 16, 2026** (before December 17, 11:59 PM PT cutoff).
* **Phase 2 (Dec 11-12, 2026):**
  * [ ] Submit Cloudflare Project Galileo application for `votetrace.ng` & `api.votetrace.ng`.
* **Phase 3 (Dec 11-13, 2026):**
  * [ ] Send Brevo test email to `agboola@votetrace.ng` and verify links/rendering.
  * [ ] Approve and send Brevo email to AfricTivistes (`info@africtivistes.org`) & AHEAD Africa (`info@ahead.africa`).
  * [ ] Submit VoteTrace Nigeria to **African Civic Tech Atlas** (`https://civictech.africa`) and approve/send Brevo email to CTIN (`info@civictech.africa`).
* **Phase 4 (Dec 14-20, 2026):**
  * [ ] Finalize OTF Internet Freedom Fund Concept Note (USD 95,000, 4 milestones, security/censorship framing).
  * [ ] Submit on `https://www.opentech.fund` and diarize 6-week review check-in (February 2027).
* **Phase 5 (Dec 18-23, 2026):**
  * [ ] Verify GitHub Org + OSI `LICENSE` + governance docs are indexed publicly.
  * [ ] Apply for Open Source Collective fiscal host at `https://opencollective.com/opensource`.
* **Phase 6 (Jan-Mar 2027):**
  * [ ] Complete Echoing Green Talent Platform profile and submit before **March 31, 2027**.

### Submission Log Template

| Priority | Program | Date Submitted | Portal Reference / Recipient | Next Follow-Up Date | Status |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **P1** | Mozilla Fellowship Track II (LOI) | Pending | `mozillafoundation.org` | Feb 16, 2027 (Shortlist) | Not Started |
| **P2** | Cloudflare Project Galileo | Pending | `cloudflare.com/galileo` | Dec 26, 2026 | Not Started |
| **P3a** | AfricTivistes / AHEAD Africa | Pending | `info@africtivistes.org`, `info@ahead.africa` | +7 Days | Draft Ready |
| **P3b** | CTIN / African Civic Tech Atlas | Pending | `info@civictech.africa` + Atlas Form | +7 Days | Draft Ready |
| **P4** | OTF Internet Freedom Fund | Pending | `opentech.fund` | Feb 2, 2027 (6-wk review) | Draft Ready |
| **P5** | Open Source Collective | Pending | `opencollective.com/opensource` | +10 Days | Blocked on Phase 0 GitHub Org |
| **P6** | Echoing Green Fellowship | Pending | `echoinggreen.org` | Mar 25, 2027 Target Submit | Planned Q1 2027 |

---

## 11. Next Decisions Needed From You to Start Execution

Whenever you are ready for me to generate the Phase 0 open-source files and send your first Phase 3 test email via Brevo, confirm these 3 items:

1. **Open-Source License:** Confirm **Apache-2.0** (recommended for OTF, Mozilla, and Open Source Collective) or **MIT**.
2. **Open-Source Repo Scope:** Confirm whether the new GitHub Organization (`github.com/votetrace-ng`) will host the **full `vote_trace` monorepo (Option A)** or a **standalone `@votetrace/verifier` package (Option B)**.
3. **Brevo Outreach Signature:** Confirm your sign-off as `Agboola Agbeniga | Founder & Lead Engineer, VoteTrace Nigeria`, and whether you want a WhatsApp/phone number or LinkedIn profile added to the emails before sending a test copy to `agboola@votetrace.ng`.
