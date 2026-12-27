import { cn } from "@/lib/utils";

/** One large tile and four small ones fill two rows of the grid. */
const BLOCK = 5;

/** Two columns on phones, where a large tile takes a row of its own. */
export const MOSAIC_GRID =
  "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6 md:gap-y-10";

/**
 * Whether the tile at that place is large: the first of a block, and the third
 * of the next one, so they alternate sides. A block that is not full has none,
 * because it would leave a hole.
 */
export function isLargeTile(
  index: number,
  total: number,
  hasMore: boolean,
): boolean {
  const block = Math.floor(index / BLOCK);
  const isFull = hasMore || total >= (block + 1) * BLOCK;

  return isFull && index % BLOCK === (block % 2 === 0 ? 0 : 2);
}

export function tileClassName(isLarge: boolean): string {
  return cn(isLarge && "col-span-2 md:row-span-2");
}
