export const locales = ["es", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "es";

export const openGraphLocales: Record<Locale, string> = {
  es: "es_LA",
  en: "en_US",
};

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value);
}

/** Public path of a locale: the default one lives at the root. */
export function localePath(locale: Locale): string {
  return locale === defaultLocale ? "/" : `/${locale}`;
}

/** `hreflang` targets of the page, with each path turned into the wanted URL. */
export function languageAlternates(
  toUrl: (path: string) => string = (path) => path,
): Record<Locale | "x-default", string> {
  return {
    es: toUrl(localePath("es")),
    en: toUrl(localePath("en")),
    "x-default": toUrl(localePath(defaultLocale)),
  };
}
