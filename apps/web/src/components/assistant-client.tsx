"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MAX_ASSISTANT_QUERY_LENGTH,
  type AssistantQueryResponse,
} from "@votetrace/shared";
import {
  AlertTriangle,
  ArrowUpRight,
  Database,
  Send,
  ShieldAlert,
} from "lucide-react";

interface ScopeOption {
  id: string;
  label: string;
}

const STARTER_PROMPTS = [
  "Show national polling-unit coverage by geopolitical zone",
  "List 2027 Presidential candidates and running mates",
  "Show Lagos State reporting summary",
  "Show 2027 Governorship candidates in Kano",
  "Show polling units with conflicting submissions",
  "Compare citizen evidence vs official INEC discrepancies",
  "List polling units with missing photo evidence",
  "Who is winning the 2027 presidential election?",
];

export function AssistantClient({
  states,
  elections,
}: {
  states: ScopeOption[];
  elections: ScopeOption[];
}) {
  const [query, setQuery] = useState("");
  const [stateId, setStateId] = useState("");
  const [electionId, setElectionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<AssistantQueryResponse | null>(null);

  async function runQuery(promptText: string) {
    const clean = promptText.trim();
    if (!clean) return;
    setQuery(clean);
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/v1/assistant/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: clean,
          electionId: electionId || undefined,
          stateId: stateId ? Number(stateId) : undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        data?: AssistantQueryResponse;
        error?: string;
      };
      if (!res.ok || !json.data) {
        setError(json.error ?? "Failed to execute grounded query.");
        return;
      }
      setResponse(json.data);
    } catch {
      setError("Network error while querying grounded analytics endpoint.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runQuery(query);
  }

  return (
    <div className="space-y-6">
      {/* Query Console */}
      <section className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-vt-green" />
            <span className="vt-mono-label text-vt-green">
              DETERMINISTIC SQL-GROUNDED CIVIC QUERY CONSOLE
            </span>
          </div>
          <span className="font-mono text-[11px] text-vt-secondary tabular-nums">
            {query.length} / {MAX_ASSISTANT_QUERY_LENGTH} CHARS
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              aria-label="Scope query to state"
              value={stateId}
              onChange={(e) => setStateId(e.target.value)}
              className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
            >
              <option value="">SCOPE: ALL 36 STATES + FCT</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Scope query to election"
              value={electionId}
              onChange={(e) => setElectionId(e.target.value)}
              className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
            >
              <option value="">SCOPE: ALL 2027 ELECTIONS</option>
              {elections.map((el) => (
                <option key={el.id} value={el.id}>
                  {el.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              maxLength={MAX_ASSISTANT_QUERY_LENGTH}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask about polling-unit coverage, 2027 candidates, conflicting PUs, or INEC discrepancies..."
              className="flex-1 rounded-tile border border-vt-frame bg-vt-slate px-4 py-3 font-sans text-sm text-vt-white placeholder:text-vt-secondary focus:border-vt-green focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="vt-btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{loading ? "QUERYING..." : "RUN GROUNDED QUERY"}</span>
            </button>
          </div>
        </form>

        {/* Starter Prompt Chips */}
        <div className="mt-5 border-t border-vt-frame pt-4">
          <span className="block font-mono text-[10px] font-bold uppercase tracking-[1.4px] text-vt-secondary">
            SAMPLE CIVIC QUERIES & RULE 15 GUARDRAIL TEST
          </span>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((prompt) => {
              const isGuardrailDemo = prompt.toLowerCase().includes("winning");
              return (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => runQuery(prompt)}
                  className={`rounded-full border px-3 py-1.5 font-mono text-[11px] transition ${
                    isGuardrailDemo
                      ? "border-vt-amber/70 bg-vt-slate/70 text-vt-amber hover:border-vt-amber"
                      : "border-vt-frame bg-vt-slate/50 text-vt-white hover:border-vt-green hover:text-vt-green"
                  }`}
                >
                  {prompt}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-tile border border-vt-orange bg-vt-slate px-4 py-2.5 font-mono text-xs text-vt-orange">
            {error}
          </p>
        )}
      </section>

      {/* Grounded Response Card */}
      {response && (
        <section
          className={`rounded-feature border p-6 lg:p-8 ${
            response.status === "ANSWERED"
              ? "border-vt-green bg-vt-canvas"
              : "border-vt-amber bg-vt-canvas"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-tile px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[1.5px] ${
                response.status === "ANSWERED"
                  ? "bg-vt-green text-vt-black"
                  : "bg-vt-amber text-vt-black"
              }`}
            >
              {response.status === "ANSWERED" ? (
                <Database className="h-3.5 w-3.5" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5" />
              )}
              <span>
                {response.status === "ANSWERED"
                  ? `SQL-GROUNDED | TOOL: ${response.toolUsed}`
                  : response.status.replaceAll("_", " ")}
              </span>
            </span>
          </div>

          <p className="mt-4 font-sans text-base leading-relaxed text-vt-white">
            {response.answerText}
          </p>

          {/* Mandatory Non-Removable Completeness Disclaimer */}
          <div className="mt-4 flex items-start gap-2.5 rounded-tile border border-vt-frame bg-vt-slate/60 p-4">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-vt-amber" />
            <p className="font-mono text-[11px] leading-relaxed text-vt-secondary">
              {response.completenessDisclaimer}
            </p>
          </div>

          {/* Inline Bar Chart */}
          {response.chartSpec && response.chartSpec.bars.length > 0 && (
            <div className="mt-6 rounded-tile border border-vt-frame bg-vt-slate/30 p-5">
              <h3 className="vt-mono-label text-vt-green">
                {response.chartSpec.title}
              </h3>
              <p className="mt-1 font-sans text-xs text-vt-muted">
                {response.chartSpec.subtitle}
              </p>
              <div className="mt-4 space-y-3">
                {(() => {
                  const maxVal = Math.max(
                    1,
                    ...response.chartSpec.bars.map((b) => b.value)
                  );
                  return response.chartSpec.bars.map((bar) => {
                    const widthPct = Math.max(
                      4,
                      Math.round((bar.value / maxVal) * 100)
                    );
                    return (
                      <div key={bar.label} className="space-y-1">
                        <div className="flex items-baseline justify-between gap-2 font-mono text-xs tabular-nums">
                          <span className="font-bold text-vt-white">
                            {bar.label}
                          </span>
                          <span className="text-vt-secondary">
                            {bar.value.toLocaleString()}{" "}
                            {response.chartSpec?.unitLabel}
                            {bar.secondaryLabel
                              ? ` | ${bar.secondaryLabel}`
                              : ""}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-vt-canvas">
                          <div
                            className="h-full rounded-full bg-vt-green"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}

          {/* Inline Structured Table */}
          {response.tableSpec && response.tableSpec.rows.length > 0 && (
            <div className="mt-6 overflow-x-auto rounded-tile border border-vt-frame bg-vt-slate/30 p-5">
              <h3 className="vt-mono-label text-vt-white">
                {response.tableSpec.title}
              </h3>
              <table className="mt-3 w-full border-collapse text-left font-mono text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-vt-frame text-vt-secondary">
                    {response.tableSpec.columns.map((col) => (
                      <th key={col} className="py-2 pr-4 uppercase">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {response.tableSpec.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="border-b border-vt-frame/40 text-vt-white"
                    >
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="py-2 pr-4">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Mandatory Citations */}
          {response.citations.length > 0 && (
            <div className="mt-6 border-t border-vt-frame pt-5">
              <span className="vt-mono-label text-vt-secondary">
                VERIFIED RECORD CITATIONS ({response.citations.length})
              </span>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {response.citations.map((cit, idx) => (
                  <Link
                    key={`${cit.href}-${idx}`}
                    href={cit.href}
                    className="flex items-center justify-between gap-2 rounded-tile border border-vt-frame bg-vt-slate/40 p-3.5 transition hover:border-vt-green"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-bold text-vt-green">
                        {cit.label}
                      </p>
                      {cit.detail && (
                        <p className="mt-0.5 truncate font-sans text-xs text-vt-muted">
                          {cit.detail}
                        </p>
                      )}
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-vt-secondary" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Follow-up Prompts */}
          {response.followUpPrompts.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-vt-frame pt-4">
              {response.followUpPrompts.map((fp) => (
                <button
                  key={fp}
                  type="button"
                  onClick={() => runQuery(fp)}
                  className="rounded-full border border-vt-frame bg-vt-slate/40 px-3 py-1 font-mono text-[11px] text-vt-secondary hover:border-vt-green hover:text-vt-green"
                >
                  {fp}
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
