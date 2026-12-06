"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  sha256HexFromUtf8,
  verifyMerkleInclusionProof,
  type MerkleInclusionProof,
} from "@votetrace/shared";
import type {
  AuditChainHealth,
  IntegrityCheckpointRecord,
  LegalHoldRecord,
  LegalHoldScope,
} from "@/lib/security-integrity-repo";
import { useLocale } from "@/lib/locale-context";
import {
  CheckCircle2,
  FileCheck2,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

interface BundleVerifyResult {
  validManifest: boolean;
  expectedSha256: string | null;
  computedSha256: string | null;
  merkleChecks: Array<{
    documentId: string;
    sha256Hash: string;
    checkpointCode: string;
    proofValid: boolean;
  }>;
  error?: string;
}

export function IntegrityClient({
  chainHealth,
  initialCheckpoints,
  canManageGovernance,
  reviewerRole,
  initialLegalHolds,
}: {
  chainHealth: AuditChainHealth;
  initialCheckpoints: IntegrityCheckpointRecord[];
  canManageGovernance: boolean;
  reviewerRole: string | null;
  initialLegalHolds: LegalHoldRecord[];
}) {
  const router = useRouter();
  const { t } = useLocale();
  const [bundleInput, setBundleInput] = useState("");
  const [verifyResult, setVerifyResult] = useState<BundleVerifyResult | null>(
    null
  );

  // Governance controls state (AUDITOR / ADMIN only)
  const [anchoring, setAnchoring] = useState(false);
  const [govMsg, setGovMsg] = useState<string | null>(null);
  const [govErr, setGovErr] = useState<string | null>(null);
  const [holdScope, setHoldScope] = useState<LegalHoldScope>("POLLING_UNIT");
  const [holdScopeId, setHoldScopeId] = useState("");
  const [holdAuthority, setHoldAuthority] = useState("");
  const [holdReason, setHoldReason] = useState("");
  const [creatingHold, setCreatingHold] = useState(false);

  function verifyEvidenceBundleOffline() {
    setVerifyResult(null);
    const raw = bundleInput.trim();
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const manifest = parsed.integrityManifest as
        | { bundleSha256?: string }
        | undefined;
      const expectedSha256 = manifest?.bundleSha256 ?? null;

      // Recompute deterministic SHA-256 over payload excluding integrityManifest
      const clone: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(parsed)) {
        if (k !== "integrityManifest") clone[k] = v;
      }
      const computedSha256 = sha256HexFromUtf8(JSON.stringify(clone));
      const validManifest =
        Boolean(expectedSha256) &&
        expectedSha256!.toLowerCase() === computedSha256.toLowerCase();

      const merkleChecks: BundleVerifyResult["merkleChecks"] = [];
      const submissions = Array.isArray(parsed.submissions)
        ? (parsed.submissions as Array<{
            documents?: Array<{
              id?: string;
              sha256Hash?: string;
              merkleInclusion?: {
                checkpointCode?: string;
                proof?: MerkleInclusionProof;
              } | null;
            }>;
          }>)
        : [];

      for (const sub of submissions) {
        for (const doc of sub.documents ?? []) {
          if (doc.merkleInclusion?.proof) {
            merkleChecks.push({
              documentId: doc.id ?? "document",
              sha256Hash: doc.sha256Hash ?? "",
              checkpointCode: doc.merkleInclusion.checkpointCode ?? "CHK",
              proofValid: verifyMerkleInclusionProof(doc.merkleInclusion.proof),
            });
          }
        }
      }

      setVerifyResult({
        validManifest,
        expectedSha256,
        computedSha256,
        merkleChecks,
      });
    } catch {
      setVerifyResult({
        validManifest: false,
        expectedSha256: null,
        computedSha256: null,
        merkleChecks: [],
        error: "Invalid JSON. Paste the full downloaded Evidence Bundle JSON.",
      });
    }
  }

  async function triggerCheckpoint() {
    setAnchoring(true);
    setGovErr(null);
    setGovMsg(null);
    try {
      const res = await fetch("/api/v1/integrity/checkpoints", {
        method: "POST",
      });
      const json = (await res.json().catch(() => ({}))) as {
        data?: { message?: string };
        error?: string;
      };
      if (!res.ok) {
        setGovErr(json.error ?? "Failed to anchor checkpoint.");
      } else {
        setGovMsg(json.data?.message ?? "Merkle checkpoint evaluated.");
        router.refresh();
      }
    } finally {
      setAnchoring(false);
    }
  }

  async function submitLegalHold(e: React.FormEvent) {
    e.preventDefault();
    setCreatingHold(true);
    setGovErr(null);
    setGovMsg(null);
    try {
      const res = await fetch("/api/v1/admin/legal-holds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: holdScope,
          scopeId: holdScopeId.trim(),
          authorityReference: holdAuthority.trim() || null,
          reason: holdReason.trim(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        data?: LegalHoldRecord;
        error?: string;
      };
      if (!res.ok) {
        setGovErr(json.error ?? "Failed to place legal hold.");
      } else {
        setGovMsg(`Placed legal hold ${json.data?.id}.`);
        setHoldScopeId("");
        setHoldAuthority("");
        setHoldReason("");
        router.refresh();
      }
    } finally {
      setCreatingHold(false);
    }
  }

  async function releaseHold(id: string) {
    const reason = window.prompt(
      "Enter neutral legal release rationale (minimum 20 characters):"
    );
    if (!reason || reason.trim().length < 20) return;

    setGovErr(null);
    setGovMsg(null);
    const res = await fetch(`/api/v1/admin/legal-holds/${id}/release`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ releaseReason: reason.trim() }),
    });
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setGovErr(json.error ?? "Failed to release legal hold.");
    } else {
      setGovMsg(`Released legal hold ${id}.`);
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      {/* 1. Live Audit-Chain Health */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <span className="vt-mono-label text-vt-secondary">
            AUDIT HASH CHAIN
          </span>
          <p
            className={`mt-2 flex items-center gap-2 font-display text-3xl ${
              !chainHealth.available
                ? "text-vt-amber"
                : chainHealth.isValid
                ? "text-vt-green"
                : "text-vt-orange"
            }`}
          >
            {chainHealth.isValid ? (
              <CheckCircle2 className="h-6 w-6" />
            ) : (
              <ShieldAlert className="h-6 w-6" />
            )}
            <span>
              {!chainHealth.available
                ? "PENDING 0007"
                : chainHealth.isValid
                ? "VERIFIED"
                : "ALERT"}
            </span>
          </p>
        </div>

        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <span className="vt-mono-label text-vt-secondary">
            VERIFIED AUDIT ROWS
          </span>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {chainHealth.verifiedRows.toLocaleString()}
          </p>
        </div>

        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <span className="vt-mono-label text-vt-secondary">
            MERKLE CHECKPOINTS
          </span>
          <p className="mt-2 font-display text-3xl text-vt-white tabular-nums">
            {initialCheckpoints.length}
          </p>
        </div>

        <div className="rounded-tile border border-vt-frame bg-vt-canvas p-5">
          <span className="vt-mono-label text-vt-secondary">
            NDPA / WORM POLICY
          </span>
          <p className="mt-2 font-mono text-xs text-vt-green">
            7Y WORM | 90D GPS PURGE | 30D DRAFTS
          </p>
        </div>
      </section>

      {/* 2. Offline Client-Side Evidence Bundle & Merkle Verifier */}
      <section className="rounded-feature border border-vt-green/70 bg-vt-canvas p-6 lg:p-8">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4 w-4 text-vt-green" />
          <h2 className="vt-mono-label text-vt-green">
            {t.offlineVerifierTitle}
          </h2>
        </div>
        <p className="mt-2 font-sans text-sm text-vt-muted">
          Paste any downloaded Polling-Unit Evidence Bundle JSON below. Your
          browser locally recomputes the FIPS 180-4 SHA-256 manifest digest and
          checks every embedded RFC 6962 Merkle inclusion proof without making
          any server call.
        </p>

        <textarea
          rows={5}
          value={bundleInput}
          onChange={(e) => setBundleInput(e.target.value)}
          placeholder='{"schemaVersion":"votetrace-evidence-bundle-1.1", ...}'
          className="mt-4 w-full rounded-tile border border-vt-frame bg-vt-slate p-3 font-mono text-xs text-vt-white placeholder:text-vt-secondary"
        />

        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={verifyEvidenceBundleOffline}
            className="vt-btn-primary"
          >
            VERIFY LOCALLY IN BROWSER
          </button>
          <button
            type="button"
            onClick={() => {
              setBundleInput("");
              setVerifyResult(null);
            }}
            className="vt-btn-secondary"
          >
            CLEAR
          </button>
        </div>

        {verifyResult && (
          <div
            className={`mt-4 rounded-tile border p-4 font-mono text-xs ${
              verifyResult.validManifest
                ? "border-vt-green bg-vt-slate/50 text-vt-green"
                : "border-vt-orange bg-vt-slate/50 text-vt-orange"
            }`}
          >
            {verifyResult.error ? (
              <p>{verifyResult.error}</p>
            ) : (
              <div className="space-y-1.5">
                <p className="font-bold">
                  MANIFEST INTEGRITY:{" "}
                  {verifyResult.validManifest
                    ? "VALID (EXACT SHA-256 MATCH)"
                    : "MISMATCH (BUNDLE ALTERED OR MISSING MANIFEST)"}
                </p>
                <p className="break-all text-vt-white">
                  EXPECTED: {verifyResult.expectedSha256 ?? "N/A"}
                </p>
                <p className="break-all text-vt-white">
                  COMPUTED: {verifyResult.computedSha256 ?? "N/A"}
                </p>
                {verifyResult.merkleChecks.length > 0 && (
                  <div className="mt-2 border-t border-vt-frame pt-2">
                    {verifyResult.merkleChecks.map((mc) => (
                      <p key={mc.documentId}>
                        DOC {mc.documentId.slice(0, 8)} ({mc.checkpointCode}):{" "}
                        {mc.proofValid ? "MERKLE PROOF VALID" : "PROOF INVALID"}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Published Merkle Checkpoints Ledger */}
      <section className="rounded-feature border border-vt-frame bg-vt-canvas p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-vt-green" />
          <h2 className="vt-mono-label text-vt-green">
            PUBLISHED RFC 6962 MERKLE &amp; RFC 3161 CHECKPOINTS
          </h2>
        </div>

        {initialCheckpoints.length === 0 ? (
          <p className="mt-3 font-sans text-sm text-vt-muted">
            No Merkle checkpoints have been anchored yet. Checkpoints are
            created automatically by the scheduled sweeper or on-demand by
            authorized auditors once migration 0007 is live.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-vt-frame text-vt-secondary">
                  <th className="py-2 pr-4">CODE</th>
                  <th className="py-2 pr-4">AUDIT RANGE</th>
                  <th className="py-2 pr-4">LEAVES</th>
                  <th className="py-2 pr-4">MERKLE ROOT (SHA-256)</th>
                  <th className="py-2 pr-4">RFC 3161</th>
                  <th className="py-2">CREATED (UTC)</th>
                </tr>
              </thead>
              <tbody>
                {initialCheckpoints.map((cp) => (
                  <tr
                    key={cp.id}
                    className="border-b border-vt-frame/50 text-vt-white"
                  >
                    <td className="py-2.5 pr-4 font-bold text-vt-green">
                      {cp.checkpointCode}
                    </td>
                    <td className="py-2.5 pr-4">
                      #{cp.fromAuditId}..#{cp.toAuditId}
                    </td>
                    <td className="py-2.5 pr-4">{cp.leafCount}</td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-vt-hover">
                      {cp.merkleRoot.slice(0, 20)}...
                    </td>
                    <td className="py-2.5 pr-4">{cp.rfc3161Status}</td>
                    <td className="py-2.5 text-vt-secondary">
                      {new Date(cp.createdAt).toISOString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4. RBAC Auditor / Admin Governance Console */}
      {canManageGovernance && (
        <section className="rounded-feature border border-vt-white bg-vt-canvas p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-vt-green" />
              <h2 className="vt-mono-label text-vt-green">
                RBAC AUDITOR &amp; LEGAL HOLD GOVERNANCE ({reviewerRole})
              </h2>
            </div>
            <button
              type="button"
              disabled={anchoring}
              onClick={triggerCheckpoint}
              className="vt-btn-primary disabled:opacity-50"
            >
              {anchoring ? "ANCHORING..." : "ANCHOR MERKLE CHECKPOINT NOW"}
            </button>
          </div>

          {govErr && (
            <p className="mt-4 rounded-tile border border-vt-orange bg-vt-slate px-3 py-2 font-mono text-xs text-vt-orange">
              {govErr}
            </p>
          )}
          {govMsg && (
            <p className="mt-4 rounded-tile border border-vt-green bg-vt-slate px-3 py-2 font-mono text-xs text-vt-green">
              {govMsg}
            </p>
          )}

          <form
            onSubmit={submitLegalHold}
            className="mt-6 grid gap-3 border-t border-vt-frame pt-5 md:grid-cols-2"
          >
            <select
              value={holdScope}
              onChange={(e) => setHoldScope(e.target.value as LegalHoldScope)}
              className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white"
            >
              <option value="POLLING_UNIT">SCOPE: POLLING UNIT</option>
              <option value="SUBMISSION">SCOPE: SUBMISSION</option>
              <option value="ELECTION">SCOPE: ELECTION</option>
            </select>

            <input
              type="text"
              value={holdScopeId}
              onChange={(e) => setHoldScopeId(e.target.value)}
              placeholder="Target UUID (Polling Unit / Submission / Election)"
              className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white placeholder:text-vt-secondary"
            />

            <input
              type="text"
              value={holdAuthority}
              onChange={(e) => setHoldAuthority(e.target.value)}
              placeholder="Court Order / Tribunal / Investigation Ref (Optional)"
              className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2.5 font-mono text-xs text-vt-white placeholder:text-vt-secondary md:col-span-2"
            />

            <textarea
              rows={2}
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
              placeholder="Legal hold rationale (minimum 20 characters)..."
              className="rounded-tile border border-vt-frame bg-vt-slate px-3 py-2 font-sans text-sm text-vt-white placeholder:text-vt-secondary md:col-span-2"
            />

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={creatingHold}
                className="vt-btn-outline disabled:opacity-50"
              >
                {creatingHold ? "PLACING LEGAL HOLD..." : "PLACE LEGAL HOLD"}
              </button>
            </div>
          </form>

          {initialLegalHolds.length > 0 && (
            <div className="mt-6 space-y-2 border-t border-vt-frame pt-5">
              <span className="vt-mono-label text-vt-secondary">
                RECORDED LEGAL HOLDS ({initialLegalHolds.length})
              </span>
              {initialLegalHolds.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-tile border border-vt-frame bg-vt-slate/40 p-3.5 font-mono text-xs"
                >
                  <div>
                    <p className="font-bold text-vt-white">
                      {h.scope} | {h.scopeId}
                    </p>
                    <p className="mt-0.5 font-sans text-xs text-vt-muted">
                      {h.reason}
                    </p>
                  </div>
                  {h.isActive ? (
                    <button
                      type="button"
                      onClick={() => releaseHold(h.id)}
                      className="rounded-full border border-vt-amber px-3 py-1 text-[11px] font-bold text-vt-amber hover:bg-vt-amber hover:text-vt-black"
                    >
                      RELEASE HOLD
                    </button>
                  ) : (
                    <span className="text-vt-secondary">RELEASED</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
