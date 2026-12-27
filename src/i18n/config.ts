export const locales = ["es", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "es";

export const openGraphLocales: Record<Locale, string> = {
  es: "es_LA",
  en: "en_US",
};

export const PAGES = { home: "home", catalog: "catalog" } as const;

export type PageId = (typeof PAGES)[keyof typeof PAGES];

/** Folder of each page below `app/[locale]`, which is also its English name. */
const PAGE_SLUGS: Record<PageId, Record<Locale, string>> = {
  home: { es: "", en: "" },
  catalog: { es: "productos", en: "products" },
};

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value);
}

/** Public path of a page: the default locale has no prefix. */
export function localePath(locale: Locale, page: PageId = PAGES.home): string {
  const parts = [
    locale === defaultLocale ? "" : locale,
    PAGE_SLUGS[page][locale],
  ];

  return `/${parts.filter(Boolean).join("/")}`;
}

/** Path of the files that render a page in the default locale. */
export function internalPath(page: PageId): string {
  return [`/${defaultLocale}`, PAGE_SLUGS[page].en].filter(Boolean).join("/");
}

/** `hreflang` targets of a page, with each path turned into the wanted URL. */
export function languageAlternates(
  page: PageId = PAGES.home,
  toUrl: (path: string) => string = (path) => path,
): Record<Locale | "x-default", string> {
  return {
    es: toUrl(localePath("es", page)),
    en: toUrl(localePath("en", page)),
    "x-default": toUrl(localePath(defaultLocale, page)),
  };
}
