import crypto from "node:crypto";
import {
  buildMerkleInclusionProof,
  buildRfc3161TimeStampReqDer,
  computeMerkleRoot,
  type MerkleInclusionProof,
} from "@votetrace/shared";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type LegalHoldScope = "SUBMISSION" | "POLLING_UNIT" | "ELECTION";
export type DocumentPublicAccessState = "PUBLIC" | "RESTRICTED" | "TAKEN_DOWN";

export function canManageSecurityComplianceRole(role: string): boolean {
  return role === "AUDITOR" || role === "ADMIN";
}

export interface AuditChainHealth {
  available: boolean;
  isValid: boolean;
  verifiedRows: number;
  brokenAtId: number | null;
  headId: number | null;
  headEventHash: string | null;
  checkedAt: string;
}

export interface IntegrityCheckpointRecord {
  id: string;
  checkpointCode: string;
  fromAuditId: number;
  toAuditId: number;
  headEventHash: string;
  documentCount: number;
  leafCount: number;
  merkleRoot: string;
  rfc3161Status: "LOCAL_CHECKPOINT_ONLY" | "ANCHORED" | "FAILED";
  rfc3161TsaUrl: string | null;
  rfc3161TstBase64: string | null;
  externalAnchorStatus: "NOT_CONFIGURED" | "SYNCED" | "FAILED";
  externalAnchorMeta: Record<string, unknown>;
  createdAt: string;
}

export interface LegalHoldRecord {
  id: string;
  scope: LegalHoldScope;
  scopeId: string;
  electionId: string | null;
  reason: string;
  authorityReference: string | null;
  placedAt: string;
  releasedAt: string | null;
  releaseReason: string | null;
  isActive: boolean;
}

function generateCheckpointCode(): string {
  const year = new Date().getUTCFullYear();
  const hex = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `CHK-${year}-${hex}`;
}

async function requestRfc3161Timestamp(merkleRootHex: string): Promise<{
  status: "LOCAL_CHECKPOINT_ONLY" | "ANCHORED" | "FAILED";
  tsaUrl: string | null;
  tstBase64: string | null;
}> {
  const tsaUrl = process.env.RFC3161_TSA_URL?.trim() || null;
  if (!tsaUrl) {
    return { status: "LOCAL_CHECKPOINT_ONLY", tsaUrl: null, tstBase64: null };
  }

  try {
    const reqDer = buildRfc3161TimeStampReqDer(merkleRootHex);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(tsaUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/timestamp-query",
        Accept: "application/timestamp-reply",
      },
      body: Buffer.from(reqDer),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { status: "FAILED", tsaUrl, tstBase64: null };
    }
    const respBuf = Buffer.from(await res.arrayBuffer());
    return {
      status: respBuf.length > 0 ? "ANCHORED" : "FAILED",
      tsaUrl,
      tstBase64: respBuf.length > 0 ? respBuf.toString("base64") : null,
    };
  } catch {
    return { status: "FAILED", tsaUrl, tstBase64: null };
  }
}

async function syncOffAccountWebhook(payload: {
  checkpointCode: string;
  fromAuditId: number;
  toAuditId: number;
  headEventHash: string;
  merkleRoot: string;
  leafCount: number;
  createdAt: string;
}): Promise<{
  status: "NOT_CONFIGURED" | "SYNCED" | "FAILED";
  meta: Record<string, unknown>;
}> {
  const webhookUrl = process.env.OFF_ACCOUNT_CHECKPOINT_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return { status: "NOT_CONFIGURED", meta: {} };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.OFF_ACCOUNT_CHECKPOINT_TOKEN
          ? { Authorization: `Bearer ${process.env.OFF_ACCOUNT_CHECKPOINT_TOKEN}` }
          : {}),
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);
    return {
      status: res.ok ? "SYNCED" : "FAILED",
      meta: { httpStatus: res.status, syncedAt: new Date().toISOString() },
    };
  } catch (err) {
    return {
      status: "FAILED",
      meta: { error: err instanceof Error ? err.message : "Webhook timeout" },
    };
  }
}

export const securityIntegrityRepo = {
  async verifyAuditChainStatus(limit = 10000): Promise<AuditChainHealth> {
    if (!isSupabaseServiceRoleConfigured()) {
      return {
        available: false,
        isValid: true,
        verifiedRows: 0,
        brokenAtId: null,
        headId: null,
        headEventHash: null,
        checkedAt: new Date().toISOString(),
      };
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.rpc("verify_audit_events_chain", {
      p_limit: limit,
    });

    if (error || !data || typeof data !== "object") {
      return {
        available: false,
        isValid: false,
        verifiedRows: 0,
        brokenAtId: null,
        headId: null,
        headEventHash: null,
        checkedAt: new Date().toISOString(),
      };
    }

    const obj = data as {
      is_valid?: boolean;
      verified_rows?: number;
      broken_at_id?: number | null;
      head_id?: number | null;
      head_event_hash?: string | null;
      checked_at?: string;
    };

    return {
      available: true,
      isValid: Boolean(obj.is_valid),
      verifiedRows: Number(obj.verified_rows ?? 0),
      brokenAtId: obj.broken_at_id ?? null,
      headId: obj.head_id ?? null,
      headEventHash: obj.head_event_hash ?? null,
      checkedAt: obj.checked_at ?? new Date().toISOString(),
    };
  },

  async listCheckpoints(limit = 25): Promise<IntegrityCheckpointRecord[]> {
    if (!isSupabaseServiceRoleConfigured()) return [];
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("integrity_checkpoints")
      .select(
        "id, checkpoint_code, from_audit_id, to_audit_id, head_event_hash, document_count, leaf_count, merkle_root, rfc3161_status, rfc3161_tsa_url, rfc3161_tst_base64, external_anchor_status, external_anchor_meta, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(Math.min(Math.max(limit, 1), 100));

    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id,
      checkpointCode: row.checkpoint_code,
      fromAuditId: Number(row.from_audit_id),
      toAuditId: Number(row.to_audit_id),
      headEventHash: row.head_event_hash,
      documentCount: Number(row.document_count ?? 0),
      leafCount: Number(row.leaf_count),
      merkleRoot: row.merkle_root,
      rfc3161Status: row.rfc3161_status,
      rfc3161TsaUrl: row.rfc3161_tsa_url ?? null,
      rfc3161TstBase64: row.rfc3161_tst_base64 ?? null,
      externalAnchorStatus: row.external_anchor_status,
      externalAnchorMeta:
        (row.external_anchor_meta as Record<string, unknown>) ?? {},
      createdAt: row.created_at,
    }));
  },

  async findDocumentInclusionProof(sha256Hash: string): Promise<{
    checkpointCode: string;
    merkleRoot: string;
    rfc3161Status: string;
    createdAt: string;
    proof: MerkleInclusionProof;
  } | null> {
    if (!isSupabaseServiceRoleConfigured()) return null;
    const clean = sha256Hash.trim().toLowerCase();
    const admin = createSupabaseAdminClient();
    const { data: rows } = await admin
      .from("integrity_checkpoints")
      .select("checkpoint_code, merkle_root, leaf_hashes, rfc3161_status, created_at")
      .order("created_at", { ascending: false })
      .limit(30);

    for (const row of rows ?? []) {
      const leaves = Array.isArray(row.leaf_hashes)
        ? (row.leaf_hashes as string[])
        : [];
      const proof = buildMerkleInclusionProof(leaves, clean);
      if (proof) {
        return {
          checkpointCode: row.checkpoint_code,
          merkleRoot: row.merkle_root,
          rfc3161Status: row.rfc3161_status,
          createdAt: row.created_at,
          proof,
        };
      }
    }
    return null;
  },

  async buildAndAnchorCheckpoint(
    actorUserId?: string | null,
    actorRole = "SYSTEM"
  ): Promise<{ created: boolean; checkpoint: IntegrityCheckpointRecord | null; message: string }> {
    if (!isSupabaseServiceRoleConfigured()) {
      return {
        created: false,
        checkpoint: null,
        message: "Supabase service role not configured.",
      };
    }

    const admin = createSupabaseAdminClient();
    const { data: lastChk } = await admin
      .from("integrity_checkpoints")
      .select("to_audit_id, created_at")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const prevAuditId = Number(lastChk?.to_audit_id ?? 0);

    const [{ data: newAuditRows }, { data: newDocRows }] = await Promise.all([
      admin
        .from("audit_events")
        .select("id, event_hash")
        .gt("id", prevAuditId)
        .order("id", { ascending: true })
        .limit(2000),
      lastChk?.created_at
        ? admin
            .from("result_documents")
            .select("sha256_hash")
            .gt("uploaded_at", lastChk.created_at)
            .order("uploaded_at", { ascending: true })
            .limit(2000)
        : admin
            .from("result_documents")
            .select("sha256_hash")
            .order("uploaded_at", { ascending: true })
            .limit(2000),
    ]);

    const auditHashes = (newAuditRows ?? []).map((r) => String(r.event_hash).trim().toLowerCase());
    const docHashes = (newDocRows ?? []).map((r) => String(r.sha256_hash).trim().toLowerCase());
    const allLeaves = [...new Set([...auditHashes, ...docHashes])];

    if (allLeaves.length === 0) {
      return {
        created: false,
        checkpoint: null,
        message: "No new uncheckpointed audit events or documents to anchor.",
      };
    }

    const fromAuditId =
      newAuditRows && newAuditRows.length > 0
        ? Number(newAuditRows[0].id)
        : prevAuditId;
    const toAuditId =
      newAuditRows && newAuditRows.length > 0
        ? Number(newAuditRows[newAuditRows.length - 1].id)
        : prevAuditId;
    const headEventHash =
      newAuditRows && newAuditRows.length > 0
        ? String(newAuditRows[newAuditRows.length - 1].event_hash).trim().toLowerCase()
        : allLeaves[allLeaves.length - 1];

    const merkleRoot = computeMerkleRoot(allLeaves);
    const checkpointCode = generateCheckpointCode();
    const createdAt = new Date().toISOString();

    const [tsa, extAnchor] = await Promise.all([
      requestRfc3161Timestamp(merkleRoot),
      syncOffAccountWebhook({
        checkpointCode,
        fromAuditId,
        toAuditId,
        headEventHash,
        merkleRoot,
        leafCount: allLeaves.length,
        createdAt,
      }),
    ]);

    const { data: inserted, error } = await admin
      .from("integrity_checkpoints")
      .insert({
        checkpoint_code: checkpointCode,
        from_audit_id: fromAuditId,
        to_audit_id: toAuditId,
        head_event_hash: headEventHash,
        document_count: docHashes.length,
        leaf_count: allLeaves.length,
        merkle_root: merkleRoot,
        leaf_hashes: allLeaves,
        rfc3161_status: tsa.status,
        rfc3161_tsa_url: tsa.tsaUrl,
        rfc3161_tst_base64: tsa.tstBase64,
        external_anchor_status: extAnchor.status,
        external_anchor_meta: extAnchor.meta,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    await admin.from("audit_events").insert({
      actor_user_id: actorUserId ?? null,
      actor_type: actorRole,
      entity_table: "integrity_checkpoints",
      entity_id: inserted.id,
      action: "MERKLE_CHECKPOINT_ANCHORED",
      new_state: {
        checkpointCode,
        merkleRoot,
        leafCount: allLeaves.length,
        rfc3161Status: tsa.status,
        externalAnchorStatus: extAnchor.status,
      },
      event_hash: "0".repeat(64),
    });

    return {
      created: true,
      checkpoint: {
        id: inserted.id,
        checkpointCode: inserted.checkpoint_code,
        fromAuditId: Number(inserted.from_audit_id),
        toAuditId: Number(inserted.to_audit_id),
        headEventHash: inserted.head_event_hash,
        documentCount: Number(inserted.document_count),
        leafCount: Number(inserted.leaf_count),
        merkleRoot: inserted.merkle_root,
        rfc3161Status: inserted.rfc3161_status,
        rfc3161TsaUrl: inserted.rfc3161_tsa_url ?? null,
        rfc3161TstBase64: inserted.rfc3161_tst_base64 ?? null,
        externalAnchorStatus: inserted.external_anchor_status,
        externalAnchorMeta:
          (inserted.external_anchor_meta as Record<string, unknown>) ?? {},
        createdAt: inserted.created_at,
      },
      message: `Anchored checkpoint ${checkpointCode} across ${allLeaves.length} leaves.`,
    };
  },

  async listLegalHolds(
    actorRole: string,
    includeReleased = true
  ): Promise<LegalHoldRecord[]> {
    if (!canManageSecurityComplianceRole(actorRole)) {
      throw new Error("Forbidden: AUDITOR or ADMIN role required.");
    }
    if (!isSupabaseServiceRoleConfigured()) return [];

    const admin = createSupabaseAdminClient();
    let q = admin
      .from("legal_holds")
      .select(
        "id, scope, scope_id, election_id, reason, authority_reference, placed_at, released_at, release_reason"
      )
      .order("placed_at", { ascending: false })
      .limit(100);
    if (!includeReleased) {
      q = q.is("released_at", null);
    }

    const { data, error } = await q;
    if (error || !data) return [];

    return data.map((h) => ({
      id: h.id,
      scope: h.scope as LegalHoldScope,
      scopeId: h.scope_id,
      electionId: h.election_id ?? null,
      reason: h.reason,
      authorityReference: h.authority_reference ?? null,
      placedAt: h.placed_at,
      releasedAt: h.released_at ?? null,
      releaseReason: h.release_reason ?? null,
      isActive: h.released_at === null,
    }));
  },

  async createLegalHold(
    actorUserId: string,
    actorRole: string,
    input: {
      scope: LegalHoldScope;
      scopeId: string;
      electionId?: string | null;
      reason: string;
      authorityReference?: string | null;
    }
  ): Promise<LegalHoldRecord> {
    if (!canManageSecurityComplianceRole(actorRole)) {
      throw new Error("Forbidden: AUDITOR or ADMIN role required.");
    }
    if (!["SUBMISSION", "POLLING_UNIT", "ELECTION"].includes(input.scope)) {
      throw new Error("scope must be SUBMISSION, POLLING_UNIT, or ELECTION.");
    }
    if (!UUID_REGEX.test(input.scopeId)) {
      throw new Error("scopeId must be a valid UUID.");
    }
    if (input.electionId && !UUID_REGEX.test(input.electionId)) {
      throw new Error("electionId must be a valid UUID when provided.");
    }
    const cleanReason = (input.reason ?? "").trim();
    if (cleanReason.length < 20) {
      throw new Error("Legal hold reason must be at least 20 characters.");
    }
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Supabase service role not configured.");
    }

    const admin = createSupabaseAdminClient();
    const { data: hold, error } = await admin
      .from("legal_holds")
      .insert({
        scope: input.scope,
        scope_id: input.scopeId,
        election_id: input.electionId ?? null,
        reason: cleanReason,
        authority_reference: input.authorityReference?.trim() || null,
        placed_by: actorUserId,
      })
      .select("*")
      .single();

    if (error) throw new Error(error.message);

    await admin.from("audit_events").insert({
      actor_user_id: actorUserId,
      actor_type: actorRole,
      entity_table: "legal_holds",
      entity_id: hold.id,
      action: "LEGAL_HOLD_PLACED",
      new_state: {
        scope: hold.scope,
        scopeId: hold.scope_id,
        authorityReference: hold.authority_reference,
      },
      event_hash: "0".repeat(64),
    });

    return {
      id: hold.id,
      scope: hold.scope as LegalHoldScope,
      scopeId: hold.scope_id,
      electionId: hold.election_id ?? null,
      reason: hold.reason,
      authorityReference: hold.authority_reference ?? null,
      placedAt: hold.placed_at,
      releasedAt: hold.released_at ?? null,
      releaseReason: hold.release_reason ?? null,
      isActive: true,
    };
  },

  async releaseLegalHold(
    holdId: string,
    actorUserId: string,
    actorRole: string,
    releaseReason: string
  ): Promise<LegalHoldRecord> {
    if (!canManageSecurityComplianceRole(actorRole)) {
      throw new Error("Forbidden: AUDITOR or ADMIN role required.");
    }
    if (!UUID_REGEX.test(holdId)) {
      throw new Error("Invalid legal hold UUID.");
    }
    const cleanReason = (releaseReason ?? "").trim();
    if (cleanReason.length < 20) {
      throw new Error("Release rationale must be at least 20 characters.");
    }
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Supabase service role not configured.");
    }

    const admin = createSupabaseAdminClient();
    const { data: updated, error } = await admin
      .from("legal_holds")
      .update({
        released_by: actorUserId,
        released_at: new Date().toISOString(),
        release_reason: cleanReason,
      })
      .eq("id", holdId)
      .is("released_at", null)
      .select("*")
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!updated) {
      throw new Error("Active legal hold not found or already released.");
    }

    await admin.from("audit_events").insert({
      actor_user_id: actorUserId,
      actor_type: actorRole,
      entity_table: "legal_holds",
      entity_id: updated.id,
      action: "LEGAL_HOLD_RELEASED",
      new_state: {
        scope: updated.scope,
        scopeId: updated.scope_id,
        releasedAt: updated.released_at,
      },
      event_hash: "0".repeat(64),
    });

    return {
      id: updated.id,
      scope: updated.scope as LegalHoldScope,
      scopeId: updated.scope_id,
      electionId: updated.election_id ?? null,
      reason: updated.reason,
      authorityReference: updated.authority_reference ?? null,
      placedAt: updated.placed_at,
      releasedAt: updated.released_at,
      releaseReason: updated.release_reason,
      isActive: false,
    };
  },

  async updateDocumentPublicAccess(
    documentId: string,
    actorUserId: string,
    actorRole: string,
    input: {
      publicAccessState: DocumentPublicAccessState;
      reason: string;
    }
  ): Promise<{ id: string; publicAccessState: DocumentPublicAccessState }> {
    if (!canManageSecurityComplianceRole(actorRole)) {
      throw new Error("Forbidden: AUDITOR or ADMIN role required.");
    }
    if (!UUID_REGEX.test(documentId)) {
      throw new Error("Invalid document UUID.");
    }
    if (!["PUBLIC", "RESTRICTED", "TAKEN_DOWN"].includes(input.publicAccessState)) {
      throw new Error("Invalid publicAccessState.");
    }
    const cleanReason = (input.reason ?? "").trim();
    if (cleanReason.length < 20) {
      throw new Error("Access state rationale must be at least 20 characters.");
    }
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Supabase service role not configured.");
    }

    const admin = createSupabaseAdminClient();
    const { data: existing } = await admin
      .from("result_documents")
      .select("id, public_access_state")
      .eq("id", documentId)
      .maybeSingle();
    if (!existing) throw new Error("Document not found.");

    const { error } = await admin
      .from("result_documents")
      .update({ public_access_state: input.publicAccessState })
      .eq("id", documentId);
    if (error) throw new Error(error.message);

    await admin.from("audit_events").insert({
      actor_user_id: actorUserId,
      actor_type: actorRole,
      entity_table: "result_documents",
      entity_id: documentId,
      action: "DOCUMENT_PUBLIC_ACCESS_UPDATED",
      previous_state: { publicAccessState: existing.public_access_state },
      new_state: {
        publicAccessState: input.publicAccessState,
        reasonLength: cleanReason.length,
      },
      event_hash: "0".repeat(64),
    });

    return { id: documentId, publicAccessState: input.publicAccessState };
  },

  async runScheduledMaintenance(): Promise<{
    staleDraftsPurged: number;
    privateLocationsPurged: number;
    checkpointAnchored: boolean;
    checkpointCode: string | null;
  }> {
    if (!isSupabaseServiceRoleConfigured()) {
      return {
        staleDraftsPurged: 0,
        privateLocationsPurged: 0,
        checkpointAnchored: false,
        checkpointCode: null,
      };
    }

    const admin = createSupabaseAdminClient();
    const [{ data: draftsPurged }, { data: locPurged }] = await Promise.all([
      admin.rpc("purge_stale_drafts"),
      admin.rpc("purge_expired_private_location"),
    ]);

    const chk = await this.buildAndAnchorCheckpoint(null, "SYSTEM");
    return {
      staleDraftsPurged: Number(draftsPurged ?? 0),
      privateLocationsPurged: Number(locPurged ?? 0),
      checkpointAnchored: chk.created,
      checkpointCode: chk.checkpoint?.checkpointCode ?? null,
    };
  },
};
