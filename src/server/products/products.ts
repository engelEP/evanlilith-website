import "server-only";

import { env } from "@/config/env";
import { LOCAL_IMAGE_BASE } from "@/constants";
import {
  ERROR_CODES,
  FIELD_CODES,
  type ProductCreate,
  type ProductFilter,
  type ProductOrder,
  type ProductResponse,
  type ProductUpdate,
} from "@/contracts/admin-v1";
import type { Prisma } from "@/generated/prisma/client";
import { PublishStatus } from "@/generated/prisma/enums";
import { getDb } from "@/server/db/client";
import { ApiError } from "@/server/http/api-error";
import { missingToPublish } from "@/server/products/publish-rules";
import { freeSlug, slugify } from "@/server/products/slug";

const withImage = { image: true } satisfies Prisma.ProductInclude;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof withImage }>;

function toResponse(row: ProductRow): ProductResponse {
  const { image, priceAmount, priceCurrency } = row;
  const imageBase = env.storagePublicUrl ?? `${env.siteUrl}${LOCAL_IMAGE_BASE}`;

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
    image: image && {
      id: image.id,
      url: `${imageBase}/${image.path}`,
      width: image.width,
      height: image.height,
      alt: { es: image.altEs, en: image.altEn },
    },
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

export async function listProducts({
  status,
}: ProductFilter): Promise<ProductResponse[]> {
  const rows = await getDb().product.findMany({
    where: { status },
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

/*
 * Writes that depend on every product, such as the next position or a free
 * slug, wait for each other. The number only has to be the same everywhere.
 */
const PRODUCTS_LOCK = 7_301;

async function lockProducts(tx: Prisma.TransactionClient): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(${PRODUCTS_LOCK})`;
}

export async function createProduct({
  name,
  categoryId,
  ...rest
}: ProductCreate): Promise<ProductResponse> {
  const row = await getDb().$transaction(async (tx) => {
    await lockProducts(tx);
    await assertReferences(tx, { categoryId, imageId: rest.imageId });

    const base = slugify(name.es);
    const similar = await tx.product.findMany({
      where: { slug: { startsWith: base } },
      select: { slug: true },
    });
    const last = await tx.product.aggregate({ _max: { position: true } });

    return tx.product.create({
      data: {
        ...toColumns(rest),
        nameEs: name.es,
        nameEn: name.en,
        categoryId,
        slug: freeSlug(base, new Set(similar.map(({ slug }) => slug))),
        position: (last._max.position ?? -1) + 1,
      },
      include: withImage,
    });
  });

  return toResponse(row);
}

export async function updateProduct(
  id: string,
  changes: ProductUpdate,
): Promise<ProductResponse> {
  const row = await getDb().$transaction(async (tx) => {
    // Locked, so that two edits cannot publish something incomplete together.
    const [found] = await tx.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Product" WHERE "id" = ${id}::uuid FOR UPDATE`;

    if (!found) {
      throw notFound();
    }

    await assertReferences(tx, changes);

    const updated = await tx.product.update({
      where: { id },
      data: toColumns(changes),
      include: withImage,
    });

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
  });

  return toResponse(row);
}

export async function orderProducts({ ids }: ProductOrder): Promise<void> {
  await getDb().$transaction(async (tx) => {
    await lockProducts(tx);

    const rows = await tx.product.findMany({ select: { id: true } });
    const known = new Set(rows.map(({ id }) => id));
    const wanted = new Set(ids.map((id) => id.toLowerCase()));

    if (
      wanted.size !== ids.length ||
      wanted.size !== known.size ||
      [...wanted].some((id) => !known.has(id))
    ) {
      throw new ApiError(
        ERROR_CODES.conflict,
        "The list of products has changed. Load it again.",
        { ids: FIELD_CODES.invalid },
      );
    }

    for (const [position, id] of [...wanted].entries()) {
      await tx.product.update({ where: { id }, data: { position } });
    }
  });
}
