import "server-only";

import * as content from "@/data/content";
import type { ImageRecord } from "@/data/records";
import type { PrismaClient } from "@/generated/prisma/client";
import { PanelTheme } from "@/generated/prisma/enums";
import { BULK_TRANSACTION } from "@/server/db/transaction";

const THEMES = {
  lavender: PanelTheme.LAVENDER,
  petal: PanelTheme.PETAL,
  mist: PanelTheme.MIST,
  outline: PanelTheme.OUTLINE,
} as const;

/** Loads the content of the repository. Refuses when there are products. */
export async function seedContent(db: PrismaClient): Promise<void> {
  await db.$transaction(async (tx) => {
    if ((await tx.product.count()) > 0) {
      throw new Error("The database already has products. Nothing to seed.");
    }

    const imageIds = new Map<string, string>();

    for (const { path, width, height, alt } of Object.values(content.images)) {
      const { id } = await tx.image.create({
        data: { path, width, height, altEs: alt.es, altEn: alt.en },
      });

      imageIds.set(path, id);
    }

    const imageId = ({ path }: ImageRecord) => {
      const id = imageIds.get(path);

      if (!id) {
        throw new Error(`Photo missing from the content: ${path}`);
      }

      return id;
    };

    const categoryIds = new Map<string, string>();

    for (const [position, category] of content.categories.entries()) {
      const { id } = await tx.category.create({
        data: {
          slug: category.slug,
          nameEs: category.name.es,
          nameEn: category.name.en,
          descriptionEs: category.description.es,
          descriptionEn: category.description.en,
          theme: THEMES[category.theme],
          position,
          images: {
            create: category.images.map((image, index) => ({
              imageId: imageId(image),
              position: index,
            })),
          },
        },
      });

      categoryIds.set(category.slug, id);
    }

    for (const [position, product] of content.products.entries()) {
      const categoryId = categoryIds.get(product.category);

      if (!categoryId) {
        throw new Error(`Unknown collection: ${product.category}`);
      }

      await tx.product.create({
        data: {
          slug: product.slug,
          nameEs: product.name.es,
          nameEn: product.name.en,
          descriptionEs: product.description.es,
          descriptionEn: product.description.en,
          priceAmount: product.price?.amount.toFixed(2),
          priceCurrency: product.price?.currency,
          featured: product.featured,
          status: "PUBLISHED",
          position,
          categoryId,
          imageId: imageId(product.image),
        },
      });
    }

    await tx.galleryItem.createMany({
      data: content.gallery.map(({ image }, position) => ({
        imageId: imageId(image),
        position,
      })),
    });
  }, BULK_TRANSACTION);
}
