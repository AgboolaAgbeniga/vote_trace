import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ALLOWED_TYPES = [
  "feat",
  "fix",
  "docs",
  "style",
  "refactor",
  "perf",
  "test",
  "build",
  "ci",
  "chore",
  "revert"
];

export const MAX_SUBJECT_LENGTH = 72;

const HEADER_PATTERN = new RegExp(
  `^(${ALLOWED_TYPES.join("|")})(\\([a-z0-9][a-z0-9._,/-]*\\))?(!)?:\\s(.+)$`
);
const BYPASS_PATTERN = /^(Merge\s|Revert\s"|fixup!\s|squash!\s|amend!\s)/;

/**
 * Validates a Git commit message against Conventional Commits v1.0.0 and
 * VoteTrace workspace guardrails (<= 72 char subject, lowercase imperative
 * summary, no trailing period, and zero em-dashes).
 */
export function validateCommitMessage(rawMessage) {
  const normalized = String(rawMessage ?? "").replace(/\r\n/g, "\n");
  const nonCommentLines = normalized
    .split("\n")
    .filter((line) => !line.startsWith("#"));

  while (nonCommentLines.length > 0 && nonCommentLines[0].trim() === "") {
    nonCommentLines.shift();
  }
  while (
    nonCommentLines.length > 0 &&
    nonCommentLines[nonCommentLines.length - 1].trim() === ""
  ) {
    nonCommentLines.pop();
  }

  if (nonCommentLines.length === 0) {
    return {
      ok: false,
      errors: ["Commit message cannot be empty."],
      subject: ""
    };
  }

  const subject = nonCommentLines[0];
  const fullBody = nonCommentLines.join("\n");
  const errors = [];

  if (fullBody.includes("\u2014") || /&mdash;/i.test(fullBody)) {
    errors.push("Do not use em-dashes in commit messages.");
  }

  if (BYPASS_PATTERN.test(subject)) {
    return {
      ok: errors.length === 0,
      errors,
      subject
    };
  }

  const match = subject.match(HEADER_PATTERN);
  if (!match) {
    errors.push(
      `Invalid header format. Expected "<type>(<optional-scope>)[!]: <imperative summary>" using one of: ${ALLOWED_TYPES.join(", ")}.`
    );
  } else {
    const summary = match[4];
    if (/^[A-Z]/.test(summary)) {
      errors.push("Summary must start with a lowercase letter (imperative mood).");
    }
    if (subject.length > MAX_SUBJECT_LENGTH) {
      errors.push(
        `Subject line is ${subject.length} chars; keep it <= ${MAX_SUBJECT_LENGTH} characters.`
      );
    }
    if (subject.endsWith(".")) {
      errors.push("Do not end the commit subject line with a period.");
    }
  }

  if (nonCommentLines.length > 1 && nonCommentLines[1].trim() !== "") {
    errors.push("Separate the commit subject from the body with a blank line.");
  }

  return {
    ok: errors.length === 0,
    errors,
    subject
  };
}

function runCli() {
  const msgFile = process.argv[2];
  if (!msgFile) {
    console.error("Usage: node scripts/validate-commit-msg.mjs <commit-msg-file>");
    process.exit(1);
  }

  const raw = fs.readFileSync(msgFile, "utf8");
  const result = validateCommitMessage(raw);
  if (result.ok) {
    process.exit(0);
  }

  console.error("\n[commit-msg] Rejected commit message:");
  console.error(`  ${result.subject || "(empty)"}`);
  for (const err of result.errors) {
    console.error(`  - ${err}`);
  }
  console.error("\nConventional Commits v1.0.0 examples:");
  console.error("  feat(i18n): add pure Yoruba tonal orthography");
  console.error("  fix(auth): redirect verified users to onboarding");
  console.error("  docs(agents): enforce Conventional Commits v1.0.0 rule\n");
  process.exit(1);
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMain) {
  runCli();
}
