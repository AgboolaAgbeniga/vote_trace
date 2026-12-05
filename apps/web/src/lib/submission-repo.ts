import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  type AuthenticatedCitizen,
  type LocationVerificationStatus,
  type ManualTallyInput,
  type SubmissionDocumentRecord,
  type SubmissionHistoryItem,
  type SubmissionMethod,
  type SubmissionReceipt,
  type SubmissionStatus,
  validateManualTally,
} from "@votetrace/shared";
import { electoralRepo } from "@/lib/electoral-repo";
import { evidenceStorage } from "@/lib/evidence-storage";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "application/pdf",
]);
const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function deterministicUuid(namespace: string, key: string): string {
  const hash = crypto
    .createHash("sha256")
    .update(`votetrace:${namespace}:${key}`)
    .digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

function generateEvidenceReferenceNo(stateCode: string): string {
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `VTN-2027-${stateCode.toUpperCase()}-${rand}`;
}

function generateShareSlug(): string {
  return crypto.randomBytes(8).toString("hex");
}

interface LocalSubmissionRecord {
  receipt: SubmissionReceipt;
  userId: string;
  draftDocuments: Array<{
    id: string;
    fileName: string;
    mimeType: string;
    fileSizeBytes: number;
    sha256Hash: string;
    stagingKey: string;
    qualityWarnings: string[];
    uploadedAt: string;
  }>;
}

interface LocalSubmissionStore {
  submissions: LocalSubmissionRecord[];
}

function getLocalSubmissionsPath(): string {
  const repoCheck = path.resolve(process.cwd(), "../../pnpm-workspace.yaml");
  return fs.existsSync(repoCheck)
    ? path.resolve(process.cwd(), "../../.local-evidence-vault/submissions.json")
    : path.resolve(process.cwd(), ".local-evidence-vault/submissions.json");
}

function readLocalSubmissions(): LocalSubmissionStore {
  const p = getLocalSubmissionsPath();
  if (!fs.existsSync(p)) return { submissions: [] };
  try {
    return JSON.parse(fs.readFileSync(p, "utf-8")) as LocalSubmissionStore;
  } catch {
    return { submissions: [] };
  }
}

function writeLocalSubmissions(store: LocalSubmissionStore): void {
  const p = getLocalSubmissionsPath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(store, null, 2), "utf-8");
}

/**
 * Resolves a seed polling-unit ID or puCode to its live PostgreSQL UUID.
 */
async function resolveLivePollingUnitUuid(
  pollingUnitIdOrCode: string
): Promise<{ liveUuid: string; seedPu: ReturnType<typeof electoralRepo.getPollingUnits>[number] }> {
  const allPus = electoralRepo.getPollingUnits();
  const seedPu = allPus.find(
    (p) => p.id === pollingUnitIdOrCode || p.puCode === pollingUnitIdOrCode
  );

  if (isSupabaseServiceRoleConfigured()) {
    const admin = createSupabaseAdminClient();
    if (UUID_REGEX.test(pollingUnitIdOrCode)) {
      const { data } = await admin
        .from("polling_units")
        .select("id, pu_code")
        .eq("id", pollingUnitIdOrCode)
        .maybeSingle();
      if (data) {
        const matchedSeed =
          allPus.find((p) => p.puCode === data.pu_code) ?? allPus[0];
        return { liveUuid: data.id, seedPu: matchedSeed };
      }
    }
    if (seedPu) {
      const { data } = await admin
        .from("polling_units")
        .select("id")
        .eq("pu_code", seedPu.puCode)
        .maybeSingle();
      if (data) {
        return { liveUuid: data.id, seedPu };
      }
    }
  }

  if (!seedPu) {
    throw new Error(`Polling unit '${pollingUnitIdOrCode}' was not found.`);
  }
  return { liveUuid: seedPu.id, seedPu };
}

async function resolveLiveElectionUuid(electionId: string) {
  const seedElection = electoralRepo.getElectionById(electionId);

  if (isSupabaseServiceRoleConfigured()) {
    const admin = createSupabaseAdminClient();
    const candidateUuid = UUID_REGEX.test(electionId)
      ? electionId
      : deterministicUuid("election", electionId);

    const { data } = await admin
      .from("elections")
      .select("id, title, category")
      .eq("id", candidateUuid)
      .maybeSingle();

    if (data) {
      const matchedSeed =
        seedElection ??
        electoralRepo.getElections().find((e) => e.title === data.title);
      if (matchedSeed) {
        return { liveUuid: data.id, seedElection: matchedSeed };
      }
    }
  }

  if (!seedElection) {
    throw new Error(`Election '${electionId}' was not found.`);
  }
  return {
    liveUuid: deterministicUuid("election", seedElection.id),
    seedElection,
  };
}

export const submissionRepo = {
  async createDraft(
    citizen: AuthenticatedCitizen,
    input: {
      electionId: string;
      pollingUnitId: string;
      usedSavedPollingUnit: boolean;
      method: SubmissionMethod;
      manualTally: ManualTallyInput | null;
      locationStatus: LocationVerificationStatus;
      distanceToPuMeters: number | null;
      consentVersion?: string | null;
    }
  ): Promise<{
    id: string;
    evidenceReferenceNo: string;
    publicShareSlug: string;
    status: SubmissionStatus;
    validation: ReturnType<typeof validateManualTally> | null;
  }> {
    if (!["MANUAL_ONLY", "PHOTO_ONLY", "COMBINED"].includes(input.method)) {
      throw new Error("Invalid reporting method.");
    }

    const { liveUuid: puUuid, seedPu } = await resolveLivePollingUnitUuid(
      input.pollingUnitId
    );
    const { liveUuid: elecUuid, seedElection } = await resolveLiveElectionUuid(
      input.electionId
    );

    const participatingParties =
      electoralRepo.getParticipatingPartiesForElection(seedElection.id);
    const participatingPartyIds = participatingParties.map((p) => p.id);

    let validation: ReturnType<typeof validateManualTally> | null = null;
    if (input.method !== "PHOTO_ONLY") {
      if (!input.manualTally) {
        throw new Error(
          "Manual result figures are required for Manual Only or Combined reporting."
        );
      }
      validation = validateManualTally(input.manualTally, participatingPartyIds);
      if (!validation.isValid) {
        throw new Error(
          validation.errors.map((e) => e.message).join(" ")
        );
      }
    }

    const state = electoralRepo.getStateById(seedPu.stateId);
    const evidenceReferenceNo = generateEvidenceReferenceNo(
      state?.inecCode ?? "NG"
    );
    const publicShareSlug = generateShareSlug();
    const now = new Date().toISOString();

    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      const { data: inserted, error } = await admin
        .from("result_submissions")
        .insert({
          evidence_reference_no: evidenceReferenceNo,
          user_id: citizen.user.id,
          election_id: elecUuid,
          polling_unit_id: puUuid,
          used_saved_polling_unit: Boolean(input.usedSavedPollingUnit),
          method: input.method,
          status: "DRAFT",
          draft_payload: {
            manualTally: input.manualTally,
            validationWarnings: validation?.warnings ?? [],
            seedElectionId: seedElection.id,
            seedPuCode: seedPu.puCode,
          },
          distance_to_pu_meters: input.distanceToPuMeters,
          location_status: input.locationStatus ?? "PERMISSION_UNAVAILABLE",
          public_share_slug: publicShareSlug,
          last_activity_at: now,
        })
        .select("id")
        .single();

      if (error || !inserted) {
        throw new Error(
          error?.message ?? "Failed to initialize submission draft in database."
        );
      }

      return {
        id: inserted.id,
        evidenceReferenceNo,
        publicShareSlug,
        status: "DRAFT",
        validation,
      };
    }

    // Local Fallback Store
    const id = crypto.randomUUID();
    const store = readLocalSubmissions();
    store.submissions.push({
      userId: citizen.user.id,
      draftDocuments: [],
      receipt: {
        id,
        evidenceReferenceNo,
        publicShareSlug,
        electionId: seedElection.id,
        electionTitle: seedElection.title,
        electionCategory: seedElection.category,
        pollingUnitId: seedPu.id,
        pollingUnitCode: seedPu.puCode,
        pollingUnitName: seedPu.name,
        stateName: seedPu.stateName,
        lgaName: seedPu.lgaName,
        wardName: seedPu.wardName,
        usedSavedPollingUnit: Boolean(input.usedSavedPollingUnit),
        method: input.method,
        status: "DRAFT",
        locationStatus: input.locationStatus ?? "PERMISSION_UNAVAILABLE",
        distanceToPuMeters: input.distanceToPuMeters,
        manualTally: input.manualTally,
        validationWarningsAcknowledged: false,
        validationWarnings: validation?.warnings ?? [],
        documents: [],
        serverReceivedAt: now,
        userConfirmedAt: null,
      },
    });
    writeLocalSubmissions(store);

    return {
      id,
      evidenceReferenceNo,
      publicShareSlug,
      status: "DRAFT",
      validation,
    };
  },

  async attachDraftDocument(
    citizen: AuthenticatedCitizen,
    submissionId: string,
    input: {
      fileName: string;
      mimeType: string;
      buffer: Buffer;
      clientSha256: string;
      qualityWarnings: string[];
    }
  ): Promise<SubmissionDocumentRecord> {
    if (!ALLOWED_MIME_TYPES.has(input.mimeType)) {
      throw new Error(
        `Unsupported file type '${input.mimeType}'. Supported formats: JPEG, PNG, HEIC, PDF.`
      );
    }
    if (input.buffer.byteLength === 0 || input.buffer.byteLength > MAX_DOCUMENT_BYTES) {
      throw new Error("File must be between 1 byte and 15 MB.");
    }

    // Priority 1 Evidence Integrity: Recompute SHA-256 on server and reject on mismatch
    const serverSha256 = crypto
      .createHash("sha256")
      .update(input.buffer)
      .digest("hex");

    if (
      input.clientSha256 &&
      input.clientSha256.trim().toLowerCase() !== serverSha256
    ) {
      throw new Error(
        "SHA-256 integrity check failed: uploaded file bytes do not match client digest. Please retry upload."
      );
    }

    const safeExt =
      path.extname(input.fileName).replace(/[^a-zA-Z0-9.]/g, "") || ".bin";
    const stagingFileKey = `${submissionId}/${crypto.randomUUID()}${safeExt}`;
    const { storageKey } = await evidenceStorage.putStagingObject(
      stagingFileKey,
      input.buffer,
      input.mimeType
    );
    const now = new Date().toISOString();

    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      const { data: sub, error: subErr } = await admin
        .from("result_submissions")
        .select("id, user_id, status")
        .eq("id", submissionId)
        .maybeSingle();

      if (subErr || !sub) throw new Error("Submission draft not found.");
      if (sub.user_id !== citizen.user.id) {
        throw new Error("Forbidden: you do not own this submission draft.");
      }
      if (sub.status !== "DRAFT") {
        throw new Error("Cannot attach new files after submission is confirmed.");
      }

      const { data: docRow, error: docErr } = await admin
        .from("draft_uploads")
        .insert({
          submission_id: submissionId,
          staging_key: storageKey,
          sha256_hash: serverSha256,
          mime_type: input.mimeType,
          file_size_bytes: input.buffer.byteLength,
          client_quality_warnings: input.qualityWarnings,
        })
        .select("id, uploaded_at")
        .single();

      if (docErr || !docRow) {
        throw new Error(
          docErr?.message ?? "Unable to record staged upload metadata."
        );
      }

      await admin
        .from("result_submissions")
        .update({ last_activity_at: now })
        .eq("id", submissionId);

      return {
        id: docRow.id,
        submissionId,
        fileName: input.fileName,
        mimeType: input.mimeType,
        fileSizeBytes: input.buffer.byteLength,
        sha256Hash: serverSha256,
        storageKey,
        publicPreviewUrl: null,
        qualityWarnings: input.qualityWarnings,
        uploadedAt: docRow.uploaded_at ?? now,
      };
    }

    const store = readLocalSubmissions();
    const record = store.submissions.find((s) => s.receipt.id === submissionId);
    if (!record) throw new Error("Submission draft not found.");
    if (record.userId !== citizen.user.id) {
      throw new Error("Forbidden: you do not own this submission draft.");
    }
    if (record.receipt.status !== "DRAFT") {
      throw new Error("Cannot attach new files after submission is confirmed.");
    }

    const docId = crypto.randomUUID();
    record.draftDocuments.push({
      id: docId,
      fileName: input.fileName,
      mimeType: input.mimeType,
      fileSizeBytes: input.buffer.byteLength,
      sha256Hash: serverSha256,
      stagingKey: storageKey,
      qualityWarnings: input.qualityWarnings,
      uploadedAt: now,
    });
    writeLocalSubmissions(store);

    return {
      id: docId,
      submissionId,
      fileName: input.fileName,
      mimeType: input.mimeType,
      fileSizeBytes: input.buffer.byteLength,
      sha256Hash: serverSha256,
      storageKey,
      publicPreviewUrl: null,
      qualityWarnings: input.qualityWarnings,
      uploadedAt: now,
    };
  },

  async confirmSubmission(
    citizen: AuthenticatedCitizen,
    submissionId: string,
    input: {
      confirmedByUser: boolean;
      acknowledgeWarnings?: boolean;
    }
  ): Promise<SubmissionReceipt> {
    if (!input.confirmedByUser) {
      throw new Error(
        "You must confirm that the reported figures and evidence accurately reflect what you are reporting."
      );
    }

    const now = new Date().toISOString();

    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      const { data: sub, error: subErr } = await admin
        .from("result_submissions")
        .select("*")
        .eq("id", submissionId)
        .maybeSingle();

      if (subErr || !sub) throw new Error("Submission not found.");
      if (sub.user_id !== citizen.user.id) {
        throw new Error("Forbidden: you do not own this submission.");
      }
      if (sub.status !== "DRAFT") {
        // Idempotent receipt return if already confirmed
        const existing = await this.getSubmissionReceipt(submissionId);
        if (existing) return existing;
      }

      const { data: stagedDocs } = await admin
        .from("draft_uploads")
        .select("*")
        .eq("submission_id", submissionId);

      const docs = stagedDocs ?? [];
      const draftPayload = (sub.draft_payload ?? {}) as {
        manualTally?: ManualTallyInput | null;
        validationWarnings?: Array<{ code: string; message: string }>;
      };
      const manualTally = draftPayload.manualTally ?? null;
      const warnings = draftPayload.validationWarnings ?? [];

      if (sub.method === "PHOTO_ONLY" && docs.length === 0) {
        throw new Error(
          "Attach at least one official result sheet photograph before confirming a Photo Only report."
        );
      }
      if (sub.method === "COMBINED" && (!manualTally || docs.length === 0)) {
        throw new Error(
          "Combined reports require both manual figures and at least one uploaded result sheet photograph."
        );
      }
      if (warnings.length > 0 && !input.acknowledgeWarnings) {
        throw new Error(
          "Review the arithmetic warning(s) and confirm they match the announced sheet as written."
        );
      }

      // 1. Promote staged files to immutable evidence vault & insert result_documents
      for (const d of docs) {
        const ext = path.extname(d.staging_key) || ".bin";
        const evidenceKey = `2027/${sub.polling_unit_id}/${sub.evidence_reference_no}_${d.sha256_hash.slice(0, 12)}${ext}`;
        const { wormKey } = await evidenceStorage.promoteToEvidenceVault(
          d.staging_key,
          evidenceKey,
          d.mime_type
        );

        const { error: resDocErr } = await admin.from("result_documents").insert({
          submission_id: submissionId,
          storage_worm_key: wormKey,
          original_mime_type: d.mime_type,
          file_size_bytes: d.file_size_bytes,
          sha256_hash: d.sha256_hash,
          client_quality_warnings: d.client_quality_warnings ?? [],
          malware_scan_status: "PENDING",
        });
        if (resDocErr) {
          throw new Error(`Failed to seal document metadata: ${resDocErr.message}`);
        }
      }

      // 2. Materialize immutable party_vote_records(MANUAL_ENTRY)
      if (manualTally && manualTally.partyVotes.length > 0) {
        const voteRows = manualTally.partyVotes.map((pv) => ({
          election_id: sub.election_id,
          polling_unit_id: sub.polling_unit_id,
          submission_id: submissionId,
          political_party_id: pv.partyId,
          source: "MANUAL_ENTRY",
          votes_numeric: pv.votes,
        }));
        const { error: pvErr } = await admin
          .from("party_vote_records")
          .insert(voteRows);
        if (pvErr) {
          throw new Error(`Failed to record party votes: ${pvErr.message}`);
        }
      }

      // 3. Freeze submission into CONFIRMED_RECEIVED (triggers guard_result_submissions afterwards)
      const { error: updErr } = await admin
        .from("result_submissions")
        .update({
          status: "CONFIRMED_RECEIVED",
          manual_accredited_voters: manualTally?.accreditedVoters ?? null,
          manual_valid_votes: manualTally?.totalValidVotes ?? null,
          manual_rejected_votes: manualTally?.rejectedVotes ?? null,
          manual_total_votes_cast: manualTally?.totalVotesCast ?? null,
          manual_extra_fields: {
            validationWarningsAcknowledged: Boolean(input.acknowledgeWarnings),
            validationWarnings: warnings,
          },
          manual_vs_ai_status:
            sub.method === "MANUAL_ONLY" ? "NOT_APPLICABLE" : "PENDING_AI",
          user_confirmed_at: now,
          last_activity_at: now,
        })
        .eq("id", submissionId);

      if (updErr) {
        throw new Error(`Failed to confirm submission: ${updErr.message}`);
      }

      // 4. Append hash-chained audit_events row & user notification
      await Promise.all([
        admin.from("audit_events").insert({
          actor_user_id: citizen.user.id,
          actor_type: "USER",
          entity_table: "result_submissions",
          entity_id: submissionId,
          action: "SUBMISSION_CONFIRMED",
          new_state: {
            evidenceReferenceNo: sub.evidence_reference_no,
            method: sub.method,
            documentCount: docs.length,
          },
          event_hash: "pending_trigger",
        }),
        admin.from("notifications").insert({
          user_id: citizen.user.id,
          title: `Receipt Issued: ${sub.evidence_reference_no}`,
          body: `Your ${sub.method.replaceAll("_", " ")} polling-unit submission was received and sealed.`,
          notification_type: "SUBMISSION_RECEIPT",
          related_submission_id: submissionId,
        }),
        admin.from("draft_uploads").delete().eq("submission_id", submissionId),
      ]);

      const receipt = await this.getSubmissionReceipt(submissionId);
      if (!receipt) {
        throw new Error("Confirmed submission could not be reloaded.");
      }
      return receipt;
    }

    // Local Fallback Confirmation
    const store = readLocalSubmissions();
    const record = store.submissions.find((s) => s.receipt.id === submissionId);
    if (!record) throw new Error("Submission not found.");
    if (record.userId !== citizen.user.id) {
      throw new Error("Forbidden: you do not own this submission.");
    }
    if (record.receipt.status !== "DRAFT") {
      return record.receipt;
    }

    if (
      record.receipt.method === "PHOTO_ONLY" &&
      record.draftDocuments.length === 0
    ) {
      throw new Error(
        "Attach at least one official result sheet photograph before confirming."
      );
    }
    if (
      record.receipt.method === "COMBINED" &&
      (!record.receipt.manualTally || record.draftDocuments.length === 0)
    ) {
      throw new Error(
        "Combined reports require both manual figures and at least one photograph."
      );
    }
    if (
      record.receipt.validationWarnings.length > 0 &&
      !input.acknowledgeWarnings
    ) {
      throw new Error(
        "Review the arithmetic warning(s) and confirm they match the announced sheet as written."
      );
    }

    const sealedDocs: SubmissionDocumentRecord[] = [];
    for (const d of record.draftDocuments) {
      const ext = path.extname(d.fileName) || ".bin";
      const evidenceKey = `2027/${record.receipt.pollingUnitCode}/${record.receipt.evidenceReferenceNo}_${d.sha256Hash.slice(0, 12)}${ext}`;
      const { wormKey } = await evidenceStorage.promoteToEvidenceVault(
        d.stagingKey,
        evidenceKey,
        d.mimeType
      );
      sealedDocs.push({
        id: d.id,
        submissionId,
        fileName: d.fileName,
        mimeType: d.mimeType,
        fileSizeBytes: d.fileSizeBytes,
        sha256Hash: d.sha256Hash,
        storageKey: wormKey,
        publicPreviewUrl: null,
        qualityWarnings: d.qualityWarnings,
        uploadedAt: d.uploadedAt,
      });
    }

    record.receipt.documents = sealedDocs;
    record.receipt.status = "CONFIRMED_RECEIVED";
    record.receipt.userConfirmedAt = now;
    record.receipt.validationWarningsAcknowledged = Boolean(
      input.acknowledgeWarnings
    );
    record.draftDocuments = [];
    writeLocalSubmissions(store);

    return record.receipt;
  },

  async getSubmissionReceipt(
    idOrSlug: string
  ): Promise<SubmissionReceipt | null> {
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      const query = admin.from("result_submissions").select("*");
      const { data: sub } = UUID_REGEX.test(idOrSlug)
        ? await query.eq("id", idOrSlug).maybeSingle()
        : await query.eq("public_share_slug", idOrSlug).maybeSingle();

      if (!sub) return null;

      const [{ data: puRow }, { data: elecRow }, { data: docRows }, { data: voteRows }] =
        await Promise.all([
          admin
            .from("polling_units")
            .select("id, pu_code, name, state_id, local_government_id, ward_id")
            .eq("id", sub.polling_unit_id)
            .maybeSingle(),
          admin
            .from("elections")
            .select("id, title, category")
            .eq("id", sub.election_id)
            .maybeSingle(),
          admin
            .from("result_documents")
            .select("*")
            .eq("submission_id", sub.id),
          admin
            .from("party_vote_records")
            .select("political_party_id, votes_numeric")
            .eq("submission_id", sub.id)
            .eq("source", "MANUAL_ENTRY"),
        ]);

      const partyMap = new Map(
        electoralRepo.getPoliticalParties().map((p) => [p.id, p.acronym])
      );
      const seedPu = electoralRepo
        .getPollingUnits()
        .find((p) => p.puCode === puRow?.pu_code);

      const extra = (sub.manual_extra_fields ?? {}) as {
        validationWarningsAcknowledged?: boolean;
        validationWarnings?: SubmissionReceipt["validationWarnings"];
      };

      const hasManual = sub.method !== "PHOTO_ONLY";
      return {
        id: sub.id,
        evidenceReferenceNo: sub.evidence_reference_no,
        publicShareSlug: sub.public_share_slug,
        electionId: sub.election_id,
        electionTitle: elecRow?.title ?? "2027 Election",
        electionCategory: elecRow?.category ?? "PRESIDENTIAL",
        pollingUnitId: sub.polling_unit_id,
        pollingUnitCode: puRow?.pu_code ?? seedPu?.puCode ?? "N/A",
        pollingUnitName: puRow?.name ?? seedPu?.name ?? "Polling Unit",
        stateName: seedPu?.stateName ?? "Nigeria",
        lgaName: seedPu?.lgaName ?? "",
        wardName: seedPu?.wardName ?? "",
        usedSavedPollingUnit: Boolean(sub.used_saved_polling_unit),
        method: sub.method,
        status: sub.status,
        locationStatus: sub.location_status,
        distanceToPuMeters: sub.distance_to_pu_meters
          ? Number(sub.distance_to_pu_meters)
          : null,
        manualTally: hasManual
          ? {
              accreditedVoters: sub.manual_accredited_voters,
              totalValidVotes: sub.manual_valid_votes,
              rejectedVotes: sub.manual_rejected_votes,
              totalVotesCast: sub.manual_total_votes_cast,
              partyVotes: (voteRows ?? []).map((v) => ({
                partyId: v.political_party_id,
                acronym: partyMap.get(v.political_party_id) ?? `P${v.political_party_id}`,
                votes: v.votes_numeric,
              })),
            }
          : null,
        validationWarningsAcknowledged: Boolean(
          extra.validationWarningsAcknowledged
        ),
        validationWarnings: extra.validationWarnings ?? [],
        documents: (docRows ?? []).map((d) => ({
          id: d.id,
          submissionId: d.submission_id,
          fileName: path.basename(d.storage_worm_key),
          mimeType: d.original_mime_type,
          fileSizeBytes: Number(d.file_size_bytes),
          sha256Hash: d.sha256_hash,
          storageKey: d.storage_worm_key,
          publicPreviewUrl: d.public_preview_url ?? null,
          qualityWarnings: Array.isArray(d.client_quality_warnings)
            ? d.client_quality_warnings
            : [],
          uploadedAt: d.uploaded_at,
        })),
        serverReceivedAt: sub.server_received_at,
        userConfirmedAt: sub.user_confirmed_at,
      };
    }

    const store = readLocalSubmissions();
    const found = store.submissions.find(
      (s) =>
        s.receipt.id === idOrSlug || s.receipt.publicShareSlug === idOrSlug
    );
    return found?.receipt ?? null;
  },

  async listUserSubmissions(userId: string): Promise<SubmissionHistoryItem[]> {
    if (isSupabaseServiceRoleConfigured()) {
      const admin = createSupabaseAdminClient();
      const { data } = await admin
        .from("result_submissions")
        .select(
          "id, evidence_reference_no, public_share_slug, method, status, server_received_at, polling_unit_id, election_id"
        )
        .eq("user_id", userId)
        .neq("status", "DRAFT")
        .order("server_received_at", { ascending: false })
        .limit(50);

      if (!data || data.length === 0) return [];

      const puIds = [...new Set(data.map((r) => r.polling_unit_id))];
      const elecIds = [...new Set(data.map((r) => r.election_id))];

      const [{ data: puRows }, { data: elecRows }] = await Promise.all([
        admin.from("polling_units").select("id, pu_code, name").in("id", puIds),
        admin.from("elections").select("id, title").in("id", elecIds),
      ]);

      const puMap = new Map((puRows ?? []).map((p) => [p.id, p]));
      const elecMap = new Map((elecRows ?? []).map((e) => [e.id, e]));

      return data.map((row) => ({
        id: row.public_share_slug ?? row.id,
        evidenceReferenceNo: row.evidence_reference_no,
        electionTitle: elecMap.get(row.election_id)?.title ?? "2027 Election",
        pollingUnitCode: puMap.get(row.polling_unit_id)?.pu_code ?? "N/A",
        pollingUnitName: puMap.get(row.polling_unit_id)?.name ?? "Polling Unit",
        method: row.method,
        status: row.status,
        serverReceivedAt: row.server_received_at,
      }));
    }

    const store = readLocalSubmissions();
    return store.submissions
      .filter((s) => s.userId === userId && s.receipt.status !== "DRAFT")
      .sort((a, b) =>
        b.receipt.serverReceivedAt.localeCompare(a.receipt.serverReceivedAt)
      )
      .map((s) => ({
        id: s.receipt.publicShareSlug,
        evidenceReferenceNo: s.receipt.evidenceReferenceNo,
        electionTitle: s.receipt.electionTitle,
        pollingUnitCode: s.receipt.pollingUnitCode,
        pollingUnitName: s.receipt.pollingUnitName,
        method: s.receipt.method,
        status: s.receipt.status,
        serverReceivedAt: s.receipt.serverReceivedAt,
      }));
  },
};
