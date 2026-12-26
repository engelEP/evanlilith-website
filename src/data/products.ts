import * as content from "@/data/content";
import { readProducts } from "@/data/database";
import { resolveProduct } from "@/data/records";
import { fromSource } from "@/data/source";
import type { Locale } from "@/i18n/config";
import type { Product } from "@/types";

export async function getFeaturedProducts(locale: Locale): Promise<Product[]> {
  const { records, imageBase } = await fromSource(
    content.products.filter((product) => product.featured),
    readProducts,
  );

  return records.map((record) => resolveProduct(record, locale, imageBase));
}
