import { expect, it } from "vitest";

import { collectionHref } from "@/lib/collection-href";

it("opens the products of a collection in each language", () => {
  expect(collectionHref("es", "butterflies")).toBe(
    "/productos?collection=butterflies",
  );
  expect(collectionHref("en", "butterflies")).toBe(
    "/en/products?collection=butterflies",
  );
});

it("opens every product without a collection", () => {
  expect(collectionHref("es", "")).toBe("/productos");
});
