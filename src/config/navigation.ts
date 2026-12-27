import { SECTION_IDS } from "@/constants";
import { type Locale, localePath, type PageId, PAGES } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { sectionHref } from "@/lib/sections";
import type { NavPage } from "@/types";

/** Sections of the home page listed in its submenu, in page order. */
const HOME_SECTIONS = [
  SECTION_IDS.products,
  SECTION_IDS.collections,
  SECTION_IDS.gallery,
  SECTION_IDS.about,
  SECTION_IDS.contact,
] as const satisfies readonly (keyof Dictionary["nav"]["sections"])[];

/** The pages of the site, as seen from one of them. */
export function navigationPages(
  locale: Locale,
  page: PageId,
  { pages, sections }: Dictionary["nav"],
): NavPage[] {
  return [
    {
      href: localePath(locale),
      label: pages.home,
      isCurrent: page === PAGES.home,
      sections: HOME_SECTIONS.map((id) => ({
        href: sectionHref(id, locale, page),
        label: sections[id],
      })),
    },
    {
      href: localePath(locale, PAGES.catalog),
      label: pages.catalog,
      isCurrent: page === PAGES.catalog,
      sections: [],
    },
  ];
}
