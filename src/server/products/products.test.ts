import { describe, expect, it } from "vitest";

import { missingToPublish } from "@/server/products/publish-rules";
import { freeSlug, slugify } from "@/server/products/slug";

describe("slugs", () => {
  it.each([
    ["Flor de cerezo", "flor-de-cerezo"],
    ["  ¡Uña Ñandú  2! ", "una-nandu-2"],
    ["蝶", "design"],
    ["a".repeat(80), "a".repeat(60)],
  ])("turn %s into an address", (name, slug) => {
    expect(slugify(name)).toBe(slug);
  });

  it("get a number when taken", () => {
    expect(freeSlug("lily", new Set())).toBe("lily");
    expect(freeSlug("lily", new Set(["lily", "lily-2"]))).toBe("lily-3");
  });
});

it("lists what a product needs to be published", () => {
  const complete = {
    nameEs: "Flor",
    nameEn: "Flower",
    descriptionEs: "Una flor.",
    descriptionEn: "A flower.",
    image: { altEs: "Uña", altEn: "Nail" },
  };

  expect(missingToPublish(complete)).toEqual({});
  expect(missingToPublish({ ...complete, nameEn: " ", image: null })).toEqual({
    "name.en": "REQUIRED",
    image: "REQUIRED",
  });
  expect(
    missingToPublish({ ...complete, image: { altEs: "", altEn: "Nail" } }),
  ).toEqual({ "image.alt.es": "REQUIRED" });
});
