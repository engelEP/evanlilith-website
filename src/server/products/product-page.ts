import "server-only";

import { Prisma } from "@/generated/prisma/client";
import type { PublishStatus } from "@/generated/prisma/enums";
import { searchWords } from "@/lib/plain-text";
import { getDb } from "@/server/db/client";
import { withoutAccents } from "@/server/db/search";

export interface ProductPageFilter {
  status?: PublishStatus;
  search?: string;
  /** Slug of a collection. */
  collection?: string;
  /** Id of the last product of the page before. */
  cursor?: string;
  limit: number;
}

/** One page of products, newest first. The app and the catalog read it. */
export async function findProductPage<Include extends Prisma.ProductInclude>(
  { status, search = "", collection, cursor, limit }: ProductPageFilter,
  include: Include,
) {
  const db = getDb();
  const names = withoutAccents(Prisma.sql`"nameEs" || ' ' || "nameEn"`);
  const conditions = [
    Prisma.sql`TRUE`,
    ...(status ? [Prisma.sql`"status"::text = ${status}`] : []),
    ...(collection
      ? [
          Prisma.sql`"categoryId" = (
            SELECT "id" FROM "Category" WHERE "slug" = ${collection})`,
        ]
      : []),
    ...searchWords(search).map(
      (word) => Prisma.sql`position(${word} in ${names}) > 0`,
    ),
    ...(cursor
      ? [
          Prisma.sql`("createdAt", "id") < (
            SELECT "createdAt", "id" FROM "Product" WHERE "id" = ${cursor}::uuid)`,
        ]
      : []),
  ];
  // One more than asked, to know whether there is another page.
  const found = await db.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "Product"
    WHERE ${Prisma.join(conditions, " AND ")}
    ORDER BY "createdAt" DESC, "id" DESC
    LIMIT ${limit + 1}`;
  const ids = found.slice(0, limit).map(({ id }) => id);
  const rows = await db.product.findMany({
    where: { id: { in: ids } },
    include,
  });
  const byId = new Map(rows.map((row) => [row.id, row]));

  return {
    rows: ids.flatMap((id) => byId.get(id) ?? []),
    nextCursor: found.length > limit ? (ids.at(-1) ?? null) : null,
  };
}
