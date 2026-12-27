import "server-only";

import {
  type CategoryCreate,
  type CategoryOrder,
  type CategoryResponse,
  type CategoryUpdate,
  ERROR_CODES,
  FIELD_CODES,
} from "@/contracts/admin-v1";
import type { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/server/db/client";
import { completeOrder } from "@/server/db/complete-order";
import { lock } from "@/server/db/lock";
import { freeSlug, slugify } from "@/server/db/slug";
import { ApiError } from "@/server/http/api-error";
import { assertImages } from "@/server/images/assert-images";
import { toImageResponse } from "@/server/images/image-response";

const withDetails = {
  images: {
    orderBy: [{ position: "asc" }, { imageId: "asc" }],
    include: { image: true },
  },
  _count: { select: { products: true } },
} satisfies Prisma.CategoryInclude;

type CategoryRow = Prisma.CategoryGetPayload<{ include: typeof withDetails }>;

function toResponse(row: CategoryRow): CategoryResponse {
  return {
    id: row.id,
    slug: row.slug,
    name: { es: row.nameEs, en: row.nameEn },
    description: { es: row.descriptionEs, en: row.descriptionEn },
    theme: row.theme,
    images: row.images.map(({ image }) => toImageResponse(image)),
    productCount: row._count.products,
  };
}

function toPhotos(imageIds: readonly string[]) {
  return imageIds.map((imageId, position) => ({ imageId, position }));
}

function notFound(): ApiError {
  return new ApiError(ERROR_CODES.notFound, "Not found.");
}

export async function listCategories(): Promise<CategoryResponse[]> {
  const rows = await getDb().category.findMany({
    orderBy: [{ position: "asc" }, { slug: "asc" }],
    include: withDetails,
  });

  return rows.map(toResponse);
}

async function change(
  tx: Prisma.TransactionClient,
  id: string,
  { name, description, theme, imageIds }: CategoryUpdate,
): Promise<CategoryRow> {
  if ((await tx.category.count({ where: { id } })) === 0) {
    throw notFound();
  }

  if (imageIds) {
    await assertImages(tx, imageIds);
  }

  return tx.category.update({
    where: { id },
    data: {
      nameEs: name?.es,
      nameEn: name?.en,
      descriptionEs: description?.es,
      descriptionEn: description?.en,
      theme,
      ...(imageIds && {
        images: { deleteMany: {}, create: toPhotos(imageIds) },
      }),
    },
    include: withDetails,
  });
}

/** With the `id` of one that exists, it is the same request sent again. */
export async function createCategory({
  id,
  ...input
}: CategoryCreate): Promise<CategoryResponse> {
  const { name, description, theme, imageIds } = input;
  const row = await getDb().$transaction(async (tx) => {
    await lock(tx, "categories");

    const rows = await tx.category.findMany({
      select: { id: true, slug: true, position: true },
    });

    if (id && rows.some((existing) => existing.id === id.toLowerCase())) {
      return change(tx, id, input);
    }

    await assertImages(tx, imageIds);

    return tx.category.create({
      data: {
        id,
        slug: freeSlug(slugify(name.es), new Set(rows.map(({ slug }) => slug))),
        nameEs: name.es,
        nameEn: name.en,
        descriptionEs: description.es,
        descriptionEn: description.en,
        theme,
        position: Math.max(-1, ...rows.map(({ position }) => position)) + 1,
        images: { create: toPhotos(imageIds) },
      },
      include: withDetails,
    });
  });

  return toResponse(row);
}

export async function updateCategory(
  id: string,
  changes: CategoryUpdate,
): Promise<CategoryResponse> {
  const row = await getDb().$transaction(async (tx) => {
    await lock(tx, "categories");

    return change(tx, id, changes);
  });

  return toResponse(row);
}

/** Only an empty collection can go: its products would have nowhere to be. */
export async function deleteCategory(id: string): Promise<void> {
  await getDb().$transaction(async (tx) => {
    await lock(tx, "categories");
    // Products being saved into it have to wait, or be seen.
    const [found] = await tx.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "Category" WHERE "id" = ${id}::uuid FOR UPDATE`;

    if (!found) {
      throw notFound();
    }

    if ((await tx.product.count({ where: { categoryId: id } })) > 0) {
      throw new ApiError(
        ERROR_CODES.conflict,
        "The collection still has products.",
        { id: FIELD_CODES.inUse },
      );
    }

    await tx.category.delete({ where: { id } });
  });
}

export async function orderCategories({ ids }: CategoryOrder): Promise<void> {
  await getDb().$transaction(async (tx) => {
    await lock(tx, "categories");

    const rows = await tx.category.findMany({ select: { id: true } });

    for (const [position, id] of completeOrder(ids, rows).entries()) {
      await tx.category.update({ where: { id }, data: { position } });
    }
  });
}
