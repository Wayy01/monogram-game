import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Glimmergrid — An Ink Nonogram Tale",
    short_name: "Glimmergrid",
    description: "Solve picture logic puzzles to awaken sleeping familiars.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f7f3ea",
    theme_color: "#f7f3ea",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
