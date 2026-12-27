import { expect, it } from "vitest";

import { searchWords } from "@/lib/plain-text";

it("splits a search into words without accents or capitals", () => {
  expect(searchWords("  Uña  MÁGICA ")).toEqual(["una", "magica"]);
  expect(searchWords("  ")).toEqual([]);
});
