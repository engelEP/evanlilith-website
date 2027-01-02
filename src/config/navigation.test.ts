import { expect, it } from "vitest";

import { navigationPages } from "@/config/navigation";
import { NAV_COLLECTIONS_MAX, PANEL_THEMES } from "@/constants";
import { PAGES } from "@/i18n/config";
import { es } from "@/i18n/dictionaries/es";

const category = (id: string) => ({
  id,
  name: id,
  description: "",
  theme: PANEL_THEMES.petal,
  images: [],
});

it("lists the collections below the products, up to a limit", () => {
  const categories = Array.from({ length: NAV_COLLECTIONS_MAX + 2 }, (_, i) =>
    category(`c${i}`),
  );
  const [home, catalog] = navigationPages("es", PAGES.home, es.nav, categories);

  expect(home?.collections).toEqual([]);
  expect(catalog?.collections).toHaveLength(NAV_COLLECTIONS_MAX);
  expect(catalog?.collections[0]?.href).toBe("/productos?collection=c0");
});

it("leads to the sections from any page", () => {
  const [inHome] = navigationPages("en", PAGES.home, es.nav);
  const [inCatalog] = navigationPages("en", PAGES.catalog, es.nav);

  expect(inHome?.sections[0]?.href).toBe("#products");
  expect(inCatalog?.sections[0]?.href).toBe("/en#products");
});
