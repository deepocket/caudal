import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}: CRM para distribuidoras de material quirúrgico`,
    short_name: site.name,
    description: site.seo.description,
    lang: site.locale,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#1f3a1d",
    icons: [
      { src: "/icons/icon-192.png", type: "image/png", sizes: "192x192" },
      { src: "/icons/icon-512.png", type: "image/png", sizes: "512x512" },
      { src: "/icons/maskable-512.png", type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
  };
}
