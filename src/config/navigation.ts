import { NAV_COLLECTIONS_MAX, SECTION_IDS } from "@/constants";
import { type Locale, localePath, type PageId, PAGES } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { collectionHref } from "@/lib/collection-href";
import { sectionHref } from "@/lib/sections";
import type { Category, NavPage } from "@/types";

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
  { pages, sections, submenus }: Dictionary["nav"],
  categories: readonly Category[] = [],
): NavPage[] {
  return [
    {
      href: localePath(locale),
      label: pages.home,
      isCurrent: page === PAGES.home,
      submenuLabel: submenus.home,
      sections: HOME_SECTIONS.map((id) => ({
        id,
        href: sectionHref(id, locale, page),
        label: sections[id],
      })),
      collections: [],
    },
    {
      href: localePath(locale, PAGES.catalog),
      label: pages.catalog,
      isCurrent: page === PAGES.catalog,
      submenuLabel: submenus.catalog,
      sections: [],
      collections: categories
        .slice(0, NAV_COLLECTIONS_MAX)
        .map(({ id, name, theme, images }) => ({
          id,
          href: collectionHref(locale, id),
          label: name,
          theme,
          image: images[0],
        })),
    },
  ];
}
