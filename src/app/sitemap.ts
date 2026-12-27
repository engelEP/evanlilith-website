import type { MetadataRoute } from "next";

import { env } from "@/config/env";
import { languageAlternates, localePath, locales, PAGES } from "@/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const absolute = (path: string) => new URL(path, env.siteUrl).toString();

  return Object.values(PAGES).flatMap((page) =>
    locales.map((locale) => ({
      url: absolute(localePath(locale, page)),
      alternates: { languages: languageAlternates(page, absolute) },
    })),
  );
}
