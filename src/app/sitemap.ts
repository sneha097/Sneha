import type { MetadataRoute } from "next";
import { stories } from "@/content/work";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site, priority: 1 }, { url: `${site}/plain`, priority: 0.8 }, ...stories.map((s) => ({ url: `${site}/work/${s.id}`, priority: 0.7 }))];
}
