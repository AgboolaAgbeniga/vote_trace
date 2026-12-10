import { ImageResponse } from "next/og";
import { electoralRepo } from "@/lib/electoral-repo";
import { OG_SIZE } from "@/lib/og-card";

export const size = OG_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;

export default async function AdoptedPollingUnitOgImage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const decoded = decodeURIComponent(code);
  const pu = await electoralRepo
    .getPollingUnitByIdOrCodeLive(decoded)
    .catch(() => undefined);

  const headline = pu
    ? "I Adopted My Polling Unit for 2027."
    : "Adopt Your Polling Unit for 2027.";
  const unitTitle = pu ? pu.name.slice(0, 82) : "Search All 176,846 Polling Units";
  const unitCode = pu ? `PU ${pu.puCode}` : "36 STATES + FCT · 774 LGAS";
  const unitHierarchy = pu
    ? `${pu.wardName} Ward · ${pu.lgaName} LGA · ${pu.stateName} State`
    : "8,809 Wards · Official INEC Delimitation Register";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAFAF8",
          color: "#111827",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top 3-Band Nigerian Flag Hairline */}
        <div style={{ display: "flex", width: "1200px", height: "6px" }}>
          <div style={{ width: "400px", height: "6px", backgroundColor: "#008751" }} />
          <div
            style={{
              width: "400px",
              height: "6px",
              backgroundColor: "#FFFFFF",
              borderBottom: "1px solid #E5E7EB",
            }}
          />
          <div style={{ width: "400px", height: "6px", backgroundColor: "#008751" }} />
        </div>

        {/* Main Editorial Frame */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            padding: "36px 64px 28px 64px",
            justifyContent: "space-between",
          }}
        >
          {/* Editorial Masthead */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "2px solid #111827",
              paddingBottom: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <svg width="44" height="44" viewBox="10 8 44 48" fill="none">
                <path
                  d="M16 33C16 21.5 23.2 13 32 13C40.8 13 48 21.5 48 33C48 40.5 46.5 46.2 44.2 50"
                  stroke="#008751"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <path
                  d="M21.5 48.5C20.2 44.2 20.5 38.4 20.8 33C21.2 24.4 25.8 18.5 32 18.5C38.2 18.5 42.8 24.4 42.8 33C42.8 39.2 41.2 44.8 38.4 49.5"
                  stroke="#008751"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <path
                  d="M26.8 50.5C25.6 46 25.5 39.6 25.8 33.4C26.1 27.6 28.6 24 32 24C35.4 24 37.8 27.6 37.8 33.4C37.8 37.5 37 41.5 35.2 45.2"
                  stroke="#065F46"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <path
                  d="M32 29.5C30.4 29.5 30 31.2 30 33.8C30 39.2 30.6 44.8 32.5 50.8"
                  stroke="#111827"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
                <circle cx="44" cy="48.5" r="3.2" fill="#008751" />
              </svg>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "24px", fontWeight: 700, color: "#111827" }}>
                  VoteTrace Nigeria
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#006B3F",
                    letterSpacing: "1.5px",
                    fontFamily: "monospace",
                  }}
                >
                  NIGERIA 2027 CITIZEN VERIFICATION ARCHIVE
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                backgroundColor: "#008751",
                color: "#FFFFFF",
                padding: "8px 18px",
                borderRadius: "2px",
                fontSize: "14px",
                fontWeight: 700,
                letterSpacing: "1.4px",
                fontFamily: "monospace",
              }}
            >
              2027 CITIZEN PLEDGE
            </div>
          </div>

          {/* Serif Headline */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
            <div
              style={{
                fontSize: "52px",
                fontWeight: 700,
                lineHeight: 1.08,
                color: "#111827",
                fontFamily: "Georgia, serif",
              }}
            >
              {headline}
            </div>
            <div
              style={{
                fontSize: "21px",
                color: "#374151",
                lineHeight: 1.35,
              }}
            >
              Committed to peaceful voting &amp; verifiable Form EC8A documentation with SHA-256 proofs.
            </div>
          </div>

          {/* White Ink Ledger Card Showing Zero-PII Polling Unit */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#FFFFFF",
              border: "2px solid #111827",
              borderRadius: "2px",
              padding: "24px 28px",
              gap: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  backgroundColor: "#F0F7F3",
                  color: "#006B3F",
                  border: "1px solid #008751",
                  padding: "4px 12px",
                  fontSize: "14px",
                  fontWeight: 700,
                  letterSpacing: "1.4px",
                  fontFamily: "monospace",
                }}
              >
                {unitCode}
              </span>
              <span
                style={{
                  color: "#4B5563",
                  fontSize: "13px",
                  fontWeight: 700,
                  letterSpacing: "1.2px",
                  fontFamily: "monospace",
                }}
              >
                JAN 16 &amp; FEB 6, 2027
              </span>
            </div>

            <div
              style={{
                fontSize: "30px",
                fontWeight: 700,
                color: "#111827",
                lineHeight: 1.18,
              }}
            >
              {unitTitle}
            </div>

            <div
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: "#006B3F",
                fontFamily: "monospace",
              }}
            >
              {unitHierarchy}
            </div>
          </div>

          {/* Bottom Charter Strip */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid #D1D5DB",
              paddingTop: "14px",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "1px",
              fontFamily: "monospace",
            }}
          >
            <span style={{ color: "#4B5563" }}>
              INDEPENDENT OF INEC · STRICTLY NON-PARTISAN · ZERO REPORTER PII
            </span>
            <span style={{ color: "#006B3F" }}>VOTETRACE.NG/POLLING-UNITS</span>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
