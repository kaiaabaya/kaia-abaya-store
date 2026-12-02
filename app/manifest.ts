import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "KAiA. | Luxury Abaya Collection",
    short_name: "KAiA.",
    description:
      "Architectural modesty crafted in fluid silks and refined jacquards. Discover the KAiA Abaya Collection.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#4A1525",
    lang: "en",
    icons: [
      {
        src: "/kaia-brand-logo_2.webp",
        sizes: "192x192",
        type: "image/webp",
      },
      {
        src: "/kaia-brand-logo_2.webp",
        sizes: "512x512",
        type: "image/webp",
      },
    ],
  };
}