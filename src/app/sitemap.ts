import type { MetadataRoute } from "next";

import { env } from "@/config/env";
import { getProductSlugs } from "@/data/products";
import {
  languageAlternates,
  localePath,
  locales,
  type PageId,
  PAGES,
} from "@/i18n/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const absolute = (path: string) => new URL(path, env.siteUrl).toString();
  const slugs = await getProductSlugs();
  const paths: [PageId, string][] = [
    [PAGES.home, ""],
    [PAGES.catalog, ""],
    ...slugs.map((slug): [PageId, string] => [PAGES.catalog, slug]),
  ];

  return paths.flatMap(([page, item]) =>
    locales.map((locale) => ({
      url: absolute(localePath(locale, page, item)),
      alternates: { languages: languageAlternates(page, item, absolute) },
    })),
  );
}
