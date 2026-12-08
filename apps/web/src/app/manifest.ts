import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "VoteTrace Nigeria | 2027 Election Transparency Ledger",
    short_name: "VoteTrace NG",
    description:
      "Offline-capable citizen polling-unit Form EC8A documentation, cryptographic SHA-256 evidence preservation, and official INEC reconciliation for Nigeria.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#008751",
    orientation: "portrait",
    categories: ["government", "news", "utilities"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
