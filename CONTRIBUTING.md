# Contributing to VoteTrace Nigeria

Thank you for helping strengthen open, verifiable, non-partisan election infrastructure for Nigeria. Contributions are welcome across code, cryptographic verification, accessibility, security hardening, and 5-language localization.

---

## 1. Ways You Can Contribute

* **Verification & Cryptographic Engineering:** Improvements and test vectors for client-side SHA-256 sealing, RFC 6962 Merkle proofs, FreeTSA RFC 3161 verification, and deterministic reconciliation rules (`packages/shared`).
* **5-Language Pure-Orthography Localization:** Accurate Unicode NFC updates across English (`en`), Hausa (`ha`), Yorùbá (`yo`), Igbo (`ig`), and Nigerian Pidgin (`pcm`) in `packages/shared/src/i18n/`.
* **Accessibility & Low-Bandwidth Performance:** Older-citizen readability, keyboard/screen-reader navigation, and 2G/3G offline sync improvements in `apps/web`.
* **Security & Privacy Audits:** Threat modeling, RLS verification, and NDPA compliance checks (`docs/SECURITY_NDPA_AUDIT_CHECKLIST.md`).
* **Documentation & Bug Reports:** Clear reproducible issues and setup documentation updates.

---

## 2. Local Environment & Git Hooks Setup

1. Ensure **Node.js >= 20.0.0** and **pnpm 9.15.0** are installed.
2. Fork and clone `https://github.com/votetrace-ng/vote_trace.git`, then install workspace dependencies and repository git hooks:
   ```bash
   pnpm install
   pnpm hooks:install
   ```
3. Copy `.env.example` to `apps/web/.env.local` for local development. **Never commit any `.env`, `.env.local`, API key, token, or credential file.**

---

## 3. Conventional Commits v1.0.0 Standard (Enforced Automatically)

Running `pnpm hooks:install` activates `.githooks/commit-msg` (`scripts/validate-commit-msg.mjs`). Every commit must follow **Conventional Commits v1.0.0**:

```text
<type>(<optional-scope>): <imperative summary>
```

* **Allowed types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
* **Subject rules:** lowercase, imperative mood, `<= 72` characters, **no trailing period**, and **no em-dashes**.
* **Examples:**
  * `feat(i18n): refine pure Yoruba diacritic alignment in results table`
  * `fix(integrity): validate rfc3161 timestamp imprint against merkle root`
  * `docs(oss): clarify offline verification steps in readme`

---

## 4. Non-Negotiable Engineering & Copy Standards

1. **Strict Real Data Only:** Never seed, hardcode, or fall back to sample, mock, or placeholder electoral data (polling units, parties, elections, candidates, or demo vote counts).
2. **Zero Em-Dashes:** Never use em-dashes (`U+2014` or HTML `mdash` entities) anywhere in UI copy, labels, API error messages, tests, or documentation. Use periods, commas, colons, pipes (`|`), or parentheses instead.
3. **Full 5-Language Key Parity:** Any user-facing UI string added in `packages/shared/src/i18n/` must be populated across all five languages (`en`, `ha`, `yo`, `ig`, `pcm`) in Unicode NFC form.
4. **No Generative AI in Core Evidence Flows:** Keep submission parsing, tally comparison, discrepancy reporting, and guardrails 100% deterministic.

---

## 5. Mandatory Verification Before Opening a Pull Request

Both workspace typechecking and the complete automated test suite must pass without skipped or relaxed assertions:

```bash
pnpm typecheck
pnpm test
```

If modifying operational resilience or security logic, also verify:

```bash
pnpm test:chaos
pnpm test:pilot
```

---

## 6. Pull Request Checklist

* [ ] Scope is focused on one cohesive fix, feature, or documentation improvement.
* [ ] Commit message(s) pass `.githooks/commit-msg` (Conventional Commits v1.0.0).
* [ ] `pnpm typecheck` and `pnpm test` pass completely after the final edit.
* [ ] Zero em-dashes and zero mock electoral data introduced.
* [ ] Any public UI changes include light-theme contrast check and mobile responsiveness review.
* [ ] Any auth, RLS, storage, or privacy changes include a clear threat-model note.

---

## 7. Contributor License Notice

By submitting a Pull Request or patch to this repository, you agree that your contribution is licensed under the **Apache License, Version 2.0** (`Apache-2.0`) governing this project.
