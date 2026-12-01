#!/usr/bin/env node
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const tasksPath = path.join(rootDir, "TASKS.md");

function getShortCommit() {
  try {
    return execSync("git rev-parse --short HEAD", {
      cwd: rootDir,
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "uncommitted";
  }
}

function getWatDate() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function printStatus() {
  const md = fs.readFileSync(tasksPath, "utf-8");
  const lines = md.split(/\r?\n/);

  let currentSection = "Overview";
  const stats = new Map();

  for (const line of lines) {
    const h2 = line.match(/^##\s+(.+)$/);
    const h3 = line.match(/^###\s+(.+)$/);
    if (h2) {
      currentSection = h2[1].trim();
    } else if (h3) {
      currentSection = h3[1].trim();
      if (!stats.has(currentSection)) {
        stats.set(currentSection, { done: 0, pending: 0 });
      }
    }

    if (/^- \[x\] /i.test(line)) {
      const entry = stats.get(currentSection) ?? { done: 0, pending: 0 };
      entry.done += 1;
      stats.set(currentSection, entry);
    } else if (/^- \[ \] /.test(line)) {
      const entry = stats.get(currentSection) ?? { done: 0, pending: 0 };
      entry.pending += 1;
      stats.set(currentSection, entry);
    }
  }

  let totalDone = 0;
  let totalPending = 0;

  console.log("==================================================================");
  console.log(" VOTETRACE NIGERIA | MASTER TASK & SETUP PROGRESS");
  console.log("==================================================================");

  for (const [section, { done, pending }] of stats.entries()) {
    const total = done + pending;
    if (total === 0) continue;
    totalDone += done;
    totalPending += pending;
    const pct = Math.round((done / total) * 100)
      .toString()
      .padStart(3, " ");
    const countStr = `[${done}/${total}]`.padEnd(8, " ");
    console.log(` ${countStr} (${pct}%)  ${section}`);
  }

  const grandTotal = totalDone + totalPending;
  const grandPct = grandTotal ? Math.round((totalDone / grandTotal) * 100) : 0;
  console.log("------------------------------------------------------------------");
  console.log(
    ` TOTAL COMPLETED: ${totalDone} / ${grandTotal} (${grandPct}%) | REMAINING: ${totalPending}`
  );
  console.log("==================================================================");
}

function appendLog(scope, summary, verification = "Verified") {
  if (!scope || !summary) {
    console.error(
      'Usage: node scripts/task-logger.mjs log "<Phase / Scope>" "<Summary>" "[Verification]"'
    );
    process.exit(1);
  }
  if (scope.includes("\u2014") || summary.includes("\u2014")) {
    console.error("Error: Em-dashes (\\u2014) are prohibited by workspace rules.");
    process.exit(1);
  }

  const md = fs.readFileSync(tasksPath, "utf-8");
  const marker = "<!-- TASK_LOG_END -->";
  if (!md.includes(marker)) {
    console.error(`Error: Marker ${marker} not found in TASKS.md`);
    process.exit(1);
  }

  const clean = (val) => val.replace(/\|/g, "/").trim();
  const row = `| ${getWatDate()} | ${clean(scope)} | \`${getShortCommit()}\` | ${clean(
    summary
  )} | ${clean(verification)} |`;

  const updated = md.replace(marker, `${row}\n${marker}`);
  fs.writeFileSync(tasksPath, updated, "utf-8");
  console.log(`Appended task log entry -> ${row}`);
}

const [, , cmd, ...args] = process.argv;

if (!cmd || cmd === "status") {
  printStatus();
} else if (cmd === "log") {
  appendLog(args[0], args[1], args[2]);
} else {
  console.error(`Unknown command '${cmd}'. Supported commands: status, log`);
  process.exit(1);
}
