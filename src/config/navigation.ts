import { SECTION_IDS } from "@/constants";
import type { Dictionary } from "@/i18n/dictionaries/es";

/** Sections listed in the navigation, in page order. Each needs a link label. */
export const NAVIGATION_SECTIONS = [
  SECTION_IDS.products,
  SECTION_IDS.collections,
  SECTION_IDS.gallery,
  SECTION_IDS.about,
  SECTION_IDS.contact,
] as const satisfies readonly (keyof Dictionary["nav"]["links"])[];
