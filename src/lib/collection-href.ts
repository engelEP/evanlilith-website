import { COLLECTION_PARAM } from "@/constants";
import { type Locale, localePath, PAGES } from "@/i18n/config";

/** The page of all the products, or only those of a collection. */
export function collectionHref(locale: Locale, collection: string): string {
  const path = localePath(locale, PAGES.catalog);

  return collection
    ? `${path}?${new URLSearchParams({ [COLLECTION_PARAM]: collection })}`
    : path;
}
