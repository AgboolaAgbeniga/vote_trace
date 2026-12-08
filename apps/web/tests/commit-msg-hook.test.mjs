import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { validateCommitMessage } from "../../../scripts/validate-commit-msg.mjs";

const repoRoot = path.resolve(import.meta.dirname, "..", "..", "..");

test("Commit Hook: accepts valid Conventional Commits v1.0.0 messages", () => {
  const validMessages = [
    "feat(i18n): add pure Yoruba diacritics",
    "fix!: drop legacy v0 submission endpoint",
    "docs(agents): enforce Conventional Commits v1.0.0 rule",
    "feat(api): add paginated polling-unit export\n\nExplain why pagination avoids Kong gateway timeouts.\n\nBREAKING CHANGE: requires cursor query param",
    "Merge branch 'main' into feat/example",
    "chore(git): test with git comments\n# Please enter the commit message for your changes."
  ];

  for (const msg of validMessages) {
    const res = validateCommitMessage(msg);
    assert.equal(res.ok, true, `Expected valid commit message to pass: ${msg} -> ${res.errors.join("; ")}`);
  }
});

test("Commit Hook: rejects invalid headers, uppercase summaries, >72 chars, trailing periods, em-dashes, and missing blank line", () => {
  const cases = [
    { msg: "update navbar", expected: /Invalid header format/ },
    { msg: "feature(ui): add button", expected: /Invalid header format/ },
    { msg: "feat(ui): Add button", expected: /lowercase letter/ },
    {
      msg: "feat(ui): " + "a".repeat(70),
      expected: /<= 72 characters/
    },
    { msg: "fix(auth): handle timeout.", expected: /period/ },
    { msg: "feat(ui): use clean \u2014 separator", expected: /em-dash/ },
    { msg: "feat(ui): clean subject\n\nBody with \u2014 em-dash", expected: /em-dash/ },
    { msg: "feat(ui): clean subject\nBody without blank line", expected: /blank line/ },
    { msg: "   \n# only comments", expected: /cannot be empty/ }
  ];

  for (const { msg, expected } of cases) {
    const res = validateCommitMessage(msg);
    assert.equal(res.ok, false, `Expected invalid commit message to fail: ${msg}`);
    assert.match(res.errors.join(" | "), expected);
  }
});

test("Commit Hook: .githooks/commit-msg exists and delegates to validate-commit-msg.mjs", () => {
  const hookPath = path.join(repoRoot, ".githooks", "commit-msg");
  assert.equal(fs.existsSync(hookPath), true, ".githooks/commit-msg must exist");
  const content = fs.readFileSync(hookPath, "utf8");
  assert.match(content, /scripts\/validate-commit-msg\.mjs/);
  assert.equal(content.includes("\r\n"), false, ".githooks/commit-msg must use LF line endings");
});
