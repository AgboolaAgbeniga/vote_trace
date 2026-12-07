import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://votetrace.ng"
).replace(/\/+$/, "");

export const SITE_NAME = "VoteTrace Nigeria";
export const DEFAULT_OG_IMAGE = "/og/votetrace-default.jpg";

export const CORE_SEO_KEYWORDS = [
  "VoteTrace Nigeria",
  "2027 Nigerian general election results",
  "INEC polling unit lookup Nigeria",
  "Form EC8A verification",
  "Nigeria 176846 polling units",
  "2027 Nigeria presidential candidates list INEC",
  "INEC registered political parties 2027",
  "Nigeria election transparency platform",
  "citizen polling unit result verification",
  "INEC IReV comparison",
  "Nigeria election discrepancies tracker",
  "Evidence Act Section 84 digital election proof",
  "NDPA 2023 citizen observer privacy",
];

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noIndex?: boolean;
  ogImage?: string;
  ogAlt?: string;
}): Metadata {
  const canonicalPath = input.path.startsWith("/") ? input.path : `/${input.path}`;
  const ogImg = input.ogImage || DEFAULT_OG_IMAGE;
  const ogAlt =
    input.ogAlt ||
    "VoteTrace Nigeria Index Fingerprint Logo and 2027 Citizen Election Evidence Ledger";

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords
      ? [...input.keywords, "VoteTrace Nigeria", "2027 Nigerian General Elections"]
      : undefined,
    alternates: {
      canonical: canonicalPath,
    },
    robots: input.noIndex
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
    openGraph: {
      title: `${input.title} | ${SITE_NAME}`,
      description: input.description,
      url: canonicalPath,
      siteName: SITE_NAME,
      locale: "en_NG",
      type: "website",
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${input.title} | ${SITE_NAME}`,
      description: input.description,
      images: [ogImg],
    },
  };
}

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icons/icon-512.png`,
    email: "admin@votetrace.ng",
    description:
      "Independent, non-partisan citizen election result documentation, cryptographic evidence preservation, and official INEC collation reconciliation platform for Nigeria.",
    areaServed: {
      "@type": "Country",
      name: "Nigeria",
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: ["en-NG", "ha", "yo", "ig", "pcm"],
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/polling-units?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildDatasetJsonLd(input: {
  name: string;
  description: string;
  path: string;
  keywords: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: input.name,
    description: input.description,
    url: `${SITE_URL}${input.path}`,
    keywords: input.keywords,
    spatialCoverage: {
      "@type": "Place",
      name: "Federal Republic of Nigeria (36 States and FCT)",
    },
    creator: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    isBasedOn: "https://www.inecnigeria.org",
  };
}
