import "server-only";

import { createHash } from "node:crypto";
import { mkdir, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import {
  contentExport,
  type ContentExport,
  EXPORT_FILE,
  EXPORT_PHOTOS,
  EXPORT_VERSION,
} from "@/server/content/format";
import { BULK_TRANSACTION } from "@/server/db/transaction";
import { localStorage } from "@/server/storage/local-storage";
import type { PhotoStorage } from "@/server/storage/photo-storage";

export function sha256(data: Uint8Array): string {
  return createHash("sha256").update(data).digest("hex");
}

/** Every row, drafts and archived ones too, in one consistent view. */
async function readRows(db: PrismaClient) {
  return db.$transaction(
    async (tx) => ({
      images: await tx.image.findMany({ orderBy: { path: "asc" } }),
      categories: await tx.category.findMany({
        orderBy: [{ position: "asc" }, { id: "asc" }],
      }),
      categoryImages: await tx.categoryImage.findMany({
        orderBy: [
          { categoryId: "asc" },
          { position: "asc" },
          { imageId: "asc" },
        ],
      }),
      products: await tx.product.findMany({
        orderBy: [{ position: "asc" }, { id: "asc" }],
      }),
      settings: await tx.siteSettings.findMany(),
      gallery: await tx.galleryItem.findMany({
        orderBy: [{ position: "asc" }, { id: "asc" }],
      }),
    }),
    {
      isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead,
      ...BULK_TRANSACTION,
    },
  );
}

/** Writes the content and its photos to `folder`, which must be new or empty. */
export async function exportContent(
  db: PrismaClient,
  storage: PhotoStorage,
  folder: string,
): Promise<ContentExport> {
  await mkdir(folder, { recursive: true });

  if ((await readdir(folder)).length > 0) {
    throw new Error(`The folder is not empty: ${folder}`);
  }

  const rows = await readRows(db);
  const photos = localStorage(path.join(folder, EXPORT_PHOTOS));
  const images = [];

  for (const image of rows.images) {
    const data = await storage.read(image.path);

    await photos.write(image.path, data);
    images.push({
      ...image,
      createdAt: image.createdAt.toISOString(),
      sha256: sha256(data),
    });
  }

  // Parsed before writing: an export that cannot be imported is no backup.
  const content = contentExport.parse({
    version: EXPORT_VERSION,
    images,
    categories: rows.categories.map((row) => ({
      ...row,
      updatedAt: row.updatedAt.toISOString(),
    })),
    categoryImages: rows.categoryImages,
    products: rows.products.map((row) => ({
      ...row,
      priceAmount: row.priceAmount?.toFixed(2) ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    })),
    gallery: rows.gallery,
    settings: rows.settings.map((row) => ({
      ...row,
      updatedAt: row.updatedAt.toISOString(),
    })),
  });

  await writeFile(
    path.join(folder, EXPORT_FILE),
    `${JSON.stringify(content, null, 2)}\n`,
  );

  return content;
}
