## Summary of Changes
Briefly explain what this Pull Request fixes, improves, or documents and why.

## Related Issue
Closes #

## Verification Checklist
Before marking this PR ready for review, verify every item below:

* [ ] Commit message(s) follow Conventional Commits v1.0.0 (`<type>(<scope>): <lowercase imperative summary>`, `<= 72` chars, no trailing period, no em-dashes).
* [ ] `pnpm typecheck` passes with zero errors.
* [ ] `pnpm test` passes 100% with zero skipped or relaxed assertions.
* [ ] Zero em-dashes (`U+2014` or HTML `mdash` entities) introduced in site copy, errors, or docs.
* [ ] Zero mock, sample, or placeholder electoral data introduced (`Real Data Only`).
* [ ] All new/updated user-facing strings have full 5-language Unicode NFC parity (`en`, `ha`, `yo`, `ig`, `pcm`).
* [ ] Authentication, RLS, storage, or privacy changes include an explicit security & NDPA 2023 impact note.
