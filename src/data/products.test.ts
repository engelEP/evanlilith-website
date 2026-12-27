import { expect, it, vi } from "vitest";

import { CATALOG_PAGE_SIZE } from "@/constants";
import { products } from "@/data/content";
import { pageOfRepository } from "@/data/products";

vi.mock("server-only", () => ({}));

const slugs = (page: ReturnType<typeof pageOfRepository>) =>
  page.records.map(({ slug }) => slug);

it("filters the content of the repository like the database", () => {
  const [first] = products;

  expect(slugs(pageOfRepository(products, {}))).toHaveLength(products.length);
  expect(
    slugs(pageOfRepository(products, { search: "JARDIN rosas" })),
  ).toHaveLength(1);
  expect(
    pageOfRepository(products, { collection: first?.category }).records.every(
      ({ category }) => category === first?.category,
    ),
  ).toBe(true);
});

it("goes on after the cursor until the end", () => {
  const many = Array.from({ length: CATALOG_PAGE_SIZE + 3 }, (_, index) =>
    products.slice(0, 1).map((item) => ({ ...item, slug: `p-${index}` })),
  ).flat();
  const start = pageOfRepository(many, {});
  const rest = pageOfRepository(many, { cursor: start.nextCursor ?? "" });

  expect(start.nextCursor).toBe(`p-${CATALOG_PAGE_SIZE - 1}`);
  expect(slugs(rest)).toEqual(["p-20", "p-21", "p-22"]);
  expect(rest.nextCursor).toBeNull();
  expect(slugs(pageOfRepository(many, { cursor: "gone" }))).toEqual([]);
});
