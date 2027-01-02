import { expect, it } from "vitest";

import { HOME_SECTION_MAX } from "@/constants";
import { WALL_MAX, wallSizes, wallTiles } from "@/lib/photo-wall";

const PHONE_CELLS = { big: 4, small: 1 };
const DESKTOP_CELLS = { big: 4, tall: 2, small: 1, half: 6 };

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

it.each([2, 3, 4, 5, 6, 7, 8, 9, 10])(
  "fills its rows with %i photos",
  (total) => {
    const tiles = wallTiles(total);

    expect(tiles).toHaveLength(total);
    expect(sum(tiles.map(({ phone }) => PHONE_CELLS[phone])) % 2).toBe(0);
    expect(sum(tiles.map(({ desktop }) => DESKTOP_CELLS[desktop])) % 12).toBe(
      0,
    );
  },
);

it("holds every photo of the home page", () => {
  expect(WALL_MAX).toBe(HOME_SECTION_MAX);
  expect(wallTiles(WALL_MAX + 1)).toHaveLength(WALL_MAX);
});

it("asks for the width a photo is drawn at, not the one that is seen", () => {
  const tile = { phone: "big", desktop: "big" } as const;

  expect(wallSizes(tile, { width: 800, height: 1000 })).toBe(
    "(min-width: 48rem) 34vw, 100vw",
  );
  expect(wallSizes(tile, { width: 1500, height: 1000 })).toBe(
    "(min-width: 48rem) 57vw, 180vw",
  );
});
