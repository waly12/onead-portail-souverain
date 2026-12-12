import type { MetadataRoute } from "next";

// Manifest PWA minimal — nom, icône et couleurs de marque ONEAD (servi à /manifest.webmanifest).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti",
    short_name: "ONEAD",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0877BE",
    icons: [{ src: "/brand/onead-icon.png", sizes: "512x512", type: "image/png" }],
  };
}
