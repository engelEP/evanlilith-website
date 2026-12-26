import type { MetadataRoute } from "next";

import { env } from "@/config/env";
import { languageAlternates, localePath, locales } from "@/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const absolute = (path: string) => new URL(path, env.siteUrl).toString();
  const languages = languageAlternates(absolute);

  return locales.map((locale) => ({
    url: absolute(localePath(locale)),
    alternates: { languages },
  }));
}
