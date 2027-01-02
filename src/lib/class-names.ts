import { PANEL_THEMES, type PanelTheme } from "@/constants";

/** Width and side padding of the page grid. */
export const PAGE_CONTAINER = "mx-auto max-w-7xl px-5 sm:px-8 lg:px-14";

export const SECTION_TITLE = "text-3xl sm:text-4xl lg:text-5xl";

/** Ground of a collection, wherever it is shown. */
export const PANEL_GROUNDS: Record<PanelTheme, string> = {
  [PANEL_THEMES.lavender]: "bg-brand",
  [PANEL_THEMES.petal]: "bg-accent",
  [PANEL_THEMES.mist]: "bg-secondary",
  [PANEL_THEMES.outline]: "trim bg-background",
};

/**
 * A link or button that covers its whole card, which needs a position. The
 * focus ring goes around the card instead of the text.
 */
export const STRETCHED =
  "after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:shadow-none! focus-visible:outline-none focus-visible:after:shadow-[0_0_0_7px_var(--background)] focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring focus-visible:after:outline-solid";
