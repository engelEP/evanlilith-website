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
import type { ImageAsset } from "@/types";

interface PageContent {
  title: string;
  description: string;
  shareImageAlt: string;
  /** Slug of the product the page is about. */
  item?: string;
  /** Instead of the image of the site. */
  image?: ImageAsset;
}

/** Everything about a page that search engines and shared links read. */
export function pageMetadata(
  locale: Locale,
  page: PageId,
  { title, description, shareImageAlt, item, image }: PageContent,
): Metadata {
  const path = localePath(locale, page, item);

  return {
    title,
    description,
    alternates: { canonical: path, languages: languageAlternates(page, item) },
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
        image
          ? {
              url: image.src,
              width: image.width,
              height: image.height,
              alt: image.alt,
            }
          : {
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
