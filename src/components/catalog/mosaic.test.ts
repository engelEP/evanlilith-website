import { expect, it } from "vitest";

import { isLargeTile } from "@/components/catalog/mosaic";
import { CATALOG_PAGE_SIZE } from "@/constants";

const large = (total: number, hasMore = false) =>
  Array.from({ length: total }, (_, index) => index).filter((index) =>
    isLargeTile(index, total, hasMore),
  );

it("alternates the side of the large tiles", () => {
  expect(large(20)).toEqual([0, 7, 10, 17]);
});

it("leaves the last block small when it is not full", () => {
  expect(large(3)).toEqual([]);
  expect(large(13)).toEqual([0, 7]);
});

it("keeps every tile where it was when another page arrives", () => {
  expect(CATALOG_PAGE_SIZE % 10).toBe(0);
  expect(large(40).slice(0, 4)).toEqual(large(20, true));
});
