import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

import { getCategories } from "@/data/categories";
import { getGalleryItems, getHeroImage, getProcessImage } from "@/data/gallery";
import { getFeaturedProducts } from "@/data/products";
import { locales } from "@/i18n/config";

// Next.js resolves this marker itself; outside of it, importing it throws.
vi.mock("server-only", () => ({}));

describe.each(locales)("content in %s", async (locale) => {
  const products = await getFeaturedProducts(locale);
  const categories = await getCategories(locale);
  const gallery = await getGalleryItems(locale);
  const hero = getHeroImage(locale);
  const processImage = getProcessImage(locale);

  it("has unique product ids and at least one product", () => {
    const ids = products.map(({ id }) => id);

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("assigns every product to an existing category", () => {
    const ids = categories.map(({ id }) => id);

    for (const { category } of products) {
      expect(ids).toContain(category);
    }
  });

  it("describes every photo and finds its file", () => {
    const images = [
      hero,
      processImage,
      ...products.map(({ image }) => image),
      ...categories.flatMap((category) => category.images),
      ...gallery.map(({ image }) => image),
    ];

    for (const { src, alt } of images) {
      expect(alt.trim()).not.toBe("");
      expect(existsSync(path.join("public", src)), src).toBe(true);
    }
  });
});
