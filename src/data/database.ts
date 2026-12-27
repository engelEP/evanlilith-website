/**
 * Public reads from the database, cached until their tag is revalidated.
 * The pages stay static: these run while a page is generated.
 */
import "server-only";

import { unstable_cache } from "next/cache";
import { z } from "zod";

import { env } from "@/config/env";
import { CATALOG_PAGE_SIZE, CONTENT_TAGS } from "@/constants";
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
import { findProductPage } from "@/server/products/product-page";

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
function cached<T>(
  tag: string,
  read: () => Promise<T>,
  /** Tells apart two reads with the same tag. */
  name: string = tag,
): () => Promise<T> {
  return unstable_cache(read, ["content", name, env.contentCacheVersion], {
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

export interface CatalogFilter {
  search?: string;
  /** Slug of a collection. */
  collection?: string;
  /** `nextCursor` of the page before. */
  cursor?: string;
}

/** One page of every published product, straight from the database. */
export async function readCatalog(filter: CatalogFilter) {
  // Only ids are cursors here: anything else has nothing after it.
  if (filter.cursor && !z.guid().safeParse(filter.cursor).success) {
    return { records: [], nextCursor: null };
  }

  const { rows, nextCursor } = await query(CONTENT_TAGS.products, () =>
    findProductPage(
      { ...filter, status: "PUBLISHED", limit: CATALOG_PAGE_SIZE },
      { image: true, category: { select: { slug: true } } },
    ),
  );

  return { records: rows.map(toProductRecord), nextCursor };
}

/** A published product, or nothing. Cached for each slug. */
export const readProduct = unstable_cache(
  async (slug: string) => {
    const row = await query(CONTENT_TAGS.products, () =>
      getDb().product.findFirst({
        where: { slug, status: "PUBLISHED" },
        include: { image: true, category: { select: { slug: true } } },
      }),
    );

    return row && toProductRecord(row);
  },
  ["content", "product", env.contentCacheVersion],
  { tags: [CONTENT_TAGS.products] },
);

/** For the sitemap. */
export const readProductSlugs = cached(
  CONTENT_TAGS.products,
  async () => {
    const rows = await query(CONTENT_TAGS.products, () =>
      getDb().product.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { slug: "asc" },
        select: { slug: true },
      }),
    );

    return rows.map(({ slug }) => slug);
  },
  "product-slugs",
);

/** The page everybody sees first, which is part of a static page. */
export const readCatalogStart = cached(
  CONTENT_TAGS.products,
  () => readCatalog({}),
  "catalog",
);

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
