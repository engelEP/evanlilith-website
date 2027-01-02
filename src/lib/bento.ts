/** Shapes of a panel in the grid of the collections. */
export type PanelShape = "large" | "wide" | "small" | "full";

const BLOCK = 4;

/* Every list fills four columns exactly, whatever the number of panels. */
const FULL_BLOCK: readonly PanelShape[] = ["large", "wide", "small", "small"];
const MIRRORED_BLOCK: readonly PanelShape[] = [
  "wide",
  "large",
  "small",
  "small",
];
const LAST_BLOCK: Record<number, readonly PanelShape[]> = {
  1: ["full"],
  2: ["wide", "wide"],
  3: ["large", "wide", "wide"],
};

/** One shape per panel. The large one changes sides in each block. */
export function bentoShapes(total: number): PanelShape[] {
  return Array.from({ length: Math.ceil(total / BLOCK) }, (_, block) => {
    const full = block % 2 === 0 ? FULL_BLOCK : MIRRORED_BLOCK;

    return LAST_BLOCK[total - block * BLOCK] ?? full;
  }).flat();
}
