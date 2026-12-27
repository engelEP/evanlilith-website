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

const toPath = (...parts: string[]) => `/${parts.filter(Boolean).join("/")}`;

/**
 * Public path of a page: the default locale has no prefix. `item` is the slug
 * of something inside the page, such as a product of the catalog.
 */
export function localePath(
  locale: Locale,
  page: PageId = PAGES.home,
  item = "",
): string {
  return toPath(
    locale === defaultLocale ? "" : locale,
    PAGE_SLUGS[page][locale],
    item,
  );
}

/** Path of the files that render a page in the default locale. */
export function internalPath(page: PageId, item = ""): string {
  return toPath(defaultLocale, PAGE_SLUGS[page].en, item);
}

/** The same page in another language, from a public or an internal path. */
export function translatePath(path: string, locale: Locale): string {
  const [first = "", ...rest] = path.split("/").filter(Boolean);
  const [slug = "", item] = isLocale(first) ? rest : [first, ...rest];
  const page = Object.values(PAGES).find(
    (id) => slug !== "" && Object.values(PAGE_SLUGS[id]).includes(slug),
  );

  return localePath(locale, page, page && item);
}

/** `hreflang` targets of a page, with each path turned into the wanted URL. */
export function languageAlternates(
  page: PageId = PAGES.home,
  item = "",
  toUrl: (path: string) => string = (path) => path,
): Record<Locale | "x-default", string> {
  return {
    es: toUrl(localePath("es", page, item)),
    en: toUrl(localePath("en", page, item)),
    "x-default": toUrl(localePath(defaultLocale, page, item)),
  };
}
