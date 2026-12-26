import { expect, it } from "vitest";

import { formatTemplate } from "@/lib/format-template";

it("replaces every known placeholder", () => {
  expect(formatTemplate("{current} / {total}", { current: 1, total: 8 })).toBe(
    "1 / 8",
  );
});

it("leaves unknown placeholders untouched", () => {
  expect(formatTemplate("Hi {name}", {})).toBe("Hi {name}");
});
