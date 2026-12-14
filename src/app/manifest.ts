import type { MetadataRoute } from "next";
import { iconColors } from "@/themes/toriiIcon";

/** Lets browsers install Torii like an app (icons from scripts/themes/build-icons.ts). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Torii · Learn Japanese",
    short_name: "Torii",
    description: "Learn Japanese from kana to JLPT N1: kana, vocabulary, kanji and grammar, scheduled with FSRS.",
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: iconColors.paper,
    theme_color: iconColors.paper,
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
