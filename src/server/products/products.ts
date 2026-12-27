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
import type { Prisma } from "@/generated/prisma/client";
import { PublishStatus } from "@/generated/prisma/enums";
import { getDb } from "@/server/db/client";
import { completeOrder } from "@/server/db/complete-order";
import { lock } from "@/server/db/lock";
import { freeSlug, slugify } from "@/server/db/slug";
import { ApiError } from "@/server/http/api-error";
import { toImageResponse } from "@/server/images/image-response";
import { findProductPage } from "@/server/products/product-page";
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

export async function listProducts(
  filter: ProductFilter,
): Promise<ProductPageResponse> {
  const { rows, nextCursor } = await findProductPage(filter, withImage);

  return { products: rows.map(toResponse), nextCursor };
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
