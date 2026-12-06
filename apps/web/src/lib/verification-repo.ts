import {
  computePollingUnitConsensus,
  DB_REVIEWER_ROLES,
  DB_VERIFICATION_DECISIONS,
  evaluateVerificationRules,
  hammingDistanceHex,
  PHASH_DUPLICATE_THRESHOLD,
  resolveTranscriptions,
  type AcceptedSheetReading,
  type BlindTranscriptionRecord,
  type ConsensusResult,
  type ManualSheetComparisonStatus,
  type ReviewerRole,
  type ReviewTaskType,
  type RuleFlag,
  type TallyVector,
  type TranscriptionLegibility,
  type VerificationDecision,
} from "@votetrace/shared";
import { electoralRepo } from "@/lib/electoral-repo";
import { processEvidenceDocument } from "@/lib/evidence-processing";
import { evidenceStorage } from "@/lib/evidence-storage";
import { reconciliationRepo } from "@/lib/reconciliation-repo";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface VerificationDetailResponse {
  submissionId: string;
  evidenceReferenceNo: string;
  publicShareSlug: string;
  method: "MANUAL_ONLY" | "PHOTO_ONLY" | "COMBINED";
  status: string;
  manualComparisonStatus: ManualSheetComparisonStatus;
  acceptedReading: AcceptedSheetReading | null;
  ruleFlags: RuleFlag[];
  consensus: ConsensusResult | null;
  documents: Array<{
    id: string;
    mimeType: string;
    sha256Hash: string;
    perceptualHash: string | null;
    derivativeStatus: string;
    malwareScanStatus: string;
  }>;
}

export interface ReviewTaskDetail {
  assignmentId: string;
  taskType: ReviewTaskType;
  submissionId: string;
  evidenceReferenceNo: string;
  electionId: string;
  electionTitle: string;
  pollingUnitCode: string;
  pollingUnitName: string;
  stateName: string;
  lgaName: string;
  wardName: string;
  documentId: string | null;
  documentMimeType: string | null;
  documentSignedUrl: string | null;
  priority: number;
  queueReason: string;
  participatingParties: Array<{ id: number; acronym: string; name: string }>;
  // Adjudication-only fields (STRICTLY OMITTED on TRANSCRIBE tasks to preserve blindness)
  manualTally?: TallyVector | null;
  transcriptions?: BlindTranscriptionRecord[];
  ruleFlags?: RuleFlag[];
  consensus?: ConsensusResult | null;
}

export function canClaimTaskType(role: string, taskType: ReviewTaskType): boolean {
  if ((DB_REVIEWER_ROLES as readonly string[]).includes(role)) return true;
  if (
    taskType === "TRANSCRIBE" &&
    role === "VERIFIED_REPORTER" &&
    process.env.ALLOW_VERIFIED_REPORTER_TRANSCRIPTION === "true"
  ) {
    return true;
  }
  return false;
}

export function canAdjudicateRole(role: string): role is ReviewerRole {
  return (DB_REVIEWER_ROLES as readonly string[]).includes(role);
}

export const verificationRepo = {
  /**
   * Runs asynchronously via Next.js `after()` right after confirmation returns a receipt:
   * - Generates re-encoded WebP derivatives & server-side 64-bit pHash
   * - Checks same-PU and cross-PU perceptual duplicates (R7, R8)
   * - Evaluates deterministic rules (R1-R10)
   * - Enqueues initial TRANSCRIBE or ADJUDICATE task
   * - Recomputes polling-unit consensus
   */
  async runPostConfirmProcessing(submissionId: string): Promise<void> {
    if (!isSupabaseServiceRoleConfigured()) return;
    const admin = createSupabaseAdminClient();

    const { data: sub } = await admin
      .from("result_submissions")
      .select("*")
      .eq("id", submissionId)
      .maybeSingle();
    if (!sub || sub.status === "DRAFT") return;

    const [{ data: docs }, { data: voteRows }, hydratedPu] = await Promise.all([
      admin.from("result_documents").select("*").eq("submission_id", submissionId),
      admin
        .from("party_vote_records")
        .select("political_party_id, votes_numeric")
        .eq("submission_id", submissionId)
        .eq("source", "MANUAL_ENTRY"),
      electoralRepo.getPollingUnitByIdOrCodeLive(sub.polling_unit_id),
    ]);

    const phashes: string[] = [];
    for (const d of docs ?? []) {
      if (d.derivative_status === "PENDING" || !d.perceptual_hash) {
        const res = await processEvidenceDocument({
          id: d.id,
          submissionId,
          storageWormKey: d.storage_worm_key,
          mimeType: d.original_mime_type,
        });
        if (res.perceptualHash) phashes.push(res.perceptualHash);
      } else if (d.perceptual_hash) {
        phashes.push(d.perceptual_hash);
      }
    }

    // Perceptual duplicate scan across existing documents (R7 same-PU, R8 cross-PU)
    let samePuDup = false;
    let crossPuDup = false;
    if (phashes.length > 0) {
      const { data: otherDocs } = await admin
        .from("result_documents")
        .select("id, submission_id, perceptual_hash, result_submissions!inner(polling_unit_id, election_id)")
        .neq("submission_id", submissionId)
        .not("perceptual_hash", "is", null)
        .limit(500);

      for (const od of otherDocs ?? []) {
        const otherHash = od.perceptual_hash as string | null;
        if (!otherHash) continue;
        const isNearDup = phashes.some(
          (h) => hammingDistanceHex(h, otherHash) <= PHASH_DUPLICATE_THRESHOLD
        );
        if (!isNearDup) continue;

        const parent = Array.isArray(od.result_submissions)
          ? od.result_submissions[0]
          : od.result_submissions;
        if (parent?.polling_unit_id === sub.polling_unit_id) {
          samePuDup = true;
        } else {
          crossPuDup = true;
        }
      }
    }

    // Check user velocity (R10): distinct polling units submitted by this user in the last hour
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { data: recentSubs } = await admin
      .from("result_submissions")
      .select("polling_unit_id")
      .eq("user_id", sub.user_id)
      .neq("status", "DRAFT")
      .gte("server_received_at", oneHourAgo);
    const distinctRecentPus = new Set(
      (recentSubs ?? []).map((r) => r.polling_unit_id)
    ).size;

    const manualTally: TallyVector | null =
      sub.method !== "PHOTO_ONLY"
        ? {
            puCode: hydratedPu?.puCode ?? null,
            accreditedVoters: sub.manual_accredited_voters,
            totalValidVotes: sub.manual_valid_votes,
            rejectedVotes: sub.manual_rejected_votes,
            totalVotesCast: sub.manual_total_votes_cast,
            partyVotes: (voteRows ?? []).map((v) => ({
              partyId: v.political_party_id,
              votes: v.votes_numeric,
            })),
          }
        : null;

    const ruleFlags = evaluateVerificationRules({
      expectedPuCode: hydratedPu?.puCode ?? "",
      registeredVoters: hydratedPu?.registeredVoters ?? null,
      tally: manualTally,
      samePuDuplicateDetected: samePuDup,
      crossPuDuplicateDetected: crossPuDup,
      userDistinctPusLastHour: distinctRecentPus,
    });

    const hasPriority1Flag = ruleFlags.some((f) => f.priority === 1);
    const firstDoc = (docs ?? [])[0] ?? null;

    // Enqueue transcription or adjudication task
    if (firstDoc && (sub.method === "COMBINED" || sub.method === "PHOTO_ONLY")) {
      const { data: existingTask } = await admin
        .from("reviewer_assignments")
        .select("id")
        .eq("submission_id", submissionId)
        .eq("task_type", "TRANSCRIBE")
        .in("status", ["PENDING", "CLAIMED"])
        .maybeSingle();

      if (!existingTask) {
        const priority = hasPriority1Flag
          ? 1
          : sub.method === "PHOTO_ONLY"
          ? 2
          : 3;
        await admin.from("reviewer_assignments").insert({
          submission_id: submissionId,
          document_id: firstDoc.id,
          task_type: "TRANSCRIBE",
          queue_reason: hasPriority1Flag
            ? ruleFlags.find((f) => f.priority === 1)?.code ?? "PRIORITY_FLAG"
            : sub.method === "PHOTO_ONLY"
            ? "PHOTO_ONLY_DOUBLE_ENTRY"
            : "COMBINED_BLIND_CHECK",
          priority,
          status: "PENDING",
        });
      }

      await admin
        .from("result_submissions")
        .update({
          status: hasPriority1Flag ? "FLAGGED_FOR_REVIEW" : "AWAITING_TRANSCRIPTION",
          manual_vs_ai_status: "PENDING_AI",
        })
        .eq("id", submissionId);
    } else if (hasPriority1Flag) {
      await admin.from("reviewer_assignments").insert({
        submission_id: submissionId,
        task_type: "ADJUDICATE",
        queue_reason:
          ruleFlags.find((f) => f.priority === 1)?.code ?? "RULE_FLAG",
        priority: 1,
        status: "PENDING",
      });
      await admin
        .from("result_submissions")
        .update({ status: "FLAGGED_FOR_REVIEW" })
        .eq("id", submissionId);
    }

    await this.recomputePollingUnitConsensus(sub.election_id, sub.polling_unit_id);
  },

  async recomputePollingUnitConsensus(
    electionId: string,
    pollingUnitId: string
  ): Promise<ConsensusResult | null> {
    if (!isSupabaseServiceRoleConfigured()) return null;
    const admin = createSupabaseAdminClient();

    const { data: subs } = await admin
      .from("result_submissions")
      .select("id, user_id, method, manual_accredited_voters, manual_valid_votes, manual_rejected_votes, manual_total_votes_cast")
      .eq("election_id", electionId)
      .eq("polling_unit_id", pollingUnitId)
      .neq("status", "DRAFT");

    if (!subs || subs.length === 0) return null;

    const subIds = subs.map((s) => s.id);
    const [{ data: docs }, { data: votes }, { data: extractedRows }] =
      await Promise.all([
        admin
          .from("result_documents")
          .select("submission_id, perceptual_hash")
          .in("submission_id", subIds),
        admin
          .from("party_vote_records")
          .select("submission_id, source, political_party_id, votes_numeric")
          .in("submission_id", subIds)
          .in("source", ["VERIFIED_TRANSCRIPTION", "MANUAL_ENTRY"]),
        admin
          .from("extracted_results")
          .select(
            "submission_id, accredited_voters, total_valid_votes, rejected_votes, total_votes_cast, created_at"
          )
          .in("submission_id", subIds)
          .order("created_at", { ascending: false }),
      ]);

    const latestExtBySub = new Map<
      string,
      {
        accredited_voters: number | null;
        total_valid_votes: number | null;
        rejected_votes: number | null;
        total_votes_cast: number | null;
      }
    >();
    for (const ext of extractedRows ?? []) {
      if (!latestExtBySub.has(ext.submission_id)) {
        latestExtBySub.set(ext.submission_id, ext);
      }
    }

    const inputs = subs.map((s) => {
      const subDocs = (docs ?? [])
        .filter((d) => d.submission_id === s.id && d.perceptual_hash)
        .map((d) => d.perceptual_hash as string);
      const verifiedVotes = (votes ?? []).filter(
        (v) => v.submission_id === s.id && v.source === "VERIFIED_TRANSCRIPTION"
      );
      const manualVotes = (votes ?? []).filter(
        (v) => v.submission_id === s.id && v.source === "MANUAL_ENTRY"
      );
      const bestVotes = verifiedVotes.length > 0 ? verifiedVotes : manualVotes;
      const ext = latestExtBySub.get(s.id);

      return {
        submissionId: s.id,
        userId: s.user_id,
        method: s.method as "MANUAL_ONLY" | "PHOTO_ONLY" | "COMBINED",
        perceptualHashes: subDocs,
        tally:
          bestVotes.length > 0
            ? {
                puCode: null,
                accreditedVoters:
                  ext?.accredited_voters ?? s.manual_accredited_voters ?? null,
                totalValidVotes:
                  ext?.total_valid_votes ?? s.manual_valid_votes ?? null,
                rejectedVotes:
                  ext?.rejected_votes ?? s.manual_rejected_votes ?? null,
                totalVotesCast:
                  ext?.total_votes_cast ?? s.manual_total_votes_cast ?? null,
                partyVotes: bestVotes.map((v) => ({
                  partyId: v.political_party_id,
                  votes: v.votes_numeric,
                })),
              }
            : null,
      };
    });

    const consensus = computePollingUnitConsensus(inputs);

    if (consensus.decision) {
      const rows = subs.map((s) => ({
        submission_id: s.id,
        election_id: electionId,
        polling_unit_id: pollingUnitId,
        verification_actor: "SYSTEM_CONSENSUS",
        decision: consensus.decision,
        independence_score: consensus.independenceScore,
        consensus_report: consensus,
        notes: consensus.notes,
      }));
      await admin.from("verification_records").insert(rows);

      if (consensus.decision === "CONFLICTING") {
        // Ensure at least one pending adjudication task exists for this conflict
        const { data: existingAdj } = await admin
          .from("reviewer_assignments")
          .select("id")
          .eq("submission_id", subs[0].id)
          .eq("task_type", "ADJUDICATE")
          .in("status", ["PENDING", "CLAIMED"])
          .maybeSingle();
        if (!existingAdj) {
          await admin.from("reviewer_assignments").insert({
            submission_id: subs[0].id,
            task_type: "ADJUDICATE",
            queue_reason: "POLLING_UNIT_CONFLICTING_CLUSTERS",
            priority: 1,
            status: "PENDING",
          });
        }
      }
      if (consensus.decision === "CORROBORATED") {
        await reconciliationRepo
          .reconcilePollingUnitIfOfficialExists(electionId, pollingUnitId)
          .catch(() => {});
      }
    }

    return consensus;
  },

  /**
   * Public zero-PII verification summary for `/api/v1/verification/[idOrSlug]` and `/submissions/[slug]`.
   */
  async getVerificationDetails(
    idOrSlug: string
  ): Promise<VerificationDetailResponse | null> {
    if (!isSupabaseServiceRoleConfigured()) return null;
    const admin = createSupabaseAdminClient();

    const base = admin.from("result_submissions").select("*");
    const { data: sub } = UUID_REGEX.test(idOrSlug)
      ? await base.eq("id", idOrSlug).maybeSingle()
      : await base.eq("public_share_slug", idOrSlug).maybeSingle();
    if (!sub || sub.status === "DRAFT") return null;

    const [
      { data: docs },
      { data: extRow },
      { data: verRows },
      { data: manualVotes },
      hydratedPu,
    ] = await Promise.all([
      admin.from("result_documents").select("*").eq("submission_id", sub.id),
      admin
        .from("extracted_results")
        .select("*")
        .eq("submission_id", sub.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      admin
        .from("verification_records")
        .select("decision, independence_score, consensus_report, created_at")
        .eq("submission_id", sub.id)
        .order("created_at", { ascending: false })
        .limit(1),
      admin
        .from("party_vote_records")
        .select("political_party_id, votes_numeric")
        .eq("submission_id", sub.id)
        .eq("source", "MANUAL_ENTRY"),
      electoralRepo.getPollingUnitByIdOrCodeLive(sub.polling_unit_id),
    ]);

    let acceptedReading: AcceptedSheetReading | null = null;
    if (extRow) {
      const { data: aiVotes } = await admin
        .from("party_vote_records")
        .select("political_party_id, votes_numeric")
        .eq("extracted_result_id", extRow.id);

      acceptedReading = {
        readingMethod: extRow.reading_method ?? "HUMAN_DOUBLE_ENTRY",
        puCode: extRow.extracted_pu_code ?? null,
        accreditedVoters: extRow.accredited_voters ?? null,
        totalValidVotes: extRow.total_valid_votes ?? null,
        rejectedVotes: extRow.rejected_votes ?? null,
        totalVotesCast: extRow.total_votes_cast ?? null,
        partyVotes: (aiVotes ?? []).map((v) => ({
          partyId: v.political_party_id,
          votes: v.votes_numeric,
        })),
        agreementRatio: Number(extRow.overall_confidence ?? 1),
      };
    }

    const manualTally: TallyVector | null =
      sub.method !== "PHOTO_ONLY"
        ? {
            puCode: hydratedPu?.puCode ?? null,
            accreditedVoters: sub.manual_accredited_voters,
            totalValidVotes: sub.manual_valid_votes,
            rejectedVotes: sub.manual_rejected_votes,
            totalVotesCast: sub.manual_total_votes_cast,
            partyVotes: (manualVotes ?? []).map((v) => ({
              partyId: v.political_party_id,
              votes: v.votes_numeric,
            })),
          }
        : null;

    const ruleFlags = evaluateVerificationRules({
      expectedPuCode: hydratedPu?.puCode ?? "",
      registeredVoters: hydratedPu?.registeredVoters ?? null,
      tally: acceptedReading
        ? {
            puCode: acceptedReading.puCode,
            accreditedVoters: acceptedReading.accreditedVoters,
            totalValidVotes: acceptedReading.totalValidVotes,
            rejectedVotes: acceptedReading.rejectedVotes,
            totalVotesCast: acceptedReading.totalVotesCast,
            partyVotes: acceptedReading.partyVotes,
          }
        : manualTally,
      observedPuCode: acceptedReading?.puCode ?? null,
    });

    const latestVer = verRows?.[0] ?? null;
    const consensus =
      latestVer?.consensus_report &&
      typeof latestVer.consensus_report === "object" &&
      "puState" in latestVer.consensus_report
        ? (latestVer.consensus_report as ConsensusResult)
        : null;

    return {
      submissionId: sub.id,
      evidenceReferenceNo: sub.evidence_reference_no,
      publicShareSlug: sub.public_share_slug,
      method: sub.method,
      status: sub.status,
      manualComparisonStatus: sub.manual_vs_ai_status as ManualSheetComparisonStatus,
      acceptedReading,
      ruleFlags,
      consensus,
      documents: (docs ?? []).map((d) => ({
        id: d.id,
        mimeType: d.original_mime_type,
        sha256Hash: d.sha256_hash,
        perceptualHash: d.perceptual_hash ?? null,
        derivativeStatus: d.derivative_status ?? "PENDING",
        malwareScanStatus: d.malware_scan_status ?? "PENDING",
      })),
    };
  },

  async releaseExpiredClaims(): Promise<number> {
    if (!isSupabaseServiceRoleConfigured()) return 0;
    const admin = createSupabaseAdminClient();
    const nowIso = new Date().toISOString();
    const { data } = await admin
      .from("reviewer_assignments")
      .update({
        status: "PENDING",
        reviewer_user_id: null,
        claimed_at: null,
        claim_expires_at: null,
      })
      .eq("status", "CLAIMED")
      .lt("claim_expires_at", nowIso)
      .select("id");
    return data?.length ?? 0;
  },

  async claimNextTask(
    reviewerUserId: string,
    reviewerRole: string,
    taskType: ReviewTaskType
  ): Promise<ReviewTaskDetail | null> {
    if (!canClaimTaskType(reviewerRole, taskType)) {
      throw new Error(`Role '${reviewerRole}' is not authorized for ${taskType} tasks.`);
    }
    if (!isSupabaseServiceRoleConfigured()) return null;

    await this.releaseExpiredClaims();
    const admin = createSupabaseAdminClient();

    // Check if reviewer already holds an active claimed task of this type
    const { data: activeOwn } = await admin
      .from("reviewer_assignments")
      .select("id")
      .eq("task_type", taskType)
      .eq("status", "CLAIMED")
      .eq("reviewer_user_id", reviewerUserId)
      .limit(1)
      .maybeSingle();

    if (activeOwn) {
      return this.getTaskDetail(activeOwn.id, reviewerUserId, reviewerRole);
    }

    // Fetch pending candidates ordered by priority then age
    const { data: candidates } = await admin
      .from("reviewer_assignments")
      .select("id, submission_id, document_id, priority, queue_reason, result_submissions!inner(user_id)")
      .eq("task_type", taskType)
      .eq("status", "PENDING")
      .order("priority", { ascending: true })
      .order("assigned_at", { ascending: true })
      .limit(25);

    if (!candidates || candidates.length === 0) return null;

    // Exclude documents this reviewer already transcribed
    const { data: prevTx } = await admin
      .from("document_transcriptions")
      .select("document_id")
      .eq("transcriber_user_id", reviewerUserId);
    const alreadyTranscribedDocs = new Set(
      (prevTx ?? []).map((r) => r.document_id)
    );

    for (const c of candidates) {
      const subOwner = Array.isArray(c.result_submissions)
        ? c.result_submissions[0]?.user_id
        : (c.result_submissions as { user_id?: string } | null)?.user_id;

      // Strict anti-self-review & anti-self-transcription filter
      if (subOwner === reviewerUserId) continue;
      if (taskType === "TRANSCRIBE" && c.document_id && alreadyTranscribedDocs.has(c.document_id)) {
        continue;
      }

      const now = new Date();
      const expires = new Date(now.getTime() + 15 * 60 * 1000);

      // Optimistic atomic claim (only succeeds if still PENDING)
      const { data: claimed, error } = await admin
        .from("reviewer_assignments")
        .update({
          status: "CLAIMED",
          reviewer_user_id: reviewerUserId,
          claimed_at: now.toISOString(),
          claim_expires_at: expires.toISOString(),
        })
        .eq("id", c.id)
        .eq("status", "PENDING")
        .select("id")
        .maybeSingle();

      if (!error && claimed) {
        return this.getTaskDetail(claimed.id, reviewerUserId, reviewerRole);
      }
    }

    return null;
  },

  async getTaskDetail(
    assignmentId: string,
    reviewerUserId: string,
    reviewerRole: string
  ): Promise<ReviewTaskDetail | null> {
    if (!isSupabaseServiceRoleConfigured()) return null;
    const admin = createSupabaseAdminClient();

    const { data: task } = await admin
      .from("reviewer_assignments")
      .select("*")
      .eq("id", assignmentId)
      .maybeSingle();
    if (!task) return null;

    if (
      task.reviewer_user_id !== reviewerUserId &&
      reviewerRole !== "AUDITOR" &&
      reviewerRole !== "ADMIN"
    ) {
      throw new Error("Forbidden: this task is claimed by another reviewer.");
    }

    const { data: sub } = await admin
      .from("result_submissions")
      .select("*")
      .eq("id", task.submission_id)
      .maybeSingle();
    if (!sub) return null;
    if (sub.user_id === reviewerUserId) {
      throw new Error("Independent reviewers cannot review or transcribe their own submission.");
    }

    const [hydratedPu, { data: elecRow }, { data: docRow }] = await Promise.all([
      electoralRepo.getPollingUnitByIdOrCodeLive(sub.polling_unit_id),
      admin.from("elections").select("id, title").eq("id", sub.election_id).maybeSingle(),
      task.document_id
        ? admin.from("result_documents").select("*").eq("id", task.document_id).maybeSingle()
        : admin
            .from("result_documents")
            .select("*")
            .eq("submission_id", sub.id)
            .limit(1)
            .maybeSingle(),
    ]);

    const liveParties = await electoralRepo.getPoliticalPartiesLive();
    const participatingParties = liveParties.map((p) => ({
      id: p.id,
      acronym: p.acronym,
      name: p.name,
    }));

    let signedUrl: string | null = null;
    if (docRow?.derivative_storage_key && docRow.derivative_status === "READY") {
      signedUrl = await evidenceStorage.createSignedDerivativeUrl(
        docRow.derivative_storage_key,
        300
      );
    }

    const detail: ReviewTaskDetail = {
      assignmentId: task.id,
      taskType: task.task_type as ReviewTaskType,
      submissionId: sub.id,
      evidenceReferenceNo: sub.evidence_reference_no,
      electionId: sub.election_id,
      electionTitle: elecRow?.title ?? "2027 Election",
      pollingUnitCode: hydratedPu?.puCode ?? "N/A",
      pollingUnitName: hydratedPu?.name ?? "Polling Unit",
      stateName: hydratedPu?.stateName ?? "Nigeria",
      lgaName: hydratedPu?.lgaName ?? "",
      wardName: hydratedPu?.wardName ?? "",
      documentId: docRow?.id ?? null,
      documentMimeType: docRow?.original_mime_type ?? null,
      documentSignedUrl: signedUrl,
      priority: task.priority,
      queueReason: task.queue_reason,
      participatingParties,
    };

    // STRICTLY BLIND on TRANSCRIBE tasks: only attach manual figures & transcriptions on ADJUDICATE
    if (task.task_type === "ADJUDICATE") {
      const [{ data: manualVotes }, { data: txRows }] = await Promise.all([
        admin
          .from("party_vote_records")
          .select("political_party_id, votes_numeric")
          .eq("submission_id", sub.id)
          .eq("source", "MANUAL_ENTRY"),
        admin
          .from("document_transcriptions")
          .select("*")
          .eq("submission_id", sub.id)
          .order("round", { ascending: true }),
      ]);

      detail.manualTally =
        sub.method !== "PHOTO_ONLY"
          ? {
              puCode: hydratedPu?.puCode ?? null,
              accreditedVoters: sub.manual_accredited_voters,
              totalValidVotes: sub.manual_valid_votes,
              rejectedVotes: sub.manual_rejected_votes,
              totalVotesCast: sub.manual_total_votes_cast,
              partyVotes: (manualVotes ?? []).map((v) => ({
                partyId: v.political_party_id,
                votes: v.votes_numeric,
              })),
            }
          : null;

      detail.transcriptions = (txRows ?? []).map((t) => ({
        id: t.id,
        transcriberUserId: t.transcriber_user_id,
        round: t.round,
        legibility: t.legibility as TranscriptionLegibility,
        wordsFiguresAgree: Boolean(t.words_figures_agree),
        observedFormCode: t.observed_form_code ?? null,
        puCode: t.observed_pu_code ?? null,
        accreditedVoters: t.accredited_voters ?? null,
        totalValidVotes: t.total_valid_votes ?? null,
        rejectedVotes: t.rejected_votes ?? null,
        totalVotesCast: t.total_votes_cast ?? null,
        partyVotes: Array.isArray(t.party_votes) ? t.party_votes : [],
      }));

      detail.ruleFlags = evaluateVerificationRules({
        expectedPuCode: hydratedPu?.puCode ?? "",
        registeredVoters: hydratedPu?.registeredVoters ?? null,
        tally: detail.manualTally ?? null,
      });
    }

    return detail;
  },

  async submitTranscription(
    assignmentId: string,
    reviewerUserId: string,
    reviewerRole: string,
    input: {
      legibility: TranscriptionLegibility;
      observedFormCode?: string | null;
      observedPuCode?: string | null;
      accreditedVoters: number | null;
      totalValidVotes: number | null;
      rejectedVotes: number | null;
      totalVotesCast: number | null;
      partyVotes: Array<{ partyId: number; votes: number; wordsDisagree?: boolean }>;
      wordsFiguresAgree: boolean;
      secondsSpent?: number;
      notes?: string;
    }
  ) {
    if (!canClaimTaskType(reviewerRole, "TRANSCRIBE")) {
      throw new Error("Forbidden: role cannot submit transcriptions.");
    }
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Supabase service role not configured.");
    }
    const admin = createSupabaseAdminClient();

    const { data: task } = await admin
      .from("reviewer_assignments")
      .select("*")
      .eq("id", assignmentId)
      .maybeSingle();
    if (!task || task.task_type !== "TRANSCRIBE") {
      throw new Error("Transcription task not found.");
    }
    if (task.reviewer_user_id !== reviewerUserId) {
      throw new Error("Forbidden: task is not claimed by you.");
    }

    const { data: sub } = await admin
      .from("result_submissions")
      .select("*")
      .eq("id", task.submission_id)
      .maybeSingle();
    if (!sub) throw new Error("Submission not found.");
    if (sub.user_id === reviewerUserId) {
      throw new Error("Submitters cannot transcribe their own evidence document.");
    }

    const { data: existingTx } = await admin
      .from("document_transcriptions")
      .select("*")
      .eq("document_id", task.document_id)
      .order("round", { ascending: true });

    const round = (existingTx?.length ?? 0) + 1;

    const { error: insErr } = await admin.from("document_transcriptions").insert({
      document_id: task.document_id,
      submission_id: sub.id,
      assignment_id: task.id,
      transcriber_user_id: reviewerUserId,
      round,
      legibility: input.legibility,
      observed_form_code: input.observedFormCode ?? null,
      observed_pu_code: input.observedPuCode ?? null,
      accredited_voters: input.accreditedVoters,
      total_valid_votes: input.totalValidVotes,
      rejected_votes: input.rejectedVotes,
      total_votes_cast: input.totalVotesCast,
      party_votes: input.partyVotes,
      words_figures_agree: input.wordsFiguresAgree,
      seconds_spent: input.secondsSpent ?? null,
      notes: input.notes ?? null,
    });
    if (insErr) throw new Error(insErr.message);

    // Mark current assignment COMPLETED
    await admin
      .from("reviewer_assignments")
      .update({ status: "COMPLETED", completed_at: new Date().toISOString() })
      .eq("id", task.id);

    // Run resolution matrix
    const [{ data: allTx }, { data: manualVotes }, hydratedPu] = await Promise.all([
      admin
        .from("document_transcriptions")
        .select("*")
        .eq("document_id", task.document_id)
        .order("round", { ascending: true }),
      admin
        .from("party_vote_records")
        .select("political_party_id, votes_numeric")
        .eq("submission_id", sub.id)
        .eq("source", "MANUAL_ENTRY"),
      electoralRepo.getPollingUnitByIdOrCodeLive(sub.polling_unit_id),
    ]);

    const resolution = resolveTranscriptions({
      method: sub.method,
      expectedPuCode: hydratedPu?.puCode ?? "",
      manualTally:
        sub.method !== "PHOTO_ONLY"
          ? {
              puCode: hydratedPu?.puCode ?? null,
              accreditedVoters: sub.manual_accredited_voters,
              totalValidVotes: sub.manual_valid_votes,
              rejectedVotes: sub.manual_rejected_votes,
              totalVotesCast: sub.manual_total_votes_cast,
              partyVotes: (manualVotes ?? []).map((v) => ({
                partyId: v.political_party_id,
                votes: v.votes_numeric,
              })),
            }
          : null,
      transcriptions: (allTx ?? []).map((t) => ({
        id: t.id,
        transcriberUserId: t.transcriber_user_id,
        round: t.round,
        legibility: t.legibility as TranscriptionLegibility,
        wordsFiguresAgree: Boolean(t.words_figures_agree),
        observedFormCode: t.observed_form_code ?? null,
        puCode: t.observed_pu_code ?? null,
        accreditedVoters: t.accredited_voters ?? null,
        totalValidVotes: t.total_valid_votes ?? null,
        rejectedVotes: t.rejected_votes ?? null,
        totalVotesCast: t.total_votes_cast ?? null,
        partyVotes: Array.isArray(t.party_votes) ? t.party_votes : [],
      })),
    });

    // Persist accepted reading idempotently (never touches MANUAL_ENTRY)
    if (resolution.acceptedReading) {
      const ar = resolution.acceptedReading;
      const { data: extRow } = await admin
        .from("extracted_results")
        .upsert(
          {
            submission_id: sub.id,
            document_id: task.document_id,
            reading_method: "HUMAN_DOUBLE_ENTRY",
            extracted_pu_code: ar.puCode,
            accredited_voters: ar.accreditedVoters,
            total_valid_votes: ar.totalValidVotes,
            rejected_votes: ar.rejectedVotes,
            total_votes_cast: ar.totalVotesCast,
            ocr_engine_version: "human-double-entry-v1",
            overall_confidence: ar.agreementRatio,
            comparison_diff: resolution.comparisonDiff,
          },
          { onConflict: "document_id,reading_method" }
        )
        .select("id")
        .single();

      if (extRow && ar.partyVotes.length > 0) {
        const rows = ar.partyVotes.map((pv) => ({
          election_id: sub.election_id,
          polling_unit_id: sub.polling_unit_id,
          submission_id: sub.id,
          extracted_result_id: extRow.id,
          political_party_id: pv.partyId,
          source: "VERIFIED_TRANSCRIPTION",
          votes_numeric: pv.votes,
          confidence: ar.agreementRatio,
        }));
        await admin
          .from("party_vote_records")
          .upsert(rows, {
            onConflict: "extracted_result_id,political_party_id",
            ignoreDuplicates: true,
          });
      }
    }

    await admin
      .from("result_submissions")
      .update({
        status: resolution.submissionStatus,
        manual_vs_ai_status: resolution.manualComparisonStatus,
      })
      .eq("id", sub.id);

    if (resolution.needsAdditionalTranscription) {
      await admin.from("reviewer_assignments").insert({
        submission_id: sub.id,
        document_id: task.document_id,
        task_type: "TRANSCRIBE",
        queue_reason: `BLIND_TRANSCRIPTION_ROUND_${round + 1}`,
        priority: 2,
        status: "PENDING",
      });
    } else if (resolution.adjudicationPriority) {
      await admin.from("reviewer_assignments").insert({
        submission_id: sub.id,
        document_id: task.document_id,
        task_type: "ADJUDICATE",
        queue_reason: resolution.adjudicationReason?.slice(0, 50) ?? "ADJUDICATION_REQUIRED",
        priority: resolution.adjudicationPriority,
        status: "PENDING",
      });
    }

    await admin.from("audit_events").insert({
      actor_user_id: reviewerUserId,
      actor_type: "HUMAN_REVIEWER",
      entity_table: "result_submissions",
      entity_id: sub.id,
      action: "BLIND_TRANSCRIPTION_SUBMITTED",
      new_state: {
        round,
        outcome: resolution.outcome,
        manualComparisonStatus: resolution.manualComparisonStatus,
      },
      event_hash: "0".repeat(64),
    });

    await this.recomputePollingUnitConsensus(sub.election_id, sub.polling_unit_id);
    if (resolution.submissionStatus === "VERIFIED") {
      await reconciliationRepo
        .reconcilePollingUnitIfOfficialExists(sub.election_id, sub.polling_unit_id)
        .catch(() => {});
    }
    return resolution;
  },

  async submitDecision(
    assignmentId: string,
    reviewerUserId: string,
    reviewerRole: string,
    input: {
      decision: VerificationDecision;
      rationale: string;
    }
  ) {
    if (!canAdjudicateRole(reviewerRole)) {
      throw new Error("Forbidden: only INDEPENDENT_REVIEWER, AUDITOR, or ADMIN can adjudicate.");
    }
    if (!(DB_VERIFICATION_DECISIONS as readonly string[]).includes(input.decision)) {
      throw new Error(`Invalid decision '${input.decision}'.`);
    }
    if (!input.rationale || input.rationale.trim().length < 20) {
      throw new Error("A neutral rationale of at least 20 characters is required.");
    }
    if (!isSupabaseServiceRoleConfigured()) {
      throw new Error("Supabase service role not configured.");
    }

    const admin = createSupabaseAdminClient();
    const { data: task } = await admin
      .from("reviewer_assignments")
      .select("*")
      .eq("id", assignmentId)
      .maybeSingle();
    if (!task) throw new Error("Adjudication assignment not found.");

    const { data: sub } = await admin
      .from("result_submissions")
      .select("*")
      .eq("id", task.submission_id)
      .maybeSingle();
    if (!sub) throw new Error("Submission not found.");
    if (sub.user_id === reviewerUserId) {
      throw new Error("Independent reviewers cannot review their own submission.");
    }

    const { error: verErr } = await admin.from("verification_records").insert({
      submission_id: sub.id,
      election_id: sub.election_id,
      polling_unit_id: sub.polling_unit_id,
      verification_actor: "HUMAN_REVIEWER",
      reviewer_user_id: reviewerUserId,
      decision: input.decision,
      notes: input.rationale.trim(),
    });
    if (verErr) throw new Error(verErr.message);

    await admin
      .from("reviewer_assignments")
      .update({ status: "COMPLETED", completed_at: new Date().toISOString() })
      .eq("id", task.id);

    const nextStatus =
      input.decision === "APPROVED" || input.decision === "CORROBORATED"
        ? "VERIFIED"
        : "FLAGGED_FOR_REVIEW";

    await admin
      .from("result_submissions")
      .update({ status: nextStatus })
      .eq("id", sub.id);

    await admin.from("audit_events").insert({
      actor_user_id: reviewerUserId,
      actor_type: "HUMAN_REVIEWER",
      entity_table: "result_submissions",
      entity_id: sub.id,
      action: "HUMAN_ADJUDICATION_RECORDED",
      previous_state: { status: sub.status },
      new_state: { status: nextStatus, decision: input.decision },
      event_hash: "0".repeat(64),
    });

    await this.recomputePollingUnitConsensus(sub.election_id, sub.polling_unit_id);
    if (nextStatus === "VERIFIED") {
      await reconciliationRepo
        .reconcilePollingUnitIfOfficialExists(sub.election_id, sub.polling_unit_id)
        .catch(() => {});
    }
    return { submissionId: sub.id, status: nextStatus, decision: input.decision };
  },

  async runSweeper(): Promise<{
    releasedClaims: number;
    processedSubmissions: number;
  }> {
    if (!isSupabaseServiceRoleConfigured()) {
      return { releasedClaims: 0, processedSubmissions: 0 };
    }
    const releasedClaims = await this.releaseExpiredClaims();
    const admin = createSupabaseAdminClient();
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    const { data: stuck } = await admin
      .from("result_submissions")
      .select("id")
      .eq("status", "CONFIRMED_RECEIVED")
      .neq("method", "MANUAL_ONLY")
      .lt("server_received_at", fiveMinAgo)
      .limit(20);

    let processedSubmissions = 0;
    for (const row of stuck ?? []) {
      await this.runPostConfirmProcessing(row.id);
      processedSubmissions += 1;
    }

    return { releasedClaims, processedSubmissions };
  },
};
