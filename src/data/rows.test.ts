import { describe, expect, it } from "vitest";

import { resolveProduct } from "@/data/records";
import {
  type CategoryRow,
  type ProductRow,
  toCategoryRecord,
  toProductRecord,
} from "@/data/rows";

const image = {
  path: "nail.jpg",
  width: 264,
  height: 330,
  altEs: "Uña",
  altEn: "Nail",
};

const product: ProductRow = {
  slug: "lily",
  nameEs: "Flor",
  nameEn: "Flower",
  descriptionEs: "Una flor.",
  descriptionEn: "A flower.",
  featured: true,
  priceAmount: null,
  priceCurrency: null,
  image,
  category: { slug: "flowers" },
};

describe("database rows", () => {
  it("become the domain types of a locale", () => {
    const record = toProductRecord(product);

    expect(resolveProduct(record, "en", "https://cdn.example/photos")).toEqual({
      id: "lily",
      name: "Flower",
      description: "A flower.",
      image: {
        src: "https://cdn.example/photos/nail.jpg",
        width: 264,
        height: 330,
        alt: "Nail",
      },
      category: "flowers",
      featured: true,
    });
  });

  it("turn a decimal price into a number", () => {
    const record = toProductRecord({
      ...product,
      priceAmount: { toString: () => "12.50" },
      priceCurrency: "USD",
    });

    expect(record.price).toEqual({ amount: 12.5, currency: "USD" });
  });

  it.each([
    ["no photo", { image: null }, "missing: image"],
    ["a missing translation", { nameEn: " " }, "missing: name.en"],
    ["a missing alt text", { image: { ...image, altEn: "" } }, "image.alt.en"],
    ["a price without currency", { priceAmount: 10 }, "currency"],
  ])("are rejected with %s", (_case, change, message) => {
    expect(() => toProductRecord({ ...product, ...change })).toThrow(message);
  });

  it("map the theme and keep the order of the photos", () => {
    const row: CategoryRow = {
      slug: "flowers",
      nameEs: "Flores",
      nameEn: "Flowers",
      descriptionEs: "Flores.",
      descriptionEn: "Flowers.",
      theme: "OUTLINE",
      images: [{ image: { ...image, path: "b.jpg" } }, { image }],
    };

    expect(toCategoryRecord(row)).toMatchObject({
      theme: "outline",
      images: [{ path: "b.jpg" }, { path: "nail.jpg" }],
    });
  });
});
