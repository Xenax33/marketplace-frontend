import type { MetadataRoute } from "next";

const pine = "#0d2219";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Grove",
    short_name: "Grove",
    description: "Buy and sell anything near you.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: pine,
    theme_color: pine,
    categories: ["shopping"],
    icons: [
      { src: "/pwa-icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa-icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/pwa-icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
