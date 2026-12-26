import "server-only";

import type { CategoryListResponse } from "@/contracts/admin-v1";
import { getDb } from "@/server/db/client";

export async function listCategories(): Promise<
  CategoryListResponse["categories"]
> {
  const rows = await getDb().category.findMany({
    orderBy: [{ position: "asc" }, { slug: "asc" }],
  });

  return rows.map(({ id, slug, nameEs, nameEn }) => ({
    id,
    slug,
    name: { es: nameEs, en: nameEn },
  }));
}
