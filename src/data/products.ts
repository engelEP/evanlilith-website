import { CATALOG_PAGE_SIZE } from "@/constants";
import * as content from "@/data/content";
import {
  type CatalogFilter,
  readCatalog,
  readCatalogStart,
  readProducts,
} from "@/data/database";
import { type ProductRecord, resolveProduct } from "@/data/records";
import { fromSource } from "@/data/source";
import type { Locale } from "@/i18n/config";
import { plainText, searchWords } from "@/lib/plain-text";
import type { Product } from "@/types";

export type { CatalogFilter };

export async function getFeaturedProducts(locale: Locale): Promise<Product[]> {
  const { records, imageBase } = await fromSource(
    content.products.filter((product) => product.featured),
    readProducts,
  );

  return records.map((record) => resolveProduct(record, locale, imageBase));
}

/** The same page that the database gives, from the content of the repository. */
export function pageOfRepository(
  products: readonly ProductRecord[],
  { search = "", collection, cursor }: CatalogFilter,
) {
  const words = searchWords(search);
  const found = products.filter(({ name, category }) => {
    const names = plainText(`${name.es} ${name.en}`);

    return (
      (!collection || category === collection) &&
      words.every((word) => names.includes(word))
    );
  });
  const start = cursor
    ? found.findIndex(({ slug }) => slug === cursor) + 1 || found.length
    : 0;
  const records = found.slice(start, start + CATALOG_PAGE_SIZE);
  const isLast = start + CATALOG_PAGE_SIZE >= found.length;

  return {
    records,
    nextCursor: isLast ? null : (records.at(-1)?.slug ?? null),
  };
}

/** One page of every published product, newest first. */
export async function getCatalogPage(
  locale: Locale,
  filter: CatalogFilter = {},
): Promise<{ products: Product[]; nextCursor: string | null }> {
  const isStart = Object.values(filter).every((value) => !value);
  const { records, imageBase } = await fromSource(
    pageOfRepository(content.products, filter),
    isStart ? readCatalogStart : () => readCatalog(filter),
  );

  return {
    products: records.records.map((record) =>
      resolveProduct(record, locale, imageBase),
    ),
    nextCursor: records.nextCursor,
  };
}
