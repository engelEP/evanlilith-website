import * as content from "@/data/content";
import { readCategories } from "@/data/database";
import { resolveCategory } from "@/data/records";
import { fromSource } from "@/data/source";
import type { Locale } from "@/i18n/config";
import type { Category } from "@/types";

export async function getCategories(locale: Locale): Promise<Category[]> {
  const { records, imageBase } = await fromSource(
    content.categories,
    readCategories,
  );

  return records.map((record) => resolveCategory(record, locale, imageBase));
}
