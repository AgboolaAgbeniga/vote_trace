import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  FileCheck2,
  GitCompareArrows,
  Lock,
  Scale,
  Search,
  Shield,
} from "lucide-react";
import { electoralRepo } from "@/lib/electoral-repo";
import { StatusPill, type CivicStatusVariant } from "@/components/status-pill";

const EVIDENCE_STREAM_DEMO: Array<{
  timestamp: string;
  kicker: string;
  headline: string;
  deck: string;
  hashSnippet: string;
  status: CivicStatusVariant;
  accentTile?: "flag" | "dark" | "slate";
}> = [
  {
    timestamp: "14:42 WAT · PU 24-08-05-012",
    kicker: "STAGE 01 · CITIZEN CAPTURE & RECEIPT",
    headline:
      "Presiding Officer announces Form EC8A at St. Georges Primary School, Falomo II",
    deck: "Authenticated citizen enters announced party scores and photographs the signed Form EC8A. Client computes WebCrypto SHA-256 before upload; server locks the original in AWS S3 Compliance storage and issues a verifiable receipt immediately.",
    hashSnippet: "SHA-256: 9f84c2e1...d047b81a",
    status: "SUBMISSION_RECEIVED",
    accentTile: "dark",
  },
  {
    timestamp: "14:43 WAT · INDEPENDENT VERIFICATION",
    kicker: "STAGE 02 · BLIND DOUBLE-ENTRY + RULE CHECKS",
    headline:
      "Blind human transcription & Electoral Act arithmetic rules run without touching manual figures",
    deck: "Independent reviewers transcribe the re-encoded result sheet without seeing the citizen's numbers, while deterministic rules check totals, over-voting, and perceptual image duplicates while preserving every record separately.",
    hashSnippet: "METHOD: BLIND DOUBLE-ENTRY + DCT PHASH",
    status: "UNDER_VERIFICATION",
    accentTile: "slate",
  },
  {
    timestamp: "15:19 WAT · 14 INDEPENDENT CAPTURES",
    kicker: "STAGE 03 · INDEPENDENCE-AWARE CONSENSUS",
    headline:
      "14 distinct camera angles corroborate identical party tallies; 9 WhatsApp re-shares collapsed to 1 cluster",
    deck: "Perceptual hashing (pHash) and camera-perspective homography prevent viral social-media re-uploads from masquerading as separate witnesses. Minority or dissenting reports remain permanently inspectable.",
    hashSnippet: "CLUSTERS: 14 INDEPENDENT · AGREEMENT: 100%",
    status: "CORROBORATED_EVIDENCE",
    accentTile: "flag",
  },
  {
    timestamp: "21:05 WAT · COLLATION RECONCILIATION",
    kicker: "STAGE 04 · OFFICIAL INEC PUBLICATION DIFF",
    headline:
      "Automated comparison across Polling Unit, Ward (EC8B), LGA (EC8C), State & National tiers",
    deck: "When official INEC records are published, VoteTrace compares party-by-party figures and document versions, generating factual discrepancy dossiers with Merkle + RFC 3161 proofs without ever declaring winners or alleging fraud.",
    hashSnippet: "REF: DSC-2027-LA-000104 · AUDIT CHAIN LOCKED",
    status: "CONFLICTING_SUBMISSIONS",
    accentTile: "dark",
  },
];

const API_V1_ENDPOINTS = [
  {
    method: "GET",
    path: "/api/v1/states",
    desc: "All 36 Nigerian States + FCT with INEC codes & official PU totals",
  },
  {
    method: "GET",
    path: "/api/v1/lgas?state_id=24",
    desc: "Local Government Areas filtered by State ID",
  },
  {
    method: "GET",
    path: "/api/v1/wards?lga_id=2401",
    desc: "Registration Areas / Wards mapped to Senatorial & Federal constituencies",
  },
  {
    method: "GET",
    path: "/api/v1/polling-units/search?q=24-08-05-012",
    desc: "Instant Polling-Unit lookup by INEC code, legacy slash code, or name",
  },
  {
    method: "GET",
    path: "/api/v1/parties",
    desc: "All 18 officially registered INEC political parties",
  },
  {
    method: "GET",
    path: "/api/v1/elections/elec-2027-gov-la/candidates?include_history=true",
    desc: "Versioned candidacies preserving substitutions & court orders",
  },
];

export default async function LandingPage() {
  const meta = electoralRepo.getMetadata();
  const [states, parties, elections] = await Promise.all([
    electoralRepo.getStatesLive(),
    electoralRepo.getPoliticalPartiesLive(),
    electoralRepo.getElectionsLive(),
  ]);

  const zoneRollups = Array.from(
    states.reduce((acc, st) => {
      const curr = acc.get(st.geopoliticalZone) ?? {
        zone: st.geopoliticalZone,
        states: 0,
        lgas: 0,
        wards: 0,
        pus: 0,
      };
      curr.states += 1;
      curr.lgas += st.officialLgaCount;
      curr.wards += st.officialWardCount;
      curr.pus += st.officialPuCount;
      acc.set(st.geopoliticalZone, curr);
      return acc;
    }, new Map<string, { zone: string; states: number; lgas: number; wards: number; pus: number }>())
  ).map(([, v]) => v);

  return (
    <div className="bg-vt-canvas text-vt-white">
      {/* =========================================================
          1. MONUMENTAL EDITORIAL HERO (DESIGN.md Section 3 & 5)
      ========================================================= */}
      <section className="border-b border-vt-frame">
        <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-12 lg:py-20">
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill
              variant="CORROBORATED_EVIDENCE"
              customLabel="2027 NIGERIAN GENERAL ELECTIONS"
            />
            <span className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-vt-secondary">
              CITIZEN EVIDENCE & TRANSPARENCY INFRASTRUCTURE
            </span>
          </div>

          <p className="vt-whisper-eyebrow mt-6">
            Independent Polling-Unit Documentation & Official Collation Audit
          </p>

          <h1 className="mt-3 font-display text-[42px] uppercase leading-[0.95] tracking-[1px] text-vt-white sm:text-[68px] lg:text-[96px] xl:text-[104px]">
            EVERY POLLING UNIT.{" "}
            <span className="text-vt-green">EVERY RESULT.</span> EVERY RECORD.
          </h1>

          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="font-serif text-xl leading-relaxed text-vt-muted sm:text-[22px]">
                When a Presiding Officer publicly announces the count at any of
                Nigeria&apos;s 176,846 polling units, citizens can document the
                figures, preserve the original Form EC8A photograph in
                cryptographically locked storage, and compare multi-witness
                records against subsequent INEC publications.
              </p>

              {/* Quick Polling-Unit Search Bar (2px Newspaper-Form Input + 24px Pill CTA) */}
              <form
                action="/polling-units"
                method="GET"
                className="mt-7 flex flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vt-secondary" />
                  <input
                    type="text"
                    name="q"
                    placeholder="Lookup Polling Unit code (e.g. 24-08-05-012) or location (Falomo, Wuse, Jakara)..."
                    aria-label="Search Nigerian Polling Units"
                    className="vt-input w-full pl-10 font-mono text-base sm:text-xs"
                  />
                </div>
                <button type="submit" className="vt-btn-primary gap-2 shrink-0">
                  <span>SEARCH REGISTER</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/polling-units" className="vt-btn-outline">
                  BROWSE 36 STATES + FCT
                </Link>
                <Link href="/parties" className="vt-btn-flag-outline">
                  {parties.length} POLITICAL PARTIES
                </Link>
                <Link href="/candidates" className="vt-btn-secondary">
                  2027 Elections & Versioned Candidacies
                </Link>
              </div>
            </div>

            {/* Spotlight Neutrality Charter Card */}
            <div className="rounded-feature border-2 border-vt-flag bg-vt-slate p-5 text-vt-white sm:p-6 lg:col-span-5 lg:p-7">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-[1.8px] text-vt-flag">
                  NON-PARTISAN CHARTER
                </span>
                <Scale className="h-5 w-5 text-vt-flag" />
              </div>
              <h2 className="mt-2 font-sans text-2xl font-bold leading-tight text-vt-white">
                Built to preserve primary evidence, never to call elections.
              </h2>
              <ul className="mt-4 space-y-2.5 font-sans text-[15px] font-medium leading-snug text-vt-muted">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-flag" />
                  <span>
                    Never declares or projects winners from citizen submissions.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-flag" />
                  <span>
                    Reviewer transcriptions never overwrite manually reported figures.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-vt-flag" />
                  <span>
                    Conflicting or minority submissions are never deleted.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* National Electoral Scale Bento Strip */}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-tile bg-vt-green p-6 text-white">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-emerald-100">
                POLLING UNITS NATIONWIDE
              </span>
              <p className="mt-2 font-display text-[46px] leading-[0.92] tabular-nums sm:text-[54px] lg:text-[60px]">
                {meta.nationalSummary.totalPollingUnits.toLocaleString()}
              </p>
              <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-[1.3px] text-emerald-100">
                OFFICIAL INEC DELIMITATION REGISTER
              </p>
            </div>

            <div className="rounded-tile bg-vt-rail p-6 text-white">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-emerald-100">
                REGISTRATION AREAS / WARDS
              </span>
              <p className="mt-2 font-display text-[46px] leading-[0.92] tabular-nums sm:text-[54px] lg:text-[60px]">
                {meta.nationalSummary.totalWards.toLocaleString()}
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[1.3px] text-emerald-100">
                ACROSS {meta.nationalSummary.totalLocalGovernments} LOCAL
                GOVERNMENTS
              </p>
            </div>

            <div className="rounded-tile border border-vt-frame bg-white p-6 text-vt-white shadow-sm">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-vt-green">
                FEDERATION COVERAGE
              </span>
              <p className="mt-2 font-display text-[46px] leading-[0.92] tabular-nums sm:text-[54px] lg:text-[60px]">
                36 + FCT
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-secondary">
                109 SENATE · 360 REPS · 993 STATE CONST.
              </p>
            </div>

            <div className="rounded-tile border border-vt-frame bg-vt-slate p-6 text-vt-white">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-vt-green">
                BALLOT DIRECTORY
              </span>
              <p className="mt-2 font-display text-[46px] leading-[0.92] tabular-nums sm:text-[54px] lg:text-[60px]">
                {meta.nationalSummary.registeredPoliticalParties}
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[1.3px] text-vt-muted">
                REGISTERED POLITICAL PARTIES
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. EVIDENCESTREAM (STORYSTREAM) TIMELINE (DESIGN.md Sec 4.2)
      ========================================================= */}
      <section id="evidence-stream" className="border-b border-vt-frame">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-12 lg:py-20">
          <div className="max-w-3xl">
            <span className="vt-mono-label text-vt-green">
              EVIDENCESTREAM LEDGER · HOW VOTETRACE VERIFIES EVERY SHEET
            </span>
            <h2 className="mt-2 font-sans text-3xl font-bold leading-tight text-vt-white sm:text-[34px]">
              From polling-unit announcement to immutable collation comparison
            </h2>
            <p className="mt-3 font-sans text-base leading-relaxed text-vt-secondary">
              Every submission stacks on an append-only cryptographic timeline.
              Uploads are acknowledged and locked in storage first; perceptual
              duplicate checks, blind human verification, multi-citizen consensus,
              and official INEC comparisons run asynchronously without ever
              mutating original evidence.
            </p>
          </div>

          <ol className="mt-10 space-y-4">
            {EVIDENCE_STREAM_DEMO.map((step) => {
              const cardSurface =
                step.accentTile === "flag"
                  ? "bg-vt-flag text-white border border-vt-flag"
                  : step.accentTile === "slate"
                  ? "bg-vt-slate text-vt-white border border-vt-frame"
                  : "bg-white text-vt-white border border-vt-frame shadow-sm";

              return (
                <li
                  key={step.kicker}
                  className="grid gap-3 md:grid-cols-12 md:gap-6"
                >
                  {/* Left Rail Timestamp + Vertical Forest Green Spine */}
                  <div className="flex items-center gap-3 md:col-span-3 md:flex-col md:items-start md:border-l md:border-dashed md:border-vt-rail md:pl-4 md:pt-5">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-green tabular-nums">
                      {step.timestamp}
                    </span>
                    <span className="hidden font-mono text-[10px] uppercase tracking-[1.2px] text-vt-secondary md:block">
                      {step.hashSnippet}
                    </span>
                  </div>

                  {/* Pill-Cornered Timeline Tile */}
                  <div
                    className={`rounded-tile p-5 sm:p-6 md:col-span-9 lg:p-7 ${cardSurface}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs font-bold uppercase tracking-[1.8px] ${
                          step.accentTile === "flag"
                            ? "text-emerald-100"
                            : "text-vt-green"
                        }`}
                      >
                        {step.kicker}
                      </span>
                      <StatusPill variant={step.status} />
                    </div>

                    <h3 className="mt-3 font-sans text-xl font-bold leading-snug sm:text-2xl">
                      {step.headline}
                    </h3>

                    <p
                      className={`mt-2.5 font-sans text-[15px] leading-relaxed ${
                        step.accentTile === "flag"
                          ? "text-white/95"
                          : "text-vt-muted"
                      }`}
                    >
                      {step.deck}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* =========================================================
          3. THREE REPORTING WORKFLOWS & ARCHITECTURAL GUARANTEES
      ========================================================= */}
      <section className="border-b border-vt-frame">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-12 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="vt-mono-label text-vt-green">
                CORE PLATFORM CAPABILITIES
              </span>
              <h2 className="mt-2 font-sans text-3xl font-bold text-vt-white sm:text-[34px]">
                Engineered for Nigerian election-day conditions
              </h2>
            </div>
            <Link href="/candidates" className="vt-link vt-mono-label text-vt-green">
              INSPECT ELECTION FORM TEMPLATES →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <div className="rounded-feature border border-vt-emerald bg-vt-canvas p-7">
              <FileCheck2 className="h-6 w-6 text-vt-green" />
              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[1.8px] text-vt-green">
                THREE REPORTING MODES
              </p>
              <h3 className="mt-2 font-sans text-2xl font-bold text-vt-white">
                Manual, Photograph, or Combined Entry
              </h3>
              <p className="mt-3 font-sans text-sm leading-relaxed text-vt-muted">
                Submit structured party tallies alone, upload JPEG/PNG/HEIC/PDF
                result-sheet photographs alone, or combine both (preferred) for
                faster blind double-entry verification with instant offline-ready
                IndexedDB queuing.
              </p>
            </div>

            <div className="rounded-feature bg-vt-flag p-6 sm:p-7 text-white">
              <Lock className="h-6 w-6 text-emerald-100" />
              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[1.8px] text-emerald-100">
                EVIDENCE INTEGRITY & PRIVACY
              </p>
              <h3 className="mt-2 font-sans text-2xl font-bold text-white">
                7-Year S3 Compliance Lock & NDPA Safety
              </h3>
              <p className="mt-3 font-sans text-[15px] leading-relaxed text-white/95">
                Confirmed evidence is sealed in versioned AWS S3 Object Lock
                Compliance mode with Merkle + RFC 3161 timestamps. Public copies
                strip 100% of EXIF/device metadata, and encrypted GPS purges
                after 90 days unless under legal hold.
              </p>
            </div>

            <div className="rounded-feature border border-vt-frame bg-vt-slate p-6 sm:p-7">
              <GitCompareArrows className="h-6 w-6 text-vt-green" />
              <p className="mt-4 font-mono text-xs font-bold uppercase tracking-[1.8px] text-vt-green">
                5 ELECTION CATEGORIES
              </p>
              <h3 className="mt-2 font-sans text-2xl font-bold text-vt-white">
                Dynamic Ballot & Collation Templates
              </h3>
              <p className="mt-3 font-sans text-sm leading-relaxed text-vt-muted">
                Supports{" "}
                {[
                  "PRESIDENTIAL",
                  "GOVERNORSHIP",
                  "SENATORIAL",
                  "HOUSE_OF_REPS",
                  "STATE_HOUSE_OF_ASSEMBLY",
                ]
                  .filter((cat) =>
                    elections.length === 0
                      ? true
                      : elections.some((e) => e.category === cat)
                  )
                  .map((cat) =>
                    cat
                      .replaceAll("_", " ")
                      .toLowerCase()
                      .replace(/\b\w/g, (ch) => ch.toUpperCase())
                  )
                  .join(", ")}{" "}
                using election-specific Form EC8A templates that load strictly
                the parties contesting that constituency.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          4. PHASE 1 NATIONAL ELECTORAL REGISTER BY GEOPOLITICAL ZONE
      ========================================================= */}
      <section id="phase-roadmap" className="border-b border-vt-frame">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-12 lg:py-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="vt-mono-label text-vt-green">
                PHASE 1 DELIVERABLE · NATIONAL ELECTORAL GEOGRAPHY DATABASE
              </span>
              <h2 className="mt-2 font-sans text-3xl font-bold text-vt-white sm:text-[34px]">
                Official INEC Federation Breakdown (All 6 Geopolitical Zones)
              </h2>
            </div>
            <Link href="/polling-units" className="vt-btn-primary">
              OPEN INTERACTIVE PU EXPLORER
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {zoneRollups.map((z) => (
              <Link
                key={z.zone}
                href={`/polling-units`}
                className="group rounded-tile border border-vt-white bg-vt-canvas p-6 transition-colors duration-150 hover:border-vt-green"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-[1.6px] text-vt-green">
                    {z.zone}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary tabular-nums">
                    {z.states} STATES
                  </span>
                </div>
                <p className="mt-3 font-display text-[48px] leading-[0.95] text-vt-white transition-colors duration-150 group-hover:text-vt-hover tabular-nums">
                  {z.pus.toLocaleString()}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[1.4px] text-vt-secondary tabular-nums">
                  POLLING UNITS · {z.lgas} LGAS · {z.wards.toLocaleString()}{" "}
                  WARDS
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          5. LIVE /API/V1 CIVIC DEVELOPER & CSO ENDPOINTS
      ========================================================= */}
      <section id="api-explorer">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-12 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-tile bg-vt-slate px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[1.6px] text-vt-green">
                <Database className="h-3.5 w-3.5" />
                <span>PHASE 1 PUBLIC REST API</span>
              </div>
              <h2 className="mt-4 font-sans text-3xl font-bold leading-tight text-vt-white">
                Open electoral reference endpoints live today
              </h2>
              <p className="mt-3 font-sans text-sm leading-relaxed text-vt-secondary">
                Journalists, civil society observers, and engineers can query
                the structured electoral hierarchy, party register, and
                versioned candidacy records directly via versioned{" "}
                <code className="font-mono text-vt-green">/api/v1</code>{" "}
                endpoints. Currently served by the local INEC seed adapter and
                ready for one-variable switch-over to Supabase PostgreSQL.
              </p>
              <div className="mt-6 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[1.4px] text-vt-hover">
                <Shield className="h-4 w-4 text-vt-green" />
                <span>ACTIVE ADAPTER: {meta.activeProvider}</span>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-7">
              {API_V1_ENDPOINTS.map((ep) => (
                <a
                  key={ep.path}
                  href={ep.path}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between gap-2 rounded-tile border border-vt-frame bg-vt-slate/60 p-4 transition-colors duration-150 hover:border-vt-green sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-ledger bg-vt-green px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[1.5px] text-white">
                        {ep.method}
                      </span>
                      <code className="break-all font-mono text-xs font-bold text-vt-white transition-colors duration-150 group-hover:text-vt-hover">
                        {ep.path}
                      </code>
                    </div>
                    <p className="mt-1.5 font-sans text-xs text-vt-secondary">
                      {ep.desc}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-bold uppercase tracking-[1.4px] text-vt-green">
                    OPEN JSON ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
