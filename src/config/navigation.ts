import { SECTION_IDS } from "@/constants";
import { type Locale, localePath, type PageId, PAGES } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/es";
import { sectionHref } from "@/lib/sections";
import type { NavLink } from "@/types";

/** Sections of the home page listed in the navigation, in page order. */
const NAVIGATION_SECTIONS = [
  SECTION_IDS.collections,
  SECTION_IDS.gallery,
  SECTION_IDS.about,
  SECTION_IDS.contact,
] as const satisfies readonly (keyof Dictionary["nav"]["links"])[];

/** The links of the navbar, the mobile menu and the footer, from any page. */
export function navigationLinks(
  locale: Locale,
  page: PageId,
  { links }: Dictionary["nav"],
): NavLink[] {
  return [
    {
      href: localePath(locale, PAGES.catalog),
      label: links.products,
      isCurrentPage: page === PAGES.catalog,
    },
    ...NAVIGATION_SECTIONS.map((id) => ({
      href: sectionHref(id, locale, page),
      label: links[id],
    })),
  ];
}
