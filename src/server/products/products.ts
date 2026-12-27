import "server-only";

import {
  ERROR_CODES,
  FEATURED_MAX,
  FIELD_CODES,
  type ProductCreate,
  type ProductFilter,
  type ProductOrder,
  type ProductPageResponse,
  type ProductResponse,
  type ProductUpdate,
} from "@/contracts/admin-v1";
import { Prisma } from "@/generated/prisma/client";
import { PublishStatus } from "@/generated/prisma/enums";
import { getDb } from "@/server/db/client";
import { completeOrder } from "@/server/db/complete-order";
import { lock } from "@/server/db/lock";
import { searchWords, withoutAccents } from "@/server/db/search";
import { freeSlug, slugify } from "@/server/db/slug";
import { ApiError } from "@/server/http/api-error";
import { toImageResponse } from "@/server/images/image-response";
import { missingToPublish } from "@/server/products/publish-rules";

const withImage = { image: true } satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof withImage }>;

function toResponse(row: ProductRow): ProductResponse {
  const { image, priceAmount, priceCurrency } = row;

  return {
    id: row.id,
    slug: row.slug,
    name: { es: row.nameEs, en: row.nameEn },
    description: { es: row.descriptionEs, en: row.descriptionEn },
    price:
      priceAmount && priceCurrency
        ? { amount: priceAmount.toFixed(2), currency: priceCurrency }
        : null,
    featured: row.featured,
    status: row.status,
    categoryId: row.categoryId,
    image: image && toImageResponse(image),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function notFound(): ApiError {
  return new ApiError(ERROR_CODES.notFound, "Not found.");
}

async function assertReferences(
  tx: Prisma.TransactionClient,
  { categoryId, imageId }: Pick<ProductUpdate, "categoryId" | "imageId">,
): Promise<void> {
  const [category, image] = await Promise.all([
    categoryId && tx.category.findUnique({ where: { id: categoryId } }),
    imageId && tx.image.findUnique({ where: { id: imageId } }),
  ]);
  const fields = {
    ...(categoryId && !category && { categoryId: FIELD_CODES.invalid }),
    ...(imageId && !image && { imageId: FIELD_CODES.invalid }),
  };

  if (Object.keys(fields).length > 0) {
    throw new ApiError(
      ERROR_CODES.validationFailed,
      "The collection or the photo does not exist.",
      fields,
    );
  }
}

/** Only the columns that were sent: `undefined` leaves a column as it is. */
function toColumns({ name, description, price, ...rest }: ProductUpdate) {
  return {
    ...rest,
    nameEs: name?.es,
    nameEn: name?.en,
    descriptionEs: description?.es,
    descriptionEn: description?.en,
    ...(price !== undefined && {
      priceAmount: price?.amount ?? null,
      priceCurrency: price?.currency ?? null,
    }),
  };
}

/** One page, newest first. */
export async function listProducts({
  status,
  search = "",
  cursor,
  limit,
}: ProductFilter): Promise<ProductPageResponse> {
  const db = getDb();
  const names = withoutAccents(Prisma.sql`"nameEs" || ' ' || "nameEn"`);
  const conditions = [
    Prisma.sql`TRUE`,
    ...(status ? [Prisma.sql`"status"::text = ${status}`] : []),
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
    include: withImage,
  });
  const byId = new Map(rows.map((row) => [row.id, row]));

  return {
    products: ids.flatMap((id) => {
      const row = byId.get(id);

      return row ? [toResponse(row)] : [];
    }),
    nextCursor: found.length > limit ? (ids.at(-1) ?? null) : null,
  };
}

/** The ones that take a place on the home page once they are published. */
const FEATURED = {
  featured: true,
  status: { not: PublishStatus.ARCHIVED },
} satisfies Prisma.ProductWhereInput;

export async function listFeatured(): Promise<ProductResponse[]> {
  const rows = await getDb().product.findMany({
    where: FEATURED,
    orderBy: [{ position: "asc" }, { slug: "asc" }],
    include: withImage,
  });

  return rows.map(toResponse);
}

export async function getProduct(id: string): Promise<ProductResponse> {
  const row = await getDb().product.findUnique({
    where: { id },
    include: withImage,
  });

  if (!row) {
    throw notFound();
  }

  return toResponse(row);
}

async function nextPosition(tx: Prisma.TransactionClient): Promise<number> {
  const last = await tx.product.aggregate({ _max: { position: true } });

  return (last._max.position ?? -1) + 1;
}

/** Called after the change, inside its transaction: a refusal undoes it. */
async function assertFeaturedLimit(
  tx: Prisma.TransactionClient,
): Promise<void> {
  if ((await tx.product.count({ where: FEATURED })) > FEATURED_MAX) {
    throw new ApiError(
      ERROR_CODES.conflict,
      `Only ${FEATURED_MAX} products can be featured.`,
      { featured: FIELD_CODES.limit },
    );
  }
}

function takesPlace(row: { featured: boolean; status: string }): boolean {
  return row.featured && row.status !== PublishStatus.ARCHIVED;
}

async function change(
  tx: Prisma.TransactionClient,
  id: string,
  changes: ProductUpdate,
): Promise<ProductRow> {
  const before = await tx.product.findUnique({ where: { id } });

  if (!before) {
    throw notFound();
  }

  await assertReferences(tx, changes);

  const isNewlyFeatured =
    !takesPlace(before) &&
    takesPlace({
      featured: changes.featured ?? before.featured,
      status: changes.status ?? before.status,
    });
  const updated = await tx.product.update({
    where: { id },
    data: {
      ...toColumns(changes),
      ...(isNewlyFeatured && { position: await nextPosition(tx) }),
    },
    include: withImage,
  });

  if (isNewlyFeatured) {
    await assertFeaturedLimit(tx);
  }

  if (updated.status === PublishStatus.PUBLISHED) {
    const missing = missingToPublish(updated);

    if (Object.keys(missing).length > 0) {
      // Thrown inside the transaction: nothing is saved.
      throw new ApiError(
        ERROR_CODES.notPublishable,
        "The product is not complete.",
        missing,
      );
    }
  }

  return updated;
}

/** With the `id` of one that exists, it is the same request sent again. */
export async function createProduct({
  id,
  name,
  categoryId,
  ...rest
}: ProductCreate): Promise<ProductResponse> {
  const row = await getDb().$transaction(async (tx) => {
    await lock(tx, "products");

    if (id && (await tx.product.count({ where: { id } })) > 0) {
      return change(tx, id, { name, categoryId, ...rest });
    }

    await assertReferences(tx, { categoryId, imageId: rest.imageId });

    const base = slugify(name.es);
    const similar = await tx.product.findMany({
      where: { slug: { startsWith: base } },
      select: { slug: true },
    });
    const created = await tx.product.create({
      data: {
        ...toColumns(rest),
        id,
        nameEs: name.es,
        nameEn: name.en,
        categoryId,
        slug: freeSlug(base, new Set(similar.map(({ slug }) => slug))),
        position: await nextPosition(tx),
      },
      include: withImage,
    });

    if (created.featured) {
      await assertFeaturedLimit(tx);
    }

    return created;
  });

  return toResponse(row);
}

export async function updateProduct(
  id: string,
  changes: ProductUpdate,
): Promise<ProductResponse> {
  const row = await getDb().$transaction(async (tx) => {
    // Two edits at once could publish something incomplete, or pass the limit.
    await lock(tx, "products");

    return change(tx, id, changes);
  });

  return toResponse(row);
}

/** The order of the home page. */
export async function orderProducts({ ids }: ProductOrder): Promise<void> {
  await getDb().$transaction(async (tx) => {
    await lock(tx, "products");

    const rows = await tx.product.findMany({
      where: FEATURED,
      select: { id: true },
    });

    for (const [position, id] of completeOrder(ids, rows).entries()) {
      await tx.product.update({ where: { id }, data: { position } });
    }
  });
}
