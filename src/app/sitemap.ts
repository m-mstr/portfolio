import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = siteUrl();
  return [{ url: `${url}/` }, { url: `${url}/projects/headache-weather` }];
}
