/** Shapes of a photo in the wall: on phones, then from the `md` breakpoint. */
export interface WallTile {
  phone: "big" | "small";
  desktop: "big" | "tall" | "small" | "half";
}

const tile = (
  phone: WallTile["phone"],
  desktop: WallTile["desktop"],
): WallTile => ({ phone, desktop });

/*
 * Every block fills two rows of six columns, and whole rows of two columns on
 * phones, in the order of the photos.
 */
const BLOCKS = {
  one: [tile("big", "big")],
  two: [tile("small", "half"), tile("small", "half")],
  three: [tile("big", "big"), tile("small", "big"), tile("small", "big")],
  four: [
    tile("small", "big"),
    tile("small", "tall"),
    tile("small", "tall"),
    tile("small", "big"),
  ],
  five: [
    tile("big", "big"),
    tile("small", "tall"),
    tile("small", "small"),
    tile("small", "big"),
    tile("small", "small"),
  ],
  fiveMirrored: [
    tile("small", "small"),
    tile("small", "big"),
    tile("big", "tall"),
    tile("small", "big"),
    tile("small", "small"),
  ],
} satisfies Record<string, readonly WallTile[]>;

const { one, two, three, four, five, fiveMirrored } = BLOCKS;

/** Blocks by number of photos, so that the last one never leaves a hole. */
const WALLS: readonly (readonly (readonly WallTile[])[])[] = [
  [],
  [one],
  [two],
  [three],
  [four],
  [five],
  [three, three],
  [four, three],
  [five, three],
  [five, four],
  [five, fiveMirrored],
];

/** The most photos a wall can hold. */
export const WALL_MAX = WALLS.length - 1;

/** One tile per photo, up to `WALL_MAX`. */
export function wallTiles(total: number): WallTile[] {
  return (WALLS[Math.min(total, WALL_MAX)] ?? []).flat();
}

/* Width and height of each tile, in hundredths of the width of the screen. */
const PHONE_BOXES: Record<WallTile["phone"], readonly [number, number]> = {
  big: [100, 120],
  small: [50, 60],
};
const DESKTOP_BOXES: Record<WallTile["desktop"], readonly [number, number]> = {
  big: [34, 38],
  tall: [17, 38],
  small: [17, 19],
  half: [50, 38],
};

/**
 * `sizes` of a photo that covers its tile. A photo wider than the tile is cut
 * at the sides, so it is drawn wider than what is seen.
 */
export function wallSizes(
  { phone, desktop }: WallTile,
  photo: { width: number; height: number },
): string {
  const drawn = ([width, height]: readonly [number, number]) =>
    `${Math.ceil(Math.max(width, (height * photo.width) / photo.height))}vw`;

  return `(min-width: 48rem) ${drawn(DESKTOP_BOXES[desktop])}, ${drawn(PHONE_BOXES[phone])}`;
}
