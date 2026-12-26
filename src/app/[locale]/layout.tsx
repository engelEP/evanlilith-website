import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { fontVariables } from "@/app/fonts";
import { env } from "@/config/env";
import { SITE } from "@/config/site";
import { MAIN_CONTENT_ID } from "@/constants";
import {
  isLocale,
  languageAlternates,
  localePath,
  locales,
  openGraphLocales,
} from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { hashHref } from "@/lib/sections";

import "../globals.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const { meta } = getDictionary(locale);
  const path = localePath(locale);

  return {
    metadataBase: new URL(env.siteUrl),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: path,
      languages: languageAlternates(),
    },
    openGraph: {
      type: "website",
      siteName: SITE.fullName,
      title: meta.title,
      description: meta.description,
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
          alt: meta.shareImageAlt,
        },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const { common } = getDictionary(locale);

  return (
    <html lang={locale} className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <a
          href={hashHref(MAIN_CONTENT_ID)}
          // Parked above the screen, so focus only moves it and its box never changes.
          className="fixed top-3 left-3 z-[100] -translate-y-[200%] rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground focus:translate-y-0"
        >
          {common.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
