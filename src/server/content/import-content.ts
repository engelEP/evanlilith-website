import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { sha256 } from "@/server/content/export-content";
import {
  contentExport,
  type ContentExport,
  EXPORT_FILE,
  EXPORT_PHOTOS,
} from "@/server/content/format";
import { BULK_TRANSACTION } from "@/server/db/transaction";
import { localStorage } from "@/server/storage/local-storage";
import type { PhotoStorage } from "@/server/storage/photo-storage";

async function assertEmpty(
  db: PrismaClient | Prisma.TransactionClient,
): Promise<void> {
  const counts = [
    await db.image.count(),
    await db.category.count(),
    await db.categoryImage.count(),
    await db.product.count(),
    await db.galleryItem.count(),
    await db.siteSettings.count(),
  ];

  if (counts.some((count) => count > 0)) {
    throw new Error(
      "The database already has content. Import only into an empty one.",
    );
  }
}

/**
 * Loads an export into an empty database, keeping ids, order and dates.
 * Everything is checked before anything is written. The rows go in one
 * transaction; photos left by a failed one are overwritten by the next try.
 */
export async function importContent(
  db: PrismaClient,
  storage: PhotoStorage,
  folder: string,
): Promise<ContentExport> {
  const content = contentExport.parse(
    JSON.parse(await readFile(path.join(folder, EXPORT_FILE), "utf8")),
  );
  const source = localStorage(path.join(folder, EXPORT_PHOTOS));
  const photos = [];

  for (const image of content.images) {
    const data = await source.read(image.path);

    if (sha256(data) !== image.sha256) {
      throw new Error(`The photo does not match the export: ${image.path}`);
    }

    photos.push({ path: image.path, data });
  }

  await assertEmpty(db);

  for (const photo of photos) {
    await storage.write(photo.path, photo.data);
  }

  await db.$transaction(async (tx) => {
    await assertEmpty(tx);
    await tx.image.createMany({
      // The checksum belongs to the export, not to the table.
      data: content.images.map((image) => ({
        ...image,
        sha256: undefined,
      })),
    });
    await tx.category.createMany({ data: content.categories });
    await tx.categoryImage.createMany({ data: content.categoryImages });
    await tx.product.createMany({ data: content.products });
    await tx.galleryItem.createMany({ data: content.gallery });
    await tx.siteSettings.createMany({ data: content.settings });
  }, BULK_TRANSACTION);

  return content;
}
