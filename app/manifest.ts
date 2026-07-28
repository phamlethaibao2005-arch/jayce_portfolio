import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jayce (Phạm Lê Thái Bảo) — Portfolio",
    short_name: "Jayce",
    description: "Personal portfolio of Jayce (Pham Le Thai Bao), a software & AI engineer.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0f1a",
    theme_color: "#4c5fd5",
    icons: [
      { src: "/icon", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
