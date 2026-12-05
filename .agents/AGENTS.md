# Workspace Agent Rules: VoteTrace Nigeria

- For simple tasks, do not read the whole project docs.
- For code changes, inspect the relevant files, entrypoints, manifests, and tests first.
- Use `index.json` as the repo map when app flow, data shape, prompts, tests, or architecture may change.
- Read `architecture.md` when architecture, runtime behavior, config, dependencies, or user-visible behavior may change.
- Keep context targeted. Prefer `grep_search` or short file ranges instead of loading everything.
- **Task Tracking Rule:** Whenever a feature, fix, or setup step is completed, check off its item in `TASKS.md` and append a summary row to the Execution Log (or run `node scripts/task-logger.mjs log`).
- **Strict Site Copy Rule (No Em-Dashes):** NEVER use em-dashes (`—`, `&mdash;`, `\u2014`) anywhere in site copy, UI labels, headings, descriptions, page titles, metadata, placeholders, or user-facing API messages. Use periods, commas, colons, pipes (`|`), or parentheses instead.
- **Strict Real Data Only Rule:** NEVER seed, display, or fall back to sample, mock, or placeholder electoral data (polling units, parties, elections, candidates, or demo vote counts) unless explicitly authorized by the user.
