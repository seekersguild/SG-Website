import type { MetadataRoute } from "next";

import { siteUrl } from "./site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/privacy/announseek`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/data-deletion/announseek`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
