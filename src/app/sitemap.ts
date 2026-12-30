import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site, priority: 1 }, { url: `${site}/plain`, priority: 0.8 }];
}
