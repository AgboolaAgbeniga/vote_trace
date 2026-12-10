import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

export function renderDynamicOgCard(input: {
  kicker: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeColor?: string;
  metaLeftLabel: string;
  metaLeftValue: string;
  metaRightLabel: string;
  metaRightValue: string;
}) {
  const badgeBg = input.badgeColor || "#008751";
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
          position: "relative",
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

        {/* Main Content Area */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "38px 64px 28px 64px",
            flex: 1,
            justifyContent: "space-between",
          }}
        >
          {/* Editorial Masthead Row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "2px solid #111827",
              paddingBottom: "18px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <svg width="46" height="46" viewBox="10 8 44 48" fill="none">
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
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#006B3F",
                    letterSpacing: "1.6px",
                    fontFamily: "monospace",
                  }}
                >
                  {input.kicker}
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                backgroundColor: badgeBg,
                color: "#FFFFFF",
                padding: "8px 18px",
                borderRadius: "3px",
                fontSize: "14px",
                fontWeight: 700,
                letterSpacing: "1.4px",
                fontFamily: "monospace",
              }}
            >
              {input.badgeText}
            </div>
          </div>

          {/* Center Title + Subtitle */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "12px" }}>
            <div
              style={{
                fontSize: "48px",
                fontWeight: 700,
                lineHeight: 1.1,
                color: "#111827",
                maxWidth: "1050px",
                fontFamily: "Georgia, serif",
              }}
            >
              {input.title}
            </div>
            <div
              style={{
                fontSize: "22px",
                color: "#374151",
                lineHeight: 1.38,
                maxWidth: "980px",
              }}
            >
              {input.subtitle}
            </div>
          </div>

          {/* Clean Hairline-Separated Metadata Strip */}
          <div
            style={{
              display: "flex",
              gap: "24px",
              marginTop: "16px",
              borderTop: "1px solid #D1D5DB",
              borderBottom: "1px solid #D1D5DB",
              padding: "18px 0",
              backgroundColor: "#FFFFFF",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                paddingLeft: "20px",
                paddingRight: "20px",
                borderRight: "1px solid #E5E7EB",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  color: "#4B5563",
                  letterSpacing: "1.4px",
                  fontWeight: 700,
                  fontFamily: "monospace",
                }}
              >
                {input.metaLeftLabel}
              </span>
              <span style={{ fontSize: "22px", color: "#111827", fontWeight: 700, marginTop: "6px" }}>
                {input.metaLeftValue}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                paddingLeft: "10px",
                paddingRight: "20px",
              }}
            >
              <span
                style={{
                  fontSize: "12px",
                  color: "#4B5563",
                  letterSpacing: "1.4px",
                  fontWeight: 700,
                  fontFamily: "monospace",
                }}
              >
                {input.metaRightLabel}
              </span>
              <span style={{ fontSize: "22px", color: "#006B3F", fontWeight: 700, marginTop: "6px" }}>
                {input.metaRightValue}
              </span>
            </div>
          </div>

          {/* Bottom Neutrality Bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: "14px",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "1.1px",
              fontFamily: "monospace",
            }}
          >
            <span style={{ color: "#4B5563" }}>
              INDEPENDENT OF INEC · STRICTLY NON-PARTISAN · NEVER DECLARES WINNERS
            </span>
            <span style={{ color: "#006B3F" }}>VOTETRACE.NG</span>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
