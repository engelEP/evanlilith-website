import { expect, it } from "vitest";

import { en } from "@/i18n/dictionaries/en";
import { es } from "@/i18n/dictionaries/es";

/** Maps every text to its placeholders, keyed by path. */
function placeholders(node: object, path = ""): Record<string, string[]> {
  return Object.entries(node).reduce<Record<string, string[]>>(
    (result, [key, value]) => {
      const name = `${path}${key}`;

      return typeof value === "string"
        ? { ...result, [name]: (value.match(/\{\w+\}/g) ?? []).sort() }
        : { ...result, ...placeholders(value, `${name}.`) };
    },
    {},
  );
}

// The compiler checks the keys; it cannot see the placeholders in the texts.
it("uses the same placeholders in both languages", () => {
  expect(placeholders(en)).toEqual(placeholders(es));
});
