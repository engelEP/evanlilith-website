/**
 * Public reads from the database, cached until their tag is revalidated.
 * The pages stay static: these run while a page is generated.
 */
import "server-only";

import { unstable_cache } from "next/cache";

import { env } from "@/config/env";
import { CONTENT_TAGS } from "@/constants";
import { FEATURED_MAX } from "@/contracts/admin-v1";
import {
  toCategoryRecord,
  toGalleryRecord,
  toProductRecord,
  toSettingsRecord,
} from "@/data/rows";
import { DatabaseUnavailableError, isSchemaError } from "@/data/unavailable";
import { describeDatabaseUrl, redactError } from "@/lib/database-url";
import { getDb } from "@/server/db/client";

async function query<T>(content: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const url = env.databaseUrl ?? "";
    const { host, database } = describeDatabaseUrl(url);

    const message = `Could not read the ${content} from database "${database}" at ${host}: ${redactError(error, url)}`;

    // No `cause`: it would be printed as it is.
    throw isSchemaError(error)
      ? new Error(message)
      : new DatabaseUnavailableError(message);
  }
}

/** The cache outlives a build, so each build keeps its own entries. */
function cached<T>(tag: string, read: () => Promise<T>): () => Promise<T> {
  return unstable_cache(read, ["content", tag, env.contentCacheVersion], {
    tags: [tag],
  });
}

export const readProducts = cached(CONTENT_TAGS.products, async () => {
  const rows = await query(CONTENT_TAGS.products, () =>
    getDb().product.findMany({
      where: { status: "PUBLISHED", featured: true },
      orderBy: [{ position: "asc" }, { slug: "asc" }],
      take: FEATURED_MAX,
      include: { image: true, category: { select: { slug: true } } },
    }),
  );

  return rows.map(toProductRecord);
});

export const readCategories = cached(CONTENT_TAGS.categories, async () => {
  const rows = await query(CONTENT_TAGS.categories, () =>
    getDb().category.findMany({
      orderBy: [{ position: "asc" }, { slug: "asc" }],
      include: {
        images: {
          orderBy: [{ position: "asc" }, { imageId: "asc" }],
          include: { image: true },
        },
      },
    }),
  );

  return rows.map(toCategoryRecord);
});

export const readGallery = cached(CONTENT_TAGS.gallery, async () => {
  const rows = await query(CONTENT_TAGS.gallery, () =>
    getDb().galleryItem.findMany({
      orderBy: [{ position: "asc" }, { id: "asc" }],
      include: { image: true },
    }),
  );

  return rows.map(toGalleryRecord);
});

/** Nothing until the first edit. */
export const readSettings = cached(CONTENT_TAGS.settings, async () => {
  const row = await query(CONTENT_TAGS.settings, () =>
    getDb().siteSettings.findFirst(),
  );

  return row && toSettingsRecord(row);
});
