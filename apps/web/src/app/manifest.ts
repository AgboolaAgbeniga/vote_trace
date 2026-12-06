import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VoteTrace Nigeria | 2027 Election Transparency Ledger",
    short_name: "VoteTrace NG",
    description:
      "Offline-capable citizen polling-unit Form EC8A documentation, cryptographic SHA-256 evidence preservation, and official INEC reconciliation for Nigeria.",
    start_url: "/",
    display: "standalone",
    background_color: "#131313",
    theme_color: "#008751",
    orientation: "portrait",
    categories: ["government", "news", "utilities"],
  };
}
