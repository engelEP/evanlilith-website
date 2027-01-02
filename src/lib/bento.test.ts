import { expect, it } from "vitest";

import { bentoShapes, type PanelShape } from "@/lib/bento";

const COLUMNS = 4;
const CELLS: Record<PanelShape, number> = {
  large: 4,
  wide: 2,
  small: 1,
  full: 4,
};

it.each([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])(
  "fills its rows with %i panels",
  (total) => {
    const shapes = bentoShapes(total);
    const cells = shapes.reduce((sum, shape) => sum + CELLS[shape], 0);

    expect(shapes).toHaveLength(total);
    expect(cells % COLUMNS).toBe(0);
  },
);

it("changes the side of the large panel in each block", () => {
  expect(bentoShapes(8).map((shape) => shape === "large")).toEqual([
    true,
    false,
    false,
    false,
    false,
    true,
    false,
    false,
  ]);
});
