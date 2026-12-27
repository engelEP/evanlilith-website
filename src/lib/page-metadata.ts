import type { Metadata } from "next";

import { SITE } from "@/config/site";
import {
  languageAlternates,
  type Locale,
  localePath,
  locales,
  openGraphLocales,
  type PageId,
} from "@/i18n/config";

interface PageTexts {
  title: string;
  description: string;
  shareImageAlt: string;
}

/** Everything about a page that search engines and shared links read. */
export function pageMetadata(
  locale: Locale,
  page: PageId,
  { title, description, shareImageAlt }: PageTexts,
): Metadata {
  const path = localePath(locale, page);

  return {
    title,
    description,
    alternates: { canonical: path, languages: languageAlternates(page) },
    openGraph: {
      type: "website",
      siteName: SITE.fullName,
      title,
      description,
      url: path,
      locale: openGraphLocales[locale],
      alternateLocale: locales
        .filter((item) => item !== locale)
        .map((item) => openGraphLocales[item]),
      images: [
        {
          url: SITE.shareImage.src,
          width: SITE.shareImage.width,
          height: SITE.shareImage.height,
          alt: shareImageAlt,
        },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}
