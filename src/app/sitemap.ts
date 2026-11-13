import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

const ROUTES = ["/", "/upload", "/demande", "/materiaux", "/tarifs", "/galerie", "/contact"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: absoluteUrl(route),
    changeFrequency: "monthly",
    priority: route === "/" ? 1 : 0.7,
  }));
}
